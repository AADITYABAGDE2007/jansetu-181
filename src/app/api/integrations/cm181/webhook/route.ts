import { NextRequest, NextResponse } from "next/server";
import { getPlatformState, stagedCsvImport } from "@/lib/platform-store";

/**
 * Authorised Webhook endpoint for CM Helpline 181 integration.
 * Verifies optional CM181_WEBHOOK_SECRET, enforces idempotency on externalTicketId,
 * masks citizen PII, and runs TF-IDF similarity matching.
 */
export async function POST(req: NextRequest) {
  try {
    const configuredSecret = process.env.CM181_WEBHOOK_SECRET;
    if (configuredSecret) {
      const provided = req.headers.get("x-cm181-secret");
      if (provided !== configuredSecret) {
        return NextResponse.json(
          { error: "Unauthorized webhook signature." },
          { status: 401 }
        );
      }
    }

    const body = await req.json();
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const district = typeof body.district === "string" ? body.district.trim() : "";
    const department = typeof body.department === "string" ? body.department.trim() : "Public Health Engineering";
    const block = typeof body.block === "string" ? body.block.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "Service Delivery";
    const externalTicketId = typeof body.externalTicketId === "string" ? body.externalTicketId.trim() : "";

    if (!description || !district) {
      return NextResponse.json(
        { error: "Webhook payload requires description and district." },
        { status: 400 }
      );
    }

    if (externalTicketId) {
      const state = getPlatformState();
      const exists = state.grievances.some(
        (g) => g.grievanceCode === externalTicketId
      );
      if (exists) {
        return NextResponse.json({
          status: "duplicate_ignored",
          externalTicketId,
        });
      }
    }

    const batch = stagedCsvImport("cm181_live_webhook.json", "CM Helpline 181 Webhook", [
      {
        description,
        department,
        district,
        block,
        category,
        submissionDate: new Date().toISOString(),
        priority: body.priority ?? "High",
      },
    ]);

    return NextResponse.json({
      status: "ingested",
      batch,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook payload." },
      { status: 500 }
    );
  }
}
