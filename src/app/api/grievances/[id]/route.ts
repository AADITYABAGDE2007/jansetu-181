import { NextRequest, NextResponse } from "next/server";
import { getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const state = getPlatformState();
  const grievance = state.grievances.find(
    (g) => g.id === id || g.grievanceCode === id
  );

  if (!grievance) {
    return NextResponse.json({ error: "Grievance not found." }, { status: 404 });
  }

  const related = state.grievances
    .filter(
      (g) =>
        g.id !== grievance.id &&
        (g.repeatGroupId === grievance.repeatGroupId ||
          (g.district === grievance.district &&
            g.department === grievance.department))
    )
    .slice(0, 10);

  const cluster = state.clusters.find(
    (c) => c.clusterCode === grievance.repeatGroupId
  );

  return NextResponse.json({ grievance, related, cluster });
}
