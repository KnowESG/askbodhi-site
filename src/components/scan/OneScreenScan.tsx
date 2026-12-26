"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isVagueProduct } from "@/lib/scan/product";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import LogoMark from "@/components/LogoMark";
import { displayDomain, isEmailAddress, isWebsite } from "@/lib/website";
import { trackEvent } from "@/lib/events";
import { getSource } from "@/lib/source";
import type { Profile, PublicScan } from "@/lib/scan/types";
import "./page.css";
import "./scan.css";

type Field = keyof Profile;

/**
 * The one-screen scan. The scan starts as soon as a valid website is typed: the server
 * reads the homepage (to pre-fill company, product and region) and measures mobile speed
 * while the visitor fills in the rest. The paid lookups only run after "Show my result".
 */
export default function OneScreenScan({ initialWebsite = "" }: { initialWebsite?: string }) {
  const t = useTranslations("oneScan.form");
  const nav = useTranslations("oneScan.nav");
  const locale = useLocale();
  const router = useRouter();

  const [website, setWebsite] = useState(initialWebsite);
  const [touchedSite, setTouchedSite] = useState(false);
  const [scanId, setScanId] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [profile, setProfile] = useState<Profile>({ company: "", product: "", region: "" });
  const [edited, setEdited] = useState<Record<Field, boolean>>({ company: false, product: false, region: false });
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedFor = useRef("");
  const startPromise = useRef<Promise<string | null> | null>(null);

  const domain = displayDomain(website).toLowerCase();
  const siteOk = isWebsite(website);

  const start = useCallback(
    (forDomain: string): Promise<string | null> => {
      if (startedFor.current === forDomain && startPromise.current) return startPromise.current;
      // A failed start must not be reused: forget it, so "try again" really starts a new scan.
      const forget = () => {
        if (startedFor.current === forDomain) {
          startedFor.current = "";
          startPromise.current = null;
        }
      };
      startedFor.current = forDomain;
      setScanId(null);
      setReading(true);
      trackEvent("scan_started");
      startPromise.current = fetch("/api/scan/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website: forDomain, locale }),
      })
        .then(async (res) => {
          if (res.status === 429) setError(t("errors.rate_limited"));
          if (!res.ok) {
            forget();
            setReading(false);
            return null;
          }
          const { id } = (await res.json()) as { id: string };
          // Only keep it if the visitor hasn't typed another website meanwhile.
          if (startedFor.current === forDomain) setScanId(id);
          return id;
        })
        .catch(() => {
          forget();
          setReading(false);
          return null;
        });
      // On success `reading` stays on until the pre-fill below has arrived.
      return startPromise.current;
    },
    [locale, t]
  );

  // Start as soon as the website looks valid, after a short pause in typing.
  useEffect(() => {
    if (!siteOk || startedFor.current === domain) return;
    const timer = setTimeout(() => start(domain), 700);
    return () => clearTimeout(timer);
  }, [siteOk, domain, start]);

  // Pre-fill company, product and region once the homepage has been read. Never overwrite what the visitor typed.
  useEffect(() => {
    if (!scanId) return;
    let stop = false;
    let tries = 0;
    const poll = async () => {
      if (stop) return;
      tries += 1;
      const res = await fetch(`/api/scan/${scanId}`).catch(() => null);
      const scan = res?.ok ? ((await res.json()) as PublicScan) : null;
      if (stop) return;
      if (scan && scan.profile.status !== "pending") {
        if (scan.profile.status === "ok") {
          const found = scan.profile.data;
          setProfile((p) => ({
            company: edited.company ? p.company : found.company,
            product: edited.product ? p.product : found.product,
            region: edited.region ? p.region : found.region,
          }));
        }
        setReading(false);
        return;
      }
      if (tries < 15) setTimeout(poll, 1200);
      else setReading(false);
    };
    poll();
    return () => {
      stop = true;
    };
    // `edited` is read at the moment the profile arrives; it must not restart the polling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanId]);

  const setField = (field: Field, value: string) => {
    setEdited((e) => ({ ...e, [field]: true }));
    setProfile((p) => ({ ...p, [field]: value }));
  };

  // Email and company name are required before the result is shown; product drives the AI questions.
  // A vague product ("service") makes the AI questions meaningless, so ask for something more specific.
  const productVague = profile.product.trim().length > 0 && isVagueProduct(profile.product);
  const ready = siteOk && isEmailAddress(email) && profile.company.trim().length > 1 && profile.product.trim().length > 1 && !productVague && !sending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedSite(true);
    if (!ready) return;
    setSending(true);
    setError(null);
    const id = scanId ?? (await start(domain));
    if (!id) {
      setSending(false);
      setError((current) => current ?? t("errors.generic"));
      return;
    }
    const res = await fetch(`/api/scan/${id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), ...profile, source: getSource() }),
    }).catch(() => null);
    if (!res?.ok) {
      setSending(false);
      setError(res?.status === 429 ? t("errors.rate_limited") : t("errors.generic"));
      return;
    }
    router.push(`/scan/${id}`);
  };

  const showDetails = siteOk;
  const siteError = touchedSite && website && !siteOk;

  return (
    <div className="as-page">
      <header className="as-header">
        <div className="ab-wrap as-header__bar">
          <Link href="/" className="ab-logo" aria-label={nav("home")}>
            <LogoMark />
            <span className="ab-logo__word" translate="no">AskBodhi<span>.ai</span></span>
          </Link>
          <Link href="/" className="as-close" aria-label={nav("close")}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Link>
        </div>
      </header>

      <main id="main" className="ab-wrap as-main">
        <div className="os">
          <div className="os__intro">
            <h1>{t("heading")}</h1>
            <p className="os__lead">{t("lead")}</p>
            <ul className="as-checks">
              {(t.raw("points") as string[]).map((p) => (
                <li key={p}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-teal)" strokeWidth="2.5" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <form className="os__form" onSubmit={submit} noValidate>
            <div>
              <label className="as-label" htmlFor="os-site">{t("website")}</label>
              <input
                id="os-site" className="as-input" type="text" inputMode="url" autoComplete="url" autoCapitalize="none"
                spellCheck={false} placeholder={t("websitePlaceholder")} value={website}
                onChange={(e) => setWebsite(e.target.value)} onBlur={() => setTouchedSite(true)}
                aria-invalid={siteError ? true : undefined} aria-describedby={siteError ? "os-site-error" : undefined}
                autoFocus={!initialWebsite}
              />
              {siteError && <p id="os-site-error" className="os__error">{t("websiteError")}</p>}
            </div>

            {showDetails && (
              <>
                <p className="os__status" aria-live="polite">
                  {reading ? <><span className="os__dot" aria-hidden="true" />{t("reading")}</> : t("check")}
                </p>
                <div className="os__row">
                  <div>
                    <label className="as-label" htmlFor="os-company">{t("company")}</label>
                    <input id="os-company" className="as-input" autoComplete="organization" required aria-required="true" value={profile.company}
                      onChange={(e) => setField("company", e.target.value)} />
                  </div>
                  <div>
                    <label className="as-label" htmlFor="os-region">{t("region")}</label>
                    <input id="os-region" className="as-input" placeholder={t("regionPlaceholder")} value={profile.region}
                      onChange={(e) => setField("region", e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="as-label" htmlFor="os-product">{t("product")}</label>
                  <input id="os-product" className="as-input" value={profile.product}
                    aria-describedby={productVague ? "os-product-error" : "os-product-hint"} aria-invalid={productVague || undefined}
                    onChange={(e) => setField("product", e.target.value)} />
                  {productVague
                    ? <p id="os-product-error" className="os__error">{t("productVague")}</p>
                    : <p id="os-product-hint" className="os__hint">{t("productHint")}</p>}
                </div>
              </>
            )}

            <div>
              <label className="as-label" htmlFor="os-email">{t("email")}</label>
              <input id="os-email" className="as-input" type="email" autoComplete="email" placeholder={t("emailPlaceholder")}
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <p className="as-privacy">{t.rich("privacy", { link: (chunks) => <Link href="/privacy">{chunks}</Link> })}</p>
            </div>

            {error && <p className="os__error" role="alert">{error}</p>}

            <button type="submit" className="ab-btn ab-btn--primary os__submit" disabled={!ready} aria-disabled={!ready}>
              {sending ? t("submitting") : t("submit")}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
