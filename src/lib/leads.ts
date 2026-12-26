import { randomUUID } from "node:crypto";
import { COMPANY } from "@/lib/seo";

/*
 * Lead delivery for the contact form and the scan.
 *
 * Every lead goes to two places at once:
 *   1. an email to the team (Resend)
 *   2. a stored copy in Redis (Upstash, via the Vercel Marketplace)
 *
 * A lead counts as delivered when at least one of them accepts it. If neither
 * does, the route returns an error so the visitor is never told "received"
 * about a message nobody has. Personal data is never written to the logs.
 */

export type LeadSource = "contact" | "scan";
export type LeadField = { label: string; value: string };

const TIMEOUT_MS = 8000;
/** The privacy statement promises removal within 24 months. */
const RETENTION_SECONDS = 730 * 24 * 60 * 60;

const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/** Turns untrusted input into a trimmed string of limited length. */
export function cleanText(value: unknown, maxLength = 200): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).trim().slice(0, maxLength);
}

/** Turns the visitor's source (referrer, campaign tags) into one readable line. */
export function sourceLine(source: unknown): string {
  if (!source || typeof source !== "object") return "";
  return Object.entries(source as Record<string, unknown>)
    .map(([key, value]) => `${cleanText(key, 30)}=${cleanText(value, 120)}`)
    .filter((pair) => !pair.endsWith("="))
    .slice(0, 10)
    .join(", ");
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

async function sendEmail(id: string, subject: string, replyTo: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.LEADS_EMAIL_FROM;
  if (!apiKey || !from) throw new Error("not configured");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": id,
    },
    body: JSON.stringify({
      from,
      to: [process.env.LEADS_EMAIL_TO || COMPANY.email],
      reply_to: replyTo,
      subject,
      text,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
}

/** One retry after a short pause; the Idempotency-Key makes sure the team never gets it twice. */
async function sendEmailWithRetry(id: string, subject: string, replyTo: string, text: string) {
  try {
    await sendEmail(id, subject, replyTo, text);
  } catch (error) {
    if (error instanceof Error && error.message === "not configured") throw error;
    await new Promise((r) => setTimeout(r, 1500));
    await sendEmail(id, subject, replyTo, text);
  }
}

async function kvCommand(command: (string | number)[]) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("not configured");

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
}

async function storeLead(id: string, record: object) {
  await kvCommand(["SET", `lead:${id}`, JSON.stringify(record), "EX", RETENTION_SECONDS]);
}

/** Returns true when the lead reached the inbox, the store, or both. */
export async function deliverLead(lead: {
  source: LeadSource;
  title: string;
  email: string;
  fields: LeadField[];
  /** Overrides the start of the email subject, e.g. "Scan started". */
  kind?: string;
}): Promise<boolean> {
  const receivedAt = new Date().toISOString();
  const id = `${receivedAt}:${randomUUID()}`;
  const fields = lead.fields.filter((field) => field.value);

  const kind = lead.kind || (lead.source === "scan" ? "New scan lead" : "New contact request");
  const subject = `${kind}: ${lead.title}`.replace(/\s+/g, " ").slice(0, 150);
  const text = [
    ...fields.map((field) => `${field.label}: ${field.value}`),
    "",
    `Received: ${receivedAt}`,
    "Reply to this email to answer the sender directly.",
  ].join("\n");

  const results = await Promise.allSettled([
    sendEmailWithRetry(id, subject, lead.email, text),
    storeLead(id, { source: lead.source, kind, receivedAt, fields }),
  ]);

  // Stored but not emailed: nobody would notice. Keep the id on a list that is checked by hand
  // (Upstash console: SMEMBERS leads:unsent), next to the error in the logs.
  if (results[0].status === "rejected" && results[1].status === "fulfilled") {
    await kvCommand(["SADD", "leads:unsent", id]).catch(() => undefined);
  }

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      const channel = index === 0 ? "email" : "store";
      const reason = result.reason instanceof Error ? result.reason.message : "unknown";
      console.error(`[Lead] ${channel} failed for ${id}: ${reason}`);
    }
  });

  if (results.some((result) => result.status === "fulfilled")) return true;

  // Local development without Resend or Upstash: let the flow continue so it can be tested.
  // Production never gets here quietly: there a lead that reached nobody is an error.
  const nothingConfigured =
    !process.env.RESEND_API_KEY && !process.env.KV_REST_API_URL && process.env.NODE_ENV === "development";
  if (nothingConfigured) console.warn(`[Lead] ${id}: not delivered, no lead delivery configured (development only)`);
  return nothingConfigured;
}
