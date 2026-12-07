import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash } from "@/lib/db";
import { callAiService } from "@/lib/aiService";

export const runtime = "nodejs";

export async function GET(request) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const response = await callAiService("/health");
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { status: "unavailable", message: "AI service is not reachable" },
      { status: 503 }
    );
  }
}
