import { isGeneric, sameSite } from "./generic-sites";
import type { GoogleData } from "./types";

/*
 * Google rankings in the visitor's market (Ahrefs Site Explorer): keywords in the
 * top 3 and the top 100, estimated visits, and the strongest organic competitor
 * with its own top-3 count. Costs a few hundred Ahrefs units per scan.
 */
const BASE = "https://api.ahrefs.com/v3/site-explorer";

async function ahrefs(path: string, params: Record<string, string>) {
  const res = await fetch(`${BASE}/${path}?${new URLSearchParams(params)}`, {
    headers: { Authorization: `Bearer ${process.env.AHREFS_API_TOKEN}`, Accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Ahrefs ${path} ${res.status}`);
  return res.json();
}

const COUNTRIES: Array<[RegExp, string]> = [
  [/belg|vlaander|flanders|antwerp|gent|brussel/i, "BE"],
  [/duits|german|deutsch/i, "DE"],
  [/united kingdom|\buk\b|engeland|england|london/i, "GB"],
  [/united states|\busa?\b|amerika/i, "US"],
];

export function regionToCountry(region: string, domain: string): string {
  for (const [re, code] of COUNTRIES) if (re.test(region)) return code;
  if (domain.endsWith(".be")) return "BE";
  return "NL";
}

export async function measureGoogle(domain: string, region: string): Promise<GoogleData | null> {
  if (!process.env.AHREFS_API_TOKEN) return null;
  const country = regionToCountry(region, domain);
  const date = new Date().toISOString().slice(0, 10);
  const base = { date, country: country.toLowerCase(), mode: "subdomains" };
  try {
    const [own, rivals] = await Promise.all([
      ahrefs("metrics", { ...base, target: domain }),
      ahrefs("organic-competitors", {
        ...base,
        target: domain,
        select: "competitor_domain,keywords_common",
        order_by: "keywords_common:desc",
        limit: "10",
      }).catch(() => ({ competitors: [] })),
    ]);
    const m = own.metrics ?? {};
    const rivalDomain: string | undefined = (rivals.competitors ?? [])
      .map((c: { competitor_domain?: string }) => c.competitor_domain)
      .find((d: string | undefined) => d && !isGeneric(d) && !sameSite(d, domain));

    let competitor: GoogleData["competitor"] = null;
    if (rivalDomain) {
      const theirs = await ahrefs("metrics", { ...base, target: rivalDomain }).catch(() => null);
      if (typeof theirs?.metrics?.org_keywords_1_3 === "number") {
        competitor = { domain: rivalDomain, top3: theirs.metrics.org_keywords_1_3 };
      }
    }
    return {
      country,
      top3: m.org_keywords_1_3 ?? 0,
      keywords: m.org_keywords ?? 0,
      traffic: Math.round(m.org_traffic ?? 0),
      competitor,
    };
  } catch (err) {
    console.error("[Scan] Google measurement failed:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}
