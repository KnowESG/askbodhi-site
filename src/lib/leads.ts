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

async function kvCommand<T = unknown>(command: (string | number)[]): Promise<T> {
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
  return ((await res.json()) as { result: T }).result;
}

async function storeLead(id: string, record: object) {
  await kvCommand(["SET", `lead:${id}`, JSON.stringify(record), "EX", RETENTION_SECONDS]);
}

/**
 * Sends the emails that failed earlier, from the stored copy. Called every hour by /api/cron/leads.
 * Returns how many were sent now and how many are still waiting.
 */
export async function resendUnsentLeads(): Promise<{ sent: number; waiting: number }> {
  const ids = await kvCommand<string[]>(["SMEMBERS", "leads:unsent"]);
  let sent = 0;
  for (const id of ids ?? []) {
    const raw = await kvCommand<string | null>(["GET", `lead:${id}`]);
    const lead = raw ? (JSON.parse(raw) as { subject?: string; replyTo?: string; text?: string }) : null;
    if (!lead?.subject || !lead.replyTo || !lead.text) {
      // Expired or incomplete: nothing left to send.
      await kvCommand(["SREM", "leads:unsent", id]);
      continue;
    }
    try {
      await sendEmail(id, lead.subject, lead.replyTo, lead.text);
      await kvCommand(["SREM", "leads:unsent", id]);
      sent++;
    } catch (error) {
      console.error(`[Lead] resend failed for ${id}: ${error instanceof Error ? error.message : "unknown"}`);
    }
  }
  return { sent, waiting: (ids?.length ?? 0) - sent };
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
    // subject, replyTo and text are kept so a failed email can be sent again later (resendUnsentLeads).
    storeLead(id, { source: lead.source, kind, receivedAt, fields, subject, replyTo: lead.email, text }),
  ]);

  // Stored but not emailed: keep the id on a list. An hourly job (/api/cron/leads) sends it again
  // until it goes through, so the team always gets the email, just later.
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
