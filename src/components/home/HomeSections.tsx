import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ExampleReport from "@/components/ExampleReport";
import { MonoNumbers } from "@/components/MonoNumbers";
import OneScreenReport from "@/components/OneScreenReport";
import WebsiteForm from "@/components/WebsiteForm";
import CallLink from "@/components/CallLink";
import WhatsAppLink from "@/components/WhatsAppLink";
import { ONE_SCREEN_SCAN } from "@/lib/flags";
import "./offer.css";

/*
 * Homepage v8: found in Google and AI first, then the AI colleague and custom work. Server components only, so every word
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
          {ONE_SCREEN_SCAN ? <OneScreenReport /> : <ExampleReport />}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Three leaks ---------------- */

// 25 of ~700 visitors showed buying intent (client data, 2026)
const BUYER_SHARE = `${(25 / 700) * 100}%`;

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
              <p className="ab-leak__divider"><MonoNumbers text={t("leaks.one.divider")} /></p>
              <p className="ab-leak__row ab-leak__row--loss">
                {t("leaks.one.you")} <span><MonoNumbers text={t("leaks.one.youPlace")} /></span>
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
              <p className="ab-leak__buyers"><MonoNumbers text={t("leaks.two.buyers")} /></p>
              <p className="ab-leak__note"><MonoNumbers text={t("leaks.two.note")} /></p>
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
          <p>{t.rich(ONE_SCREEN_SCAN ? "scanBand.textOneScreen" : "scanBand.text", { n })}</p>
        </div>
        <Link href="/assessment" className="ab-btn ab-btn--primary">
          {t("cta.primary")}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}

/* ---------------- What we build: one partnership, three parts ---------------- */

type Part = { when: string; title: string; text: string };

export async function Approach({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.approach" });
  const parts = t.raw("main.parts") as Array<{ name: string; text: string }>;
  const next = t.raw("next") as Part[];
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
        <div className="ab-offer">
          <article className="ab-offer__card ab-offer__card--main">
            <div>
              <p className="ab-offer__when">{t("main.when")}</p>
              <h3>{t("main.title")}</h3>
              <p className="ab-offer__text">{t("main.text")}</p>
            </div>
            <ul>
              {parts.map((p) => (
                <li key={p.name}>
                  <strong>{p.name}</strong>{" "}
                  {p.text}
                </li>
              ))}
            </ul>
          </article>
          {next.map((p) => (
            <article className="ab-offer__card" key={p.title}>
              <p className="ab-offer__when"><MonoNumbers text={p.when} /></p>
              <h3>{p.title}</h3>
              <p className="ab-offer__text">{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- The client's own AI colleague ---------------- */

export async function Engine({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.engine" });
  const points = t.raw("points") as Array<{ title: string; text: string }>;
  const rows = t.raw("example.rows") as Array<{ task: string; setting: string }>;
  return (
    <section id="engine" className="ab-section ab-section--tint" aria-labelledby="engine-title">
      <div className="ab-wrap ab-agent">
        <div>
          <p className="ab-eyebrow">{t("label")}</p>
          <h2 id="engine-title" className="ab-h2">{t("title")}</h2>
          <p className="ab-agent__intro">{t("text")}</p>
          <ul className="ab-agent__points">
            {points.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>{" "}
                <MonoNumbers text={p.text} />
              </li>
            ))}
          </ul>
          <p className="ab-agent__tech">{t("tech")}</p>
        </div>

        {/* Drawn example, not a screenshot. The "buttons" are plain text on purpose. */}
        <div className="ab-screen">
          <div className="ab-screen__top">
            <p>{t("example.title")}</p>
            <span className="ab-screen__tag">{t("example.tag")}</span>
          </div>
          <div className="ab-screen__body">
            <p className="ab-screen__h">{t("example.waiting")}</p>
            <div className="ab-screen__draft">
              <p className="ab-screen__title">{t("example.draft")}</p>
              <p>{t("example.draftFor")}</p>
              <span className="is-main">{t("example.approve")}</span>
              <span>{t("example.edit")}</span>
            </div>
            <p className="ab-screen__h">{t("example.tasks")}</p>
            <dl>
              {rows.map((r) => (
                <div key={r.task}>
                  <dt>{r.task}</dt>
                  <dd>{r.setting}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Mid-page call to action ---------------- */

/** A short break between sections: book a call or take the scan. `topic` picks the copy in home.midCta. */
export async function MidCta({ locale, topic }: { locale: string; topic: "engine" | "clients" }) {
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <section className="ab-mid" aria-labelledby={`mid-${topic}-title`}>
      <div className="ab-wrap ab-mid__inner">
        <div>
          <h2 id={`mid-${topic}-title`}>{t(`midCta.${topic}.title`)}</h2>
          <p>{t(`midCta.${topic}.text`)}</p>
        </div>
        <div className="ab-mid__btns">
          {topic === "engine" ? (
            <>
              <CallLink place={`mid-${topic}`} className="ab-btn ab-btn--primary">
                {t("cta.call")}
                <Arrow />
              </CallLink>
              <Link href="/assessment" className="ab-btn ab-btn--ghost">{t("cta.primary")}</Link>
            </>
          ) : (
            <>
              <Link href="/assessment" className="ab-btn ab-btn--primary">
                {t("cta.primary")}
                <Arrow />
              </Link>
              <CallLink place={`mid-${topic}`} className="ab-btn ab-btn--ghost">{t("cta.call")}</CallLink>
            </>
          )}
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
            <p className="ab-cta__body">{t.rich(ONE_SCREEN_SCAN ? "textOneScreen" : "text", { n })}</p>
          </div>
          <div className="ab-cta__btns">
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
        </div>
      </div>
    </section>
  );
}

/* ---------------- Mobile scan button ---------------- */

/** Sticks to the bottom of the screen while the content after the hero is in view: scan, call and (if set) WhatsApp. Mobile only. */
export async function StickyScanButton({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.cta" });
  return (
    <div className="ab-sticky">
      <Link href="/assessment" className="ab-btn ab-btn--primary">
        {t("primary")}
      </Link>
      <CallLink place="sticky" className="ab-btn ab-btn--ghost">
        {t("callShort")}
      </CallLink>
      <WhatsAppLink place="sticky" className="ab-btn ab-btn--ghost ab-sticky__wa" label={t("whatsapp")} message={t("whatsappMessage")} />
    </div>
  );
}
