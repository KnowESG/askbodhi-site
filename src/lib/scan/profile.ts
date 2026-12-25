import { fetchSite } from "./fetch-site";
import { askChatGpt } from "./openai";
import { askSonar } from "./perplexity";
import { isVagueProduct } from "./product";
import type { Profile } from "./types";

/*
 * Pre-fills company, product and region from the visitor's homepage, with ChatGPT and Perplexity. The visitor
 * checks and edits them before the AI questions are asked, so a rough guess is fine.
 */
function meta(html: string, name: string): string {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] ?? "";
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? "");
}

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ").trim();
}

function tagText(html: string, tag: string) {
  return decode((html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"))?.[1] ?? "").replace(/<[^>]+>/g, " "));
}

function guessRegion(domain: string, locale: string): string {
  const nl = locale === "nl";
  if (domain.endsWith(".be")) return nl ? "België" : "Belgium";
  if (domain.endsWith(".de")) return nl ? "Duitsland" : "Germany";
  return nl ? "Nederland" : "the Netherlands";
}

function heuristic(html: string, domain: string, locale: string): Profile {
  const site = meta(html, "og:site_name");
  const title = tagText(html, "title");
  const company = (site || title.split(/\s[|\-–—:]\s/)[0] || domain.split(".")[0]).slice(0, 60);
  const description = meta(html, "description") || meta(html, "og:description") || tagText(html, "h1");
  const product = description.split(/[.!?]/)[0].slice(0, 80);
  return { company, product, region: guessRegion(domain, locale) };
}

/** Bot-protection pages (Cloudflare and similar) say nothing about the company. */
function isChallenge(html: string): boolean {
  const title = tagText(html, "title").toLowerCase();
  return (
    /just a moment|attention required|checking your browser|access denied|please wait|ddos protection/.test(title) ||
    /challenge-platform|cf-browser-verification|cf_chl_/i.test(html)
  );
}

export async function detectProfile(url: string, domain: string, locale: string): Promise<Profile> {
  const page = await fetchSite(url);
  const raw = page?.html ?? "";
  const html = raw && !isChallenge(raw) ? raw : "";
  const fallback = heuristic(html, domain, locale);

  const language = locale === "nl" ? "Dutch" : "English";
  // When the homepage can't be read (blocked or down), the AI looks the company up by its domain instead.
  const snippet = html
    ? [
        `Domain: ${domain}`,
        `Title: ${tagText(html, "title")}`,
        `Description: ${meta(html, "description") || meta(html, "og:description")}`,
        `Heading: ${tagText(html, "h1")}`,
      ].join("\n").slice(0, 1500)
    : `Domain: ${domain}\n(The homepage could not be read. Look the company up on the web by this domain.)`;

  const system = "You extract facts about a company from its homepage. Reply with JSON only, no other text.";
  const prompt =
    `From this homepage, return {"company": "...", "product": "...", "region": "..."} in ${language}.\n` +
    `company: the company's name. product: what buyers would search for, 2 to 5 words, as a plural or ` +
    `category noun that fits "the best providers of ___" (for example "zonnepanelen", "accounting software"). ` +
    `region: the city, region or country it mainly serves.\n\n${snippet}`;

  // Both assistants at once; for each field the first usable answer wins (ChatGPT, then Perplexity, then the page itself).
  // ChatGPT only searches the web when the homepage could not be read: otherwise the snippet is enough and it stays fast.
  const answers = await Promise.all([
    askChatGpt(system, prompt, html ? 300 : 1500, !html).then(parse),
    askSonar(system, prompt, 150).then(parse),
  ]);
  const pick = (field: keyof Profile, ok: (v: string) => boolean = Boolean) =>
    answers.map((a) => a?.[field] ?? "").find(ok) || fallback[field];
  return {
    company: pick("company"),
    product: pick("product", (v) => Boolean(v) && !isVagueProduct(v)),
    region: pick("region"),
  };
}

function parse(answer: { text: string } | null): Partial<Profile> | null {
  try {
    const json = JSON.parse(answer?.text.match(/\{[\s\S]*\}/)?.[0] ?? "");
    const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    return { company: clean(json.company, 60), product: clean(json.product, 60), region: clean(json.region, 60) };
  } catch {
    return null;
  }
}
