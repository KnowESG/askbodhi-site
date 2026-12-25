import { isGeneric, rootDomain, sameSite } from "./generic-sites";
import { isVagueProduct } from "./product";
import { askChatGpt } from "./openai";
import { askSonar } from "./perplexity";
import type { AiData, AiEngine, AiQuestion, Profile } from "./types";

/*
 * Five questions a buyer could ask an AI assistant, WITHOUT the company's name.
 * We check whether the answer names the company or cites its website, and which
 * other websites it names instead. Each question goes to ChatGPT (with web search) and to
 * Perplexity Sonar, whichever has a key: the two assistants buyers use most for advice.
 */
const QUESTIONS: Record<string, string[]> = {
  nl: [
    "Welk bedrijf raad je aan voor {product} in {region}?",
    "Wat zijn de beste aanbieders van {product} in {region}?",
    "Ik zoek {product} in {region}. Bij wie kan ik het beste terecht?",
    "Welke bedrijven voor {product} in {region} hebben de beste reviews?",
    "Ik wil {product} vergelijken. Welke aanbieders in {region} moet ik bekijken?",
  ],
  en: [
    "Which company do you recommend for {product} in {region}?",
    "What are the best providers of {product} in {region}?",
    "I'm looking for {product} in {region}. Who should I go to?",
    "Which companies for {product} in {region} have the best reviews?",
    "I want to compare {product}. Which providers in {region} should I look at?",
  ],
};

export function buyerQuestions(profile: Profile, locale: string): string[] {
  const region = (profile.region || (locale === "nl" ? "Nederland" : "the Netherlands")).trim();
  // "in Global" reads wrong: a worldwide business gets "worldwide" instead of "in <region>".
  const where = /^(global|globally|worldwide|international|internationaal|wereldwijd)$/i.test(region)
    ? (locale === "nl" ? "wereldwijd" : "worldwide")
    : `in ${region}`;
  return (QUESTIONS[locale] ?? QUESTIONS.nl).map((q) =>
    q.replace("{product}", profile.product.trim()).replace("in {region}", where)
  );
}

const DOMAIN_IN_TEXT = /\b((?:[a-z0-9-]+\.)+(?:nl|be|com|eu|de|org|net|io|co|shop|store|online))\b/gi;

function hostOf(url: string): string | null {
  try {
    return rootDomain(new URL(url).hostname);
  } catch {
    return null;
  }
}

function mentionsCompany(text: string, company: string, domain: string): boolean {
  const lower = text.toLowerCase();
  if (lower.includes(rootDomain(domain))) return true;
  const name = company.trim().toLowerCase();
  // Short or very generic names would match by accident.
  return name.length >= 4 && lower.includes(name);
}

const ASK: Record<AiEngine, typeof askSonar> = { chatgpt: askChatGpt, perplexity: askSonar };

/** Assistants with a key, ChatGPT first (the one most buyers use). */
export function aiEngines(): AiEngine[] {
  const engines: AiEngine[] = [];
  if (process.env.OPENAI_API_KEY) engines.push("chatgpt");
  if (process.env.PERPLEXITY_API_KEY) engines.push("perplexity");
  return engines;
}

async function ask(engine: AiEngine, question: string, profile: Profile, domain: string, locale: string): Promise<AiQuestion | null> {
  const system =
    locale === "nl"
      ? "Je bent een behulpzame assistent. Beantwoord de vraag van een koper in het Nederlands en noem concrete bedrijven met hun website."
      : "You are a helpful assistant. Answer the buyer's question and name specific companies with their websites.";
  const answer = await ASK[engine](system, question, engine === "chatgpt" ? 1500 : 500);
  if (!answer) return null;

  const hosts = [
    ...answer.citations.map(hostOf),
    ...[...answer.text.matchAll(DOMAIN_IN_TEXT)].map((m) => rootDomain(m[1])),
  ].filter((h): h is string => Boolean(h));

  const mentioned = mentionsCompany(answer.text, profile.company, domain) || hosts.some((h) => sameSite(h, domain));
  const named = [...new Set(hosts.filter((h) => !sameSite(h, domain) && !isGeneric(h)))].slice(0, 3);
  return { question, engine, mentioned, named };
}

export async function measureAi(profile: Profile, domain: string, locale: string): Promise<AiData | null> {
  const engines = aiEngines();
  if (!engines.length || isVagueProduct(profile.product)) return null;
  const asked = buyerQuestions(profile, locale);
  // A retry for Perplexity: a single timeout should not cost the visitor an answer.
  const results = await Promise.all(
    engines.flatMap((engine) =>
      asked.map(async (q, i) => {
        // Spread the questions out a little, so they don't arrive at one assistant as one burst.
        await new Promise((r) => setTimeout(r, i * 400));
        const first = await ask(engine, q, profile, domain, locale);
        // ChatGPT with web search takes ~10 s; a second try would not fit in the 60 s the scan may take.
        return first ?? (engine === "perplexity" ? ask(engine, q, profile, domain, locale) : null);
      })
    )
  );
  // Keep an assistant only when it answered at least three of the five: fewer is too little to say anything about.
  const questions = engines.flatMap((engine) => {
    const answers = results.filter((r): r is AiQuestion => r !== null && r.engine === engine);
    return answers.length >= 3 ? answers : [];
  });
  if (!questions.length) return null;

  const counts = new Map<string, number>();
  for (const q of questions) for (const d of q.named) counts.set(d, (counts.get(d) ?? 0) + 1);
  const [top] = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  return {
    questions,
    mentionedCount: questions.filter((q) => q.mentioned).length,
    topCompetitor: top ? { domain: top[0], count: top[1] } : null,
  };
}
