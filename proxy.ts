import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyReviewSessionToken, COOKIE_NAME } from "@/lib/reviewAuth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/review/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const valid = await verifyReviewSessionToken(token);

  if (!valid) {
    return NextResponse.redirect(new URL("/review/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/review/:path*",
};
