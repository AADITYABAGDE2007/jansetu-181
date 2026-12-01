import { NextRequest, NextResponse } from "next/server";
import { updateActionStatus } from "@/lib/platform-store";
import { ActionStatus } from "@/lib/domain-types";

const ALLOWED: ActionStatus[] = [
  "Pending",
  "Accepted",
  "In Progress",
  "Under Verification",
  "Completed",
  "Rejected",
  "Overdue",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as ActionStatus;
    if (!ALLOWED.includes(status)) {
      return NextResponse.json({ error: "Invalid action status." }, { status: 400 });
    }
    const updated = updateActionStatus(
      id,
      status,
      typeof body.note === "string" ? body.note.slice(0, 400) : "",
      typeof body.actorEmail === "string" ? body.actorEmail : "officer@mp.demo.gov.in",
      typeof body.evidenceNote === "string" ? body.evidenceNote : undefined,
      typeof body.assignedTeam === "string" ? body.assignedTeam : undefined,
      typeof body.deadline === "string" ? body.deadline : undefined
    );
    if (!updated) {
      return NextResponse.json({ error: "Action not found." }, { status: 404 });
    }
    return NextResponse.json({ action: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update action." }, { status: 500 });
  }
}
