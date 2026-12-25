import { track } from "@vercel/analytics";

/*
 * Conversion events for Vercel Web Analytics (no cookies, no personal data).
 * Never pass names, email addresses or other details someone typed in.
 */
export type ConversionEvent =
  | "scan_started"
  | "scan_completed"
  | "call_clicked"
  | "contact_sent"
  | "whatsapp_clicked";

export function trackEvent(name: ConversionEvent, props?: Record<string, string>) {
  try {
    track(name, props);
  } catch {
    // Analytics must never break the page.
  }
}
