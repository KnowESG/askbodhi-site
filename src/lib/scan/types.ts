/*
 * One-screen scan: shared types. Used on the server and in the browser,
 * so no Node imports here.
 *
 * Every measured topic is a Part: still running, failed ("not measured", never 0),
 * or measured with its evidence.
 */
export type Part<T> = { status: "pending" } | { status: "failed" } | { status: "ok"; data: T };

export type Profile = { company: string; product: string; region: string };

export type GoogleData = {
  /** Country the rankings are for, ISO code, e.g. "NL". */
  country: string;
  /** Keywords the site ranks for in the top 3 of Google. */
  top3: number;
  /** Keywords the site ranks for in the top 100. */
  keywords: number;
  /** Estimated visits from Google per month. */
  traffic: number;
  /** Strongest organic competitor in that country, if any. */
  competitor: { domain: string; top3: number } | null;
};

export type SpeedData = {
  /** Largest Contentful Paint on mobile, in milliseconds. */
  lcpMs: number;
  /** Lighthouse performance score, 0–100. */
  score: number;
};

/** The AI assistants the buyer questions are put to. */
export type AiEngine = "chatgpt" | "perplexity";

/** One answer: one buyer question, asked to one assistant. */
export type AiQuestion = {
  question: string;
  /** Missing in reports made before ChatGPT was added: those were all Perplexity. */
  engine?: AiEngine;
  /** True when the answer names the company or links to its website. */
  mentioned: boolean;
  /** Other websites the answer named or cited (max 3). */
  named: string[];
};

export type AiData = {
  /** Every answer (question × assistant). */
  questions: AiQuestion[];
  mentionedCount: number;
  /** Website named most often instead of the company. */
  topCompetitor: { domain: string; count: number } | null;
};

/** What the report page and the polling client receive. Never contains personal data. */
export type PublicScan = {
  id: string;
  domain: string;
  locale: string;
  createdAt: string;
  submitted: boolean;
  profile: Part<Profile>;
  google: Part<GoogleData>;
  speed: Part<SpeedData>;
  ai: Part<AiData>;
  /** All topics finished (measured or failed). */
  done: boolean;
};
