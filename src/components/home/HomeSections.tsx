import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import CallLink from "@/components/CallLink";
import { MonoNumbers } from "@/components/MonoNumbers";
import OneScreenReport from "@/components/OneScreenReport";
import WebsiteForm from "@/components/WebsiteForm";
import HeroDomainSync from "@/components/HeroDomainSync";
import WhatsAppLink from "@/components/WhatsAppLink";
import { WHATSAPP_NUMBER } from "@/lib/contact";
import { CLIENTS } from "@/content/clients";
import "./home.css";

/*
 * Homepage: seven sections, each with its own layout so the page reads like a firm,
 * not a template. Server components only: every word is in the HTML that Google and
 * AI crawlers receive. Copy lives in messages/*.json → home.
 *
 *   1 Hero            text + report sheet
 *   2 Problems        three columns divided by lines, one restrained illustration each
 *   3 What we do      three short cards that point to the sections below
 *   3b Getting found  four parts, what we measure with, a link to the scan (#vindbaar)
 *   4 AI colleague    five jobs + approval diagram; then the mid-page call
 *   4b Custom work    what we build, two real examples, a call (#maatwerk)
 *   5 Results         the one dark band: two figures and three one-line stories
 *   6 Working         timeline + the only price on the page (besides the FAQ answer)
 *   7 FAQ + final call
 *
 * Copy rule: say each thing once. Heading = message; at most one short sentence under it.
 */

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* ---------------- 1 Hero ---------------- */

export async function Hero({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.hero" });
  const trust = t.raw("trust") as string[];
  const scanForm = await getTranslations({ locale, namespace: "scanForm" });
  return (
    <section className="ab-hero" aria-labelledby="hero-title">
      <div className="ab-wrap ab-hero__inner">
        <div className="ab-hero__text">
          <p className="ab-eyebrow">{t("label")}</p>
          <h1 id="hero-title">{t("title")}</h1>
          <p className="ab-hero__sub">{t("sub")}</p>
          <WebsiteForm locale={locale} />
          {/* Directly under the scan: why it's safe to start. The call is the quiet alternative, last. */}
          <ul className="ab-trust">
            {trust.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <CallLink place="hero" className="ab-site__call">{scanForm("call")}</CallLink>
          <HeroDomainSync />
        </div>
        <div className="ab-hero__report">
          <OneScreenReport />
        </div>
      </div>
    </section>
  );
}

/* ---------------- 2 Problems ---------------- */

// 25 of ~700 visitors showed buying intent (client data, publishing group, 2026)
const BUYER_SHARE = `${(25 / 700) * 100}%`;

export async function Problems({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.problems" });
  const rivals = t.raw("one.rivals") as Array<[string, string]>;
  const tasks = t.raw("three.tasks") as Array<[string, string]>;

  return (
    <section id="problems" className="hp-section hp-problems" aria-labelledby="problems-title">
      <div className="ab-wrap">
        <h2 id="problems-title" className="hp-h2">{t("title")}</h2>

        <ol className="hp-cols hp-problems__list">
          <li>
            <span className="hp-num" aria-hidden="true">1</span>
            <h3>{t("one.title")}</h3>
            <p className="hp-text">{t("one.text")}</p>
            <figure className="hp-fig">
              <p className="hp-fig__query">{t("one.query")}</p>
              <ul>
                {rivals.map(([name, place]) => (
                  <li key={name}>{name} <span>{place}</span></li>
                ))}
              </ul>
              <p className="hp-fig__divider">{t("one.divider")}</p>
              <p className="hp-fig__row is-loss">{t("one.you")} <span><MonoNumbers text={t("one.youPlace")} /></span></p>
            </figure>
          </li>

          <li>
            <span className="hp-num" aria-hidden="true">2</span>
            <h3>{t("two.title")}</h3>
            <p className="hp-text">{t("two.text")}</p>
            <figure className="hp-fig">
              <p className="hp-fig__big"><span className="ab-mono">~675</span> <MonoNumbers text={t("two.figure")} /></p>
              <p className="hp-fig__finding">{t("two.finding")}</p>
              <div className="hp-fig__bar" aria-hidden="true"><span style={{ width: BUYER_SHARE }} /></div>
              <p className="hp-fig__buyers"><MonoNumbers text={t("two.buyers")} /></p>
              <figcaption><MonoNumbers text={t("two.note")} /></figcaption>
            </figure>
          </li>

          <li>
            <span className="hp-num" aria-hidden="true">3</span>
            <h3>{t("three.title")}</h3>
            <p className="hp-text">{t("three.text")}</p>
            <figure className="hp-fig">
              <ul>
                {tasks.map(([task, how]) => (
                  <li key={task}>{task} <span className="is-loss-text">{how}</span></li>
                ))}
              </ul>
              <p className="hp-fig__divider">{t("three.divider")}</p>
              <p className="hp-fig__row is-gain">{t("three.ai")} <span>{t("three.aiYou")}</span></p>
            </figure>
          </li>
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 3 What we do ---------------- */

type ServiceCol = { title: string; text: string; link: { label: string; href: string } };

export async function Services({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.services" });
  const cols = t.raw("cols") as ServiceCol[];
  return (
    <section id="services" className="hp-section hp-services" aria-labelledby="services-title">
      <div className="ab-wrap">
        <h2 id="services-title" className="hp-h2">{t("title")}</h2>
        <div className="hp-cols hp-services__cols">
          {cols.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p className="hp-text">{c.text}</p>
              <Link href={c.link.href} className="hp-more">
                {c.link.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 3b Getting found ---------------- */

export async function Found({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.found" });
  const parts = t.raw("parts") as Array<{ title: string; text: string }>;
  const sources = t.raw("sources") as string[];
  return (
    <section id="vindbaar" className="hp-section hp-found" aria-labelledby="found-title">
      <div className="ab-wrap">
        <h2 id="found-title" className="hp-h2">{t("title")}</h2>
        <p className="hp-lead">{t("lead")}</p>

        <h3 className="hp-custom__label">{t("partsLabel")}</h3>
        <ol className="hp-kinds hp-found__parts">
          {parts.map((p, i) => (
            <li key={p.title}>
              <span className="hp-found__num" aria-hidden="true">{i + 1}</span>
              <h4>{p.title}</h4>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>

        <div className="hp-impact__sources hp-found__sources">
          <span>{t("sourcesLabel")}</span>
          <ul>
            {sources.map((src) => <li key={src}>{src}</li>)}
          </ul>
        </div>

        <div className="hp-found__foot">
          <p>{t("note")}</p>
          <Link href="/assessment" className="ab-btn ab-btn--primary">
            {t("scan")}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 4 AI colleague ---------------- */

export async function Engine({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.engine" });
  const stages = t.raw("stages") as Array<{ stage: string; does: string; gain: string; example: string }>;
  const sources = t.raw("sources") as string[];
  const promises = t.raw("promises") as string[];
  return (
    <section id="engine" className="hp-section hp-engine" aria-labelledby="engine-title">
      <div className="ab-wrap">
        <div className="hp-engine__head">
          <h2 id="engine-title" className="hp-h2">{t("title")}</h2>
          <p className="hp-lead">{t("lead")}</p>
          <div className="hp-impact__sources">
            <span>{t("sourcesLabel")}</span>
            <ul>
              {sources.map((src) => <li key={src}>{src}</li>)}
            </ul>
          </div>
        </div>

        {/* End to end: one buyer's path through the business, what the AI colleague does at each moment, and what that brings. */}
        <figure className="hp-impact" aria-labelledby="impact-label">
          <figcaption id="impact-label" className="sr-only">{t("diagramLabel")}</figcaption>
          <div className="hp-impact__cols" aria-hidden="true">
            <span>{t("colStage")}</span>
            <span>{t("colDoes")}</span>
            <span>{t("colGain")}</span>
          </div>
          <ol>
            {stages.map((s, i) => (
              <li key={s.stage} className="hp-impact__row">
                <p className="hp-impact__stage">
                  <span className="hp-impact__num" aria-hidden="true">{i + 1}</span>
                  {s.stage}
                </p>
                <p className="hp-impact__does">
                  <span className="hp-impact__k">{t("colDoes")}: </span>
                  {s.does}
                  {i === 3 && <span className="hp-impact__chip">{t("approval")}</span>}
                  <span className="hp-impact__eg"><b>{t("egLabel")}:</b> {s.example}</span>
                </p>
                <p className="hp-impact__gain">
                  <span className="hp-impact__k">{t("colGain")}: </span>
                  {s.gain}
                </p>
              </li>
            ))}
          </ol>
          <p className="hp-impact__outcome">
            <strong>{t("outcomeLabel")}</strong>
            <span>{t("outcome")}</span>
          </p>
        </figure>

        <div className="hp-impact__promises">
          <h3>{t("promisesLabel")}</h3>
          <ul>
            {promises.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export async function MidCta({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.midCta" });
  return (
    <section className="ab-mid" aria-labelledby="mid-title">
      <div className="ab-wrap ab-mid__inner">
        <div>
          <h2 id="mid-title">{t("title")}</h2>
          <p>{t("text")}</p>
        </div>
        <div className="ab-mid__btns">
          <CallLink place="mid-engine" className="ab-btn ab-btn--primary">
            {t("button")}
            <Arrow />
          </CallLink>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Custom work (anchor #maatwerk) ---------------- */

type CustomKind = { title: string; text: string };
type CustomCase = { title: string; who: string; problem: string; built: string; now: string };

export async function Custom({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.custom" });
  const kinds = t.raw("kinds") as CustomKind[];
  const cases = t.raw("examples") as CustomCase[];
  const keys = ["problem", "built", "now"] as const;
  return (
    <section id="maatwerk" className="hp-section hp-custom" aria-labelledby="custom-title">
      <div className="ab-wrap">
        <h2 id="custom-title" className="hp-h2">{t("title")}</h2>
        <p className="hp-lead">{t("lead")}</p>

        <h3 className="hp-custom__label">{t("kindsLabel")}</h3>
        <ul className="hp-kinds">
          {kinds.map((k) => (
            <li key={k.title}>
              <h4>{k.title}</h4>
              <p>{k.text}</p>
            </li>
          ))}
        </ul>
        <p className="hp-kinds__note">{t("kindsNote")}</p>

        <h3 className="hp-custom__label">{t("casesLabel")}</h3>
        <ul className="hp-cases">
          {cases.map((c) => (
            <li key={c.title}>
              <p className="hp-cases__who">{c.who}</p>
              <h4>{c.title}</h4>
              <dl>
                {keys.map((k) => (
                  <div key={k} className={`hp-cases__${k}`}>
                    <dt>{t(`caseKeys.${k}`)}</dt>
                    <dd>{c[k]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>

        <div className="hp-custom__cta">
          <p>{t("ctaText")}</p>
          <div className="hp-final__btns">
            <CallLink place="custom" className="ab-btn ab-btn--primary">
              {t("call")}
              <Arrow />
            </CallLink>
            <WhatsAppLink place="custom" className="ab-btn ab-btn--ghost ab-btn--wa" label={t("whatsapp")} message={t("whatsappMessage")}>
              {t("whatsapp")}
            </WhatsAppLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 5 Results (the one dark band) ---------------- */

export async function Results({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.results" });
  const stats = t.raw("stats") as Array<{ value: string; label: string }>;
  const data = CLIENTS[locale === "en" ? "en" : "nl"];
  return (
    <section id="results" aria-labelledby="results-title">
      <div className="hp-dark">
        <div className="ab-wrap">
          <h2 id="results-title" className="hp-h2">{t("title")}</h2>
          <dl className="hp-stats">
            {stats.map((s) => (
              <div key={s.value}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="hp-stats__value">{s.value}</span>
                  <span className="hp-stats__label">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          {/* The client stories sit inside the band: numbers and the work behind them read as one block. */}
          <div className="hp-stories">
            <h3 className="sr-only">{t("storiesTitle")}</h3>
            <div className="hp-cols">
              {data.cards.map((c) => (
                <article key={c.title}>
                  <h4>{c.title}</h4>
                  <p className="hp-text">{c.text}</p>
                  <p className="hp-tags">{c.did.join(" · ")}</p>
                </article>
              ))}
            </div>
            <p className="hp-note">{t("note")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 6 How we work together ---------------- */

export async function Working({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.working" });
  const steps = t.raw("steps") as Array<{ when: string; title: string; text: string }>;
  return (
    <section className="hp-section hp-working" aria-labelledby="working-title">
      <div className="ab-wrap">
        <h2 id="working-title" className="hp-h2">{t("title")}</h2>
        <p className="hp-lead">{t("intro")}</p>
        <ol className="hp-timeline">
          {steps.map((s) => (
            <li key={s.title}>
              <p className="hp-timeline__when"><MonoNumbers text={s.when} /></p>
              <h3>{s.title}</h3>
              <p className="hp-text">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="hp-terms">
          <p className="hp-terms__price"><MonoNumbers text={t("price")} /></p>
          <p className="hp-terms__note">{t("priceNote")}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 7 FAQ and final call to action ---------------- */

export async function Faq({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.faq" });
  const items = t.raw("items") as Array<{ q: string; a: string }>;
  return (
    <section id="faq" className="hp-section hp-faq" aria-labelledby="faq-title">
      <div className="ab-wrap hp-faq__grid">
        <div>
          <h2 id="faq-title" className="hp-h2">{t("title")}</h2>
        </div>
        <div>
          {items.map((it, i) => (
            <details key={it.q} open={i === 0}>
              <summary>
                <h3>{it.q}</h3>
              </summary>
              <p className="hp-text">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function FinalCta({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  return (
    <section className="hp-final" aria-labelledby="cta-title">
      <div className="ab-wrap">
        <h2 id="cta-title" className="hp-h2">{t("title")}</h2>
        <p className="hp-lead">{t("text")}</p>
        <div className="hp-final__btns">
          <Link href="/assessment" className="ab-btn ab-btn--primary">
            {t("primary")}
            <Arrow />
          </Link>
          <CallLink place="final" className="ab-btn ab-btn--ghost">
            {t("call")}
          </CallLink>
          <WhatsAppLink place="final" className="ab-btn ab-btn--ghost ab-btn--wa" label={t("whatsapp")} message={t("whatsappMessage")}>
            {t("whatsapp")}
          </WhatsAppLink>
        </div>
        <p className="hp-company"><MonoNumbers text={t("company")} /></p>
      </div>
    </section>
  );
}

/* ---------------- Mobile button bar ---------------- */

/** Mobile only: the scan, plus WhatsApp when a number is configured (otherwise a call link). */
export async function StickyScanButton({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  return (
    <div className="ab-sticky">
      <Link href="/assessment" className="ab-btn ab-btn--primary">
        {t("primary")}
      </Link>
      {WHATSAPP_NUMBER ? (
        <WhatsAppLink place="sticky" className="ab-btn ab-btn--ghost ab-sticky__wa" label={t("whatsapp")} message={t("whatsappMessage")} />
      ) : (
        <CallLink place="sticky" className="ab-btn ab-btn--ghost">
          {t("callShort")}
        </CallLink>
      )}
    </div>
  );
}
