import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash } from "@/lib/db";
import { callAiService } from "@/lib/aiService";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const form = await request.formData();
    const response = await callAiService("/v1/videos/analyze", {
      method: "POST",
      body: form,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "AI service is not reachable" }, { status: 503 });
  }
}
