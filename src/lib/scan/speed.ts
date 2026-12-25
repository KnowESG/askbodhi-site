import type { SpeedData } from "./types";

/** Google PageSpeed Insights, mobile. PAGESPEED_API_KEY raises the quota; it also works without. */
export async function measureSpeed(url: string): Promise<SpeedData | null> {
  try {
    const params = new URLSearchParams({ url, strategy: "mobile", category: "performance" });
    if (process.env.PAGESPEED_API_KEY) params.set("key", process.env.PAGESPEED_API_KEY);
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
      signal: AbortSignal.timeout(50000),
    });
    if (!res.ok) return null;
    const lighthouse = (await res.json()).lighthouseResult;
    const lcp = lighthouse?.audits?.["largest-contentful-paint"]?.numericValue;
    const score = lighthouse?.categories?.performance?.score;
    if (typeof lcp !== "number" || typeof score !== "number") return null;
    return { lcpMs: Math.round(lcp), score: Math.round(score * 100) };
  } catch {
    return null;
  }
}
