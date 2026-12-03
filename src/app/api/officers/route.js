import { NextResponse } from "next/server";
import { hashPassword, requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash, getDb, listOfficersPublic } from "@/lib/db";

export async function GET(request) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(listOfficersPublic());
}

export async function POST(request) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "").trim().toUpperCase();
    const name = String(body.name || "").trim() || "Officer Name";
    const password = String(body.password || "").trim() || "Vision@2026";
    if (!id) {
      return NextResponse.json({ error: "Officer ID is required." }, { status: 400 });
    }

    const db = getDb();
    const passwordHash = hashPassword(password);
    db.prepare(`
      INSERT INTO officers (id, name, password_hash, active)
      VALUES (?, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash, active = 1
    `).run(id, name, passwordHash);

    return NextResponse.json({ success: true, officers: listOfficersPublic() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "").trim().toUpperCase();
    const nextActive = Boolean(body.active);
    const db = getDb();

    const target = findOfficerWithHash(id);
    if (!target) {
      return NextResponse.json({ error: "Officer not found." }, { status: 404 });
    }

    if (!nextActive && target.active) {
      const activeCount = db.prepare("SELECT COUNT(*) AS cnt FROM officers WHERE active = 1").get().cnt;
      if (activeCount <= 1) {
        return NextResponse.json(
          { error: "At least one officer must stay active so you can sign in to this device." },
          { status: 400 }
        );
      }
    }

    db.prepare("UPDATE officers SET active = ? WHERE id = ?").run(nextActive ? 1 : 0, target.id);
    return NextResponse.json({ success: true, officers: listOfficersPublic() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
