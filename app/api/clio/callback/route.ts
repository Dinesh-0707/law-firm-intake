import { NextRequest, NextResponse } from "next/server";
import { clioEnabled, exchangeClioCode } from "@/lib/clio";
import { COOKIE_NAME } from "@/lib/reviewAuth";
import { hasActiveSession } from "@/lib/session";
import { safeEqual } from "@/lib/security";

export async function GET(request: NextRequest) {
  if (!clioEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await hasActiveSession(request.cookies.get(COOKIE_NAME)?.value))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = request.nextUrl.searchParams.get("state");
  const expected = request.cookies.get("clio_oauth_state")?.value;
  if (!state || !expected || !safeEqual(state, expected)) {
    return NextResponse.json({ error: "Invalid OAuth state" }, { status: 403 });
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Missing authorization code" }, { status: 400 });
  }

  try {
    await exchangeClioCode(code);
  } catch (err) {
    console.error("Clio connection failed:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ error: "Could not connect Clio" }, { status: 502 });
  }

  const response = NextResponse.redirect(new URL("/review", request.url));
  response.cookies.delete({ name: "clio_oauth_state", path: "/api/clio" });
  return response;
}
