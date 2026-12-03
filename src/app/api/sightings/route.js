import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash, listSightings, saveSightingOrArray } from "@/lib/db";

export async function GET(request) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(listSightings());
}

export async function POST(request) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const count = saveSightingOrArray(body);
    return NextResponse.json({ success: true, count });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
