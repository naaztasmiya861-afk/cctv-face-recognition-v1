import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { clearPersonnel, findOfficerWithHash } from "@/lib/db";

export async function POST(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await clearPersonnel();
  return NextResponse.json({ success: true, reset: true });
}
