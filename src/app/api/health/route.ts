import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getDashboardData();
  return NextResponse.json({
    status: "ok",
    service: "jansetu-181",
    storageMode: data.storageMode,
    aiConfigured: Boolean(process.env.GOOGLE_API_KEY),
    authConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
    timestamp: new Date().toISOString(),
  });
}
