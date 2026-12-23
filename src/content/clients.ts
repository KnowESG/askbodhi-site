/*
 * Client stories on the homepage (Results section). Purpose: show how we work, not divulge client data.
 * Rules: high level only (multiples, direction), no raw client metrics, no page counts, at most two sentences.
 * Named only with written consent (EximPe: yes; others anonymised). No logos.
 * Figures are rounded from Google Search Console, 2026. Ahrefs disagrees with GSC on EximPe traffic,
 * so no visit counts are shown. The source note lives in messages → home.results.note.
 */

export type ClientCard = {
  sector: string;
  title: string;
  text: string;
  highlight?: { value: string; label: string };
  did: string[];
};

export const CLIENTS: Record<"nl" | "en", { cards: ClientCard[] }> = {
  nl: {
    cards: [
      {
        sector: "Uitgeverij- en drukkerijgroep",
        title: "Posities fors omhoog, daarna de klikken terugvinden",
        text: "De posities in Google verbeterden flink, maar AI-overzichten beantwoorden steeds meer zoekvragen zelf. We brachten de leadmeting op orde en bouwen de site opnieuw.",
        highlight: { value: "2×+", label: "betere gemiddelde positie in Google, jaar op jaar" },
        did: ["SEO", "GEO-diagnose", "Leadmeting", "Herbouw"],
      },
      {
        sector: "Financieel adviseur · 't Gooi",
        title: "Een nieuwe website in drie maanden, van hen",
        text: "Gebouwd om gevonden te worden in Google en in AI-antwoorden, met lokale pagina's. Een adviseur keurt elke adviespagina goed voordat die online gaat.",
        did: ["SEO", "GEO", "Goedkeuring in het CMS", "Eigendom"],
      },
      {
        sector: "EximPe · internationale betalingen",
        title: "Van blogverkeer naar tools die kopers gebruiken",
        text: "We bouwden de site om van blogartikelen naar handelstools en betaalpagina's. Na nieuwe titels en beschrijvingen werd er ongeveer twee keer zo vaak doorgeklikt.",
        highlight: { value: "~2×", label: "klikratio binnen één maand" },
        did: ["SEO", "Contentstructuur", "Conversie"],
      },
    ],
  },
  en: {
    cards: [
      {
        sector: "Publishing and print group",
        title: "Rankings up sharply, then finding the clicks again",
        text: "Google rankings improved a lot, but AI overviews now answer more and more searches themselves. We fixed the lead tracking and are rebuilding the site.",
        highlight: { value: "2×+", label: "better average Google position, year on year" },
        did: ["SEO", "GEO diagnosis", "Lead tracking", "Rebuild"],
      },
      {
        sector: "Financial adviser · 't Gooi",
        title: "A new website in three months, and they own it",
        text: "Built to be found in Google and in AI answers, with local pages. An adviser approves every advice page before it goes live.",
        did: ["SEO", "GEO", "Approval in the CMS", "Ownership"],
      },
      {
        sector: "EximPe · international payments",
        title: "From blog traffic to tools buyers use",
        text: "We rebuilt the site from blog posts into trade tools and payment pages. After new titles and descriptions, people clicked through about twice as often.",
        highlight: { value: "~2×", label: "click-through rate within one month" },
        did: ["SEO", "Content structure", "Conversion"],
      },
    ],
  },
};
