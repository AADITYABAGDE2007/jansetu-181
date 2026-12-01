import { NextRequest, NextResponse } from "next/server";
import { addAuditLog, getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getPlatformState();
  return NextResponse.json({ alerts: state.alerts });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const state = getPlatformState();
    const alert = state.alerts.find((a) => a.id === body.id);
    if (!alert) {
      return NextResponse.json({ error: "Alert not found." }, { status: 404 });
    }
    alert.acknowledged = Boolean(body.acknowledged ?? true);
    addAuditLog(
      body.actorEmail ?? "officer@mp.demo.gov.in",
      "Department Officer",
      "ALERT_ACKNOWLEDGED",
      "alert",
      alert.id,
      `Acknowledged alert: ${alert.title}`
    );
    return NextResponse.json({ alert, alerts: state.alerts });
  } catch {
    return NextResponse.json({ error: "Failed to update alert." }, { status: 500 });
  }
}
