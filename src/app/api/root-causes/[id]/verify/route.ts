import { NextRequest, NextResponse } from "next/server";
import { verifyRootCause } from "@/lib/platform-store";
import { RootCauseFinding } from "@/lib/domain-types";

const ALLOWED: RootCauseFinding["verificationStatus"][] = [
  "unverified",
  "verified",
  "modified",
  "rejected",
];

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as RootCauseFinding["verificationStatus"];
    const officerNotes = typeof body.officerNotes === "string" ? body.officerNotes.slice(0, 500) : "";
    const actorEmail = typeof body.actorEmail === "string" ? body.actorEmail : "officer@mp.demo.gov.in";
    const modifiedCause = typeof body.modifiedCause === "string" ? body.modifiedCause : undefined;

    if (!ALLOWED.includes(status)) {
      return NextResponse.json({ error: "Invalid verification status." }, { status: 400 });
    }

    const updated = verifyRootCause(id, status, officerNotes, actorEmail, modifiedCause);
    if (!updated) {
      return NextResponse.json({ error: "Root cause not found." }, { status: 404 });
    }
    return NextResponse.json({ rootCause: updated });
  } catch {
    return NextResponse.json({ error: "Failed to verify root cause." }, { status: 500 });
  }
}
