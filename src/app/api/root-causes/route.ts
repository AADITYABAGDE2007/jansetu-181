import { NextResponse } from "next/server";
import { getPlatformState } from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getPlatformState();
  return NextResponse.json({ rootCauses: state.rootCauses });
}
