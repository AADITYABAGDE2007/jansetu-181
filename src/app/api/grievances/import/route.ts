import { NextRequest, NextResponse } from "next/server";
import { getPlatformState, stagedCsvImport } from "@/lib/platform-store";

export async function GET() {
  const state = getPlatformState();
  return NextResponse.json({ batches: state.importBatches });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fileName =
      typeof body.fileName === "string" && body.fileName.trim()
        ? body.fileName.trim().slice(0, 120)
        : "uploaded_grievances.csv";
    const uploadedBy =
      typeof body.uploadedBy === "string" && body.uploadedBy.trim()
        ? body.uploadedBy.trim()
        : "Data Analyst (Demo)";
    const rows = Array.isArray(body.rows) ? body.rows : [];

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No rows provided for import." },
        { status: 400 }
      );
    }
    if (rows.length > 500) {
      return NextResponse.json(
        { error: "Maximum 500 rows per staged import batch." },
        { status: 400 }
      );
    }

    const batch = stagedCsvImport(fileName, uploadedBy, rows);
    return NextResponse.json({ batch });
  } catch {
    return NextResponse.json(
      { error: "Failed to process CSV import." },
      { status: 500 }
    );
  }
}
