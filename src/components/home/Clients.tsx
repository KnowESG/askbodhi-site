import { getTranslations } from "next-intl/server";
import { CLIENTS } from "@/content/clients";
import "./clients.css";

export async function Clients({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.clients" });
  const data = CLIENTS[locale === "en" ? "en" : "nl"];

  return (
    <section id="clients" className="ab-section" aria-labelledby="clients-title">
      <div className="ab-wrap">
        <p className="ab-eyebrow">{t("label")}</p>
        <h2 id="clients-title" className="ab-h2">{t("title")}</h2>
        <p className="ab-lead">{t("intro")}</p>

        <div className="ab-cl-grid">
          {data.cards.map((c) => (
            <article className="ab-cl" key={c.title}>
              <div className="ab-cl__top">
                <p className="ab-cl__sector">
                  <span aria-hidden="true">{c.flag} </span>
                  {c.sector}
                </p>
                <span className="ab-cl__status">{c.status}</span>
              </div>
              {c.highlight && (
                <p className="ab-cl__highlight">
                  <strong>{c.highlight.value}</strong>
                  <span>{c.highlight.label}</span>
                </p>
              )}
              <h3>{c.title}</h3>
              <p className="ab-cl__text">{c.text}</p>

              {c.open && (
                <p className="ab-cl__open">
                  <span>{data.openLabel}</span> {c.open}
                </p>
              )}

              <div className="ab-cl__did">
                <span className="ab-cl__did-label">{data.didLabel}</span>
                <ul>
                  {c.did.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <p className="ab-note">{data.note}</p>
      </div>
    </section>
  );
}
