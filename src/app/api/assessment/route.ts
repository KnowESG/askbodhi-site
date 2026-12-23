import { NextResponse } from "next/server";
import { cleanText, deliverLead, isEmail, sourceLine } from "@/lib/leads";

/** Answers in the order they appear in the email. Unknown keys are ignored. */
const ANSWER_LABELS: Array<[key: string, label: string]> = [
  ["name", "Name"],
  ["role", "Role"],
  ["email", "Email"],
  ["company", "Company"],
  ["website", "Website"],
  ["industry", "Industry"],
  ["country", "Main market"],
  ["companySize", "Team size"],
  ["discovery", "Customers find them via"],
  ["revenueTracking", "Tracks revenue from traffic"],
  ["aiCited", "Checked themselves in AI search"],
  ["schemaMarkup", "Uses schema markup"],
  ["aiMaturity", "AI use"],
  ["challenge", "Biggest challenge"],
  ["competitorList", "Competitors they named"],
  ["wish", "Wish for the next 90 days"],
  ["foundAskBodhi", "Found AskBodhi via"],
];

/** POST /api/assessment: free scan submissions. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const answers = body?.answers;
  const email = cleanText(answers?.email, 254);

  if (!isEmail(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }

  const title = cleanText(answers.company) || cleanText(answers.website) || email;

  // Sent when the scan starts: the contact details so far, so no lead is lost if the visitor leaves.
  if (body.stage === "started") {
    const started = await deliverLead({
      source: "scan",
      kind: "Scan started",
      title,
      email,
      fields: [
        ...ANSWER_LABELS.slice(0, 7).map(([key, label]) => ({ label, value: cleanText(answers[key], 300) })),
        { label: "Came from", value: sourceLine(body.source) },
        { label: "Status", value: "Started the scan. A second email follows if they finish it." },
      ],
    });
    return started
      ? NextResponse.json({ success: true })
      : NextResponse.json({ error: "Lead could not be delivered." }, { status: 502 });
  }

  const fields = ANSWER_LABELS.map(([key, label]) => ({
    label,
    value: cleanText(answers[key], 2000),
  }));

  fields.push({ label: "Score (self-reported)", value: cleanText(body.score) });
  fields.push({ label: "Came from", value: sourceLine(body.source) });

  const scan = body.scanResult;
  if (scan?.source === "live") {
    fields.push({
      label: "Ahrefs",
      value:
        `DR ${cleanText(scan.domainRating) || "unknown"}, ` +
        `${cleanText(scan.organicKeywords) || "unknown"} keywords, ` +
        `${cleanText(scan.monthlyTraffic) || "unknown"} visits a month`,
    });
  } else {
    fields.push({ label: "Website scan", value: "failed, no data" });
  }
  fields.push({
    label: "Mobile speed",
    value: cleanText(body.pageSpeed?.performanceScore),
  });

  const delivered = await deliverLead({
    source: "scan",
    title,
    email,
    fields,
  });

  if (!delivered) {
    return NextResponse.json({ error: "Scan could not be delivered." }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
