import { after, NextResponse } from "next/server";
import { cleanText, deliverLead, isEmail, sourceLine } from "@/lib/leads";
import { measureAi } from "@/lib/scan/ai";
import { measureGoogle } from "@/lib/scan/google";
import { allowScanSubmit, clientIp, takeBudget } from "@/lib/scan/limits";
import { getMeta, isScanId, markSubmitted, saveTopic } from "@/lib/scan/store";
import { SITE_URL } from "@/lib/seo";

export const maxDuration = 60;

/*
 * POST /api/scan/[id]/submit { email, company, product, region, source }
 * The visitor pressed "Show my result". The lead is delivered first, so it is kept
 * even if they close the page. Then the paid lookups run in the background:
 * Google rankings and the five buyer questions to AI.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const meta = isScanId(id) ? await getMeta(id) : null;
  if (!meta) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const email = cleanText(body?.email, 254);
  if (!isEmail(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  const profile = {
    company: cleanText(body?.company, 60),
    product: cleanText(body?.product, 60),
    region: cleanText(body?.region, 60),
  };

  // Pressing the button twice must not deliver the lead twice or pay twice.
  if (meta.submittedAt) return NextResponse.json({ id });

  if (!(await allowScanSubmit(clientIp(request.headers)))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const reportUrl = `${SITE_URL}/${meta.locale}/scan/${id}`;
  const delivered = await deliverLead({
    source: "scan",
    title: profile.company || meta.domain,
    email,
    fields: [
      { label: "Email", value: email },
      { label: "Website", value: meta.domain },
      { label: "Company", value: profile.company },
      { label: "Product", value: profile.product },
      { label: "Region", value: profile.region },
      { label: "Language", value: meta.locale },
      { label: "Came from", value: sourceLine(body?.source) },
      { label: "Report", value: reportUrl },
    ],
  });
  if (!delivered) return NextResponse.json({ error: "not_delivered" }, { status: 502 });

  await markSubmitted(id, meta);
  const paid = await takeBudget();
  if (!paid) console.warn("[Scan] Monthly scan cap reached: report without Google and AI");

  after(async () => {
    await Promise.all([
      (paid ? measureGoogle(meta.domain, profile.region) : Promise.resolve(null)).then((g) => saveTopic(id, "google", g)),
      (paid ? measureAi(profile, meta.domain, meta.locale) : Promise.resolve(null)).then((a) => saveTopic(id, "ai", a)),
    ]);
  });

  return NextResponse.json({ id });
}
