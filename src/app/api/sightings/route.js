import { NextResponse } from "next/server";
import { SIGHTINGS_FILE, readJSON, writeJSON } from "@/lib/db";

export async function GET() {
  const sightings = readJSON(SIGHTINGS_FILE, []);
  return NextResponse.json(sightings);
}

export async function POST(request) {
  try {
    const body = await request.json();
    let sightings = readJSON(SIGHTINGS_FILE, []);
    if (Array.isArray(body)) {
      sightings = body;
    } else if (body && body.id) {
      sightings.unshift(body);
      if (sightings.length > 500) sightings = sightings.slice(0, 500);
    }
    writeJSON(SIGHTINGS_FILE, sightings);
    return NextResponse.json({ success: true, count: sightings.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
