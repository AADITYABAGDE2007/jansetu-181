import { NextRequest, NextResponse } from "next/server";
import { stagedCsvImport } from "@/lib/platform-store";

/**
 * Authorised Webhook endpoint for future CM Helpline 181 integration.
 * Receives new/reopened grievance JSON from CM Helpline 181,
 * masks citizen PII, runs TF-IDF similarity matching, and stores safely.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const district = typeof body.district === "string" ? body.district.trim() : "";
    const department = typeof body.department === "string" ? body.department.trim() : "Public Health Engineering";
    const block = typeof body.block === "string" ? body.block.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "Service Delivery";

    if (!description || !district) {
      return NextResponse.json(
        { error: "Webhook payload requires description and district." },
        { status: 400 }
      );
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
