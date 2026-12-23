import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { kv } from '@/lib/kv';

/* ═══════════════════════════════════════════════════════════════════
   /api/scan — Real-data diagnostic endpoint for AskBodhi Assessment

   Calls three APIs in parallel:
   1. Ahrefs v3  → Domain Rating, Organic Keywords, Traffic, Competitors
   2. PageSpeed  → Performance score, Core Web Vitals (free, no auth)
   3. Perplexity → AI Visibility check (is this brand mentioned by AI?)

   Limits (shared across all server instances through Upstash; per
   instance only when the store is not configured):
   - 1 scan per visitor (hashed IP) per 5 minutes
   - SCAN_DAILY_LIMIT_PER_VISITOR scans per visitor per day (default 5)
   - SCAN_MONTHLY_CAP paid scans per calendar month for all visitors
     together (default 300), to cap the Ahrefs and Perplexity bill
   Cached: same domain → same results for 24h (cached results are free)
   ═══════════════════════════════════════════════════════════════════ */

// ─── Limits & cache ───────────────────────────────────────────
const rateLimitMap = new Map<string, number>(); // fallback when Upstash is not configured
const RATE_LIMIT_MS = 5 * 60 * 1000; // 5 minutes
const DAILY_LIMIT = Number(process.env.SCAN_DAILY_LIMIT_PER_VISITOR) || 5;
const MONTHLY_CAP = Number(process.env.SCAN_MONTHLY_CAP) || 300;

/** No raw IP addresses are stored, only a salted hash. */
function visitorKey(ip: string) {
  return createHash('sha256').update(`${process.env.SCAN_HASH_SALT || 'askbodhi'}:${ip}`).digest('hex').slice(0, 32);
}

type LimitResult = 'ok' | 'visitor';

async function checkLimits(ip: string): Promise<LimitResult> {
  const id = visitorKey(ip);
  // SET NX with expiry: succeeds only if this visitor has not scanned in the last 5 minutes.
  const recent = await kv<string>(['SET', `scan:recent:${id}`, '1', 'PX', RATE_LIMIT_MS, 'NX']);
  if (recent === null) {
    const stored = await kv<number>(['EXISTS', `scan:recent:${id}`]);
    if (stored === null) {
      // Store not configured or down: per-instance fallback.
      const last = rateLimitMap.get(id) ?? 0;
      if (Date.now() - last < RATE_LIMIT_MS) return 'visitor';
      rateLimitMap.set(id, Date.now());
      return 'ok';
    }
    return 'visitor';
  }
  const day = new Date().toISOString().slice(0, 10);
  const daily = await kv<number>(['INCR', `scan:day:${day}:${id}`]);
  if (daily === 1) await kv(['EXPIRE', `scan:day:${day}:${id}`, 2 * 24 * 60 * 60]);
  if (daily !== null && daily > DAILY_LIMIT) return 'visitor';
  return 'ok';
}

/** Counts one paid scan against the monthly cap. Returns false when the cap is reached. */
async function takeBudget(): Promise<boolean> {
  const month = new Date().toISOString().slice(0, 7);
  const used = await kv<number>(['INCR', `scan:month:${month}`]);
  if (used === 1) await kv(['EXPIRE', `scan:month:${month}`, 40 * 24 * 60 * 60]);
  return used === null || used <= MONTHLY_CAP;
}

const domainCache = new Map<string, { data: ScanResponse; ts: number }>();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// ─── Types ─────────────────────────────────────────────────────
/** null means the lookup failed. Never report that as 0. */
interface AhrefsMetrics {
  domainRating: number | null;
  organicKeywords: number | null;
  monthlyTraffic: number | null;
  backlinks: number | null;
}

interface AhrefsCompetitor {
  domain: string;
  dr: number;
  commonKeywords: number;
}

interface PageSpeedResult {
  performanceScore: number;
  lcp: number;       // Largest Contentful Paint (ms)
  cls: number;       // Cumulative Layout Shift
  fcp: number;       // First Contentful Paint (ms)
  speedIndex: number;
}

interface AiVisibilityResult {
  mentioned: boolean;
  context: string;       // snippet of what the AI said
  citations: string[];   // URLs cited alongside the brand
}

interface ScanResponse {
  domain: string;
  ahrefs: AhrefsMetrics | null;
  competitors: AhrefsCompetitor[];
  pageSpeed: PageSpeedResult | null;
  aiVisibility: AiVisibilityResult | null;
  scannedAt: string;
  errors: string[];      // transparent about what failed
}

// ─── Helpers ───────────────────────────────────────────────────
function cleanDomain(input: string): string {
  let d = input.trim().toLowerCase();
  d = d.replace(/^https?:\/\//, '');
  d = d.replace(/^www\./, '');
  d = d.split('/')[0];
  d = d.split(':')[0];
  return d;
}

function ensureUrl(input: string): string {
  let url = input.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return url;
}

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

// ─── Ahrefs API v3 ────────────────────────────────────────────
async function fetchAhrefs(domain: string): Promise<{
  metrics: AhrefsMetrics | null;
  competitors: AhrefsCompetitor[];
  error?: string;
}> {
  const token = process.env.AHREFS_API_TOKEN;
  if (!token) return { metrics: null, competitors: [], error: 'AHREFS_API_TOKEN not configured' };

  const baseUrl = 'https://api.ahrefs.com/v3/site-explorer';
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
  const date = todayStr();

  try {
    const [drRes, metricsRes, blRes, compRes] = await Promise.allSettled([
      fetch(
        `${baseUrl}/domain-rating?` +
          new URLSearchParams({ target: domain, date }).toString(),
        { headers, signal: AbortSignal.timeout(10000) }
      ),
      fetch(
        `${baseUrl}/metrics?` +
          new URLSearchParams({
            target: domain,
            date,
            mode: 'subdomains',
          }).toString(),
        { headers, signal: AbortSignal.timeout(10000) }
      ),
      fetch(
        `${baseUrl}/backlinks-stats?` +
          new URLSearchParams({
            target: domain,
            date,
            mode: 'subdomains',
          }).toString(),
        { headers, signal: AbortSignal.timeout(10000) }
      ),
      fetch(
        `${baseUrl}/organic-competitors?` +
          new URLSearchParams({
            target: domain,
            date,
            mode: 'subdomains',
            select: 'competitor_domain,domain_rating,keywords_common',
            country: 'us',
            limit: '5',
          }).toString(),
        { headers, signal: AbortSignal.timeout(10000) }
      ),
    ]);

    let domainRating: number | null = null;
    if (drRes.status === 'fulfilled' && drRes.value.ok) {
      const drData = await drRes.value.json();
      domainRating = drData.domain_rating?.domain_rating ?? null;
    }

    let organicKeywords: number | null = null;
    let monthlyTraffic: number | null = null;
    if (metricsRes.status === 'fulfilled' && metricsRes.value.ok) {
      const mData = await metricsRes.value.json();
      organicKeywords = mData.metrics?.org_keywords ?? null;
      monthlyTraffic = typeof mData.metrics?.org_traffic === 'number' ? Math.round(mData.metrics.org_traffic) : null;
    }

    let backlinks: number | null = null;
    if (blRes.status === 'fulfilled' && blRes.value.ok) {
      const blData = await blRes.value.json();
      backlinks = blData.metrics?.live ?? null;
    }

    const competitors: AhrefsCompetitor[] = [];
    if (compRes.status === 'fulfilled' && compRes.value.ok) {
      const cData = await compRes.value.json();
      const rows = cData.competitors ?? [];
      for (const row of rows.slice(0, 5)) {
        competitors.push({
          domain: row.competitor_domain ?? 'unknown',
          dr: row.domain_rating ?? 0,
          commonKeywords: row.keywords_common ?? 0,
        });
      }
    }

    return {
      metrics: { domainRating, organicKeywords, monthlyTraffic, backlinks },
      competitors,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Ahrefs] Failed:', msg);
    return { metrics: null, competitors: [], error: `Ahrefs: ${msg}` };
  }
}

// ─── Google PageSpeed Insights ─────────────────────────────────
async function fetchPageSpeed(url: string): Promise<{
  result: PageSpeedResult | null;
  error?: string;
}> {
  try {
    const apiKey = process.env.PAGESPEED_API_KEY;
    const params = new URLSearchParams({
      url,
      strategy: 'mobile',
      category: 'performance',
    });
    if (apiKey) params.set('key', apiKey);

    const res = await fetch(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
      { signal: AbortSignal.timeout(30000) }
    );

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      const errMsg = `PageSpeed returned ${res.status}`;
      try {
        const errJson = JSON.parse(errBody);
        const googleMsg = errJson.error?.message || '';
        if (googleMsg.includes('Quota')) {
          return { result: null, error: 'PageSpeed: API key required (quota exceeded). Add PAGESPEED_API_KEY to env vars.' };
        }
        return { result: null, error: `${errMsg}: ${googleMsg.slice(0, 100)}` };
      } catch {
        return { result: null, error: errMsg };
      }
    }

    const data = await res.json();
    const lighthouse = data.lighthouseResult;
    if (!lighthouse) return { result: null, error: 'PageSpeed: No Lighthouse data in response' };

    const audits = lighthouse.audits ?? {};

    return {
      result: {
        performanceScore: Math.round((lighthouse.categories?.performance?.score ?? 0) * 100),
        lcp: Math.round(audits['largest-contentful-paint']?.numericValue ?? 0),
        cls: parseFloat((audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3)),
        fcp: Math.round(audits['first-contentful-paint']?.numericValue ?? 0),
        speedIndex: Math.round(audits['speed-index']?.numericValue ?? 0),
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[PageSpeed] Failed:', msg);
    return { result: null, error: `PageSpeed: ${msg}` };
  }
}

// ─── Perplexity Sonar — AI Visibility Check ────────────────────
async function fetchAiVisibility(
  domain: string,
  companyName?: string
): Promise<{
  result: AiVisibilityResult | null;
  error?: string;
}> {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) return { result: null, error: 'PERPLEXITY_API_KEY not configured' };

  try {
    const query = companyName
      ? `What do you know about ${companyName} (${domain})? Is it a reputable company in its industry?`
      : `What do you know about the company at ${domain}? What does it do and is it well-known in its industry?`;

    const res = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar',
        messages: [
          {
            role: 'system',
            content:
              'You are a research assistant. Give a brief, factual answer about this company. If you cannot find information, say so clearly. Keep your answer under 100 words.',
          },
          { role: 'user', content: query },
        ],
        max_tokens: 200,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      const errMsg = `Perplexity returned ${res.status}`;
      try {
        const errJson = JSON.parse(errBody);
        return { result: null, error: `${errMsg}: ${errJson.error?.message || errJson.detail || errBody.slice(0, 100)}` };
      } catch {
        return { result: null, error: `${errMsg}: ${errBody.slice(0, 100)}` };
      }
    }

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const citations: string[] = data.citations ?? [];

    const lowerContent = content.toLowerCase();
    const domainLower = domain.toLowerCase();
    const companyLower = (companyName ?? domain).toLowerCase();

    const mentioned =
      !lowerContent.includes('i could not find') &&
      !lowerContent.includes('no information') &&
      !lowerContent.includes('i don\'t have') &&
      !lowerContent.includes('unable to find') &&
      (lowerContent.includes(domainLower) || lowerContent.includes(companyLower));

    return {
      result: {
        mentioned,
        context: content.slice(0, 300),
        citations: citations.slice(0, 5),
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Perplexity] Failed:', msg);
    return { result: null, error: `Perplexity: ${msg}` };
  }
}

// ─── Main Handler ──────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawDomain = body.domain || body.website || '';
    const companyName = body.companyName || '';

    if (!rawDomain) {
      return NextResponse.json(
        { error: 'Missing domain' },
        { status: 400 }
      );
    }

    const domain = cleanDomain(rawDomain);
    const fullUrl = ensureUrl(rawDomain);

    // ── Rate limiting ──
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    if ((await checkLimits(clientIp)) !== 'ok') {
      return NextResponse.json(
        { error: 'Rate limited. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    // ── Cache check (cached results cost nothing) ──
    const cached = domainCache.get(domain);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return NextResponse.json(cached.data);
    }

    // ── Monthly budget for paid lookups ──
    if (!(await takeBudget())) {
      console.warn('[Scan] Monthly scan cap reached');
      return NextResponse.json(
        { error: 'Scan temporarily unavailable.' },
        { status: 503 }
      );
    }

    // ── Fire all three APIs in parallel ──
    const [ahrefsResult, pageSpeedResult, aiVisResult] = await Promise.allSettled([
      fetchAhrefs(domain),
      fetchPageSpeed(fullUrl),
      fetchAiVisibility(domain, companyName),
    ]);

    // ── Assemble response ──
    const errors: string[] = [];

    const ahrefsData = ahrefsResult.status === 'fulfilled' ? ahrefsResult.value : null;
    const ahrefs = ahrefsData?.metrics ?? null;
    if (!ahrefs) {
      errors.push(ahrefsData?.error || 'Domain metrics temporarily unavailable');
    }
    const competitors = ahrefsData?.competitors ?? [];

    const psData = pageSpeedResult.status === 'fulfilled' ? pageSpeedResult.value : null;
    const pageSpeed = psData?.result ?? null;
    if (!pageSpeed) {
      errors.push(psData?.error || 'PageSpeed analysis failed');
    }

    const aiData = aiVisResult.status === 'fulfilled' ? aiVisResult.value : null;
    const aiVisibility = aiData?.result ?? null;
    if (!aiVisibility) {
      errors.push(aiData?.error || 'AI visibility check failed');
    }

    const response: ScanResponse = {
      domain,
      ahrefs,
      competitors,
      pageSpeed,
      aiVisibility,
      scannedAt: new Date().toISOString(),
      errors,
    };

    // ── Cache result (only if at least one API succeeded) ──
    if (ahrefs || pageSpeed || aiVisibility) {
      domainCache.set(domain, { data: response, ts: Date.now() });
    }

    return NextResponse.json(response);
  } catch (err) {
    console.error('[Scan] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Scan failed. Please try again.' },
      { status: 500 }
    );
  }
}
