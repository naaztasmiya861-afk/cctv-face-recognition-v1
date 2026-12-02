import { NextResponse } from "next/server";
import { GALLERY_FILE, readJSON, writeJSON } from "@/lib/db";

export async function GET() {
  const gallery = readJSON(GALLERY_FILE, null);
  return NextResponse.json(gallery || []);
}

export async function POST(request) {
  try {
    const body = await request.json();
    let gallery = readJSON(GALLERY_FILE, []);

    if (Array.isArray(body)) {
      gallery = body;
    } else if (body && body.id) {
      const idx = gallery.findIndex((p) => p.id === body.id);
      if (idx >= 0) {
        gallery[idx] = body;
      } else {
        gallery.push(body);
      }
    }

    writeJSON(GALLERY_FILE, gallery);
    return NextResponse.json({ success: true, count: gallery.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
