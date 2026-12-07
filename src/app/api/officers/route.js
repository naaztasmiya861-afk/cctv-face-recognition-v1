import { NextResponse } from "next/server";
import { hashPassword, requireActiveOfficer } from "@/lib/auth";
import {
  countActiveOfficers, findOfficerWithHash, listOfficersPublic,
  setOfficerActive, upsertOfficer,
} from "@/lib/db";

export async function GET(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await listOfficersPublic());
}

export async function POST(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const id = String(body.id || "").trim().toUpperCase();
    const name = String(body.name || "").trim() || "Officer Name";
    const password = String(body.password || "").trim() || "Vision@2026";
    if (!id) return NextResponse.json({ error: "Officer ID is required." }, { status: 400 });
    await upsertOfficer(id, name, hashPassword(password));
    return NextResponse.json({ success: true, officers: await listOfficersPublic() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const id = String(body.id || "").trim().toUpperCase();
    const nextActive = Boolean(body.active);
    const target = await findOfficerWithHash(id);
    if (!target) return NextResponse.json({ error: "Officer not found." }, { status: 404 });
    if (!nextActive && target.active && await countActiveOfficers() <= 1) {
      return NextResponse.json({ error: "At least one officer must stay active so you can sign in to this device." }, { status: 400 });
    }
    await setOfficerActive(target.id, nextActive);
    return NextResponse.json({ success: true, officers: await listOfficersPublic() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
