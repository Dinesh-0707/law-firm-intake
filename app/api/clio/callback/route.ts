import { NextRequest, NextResponse } from "next/server";
import { exchangeClioCode } from "@/lib/clio";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Missing authorization code" }, { status: 400 });
  }

  try {
    await exchangeClioCode(code);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }

  return NextResponse.redirect(new URL("/review", request.url));
}
