import fs from "fs";
import { NextResponse } from "next/server";
import { GALLERY_FILE } from "@/lib/db";

export async function POST() {
  if (fs.existsSync(GALLERY_FILE)) {
    fs.unlinkSync(GALLERY_FILE);
  }
  return NextResponse.json({ success: true, reset: true });
}
