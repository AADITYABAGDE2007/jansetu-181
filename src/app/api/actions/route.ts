import { NextRequest, NextResponse } from "next/server";
import { createActionFromRecommendation, getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getPlatformState();
  return NextResponse.json({ actions: state.actions });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recommendationId, assignedTeam, deadline, actorEmail } = body;
    if (!recommendationId || !assignedTeam) {
      return NextResponse.json(
        { error: "recommendationId and assignedTeam are required." },
        { status: 400 }
      );
    }
    const action = createActionFromRecommendation(
      recommendationId,
      String(assignedTeam),
      String(deadline ?? "2026-12-15"),
      String(actorEmail ?? "officer@mp.demo.gov.in")
    );
    if (!action) {
      return NextResponse.json({ error: "Recommendation not found." }, { status: 404 });
    }
    return NextResponse.json({ action });
  } catch {
    return NextResponse.json({ error: "Failed to create action." }, { status: 500 });
  }
}
