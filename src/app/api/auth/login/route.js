import { NextResponse } from "next/server";
import { findOfficerWithHash, listOfficersPublic } from "@/lib/db";
import { buildSessionCookie, createSessionToken, verifyPassword } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const id = String(body.officerId || "").trim().toUpperCase();
    const password = String(body.password || "");

    if (!id || !password) {
      return NextResponse.json({ error: "Officer ID and password are required." }, { status: 400 });
    }

    const officer = await findOfficerWithHash(id);
    if (!officer) {
      return NextResponse.json({ error: "Invalid Officer ID or password." }, { status: 401 });
    }

    if (!officer.active) {
      const activeFallback = (await listOfficersPublic()).find((o) => o.active);
      return NextResponse.json(
        {
          error: activeFallback
            ? `Access for ${officer.id} is disabled. Sign in with an active officer (e.g. ${activeFallback.id}) to re-enable it in Settings.`
            : `Access for ${officer.id} is disabled.`,
          disabled: true,
        },
        { status: 403 }
      );
    }

    if (!verifyPassword(password, officer.password_hash)) {
      return NextResponse.json({ error: "Invalid Officer ID or password." }, { status: 401 });
    }

    const token = createSessionToken(officer.id);
    const res = NextResponse.json({
      authenticated: true,
      officer: { id: officer.id, name: officer.name, active: officer.active },
    });
    res.headers.set("Set-Cookie", buildSessionCookie(token));
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
