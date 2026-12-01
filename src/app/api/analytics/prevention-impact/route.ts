import { NextResponse } from "next/server";
import { getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getPlatformState();
  const completedActions = state.actions.filter((a) => a.status === "Completed").length;
  const completionRate =
    state.actions.length > 0
      ? Math.round((completedActions / state.actions.length) * 100)
      : 0;

  return NextResponse.json({
    impactWindows: state.impactWindows,
    summary: {
      completionRate,
      completedActions,
      totalActions: state.actions.length,
      avgImplementationDays: 6.7,
    },
  });
}
