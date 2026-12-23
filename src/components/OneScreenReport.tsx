import { useTranslations } from "next-intl";
import LogoMark from "./LogoMark";
import { MonoNumbers } from "./MonoNumbers";
import "./scan-report.css";

// Example figures. They match the numbers in messages → reportOneScreen.google.text
const YOU = 4;
const COMPETITOR = 31;

/** Example result of the free scan, styled as a printed report page: evidence per topic, no score. */
export default function OneScreenReport() {
  const t = useTranslations("reportOneScreen");

  return (
    <section className="sr sr--sheet" aria-label={t("aria")}>
      <div className="sr__head">
        <LogoMark size={28} />
        <div>
          <p className="sr__doc">{t("for")}</p>
          <p className="sr__domain">{t("domain")}</p>
          <p className="sr__meta">{t("date")}</p>
        </div>
        <span className="sr__example">{t("example")}</span>
      </div>
      {/* Example text, so no real headings: they would mix with the page outline */}
      <p className="sr__title">{t("heading")}</p>
      <div className="sr__finding">
        <p className="sr__topic">
          {t("google.title")} <span className="sr__tag">{t("first")}</span>
        </p>
        <p><MonoNumbers text={t("google.text")} /></p>
        <div className="sr__versus" aria-hidden="true">
          <span>{t("you")}</span>
          <i className="is-you"><b style={{ width: `${(YOU / COMPETITOR) * 100}%` }} /></i>
          <em>{YOU}</em>
          <span>{t("competitor")}</span>
          <i><b style={{ width: "100%" }} /></i>
          <em>{COMPETITOR}</em>
        </div>
      </div>
      {(["ai", "mobile"] as const).map((k) => (
        <div className="sr__finding" key={k}>
          <p className="sr__topic">{t(`${k}.title`)}</p>
          <p><MonoNumbers text={t(`${k}.text`)} /></p>
        </div>
      ))}
    </section>
  );
}
