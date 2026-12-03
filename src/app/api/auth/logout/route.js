import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.headers.set("Set-Cookie", clearSessionCookie());
  return res;
}
