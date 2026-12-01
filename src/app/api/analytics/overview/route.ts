import { NextRequest, NextResponse } from "next/server";
import { getOverviewAnalytics } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const data = getOverviewAnalytics({
    department: searchParams.get("department") ?? undefined,
    district: searchParams.get("district") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
  });
  return NextResponse.json(data);
}
