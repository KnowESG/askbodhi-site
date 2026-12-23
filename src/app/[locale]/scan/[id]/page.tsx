import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScanReportView from "@/components/scan/ScanReportView";
import { getScan } from "@/lib/scan/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; id: string }> };

/*
 * A visitor's scan report. The address is a long random id, so only people with the
 * link can open it. Never indexed, never in the sitemap, and deliberately NOT blocked
 * in robots.txt: a blocked page can't be crawled, so Google would never see the noindex.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "oneScan.report" });
  return {
    title: t("metaTitle"),
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    referrer: "no-referrer",
  };
}

export default async function ScanReportPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const scan = await getScan(id);
  if (!scan) notFound();
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <ScanReportView initial={scan} />
      </main>
      <Footer />
    </>
  );
}
