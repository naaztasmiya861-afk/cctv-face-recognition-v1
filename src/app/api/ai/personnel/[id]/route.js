import { NextResponse } from "next/server";
import { requireActiveOfficer } from "@/lib/auth";
import { findOfficerWithHash } from "@/lib/db";
import { callAiService } from "@/lib/aiService";

export const runtime = "nodejs";

export async function DELETE(request, context) {
  if (!(await requireActiveOfficer(request, findOfficerWithHash))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const response = await callAiService(
      `/v1/personnel/${encodeURIComponent(decodeURIComponent(id))}`,
      { method: "DELETE" }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "ArcFace AI service is not reachable" },
      { status: 503 }
    );
  }
}
