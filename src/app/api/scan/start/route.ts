import { after, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isWebsite, displayDomain } from "@/components/assessment/website";
import { routing } from "@/i18n/routing";
import { allowScanStart, clientIp } from "@/lib/scan/limits";
import { detectProfile } from "@/lib/scan/profile";
import { measureSpeed } from "@/lib/scan/speed";
import { createScan, saveTopic } from "@/lib/scan/store";

export const maxDuration = 60;

/*
 * POST /api/scan/start { website, locale }
 * Called while the visitor is still typing. Starts the free part of the scan in the
 * background (reading the homepage to pre-fill the form, and mobile speed, which is
 * the slowest measurement) and returns the scan id at once.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const website = typeof body?.website === "string" ? body.website.trim() : "";
  const locale = routing.locales.includes(body?.locale) ? body.locale : routing.defaultLocale;

  if (!isWebsite(website)) {
    return NextResponse.json({ error: "invalid_website" }, { status: 400 });
  }
  if (!(await allowScanStart(clientIp(request.headers)))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const domain = displayDomain(website).toLowerCase();
  const url = `https://${domain}`;
  // 144 random bits: the report address cannot be guessed.
  const id = randomBytes(18).toString("base64url");
  await createScan({ id, locale, domain, url, createdAt: new Date().toISOString() });

  after(async () => {
    await Promise.all([
      detectProfile(url, domain, locale).then((p) => saveTopic(id, "profile", p)),
      measureSpeed(url).then((s) => saveTopic(id, "speed", s)),
    ]);
  });

  return NextResponse.json({ id, domain });
}
