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
 *   3 What we do      big statement + three columns
 *   4 AI colleague    two columns: jobs + points + process diagram; then the mid-page call
 *   4b Custom work    two-column examples, four steps, its own call band (#maatwerk)
 *   5 Results         the one dark band: large numbers, sectors and the client stories
 *   6 Working         timeline + price
 *   7 FAQ + final call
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
        <p className="ab-eyebrow">{t("eyebrow")}</p>
        <h2 id="problems-title" className="hp-h2">{t("title")}</h2>

        <ol className="hp-cols hp-problems__list">
          <li>
            <span className="hp-num" aria-hidden="true">1</span>
            <h3>{t("one.title")}</h3>
            <p className="hp-text">{t("one.text")}</p>
            <figure className="hp-fig" aria-label={t("one.note")}>
              <p className="hp-fig__query">{t("one.query")}</p>
              <ul>
                {rivals.map(([name, place]) => (
                  <li key={name}>{name} <span>{place}</span></li>
                ))}
              </ul>
              <p className="hp-fig__divider">{t("one.divider")}</p>
              <p className="hp-fig__row is-loss">{t("one.you")} <span><MonoNumbers text={t("one.youPlace")} /></span></p>
              <figcaption>{t("one.note")}</figcaption>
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
              <figcaption>{t("three.note")}</figcaption>
            </figure>
          </li>
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 3 What we do ---------------- */

type ServiceCol = { title: string; text: string; parts: Array<{ name: string; text: string }>; link: { label: string; href: string } };

export async function Services({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.services" });
  const cols = t.raw("cols") as ServiceCol[];
  return (
    <section id="services" className="hp-section hp-services" aria-labelledby="services-title">
      <div className="ab-wrap">
        <h2 id="services-title" className="hp-h2 hp-h2--small">{t("title")}</h2>
        <p className="hp-statement">{t("statement")}</p>
        <div className="hp-cols">
          {cols.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p className="hp-text">{c.text}</p>
              <dl className="hp-parts">
                {c.parts.map((p) => (
                  <div key={p.name}>
                    <dt>{p.name}</dt>
                    <dd>{p.text}</dd>
                  </div>
                ))}
              </dl>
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

/* ---------------- 4 AI colleague ---------------- */

export async function Engine({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.engine" });
  const jobs = t.raw("jobs") as Array<{ title: string; text: string }>;
  const points = t.raw("points") as Array<{ title: string; text: string }>;
  const steps = t.raw("steps") as Array<{ name: string; text: string }>;
  return (
    <section id="engine" className="hp-section hp-engine" aria-labelledby="engine-title">
      <div className="ab-wrap hp-engine__grid">
        <div>
          <h2 id="engine-title" className="hp-h2">{t("title")}</h2>
          <p className="hp-lead">{t("lead")}</p>
          <h3 className="hp-sub">{t("jobsLabel")}</h3>
          <dl className="hp-points hp-points--jobs">
            {jobs.map((j) => (
              <div key={j.title}>
                <dt>{j.title}</dt>
                <dd>{j.text}</dd>
              </div>
            ))}
          </dl>
          <dl className="hp-points">
            {points.map((p) => (
              <div key={p.title}>
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
          <p className="hp-price">
            <MonoNumbers text={t("price")} />
          </p>
        </div>

        {/* A process diagram, not a screenshot: what happens, and where the client decides. */}
        <figure className="hp-flow" aria-labelledby="flow-label">
          <figcaption id="flow-label">{t("diagramLabel")}</figcaption>
          <ol>
            {steps.map((s, i) => (
              <li key={s.name} className={i === 2 ? "is-you" : undefined}>
                <strong>{s.name}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </figure>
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

type CustomExample = { title: string; text: string; example: boolean };

export async function Custom({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.custom" });
  const examples = t.raw("examples") as CustomExample[];
  const steps = t.raw("steps") as Array<{ name: string; text: string }>;
  return (
    <section id="maatwerk" className="hp-section hp-custom" aria-labelledby="custom-title">
      <div className="ab-wrap">
        <h2 id="custom-title" className="hp-h2">{t("title")}</h2>
        <p className="hp-lead">{t("lead")}</p>

        <ul className="hp-examples">
          {examples.map((e) => (
            <li key={e.title}>
              <h3>
                {e.title}
                {e.example && <span className="hp-example-tag">{t("exampleLabel")}</span>}
              </h3>
              <p className="hp-text">{e.text}</p>
            </li>
          ))}
        </ul>

        <h3 className="hp-sub">{t("stepsLabel")}</h3>
        <ol className="hp-steps">
          {steps.map((s, i) => (
            <li key={s.name}>
              <span className="hp-num" aria-hidden="true">{i + 1}</span>
              <strong>{s.name}</strong>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>

        <div className="hp-custom__cta">
          <p>{t("ctaTitle")}</p>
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
  const stats = t.raw("stats") as Array<{ value: string; label: string; who: string }>;
  const sectors = t.raw("sectors") as string[];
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
                  <span className="hp-stats__who">{s.who}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="hp-sectors">
            <span className="sr-only">{t("sectorsLabel")}: </span>
            {sectors.join(" · ")}
          </p>

          {/* The client stories sit inside the band: numbers and the work behind them read as one block. */}
          <div className="hp-stories">
            <h3 className="sr-only">{t("storiesTitle")}</h3>
            <div className="hp-cols">
              {data.cards.map((c) => (
                <article key={c.title}>
                  <p className="hp-stories__sector">{c.sector}</p>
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
          <p className="hp-terms__price">
            <MonoNumbers text={t("priceA")} />
            <br />
            <MonoNumbers text={t("priceB")} />
            <br />
            {t("priceC")}
          </p>
          <p className="hp-text">{t("priceNote")}</p>
          <p className="hp-text">{t("fit")}</p>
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
          <p className="ab-eyebrow">{t("eyebrow")}</p>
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
