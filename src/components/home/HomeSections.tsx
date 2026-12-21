import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ExampleReport from "@/components/ExampleReport";
import WebsiteForm from "@/components/WebsiteForm";

/*
 * Homepage v7, "Groeien zonder verspilling". Server components only, so every word
 * is in the HTML that Google and AI crawlers receive. Copy lives in messages/*.json → home.
 */

/** Numbers inside a sentence are set in the data font. */
const n = (chunks: ReactNode) => <span className="ab-mono">{chunks}</span>;

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* ---------------- Hero ---------------- */

export async function Hero({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.hero" });
  const trust = t.raw("trust") as string[];

  return (
    <section className="ab-hero" aria-labelledby="hero-title">
      <div className="ab-wrap ab-hero__inner">
        <div className="ab-hero__text">
          <p className="ab-badge">{t("badge")}</p>
          <h1 id="hero-title">
            {t("titleA")} <em>{t("titleB")}</em>
          </h1>
          <p className="ab-hero__sub">{t("sub")}</p>
          <p className="ab-hero__promise">{t("promise")}</p>
          <WebsiteForm locale={locale} />
          <ul className="ab-trust">
            {trust.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="ab-hero__report">
          <ExampleReport />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Three leaks ---------------- */

// 25 of ~700 visitors showed buying intent (client data, 2026)
const BUYER_SHARE = `${(25 / 700) * 100}%`;

/** Numbers are always set in the mono font. */
function withMonoNumbers(text: string) {
  return text.split(/(\d+)/).map((part, i) => (i % 2 ? <span key={i} className="ab-num">{part}</span> : part));
}

export async function Leaks({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const rivals = t.raw("leaks.one.rivals") as Array<[string, string]>;
  const tasks = t.raw("leaks.three.tasks") as Array<[string, string]>;

  return (
    <section id="leaks" className="ab-section ab-section--white ab-leaks" aria-labelledby="leaks-title">
      <div className="ab-wrap">
        <div className="ab-leaks__head">
          <h2 id="leaks-title" className="ab-h2">
            {t("leaks.label")}. {t("leaks.question")}
          </h2>
          <p className="ab-leaks__order">{t("leaks.order")}</p>
        </div>

        <div className="ab-leaks__grid">
          {/* Leak 1: competitors are found first */}
          <article className="ab-leak">
            <p className="ab-leak__label"><b>1</b>{t("leaks.one.tag")}</p>
            <div className="ab-leak__visual">
              <p className="ab-leak__query">{t("leaks.one.query")}</p>
              <ul className="ab-leak__rows">
                {rivals.map(([name, place]) => (
                  <li key={name} className="ab-leak__row">{name} <span>{place}</span></li>
                ))}
              </ul>
              <p className="ab-leak__divider">{withMonoNumbers(t("leaks.one.divider"))}</p>
              <p className="ab-leak__row ab-leak__row--loss">
                {t("leaks.one.you")} <span>{withMonoNumbers(t("leaks.one.youPlace"))}</span>
              </p>
              <p className="ab-leak__note">{t("leaks.one.note")}</p>
            </div>
            <div>
              <h3>{t("leaks.one.title")}</h3>
              <p className="ab-leak__text">{t("leaks.one.text")}</p>
            </div>
          </article>

          {/* Leak 2: visitors without buying intent (client data) */}
          <article className="ab-leak">
            <p className="ab-leak__label"><b>2</b>{t("leaks.two.tag")}</p>
            <div className="ab-leak__visual">
              <p className="ab-leak__figure">
                <strong>~675</strong> <span>{t("leaks.two.figure")}</span>
              </p>
              <p className="ab-leak__finding">{t("leaks.two.finding")}</p>
              <div className="ab-leak__bar" aria-hidden="true">
                <span style={{ width: BUYER_SHARE }} />
              </div>
              <p className="ab-leak__buyers">{withMonoNumbers(t("leaks.two.buyers"))}</p>
              <p className="ab-leak__note">{withMonoNumbers(t("leaks.two.note"))}</p>
            </div>
            <div>
              <h3>{t("leaks.two.title")}</h3>
              <p className="ab-leak__text">{t("leaks.two.text")}</p>
            </div>
          </article>

          {/* Leak 3: manual work AI can take over */}
          <article className="ab-leak">
            <p className="ab-leak__label"><b>3</b>{t("leaks.three.tag")}</p>
            <div className="ab-leak__visual">
              <ul className="ab-leak__rows">
                {tasks.map(([task, how]) => (
                  <li key={task} className="ab-leak__row ab-leak__row--task">{task} <span>{how}</span></li>
                ))}
              </ul>
              <p className="ab-leak__divider">{t("leaks.three.divider")}</p>
              <p className="ab-leak__row ab-leak__row--gain">
                {t("leaks.three.ai")} <span>{t("leaks.three.aiYou")}</span>
              </p>
              <p className="ab-leak__note">{t("leaks.three.note")}</p>
            </div>
            <div>
              <h3>{t("leaks.three.title")}</h3>
              <p className="ab-leak__text">{t("leaks.three.text")}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Scan band ---------------- */

export async function ScanBand({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section className="ab-band" aria-labelledby="band-title">
      <div className="ab-wrap ab-band__inner">
        <div>
          <h2 id="band-title">{t("scanBand.title")}</h2>
          <p>{t.rich("scanBand.text", { n })}</p>
        </div>
        <Link href="/assessment" className="ab-btn ab-btn--primary">
          {t("cta.primary")}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}

/* ---------------- Approach ---------------- */

type Step = { num: string; when: string; tag: string; title: string; text: string; notice: string };

export async function Approach({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.approach" });
  const steps = t.raw("steps") as Step[];
  return (
    <section id="approach" className="ab-section" aria-labelledby="approach-title">
      <div className="ab-wrap">
        <div className="ab-head-row">
          <div>
            <p className="ab-eyebrow">{t("label")}</p>
            <h2 id="approach-title" className="ab-h2">{t("title")}</h2>
          </div>
          <p className="ab-lead">{t("intro")}</p>
        </div>
        <ol className="ab-steps">
          {steps.map((s) => (
            <li className="ab-step" key={s.num}>
              <div className="ab-step__num">
                <strong>{s.num}</strong>
                <span>{s.when}</span>
              </div>
              <div className="ab-step__body">
                <p className="ab-step__tag">{s.tag}</p>
                <h3>{s.title}</h3>
                <p className="ab-step__text">{s.text}</p>
              </div>
              <div className="ab-notice">
                <p className="ab-notice__label">{t("noticeLabel")}</p>
                <p className="ab-notice__text">{s.notice}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Engine ---------------- */

export async function Engine({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.engine" });
  const roles = t.raw("roles") as Array<{ title: string; text: string }>;
  const icons = [
    <svg key="w" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>,
    <svg key="e" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>,
  ];
  return (
    <section id="engine" className="ab-section ab-section--tint" aria-labelledby="engine-title">
      <div className="ab-wrap ab-engine">
        <div className="ab-engine__text">
          <p className="ab-eyebrow">{t("label")}</p>
          <h2 id="engine-title" className="ab-h2">
            {t("titleA")} <em>{t("titleB")}</em>
          </h2>
          <p className="ab-engine__body">{t("text")}</p>
        </div>
        <div className="ab-roles">
          {roles.map((r, i) => (
            <div className="ab-role" key={r.title}>
              {icons[i]}
              <h3>{r.title}</h3>
              <p className="ab-role__text">{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Working together ---------------- */

export async function Working({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.working" });
  const cta = await getTranslations({ locale, namespace: "home.cta" });
  const steps = t.raw("steps") as Array<{ when: string; title: string; text: string }>;
  return (
    <section className="ab-section ab-section--white" aria-labelledby="working-title">
      <div className="ab-wrap">
        <p className="ab-eyebrow">{t("label")}</p>
        <h2 id="working-title" className="ab-h2">{t("title")}</h2>
        <ol className="ab-timeline">
          {steps.map((s) => (
            <li key={s.title}>
              <p className="ab-timeline__when">{s.when}</p>
              <h3>{s.title}</h3>
              <p className="ab-timeline__text">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="ab-price">
          <p>
            <strong>{t("price")}</strong>
            <span>{t("priceNote")}</span>
          </p>
          <Link href="/assessment" className="ab-btn ab-btn--primary">
            {cta("primary")}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Not us ---------------- */

export async function NotUs({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.notUs" });
  const items = t.raw("items") as string[];
  return (
    <section className="ab-section" aria-labelledby="notus-title">
      <div className="ab-wrap ab-notus">
        <div className="ab-notus__text">
          <p className="ab-eyebrow">{t("label")}</p>
          <h2 id="notus-title" className="ab-h2">{t("title")}</h2>
          <p className="ab-notus__body">{t("text")}</p>
        </div>
        <ul>
          {items.map((x) => (
            <li key={x}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#78716C" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              {x}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- FAQ (native details: answers stay in the HTML) ---------------- */

export async function Faq({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.faq" });
  const items = t.raw("items") as Array<{ q: string; a: string }>;
  return (
    <section id="faq" className="ab-section ab-section--white" aria-labelledby="faq-title">
      <div className="ab-wrap">
        <div className="ab-faq">
          <p className="ab-eyebrow">{t("label")}</p>
          <h2 id="faq-title" className="ab-h2">{t("title")}</h2>
          {items.map((it, i) => (
            <details key={it.q} open={i === 0}>
              <summary>
                <h3 style={{ font: "inherit", margin: 0, color: "inherit" }}>{it.q}</h3>
              </summary>
              <p className="ab-faq__answer">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Final CTA ---------------- */

export async function FinalCta({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  return (
    <section className="ab-section" aria-labelledby="cta-title">
      <div className="ab-wrap">
        <div className="ab-cta">
          <div className="ab-cta__text">
            <h2 id="cta-title" className="ab-h2">{t("title")}</h2>
            <p className="ab-cta__body">{t.rich("text", { n })}</p>
          </div>
          <div className="ab-cta__btns">
            <Link href="/assessment" className="ab-btn ab-btn--primary">
              {t("primary")}
              <Arrow />
            </Link>
            <Link href="/contact" className="ab-btn ab-btn--ghost">
              {t("secondary")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Mobile scan button ---------------- */

/** Sticks to the bottom of the screen while the content after the hero is in view. Mobile only. */
export async function StickyScanButton({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  return (
    <div className="ab-sticky">
      <Link href="/assessment" className="ab-btn ab-btn--primary">
        {t("primary")}
      </Link>
    </div>
  );
}
