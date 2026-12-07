import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash, listPersonnel, upsertPersonnel } from "@/lib/db";

export async function GET(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await listPersonnel());
}

export async function POST(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const count = await upsertPersonnel(body);
    return NextResponse.json({ success: true, count });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
