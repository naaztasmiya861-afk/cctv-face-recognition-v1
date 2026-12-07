import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash, getRecognitionSettings, saveRecognitionSettings } from "@/lib/db";

export async function GET(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getRecognitionSettings());
}

export async function POST(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const clamp = (val, min, max, fallback) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    };
    const saved = await saveRecognitionSettings({
      strict: clamp(body.strict, 0.3, 0.7, 0.46),
      video: clamp(body.video, 0.3, 0.75, 0.52),
      live: clamp(body.live, 0.35, 0.8, 0.58),
      margin: clamp(body.margin, 0.0, 0.25, 0.06),
    });
    return NextResponse.json({ success: true, settings: saved });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
