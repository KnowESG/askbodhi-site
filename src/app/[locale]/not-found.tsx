import { useTranslations } from "next-intl";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <>
      {/* React 19 moves this into <head>: a translated browser-tab title for unknown addresses. */}
      <title>{`${t("metaTitle")} | AskBodhi`}</title>
      <Header />
      <main id="main" className="flex-1">
        <div className="ab-wrap ab-404">
          <h1>{t("title")}</h1>
          <p>{t("text")}</p>
          <div className="ab-hero__ctas">
            <Link href="/" className="ab-btn ab-btn--primary">{t("home")}</Link>
            <Link href="/assessment" className="ab-btn ab-btn--ghost">{t("scan")}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
