import { NextResponse } from "next/server";
import { cleanText, deliverLead, isEmail, sourceLine } from "@/lib/leads";

/** POST /api/contact: contact form submissions. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const name = cleanText(body?.name);
  const email = cleanText(body?.email, 254);
  const website = cleanText(body?.website, 300);
  const message = cleanText(body?.message, 5000);

  if (!name || !website || !isEmail(email)) {
    return NextResponse.json(
      { error: "Name, a valid email and website are required." },
      { status: 400 }
    );
  }

  const delivered = await deliverLead({
    source: "contact",
    title: `${name} (${website})`,
    email,
    fields: [
      { label: "Name", value: name },
      { label: "Email", value: email },
      { label: "Website", value: website },
      { label: "Message", value: message },
      { label: "Came from", value: sourceLine(body?.source) },
    ],
  });

  if (!delivered) {
    return NextResponse.json({ error: "Message could not be delivered." }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
