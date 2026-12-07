import { NextResponse } from "next/server";
import { getOfficerIdFromRequest, clearSessionCookie } from "@/lib/auth";
import { findOfficerWithHash } from "@/lib/db";

export async function GET(request) {
  const officerId = getOfficerIdFromRequest(request);
  if (!officerId) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  const officer = await findOfficerWithHash(officerId);
  if (!officer || !officer.active) {
    const res = NextResponse.json({ authenticated: false }, { status: 200 });
    res.headers.set("Set-Cookie", clearSessionCookie());
    return res;
  }

  return NextResponse.json({
    authenticated: true,
    officer: { id: officer.id, name: officer.name, active: officer.active },
  });
}
