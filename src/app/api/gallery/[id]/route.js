import { NextResponse } from "next/server";
import { GALLERY_FILE, readJSON, writeJSON } from "@/lib/db";

export async function DELETE(_request, { params }) {
  const resolvedParams = await params;
  const personId = decodeURIComponent(resolvedParams.id || "");
  let gallery = readJSON(GALLERY_FILE, []);
  gallery = gallery.filter((p) => p.id !== personId);
  writeJSON(GALLERY_FILE, gallery);

  return NextResponse.json({ success: true, count: gallery.length });
}
