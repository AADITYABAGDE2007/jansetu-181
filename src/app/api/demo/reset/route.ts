import { NextResponse } from "next/server";
import { resetDemoData } from "@/lib/platform-store";

export async function POST() {
  const state = resetDemoData();
  return NextResponse.json({
    status: "reset",
    totalGrievances: state.grievances.length,
    clusters: state.clusters.length,
  });
}
