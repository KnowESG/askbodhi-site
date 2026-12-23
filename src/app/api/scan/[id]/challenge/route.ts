import { NextResponse } from "next/server";
import { deliverLead } from "@/lib/leads";
import { getMeta, isScanId } from "@/lib/scan/store";
import { COMPANY, SITE_URL } from "@/lib/seo";

/** The single-click "What is your biggest challenge?" on the report page. Fixed answers only. */
const CHOICES: Record<string, string> = {
  leads: "More enquiries",
  ads: "Less dependent on ads",
  ai: "Getting found in AI",
  time: "Saving time with AI",
};

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const choice = CHOICES[body?.choice as string];
  const meta = isScanId(id) ? await getMeta(id) : null;
  if (!meta || !choice || !meta.submittedAt) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const ok = await deliverLead({
    source: "scan",
    kind: "Scan follow-up",
    title: `${meta.domain}: ${choice}`,
    email: COMPANY.email,
    fields: [
      { label: "Website", value: meta.domain },
      { label: "Biggest challenge", value: choice },
      { label: "Report", value: `${SITE_URL}/${meta.locale}/scan/${id}` },
    ],
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_delivered" }, { status: 502 });
}
