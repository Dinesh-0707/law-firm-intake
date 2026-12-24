"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createReviewSessionToken, COOKIE_NAME } from "@/lib/reviewAuth";
import { hasActiveSession, revokeSession } from "@/lib/session";
import { admitLoginAttempt, clearLoginAttempts } from "@/lib/rateLimit";
import { hashClient, safeEqual } from "@/lib/security";

// Server Actions can be POSTed to directly, so each one checks the session itself.
async function requireSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!(await hasActiveSession(token))) throw new Error("Unauthorized");
}

export async function loginToReview(_state: { error?: string } | undefined, formData: FormData) {
  const password = String(formData.get("password") ?? "");

  if (!process.env.REVIEW_PASSWORD) {
    return { error: "REVIEW_PASSWORD is not configured on the server." };
  }

  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    return { error: "SESSION_SECRET is not configured on the server." };
  }

  const clientHash = hashClient(await headers());
  if (!(await admitLoginAttempt(clientHash))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  if (!safeEqual(password, process.env.REVIEW_PASSWORD)) {
    return { error: "Incorrect password." };
  }
  await clearLoginAttempts(clientHash);

  const token = await createReviewSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 2,
  });

  redirect("/review");
}

export async function logoutOfReview() {
  const cookieStore = await cookies();
  await revokeSession(cookieStore.get(COOKIE_NAME)?.value);
  cookieStore.delete(COOKIE_NAME);
  redirect("/review/login");
}

export async function decideReviewItem(id: string, decision: "APPROVED" | "REJECTED") {
  await requireSession();
  if (decision !== "APPROVED" && decision !== "REJECTED") throw new Error("Invalid decision");
  const item = await prisma.reviewItem.update({
    where: { id },
    data: { status: decision, decidedAt: new Date() },
    include: { matter: true },
  });

  if (decision === "APPROVED" && item.matter) {
    await prisma.matter.update({
      where: { id: item.matter.id },
      data: { status: "APPROVED" },
    });
  }
  if (decision === "REJECTED" && item.matter) {
    await prisma.matter.update({
      where: { id: item.matter.id },
      data: { status: "REJECTED" },
    });
  }

  revalidatePath("/review");
}
