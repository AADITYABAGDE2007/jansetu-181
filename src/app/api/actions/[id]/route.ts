import { NextRequest, NextResponse } from "next/server";
import { updateActionStatus } from "@/lib/platform-store";
import { verifyOfficerRequest } from "@/lib/server-auth";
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
    const auth = await verifyOfficerRequest(req, [
      "state_admin",
      "department_officer",
      "district_officer",
    ]);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as ActionStatus;
    if (!ALLOWED.includes(status)) {
      return NextResponse.json({ error: "Invalid action status." }, { status: 400 });
    }

    const actorEmail = auth.actor.authenticatedViaSupabase
      ? auth.actor.email
      : typeof body.actorEmail === "string"
      ? body.actorEmail
      : auth.actor.email;

    const updated = updateActionStatus(
      id,
      status,
      typeof body.note === "string" ? body.note.slice(0, 400) : "",
      actorEmail,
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
