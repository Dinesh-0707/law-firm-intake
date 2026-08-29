import { NextResponse } from "next/server";
import { getClioAuthorizeUrl } from "@/lib/clio";

export async function GET() {
  if (!process.env.CLIO_CLIENT_ID || !process.env.CLIO_REDIRECT_URI) {
    return NextResponse.json(
      { error: "Clio is not configured yet — set CLIO_CLIENT_ID, CLIO_CLIENT_SECRET, and CLIO_REDIRECT_URI." },
      { status: 400 }
    );
  }
  return NextResponse.redirect(getClioAuthorizeUrl());
}
