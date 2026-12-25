"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import CallLink from "@/components/CallLink";
import WhatsAppLink from "@/components/WhatsAppLink";
import { trackEvent } from "@/lib/events";
import { findLeaks, type Leak } from "@/lib/scan/findings";
import type { AiEngine, Part, PublicScan } from "@/lib/scan/types";
import "@/components/scan-report.css";
import "./scan.css";

const CHOICES = ["leads", "ads", "ai", "time"] as const;

/** Product names, the same in every language. */
const ENGINE_NAME: Record<AiEngine, string> = { chatgpt: "ChatGPT", perplexity: "Perplexity" };

/** The scan report. Updates itself until every topic is measured or has failed. */
export default function ScanReportView({ initial }: { initial: PublicScan }) {
  const t = useTranslations("oneScan.report");
  const locale = useLocale();
  const [scan, setScan] = useState(initial);
  const [choice, setChoice] = useState<string | null>(null);
  const [choiceSent, setChoiceSent] = useState(false);

  useEffect(() => {
    if (scan.done) return;
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/scan/${scan.id}`).catch(() => null);
      if (res?.ok) setScan(await res.json());
      else setScan((s) => ({ ...s })); // retry on the next tick
    }, 2000);
    return () => clearTimeout(timer);
  }, [scan]);

  useEffect(() => {
    if (scan.done) trackEvent("scan_completed");
  }, [scan.done]);

  const num = (n: number) => new Intl.NumberFormat(locale === "nl" ? "nl-NL" : "en-GB").format(n);
  const sec = (n: number) => new Intl.NumberFormat(locale === "nl" ? "nl-NL" : "en-GB", { maximumFractionDigits: 1 }).format(n);
  const leaks = findLeaks(scan);
  const aiAnswers = scan.ai.status === "ok" ? scan.ai.data.questions : [];

  // One line per problem.
  const leakText = (l: Leak) => {
    if (l.topic === "ai") {
      return l.competitor
        ? t("leak.aiCompetitor", { mentioned: l.mentioned, asked: l.asked, competitor: l.competitor })
        : t("leak.ai", { mentioned: l.mentioned, asked: l.asked });
    }
    if (l.topic === "google") {
      return l.competitor && l.competitorTop3 !== null
        ? t("leak.googleCompetitor", { top3: num(l.top3), competitor: l.competitor, competitorTop3: num(l.competitorTop3) })
        : t("leak.google", { top3: num(l.top3) });
    }
    return t("leak.speed", { seconds: sec(l.seconds) });
  };
  // The title is the main finding.
  const headline = (l: Leak) =>
    l.topic === "ai" ? t(l.mentioned === 0 ? "headline.ai" : "headline.aiFew") : t(`headline.${l.topic}`);

  // "No leaks" may only be said about what was actually measured.
  const measuredSomething = [scan.google, scan.ai, scan.speed].some((p) => p.status === "ok");
  const heading = !scan.done
    ? t("headingWaiting")
    : leaks.length
      ? headline(leaks[0])
      : measuredSomething
        ? t("headingNone")
        : t("headingNothing");

  const status = (part: Part<unknown>) =>
    part.status === "pending" ? <span className="osr__pill is-pending">{t("measuring")}</span>
    : part.status === "failed" ? <span className="osr__pill">{t("notMeasured")}</span>
    : null;

  const sendChoice = async (c: string) => {
    setChoice(c);
    const res = await fetch(`/api/scan/${scan.id}/challenge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: c }),
    }).catch(() => null);
    setChoiceSent(Boolean(res?.ok));
  };

  return (
    <div className="ab-wrap osr">
      <div className="osr__grid">
        <div>
          <p className="osr__for">{t("for")} <strong>{scan.domain}</strong></p>
          <h1>{heading}</h1>
          <p className="osr__note" aria-live="polite">{!scan.done ? t("waiting") : measuredSomething ? t("private") : t("nothingText")}</p>

          {leaks.length > 0 && (
            <section aria-labelledby="leaks-h" className="osr__first">
              <h2 id="leaks-h">{t("first")}</h2>
              <ol className="osr__leaks">
                {leaks.map((l) => (
                  <li key={l.topic}>{leakText(l)}</li>
                ))}
              </ol>
            </section>
          )}

          <div className="osr__topics">
            <section className="osr__topic" aria-labelledby="t-google">
              <h2 id="t-google">{t("google.title")} {status(scan.google)}</h2>
              {scan.google.status === "ok" && (
                <>
                  <p>{t("google.summary", { top3: num(scan.google.data.top3), keywords: num(scan.google.data.keywords) })}</p>
                  {scan.google.data.competitor && (
                    <div className="sr__versus" aria-hidden="true">
                      <span>{t("google.you")}</span>
                      <i className="is-you"><b style={{ width: `${Math.min(100, (scan.google.data.top3 / Math.max(1, scan.google.data.top3, scan.google.data.competitor.top3)) * 100)}%` }} /></i>
                      <em>{num(scan.google.data.top3)}</em>
                      <span>{scan.google.data.competitor.domain}</span>
                      <i><b style={{ width: `${Math.min(100, (scan.google.data.competitor.top3 / Math.max(1, scan.google.data.top3, scan.google.data.competitor.top3)) * 100)}%` }} /></i>
                      <em>{num(scan.google.data.competitor.top3)}</em>
                    </div>
                  )}
                  <p className="osr__source">{t("google.source", { country: scan.google.data.country })}</p>
                </>
              )}
              {scan.google.status === "failed" && <p>{t("notMeasuredText")}</p>}
            </section>

            <section className="osr__topic" aria-labelledby="t-ai">
              <h2 id="t-ai">{t("ai.title")} {status(scan.ai)}</h2>
              {scan.ai.status === "ok" && (
                <>
                  <p>{t("ai.summary", { mentioned: scan.ai.data.mentionedCount, asked: scan.ai.data.questions.length })}</p>
                  <ul className="osr__qs">
                    {[...new Set(aiAnswers.map((q) => q.question))].map((question) => (
                      <li key={question}>
                        <span className="osr__q">{question}</span>
                        {aiAnswers
                          .filter((q) => q.question === question)
                          .map((q) => (
                            <span className="osr__a" key={q.engine ?? "perplexity"}>
                              <span className="osr__engine">{ENGINE_NAME[q.engine ?? "perplexity"]}</span>
                              <span className={q.mentioned ? "osr__yes" : "osr__no"}>{q.mentioned ? t("ai.yes") : t("ai.no")}</span>
                              {q.named.length > 0 && <span>{t("ai.instead", { list: q.named.join(", ") })}</span>}
                            </span>
                          ))}
                      </li>
                    ))}
                  </ul>
                  <p className="osr__source">
                    {t("ai.source", {
                      engines: [...new Set(aiAnswers.map((q) => ENGINE_NAME[q.engine ?? "perplexity"]))].join(" & "),
                    })}
                  </p>
                </>
              )}
              {scan.ai.status === "failed" && <p>{t("notMeasuredText")}</p>}
            </section>

            <section className="osr__topic" aria-labelledby="t-speed">
              <h2 id="t-speed">{t("speed.title")} {status(scan.speed)}</h2>
              {scan.speed.status === "ok" && (
                <>
                  <p>{t("speed.text", { seconds: sec(Math.round(scan.speed.data.lcpMs / 100) / 10) })}</p>
                  <p className="osr__source">{t("speed.source")}</p>
                </>
              )}
              {scan.speed.status === "failed" && <p>{t("notMeasuredText")}</p>}
            </section>
          </div>
        </div>

        <aside className="osr__aside">
          <div className="osr__next">
            <h2>{t("next.heading")}</h2>
            <p>{t("next.text")}</p>
            <CallLink place="scan-report" className="ab-btn ab-btn--primary">{t("next.call")}</CallLink>
            <WhatsAppLink place="scan-report" className="ab-btn ab-btn--ghost ab-btn--wa" label={t("next.whatsapp")}
              message={t("next.whatsappMessage", { domain: scan.domain })}>
              {t("next.whatsapp")}
            </WhatsAppLink>
          </div>
          {scan.submitted && (
            <div className="osr__challenge">
              <p className="osr__q" id="challenge-q">{t("challenge.question")}</p>
              <p className="osr__opt">{t("challenge.optional")}</p>
              <div className="osr__chips" role="group" aria-labelledby="challenge-q">
                {CHOICES.map((c) => (
                  <button key={c} type="button" aria-pressed={choice === c} disabled={choiceSent} onClick={() => sendChoice(c)}>
                    {t(`challenge.options.${c}`)}
                  </button>
                ))}
              </div>
              {choiceSent && <p className="osr__opt" role="status" style={{ marginTop: 10 }}>{t("challenge.thanks")}</p>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
