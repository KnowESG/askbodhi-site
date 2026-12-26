import { NextResponse } from "next/server";
import { resendUnsentLeads } from "@/lib/leads";

/*
 * Hourly (vercel.json → crons): sends lead emails that failed earlier, from the stored copy.
 * Vercel calls it with "Authorization: Bearer <CRON_SECRET>"; anyone else gets 401.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await resendUnsentLeads();
    if (result.waiting) console.error(`[Lead] ${result.waiting} lead email(s) still not sent`);
    return NextResponse.json(result);
  } catch (error) {
    console.error(`[Lead] resend job failed: ${error instanceof Error ? error.message : "unknown"}`);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
