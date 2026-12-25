import type { PublicScan } from "./types";

/*
 * The leaks, in plain words, from what was measured. No overall score: each topic
 * stands on its own evidence. A topic that was not measured never becomes a leak.
 * Pure function, used by the report page and by the lead email.
 */
export type Leak =
  | { topic: "ai"; severity: number; mentioned: number; asked: number; competitor: string | null }
  | { topic: "google"; severity: number; top3: number; competitor: string | null; competitorTop3: number | null }
  | { topic: "speed"; severity: number; seconds: number };

/** Mobile pages should show their main content within 2.5 seconds (Google's "good" threshold). */
export const GOOD_LCP_MS = 2500;

export function findLeaks(scan: PublicScan): Leak[] {
  const leaks: Leak[] = [];

  if (scan.ai.status === "ok") {
    const { mentionedCount, questions, topCompetitor } = scan.ai.data;
    const share = mentionedCount / questions.length;
    const severity = share === 0 ? 3 : share < 0.5 ? 2 : 0;
    if (severity) {
      leaks.push({ topic: "ai", severity, mentioned: mentionedCount, asked: questions.length, competitor: topCompetitor?.domain ?? null });
    }
  }

  if (scan.google.status === "ok") {
    const { top3, competitor } = scan.google.data;
    let severity = 0;
    if (top3 < 5) severity = 3;
    else if (competitor && competitor.top3 >= top3 * 2) severity = 2;
    if (severity) {
      leaks.push({ topic: "google", severity, top3, competitor: competitor?.domain ?? null, competitorTop3: competitor?.top3 ?? null });
    }
  }

  if (scan.speed.status === "ok") {
    const { lcpMs } = scan.speed.data;
    const severity = lcpMs > 4000 ? 3 : lcpMs > GOOD_LCP_MS ? 1 : 0;
    if (severity) leaks.push({ topic: "speed", severity, seconds: Math.round(lcpMs / 100) / 10 });
  }

  // Equal severity: findability in AI first, then Google, then speed (the order we fix them in).
  const order = { ai: 0, google: 1, speed: 2 };
  return leaks.sort((a, b) => b.severity - a.severity || order[a.topic] - order[b.topic]).slice(0, 3);
}
