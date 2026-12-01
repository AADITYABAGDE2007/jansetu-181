import { NextRequest, NextResponse } from "next/server";
import { resetDemoData } from "@/lib/platform-store";
import { verifyOfficerRequest } from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  const auth = await verifyOfficerRequest(req, ["state_admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const state = resetDemoData();
  return NextResponse.json({
    status: "reset",
    totalGrievances: state.grievances.length,
    clusters: state.clusters.length,
  });
}
