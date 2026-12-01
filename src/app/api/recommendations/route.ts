import { NextRequest, NextResponse } from "next/server";
import { createRecommendation, getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getPlatformState();
  return NextResponse.json({ recommendations: state.recommendations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.title || !body.department) {
      return NextResponse.json(
        { error: "Title and department are required." },
        { status: 400 }
      );
    }
    const rec = createRecommendation({
      rootCauseId: body.rootCauseId ?? "RC-101",
      title: String(body.title).slice(0, 160),
      relatedRootCause: String(body.relatedRootCause ?? "Manual officer recommendation"),
      department: body.department,
      responsibleRole: String(body.responsibleRole ?? "Department Officer"),
      affectedArea: String(body.affectedArea ?? "District-wide"),
      priority: body.priority ?? "High",
      priorityScore: Number(body.priorityScore ?? 80),
      expectedOutcome: String(body.expectedOutcome ?? "Reduce recurring citizen complaints"),
      supportingEvidence: String(body.supportingEvidence ?? "Officer field assessment"),
      suggestedDeadline: String(body.suggestedDeadline ?? "2026-12-15"),
      verificationMethod: String(body.verificationMethod ?? "Field inspection & repeat-rate check"),
    });
    return NextResponse.json({ recommendation: rec });
  } catch {
    return NextResponse.json(
      { error: "Failed to create recommendation." },
      { status: 500 }
    );
  }
}
