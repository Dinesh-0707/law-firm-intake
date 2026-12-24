import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { clioEnabled, getClioAuthorizeUrl } from "@/lib/clio";
import { COOKIE_NAME } from "@/lib/reviewAuth";
import { hasActiveSession } from "@/lib/session";

export async function GET(request: NextRequest) {
  if (!clioEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await hasActiveSession(request.cookies.get(COOKIE_NAME)?.value))) {
    return NextResponse.redirect(new URL("/review/login", request.url));
  }
  if (!process.env.CLIO_CLIENT_ID || !process.env.CLIO_REDIRECT_URI) {
    return NextResponse.json(
      { error: "Clio is not configured yet — set CLIO_CLIENT_ID, CLIO_CLIENT_SECRET, and CLIO_REDIRECT_URI." },
      { status: 400 }
    );
  }

  const state = randomUUID();
  const response = NextResponse.redirect(getClioAuthorizeUrl(state));
  response.cookies.set("clio_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/clio",
    maxAge: 600,
  });
  return response;
}
