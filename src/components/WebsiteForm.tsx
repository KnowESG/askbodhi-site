import { useTranslations } from "next-intl";
import CallLink from "./CallLink";

/** Plain GET form: opens the scan with the website already filled in, also without JavaScript. */
export default function WebsiteForm({ locale }: { locale: string }) {
  const t = useTranslations("scanForm");
  return (
    <form className="ab-site" action={`/${locale}/assessment`} method="get">
      <label htmlFor="hero-site">{t("label")}</label>
      <div className="ab-site__row">
        <input
          id="hero-site" name="site" type="text" inputMode="url" autoComplete="url"
          autoCapitalize="none" spellCheck={false} placeholder={t("placeholder")} aria-describedby="hero-site-hint"
        />
        <button type="submit" className="ab-btn ab-btn--primary">{t("submit")}</button>
      </div>
      <p id="hero-site-hint" className="ab-site__hint">{t("hint")}</p>
      <CallLink place="hero" className="ab-site__call">{t("call")}</CallLink>
    </form>
  );
}
