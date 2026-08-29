"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createReviewSessionToken, COOKIE_NAME } from "@/lib/reviewAuth";

export async function loginToReview(_state: { error?: string } | undefined, formData: FormData) {
  const password = String(formData.get("password") ?? "");

  if (!process.env.REVIEW_PASSWORD) {
    return { error: "REVIEW_PASSWORD is not configured on the server." };
  }

  if (password !== process.env.REVIEW_PASSWORD) {
    return { error: "Incorrect password." };
  }

  const token = await createReviewSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  redirect("/review");
}

export async function logoutOfReview() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/review/login");
}

export async function decideReviewItem(id: string, decision: "APPROVED" | "REJECTED") {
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
