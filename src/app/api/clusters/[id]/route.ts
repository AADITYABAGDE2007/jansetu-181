import { NextRequest, NextResponse } from "next/server";
import { getDashboardData, updateClusterFeedback } from "@/lib/store";
import { getSupabaseServerClient } from "@/lib/supabase";
import { ClusterStatus } from "@/lib/types";

const ALLOWED_STATUSES: ClusterStatus[] = [
  "open",
  "accepted",
  "in_progress",
  "closed",
  "rejected",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as ClusterStatus;
    const officerNotes =
      typeof body.officerNotes === "string"
        ? body.officerNotes.trim().slice(0, 500)
        : undefined;

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid cluster status." }, { status: 400 });
    }

    // Verify authenticated officer when Supabase Auth token is provided
    let officerEmail: string | undefined;
    const authHeader = req.headers.get("authorization");
    const sb = getSupabaseServerClient();
    if (sb && authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const { data: userData, error: authErr } = await sb.auth.getUser(token);
      if (authErr || !userData.user) {
        return NextResponse.json(
          { error: "Invalid or expired officer session. Please sign in again." },
          { status: 401 }
        );
      }
      officerEmail = userData.user.email ?? undefined;
    }

    const updated = await updateClusterFeedback(
      id,
      status,
      officerNotes,
      officerEmail
    );
    if (!updated) {
      return NextResponse.json({ error: "Cluster not found." }, { status: 404 });
    }

    return NextResponse.json({
      cluster: updated,
      updatedDashboard: await getDashboardData(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cluster feedback." },
      { status: 500 }
    );
  }
}
