/*
 * Ways to reach us, set per environment in Vercel (no numbers or links in the code):
 *   NEXT_PUBLIC_BOOKING_URL      calendar booking page (Cal.com, Calendly, Google, ...).
 *                                Empty: "Book a call" opens the contact form instead.
 *   NEXT_PUBLIC_WHATSAPP_NUMBER  international format, digits only, e.g. 31612345678.
 *                                Empty: no WhatsApp button anywhere.
 */
export const BOOKING_URL = (process.env.NEXT_PUBLIC_BOOKING_URL || "").trim();
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");

export function whatsappUrl(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
