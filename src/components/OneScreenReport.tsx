import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LogoMark from "./LogoMark";
import { MonoNumbers } from "./MonoNumbers";
import "./scan-report.css";

// Example figures. They match the numbers in messages → reportOneScreen (google, ai, mobile).
const YOU = 4;
const COMPETITOR = 31;
const AI_QUESTIONS = 5;
const AI_YOU = 0;
const AI_COMPETITOR = 4;
const LOAD_SECONDS = 4.8;
const GOOD_SECONDS = 2.5;
const METER_MAX = 6;

/**
 * Example result of the free scan, styled as a printed report page: evidence per topic, no score.
 * Only the Google finding is fully readable; AI answers and mobile are blurred behind a link to the scan
 * (the curiosity gap is what gets a visitor to type their site). On the homepage it "runs" once: the address types in, a progress line runs, then each finding
 * appears with its bars, dots and meter (CSS only, see home.css → "Hero report animation").
 * All words stay in the HTML; the visuals are decoration (aria-hidden). Reduced motion shows the end state.
 */
export default function OneScreenReport() {
  const t = useTranslations("reportOneScreen");
  const locale = useLocale();
  const seconds = (n: number) => `${n.toLocaleString(locale === "nl" ? "nl-NL" : "en-GB")} s`;
  const pct = (n: number, max: number) => `${(n / max) * 100}%`;

  return (
    <section className="sr sr--sheet sr--animated" aria-label={t("aria")}>
      <div className="sr__head">
        <LogoMark size={28} />
        <div>
          <p className="sr__doc">{t("for")}</p>
          <p className="sr__domain"><span id="hero-report-domain">{t("domain")}</span></p>
          <p className="sr__meta">{t("date")}</p>
        </div>
        <span className="sr__example">{t("example")}</span>
      </div>
      <span className="sr__progress" aria-hidden="true" />

      {/* Example text, so no real headings: they would mix with the page outline */}
      <p className="sr__title">{t("heading")}</p>

      <div className="sr__finding">
        <p className="sr__topic">
          {t("google.title")} <span className="sr__tag">{t("first")}</span>
        </p>
        <p><MonoNumbers text={t("google.text")} /></p>
        <div className="sr__versus" aria-hidden="true">
          <span>{t("you")}</span>
          <i className="is-you"><b style={{ "--w": pct(YOU, COMPETITOR) } as CSSProperties} /></i>
          <em>{YOU}</em>
          <span>{t("competitor")}</span>
          <i><b style={{ "--w": "100%" } as CSSProperties} /></i>
          <em>{COMPETITOR}</em>
        </div>
      </div>

      {/* The rest of the report is a teaser: visible enough to want it, blurred until you scan your own site. */}
      <div className="sr__locked">
      <div className="sr__finding" aria-hidden="true">
        <p className="sr__topic">{t("ai.title")}</p>
        <p><MonoNumbers text={t("ai.text")} /></p>
        <div className="sr__dots" aria-hidden="true">
          <span>{t("you")}</span>
          <span className="sr__dots-row">
            {Array.from({ length: AI_QUESTIONS }, (_, i) => (
              <i key={i} className={i < AI_YOU ? "is-on" : "is-you-off"} />
            ))}
          </span>
          <span>{t("competitor")}</span>
          <span className="sr__dots-row">
            {Array.from({ length: AI_QUESTIONS }, (_, i) => (
              <i key={i} className={i < AI_COMPETITOR ? "is-on" : undefined} />
            ))}
          </span>
        </div>
      </div>

      <div className="sr__finding" aria-hidden="true">
        <p className="sr__topic">{t("mobile.title")}</p>
        <p><MonoNumbers text={t("mobile.text")} /></p>
        <div className="sr__meter" aria-hidden="true">
          <i>
            <b style={{ "--w": pct(LOAD_SECONDS, METER_MAX) } as CSSProperties} />
            <span className="sr__mark" style={{ left: pct(GOOD_SECONDS, METER_MAX) }}>{seconds(GOOD_SECONDS)}</span>
          </i>
        </div>
      </div>
      <Link href="/assessment" className="sr__unlock">
        {t("locked")} <span aria-hidden="true">→</span>
      </Link>
      </div>
    </section>
  );
}
