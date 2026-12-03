import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { deletePersonnelById, findOfficerWithHash } from "@/lib/db";

export async function DELETE(request, { params }) {
  if (!requireActiveOfficer(request, findOfficerWithHash)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const resolvedParams = await params;
  const personId = decodeURIComponent(resolvedParams.id || "");
  const count = deletePersonnelById(personId);
  return NextResponse.json({ success: true, count });
}
