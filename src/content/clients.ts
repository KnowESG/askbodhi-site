/*
 * Client stories on the homepage (Results section). The big numbers live only in the dark band
 * (messages → home.results.stats), so the stories carry no numbers. Purpose: show how we work, not divulge client data.
 * Rules: high level only (multiples, direction), no raw client metrics, no page counts, at most two sentences.
 * Named only with written consent (EximPe: yes; others anonymised). No logos.
 * Figures are rounded from Google Search Console, 2026. Ahrefs disagrees with GSC on EximPe traffic,
 * so no visit counts are shown. The source note lives in messages → home.results.note.
 */

export type ClientCard = {
  sector: string;
  title: string;
  text: string;
  did: string[];
};

export const CLIENTS: Record<"nl" | "en", { cards: ClientCard[] }> = {
  nl: {
    cards: [
      {
        sector: "Uitgeverij- en drukkerijgroep",
        title: "Posities fors omhoog, daarna de klikken terugvinden",
        text: "De posities in Google verbeterden flink, maar Google AI Overviews beantwoorden steeds meer zoekvragen zelf. We brachten de leadmeting op orde en bouwen nu de website opnieuw.",
        did: ["SEO", "Leadmeting op maat", "Herbouw"],
      },
      {
        sector: "Financieel adviseur · 't Gooi",
        title: "Een nieuwe website in drie maanden, en die is van hen",
        text: "Gebouwd om gevonden te worden in Google en in AI-antwoorden, met lokale pagina's. Een adviseur keurt elke adviespagina goed voordat die online gaat.",
        did: ["Website", "Goedkeuring in het systeem", "Eigendom"],
      },
      {
        sector: "EximPe · internationale betalingen",
        title: "Van blogverkeer naar tools die kopers gebruiken",
        text: "We bouwden de site om van blogartikelen naar tools voor internationale handel en betaalpagina's. Na nieuwe titels en beschrijvingen werd er ongeveer twee keer zo vaak doorgeklikt.",
        did: ["SEO", "Contentstructuur", "Conversie"],
      },
    ],
  },
  en: {
    cards: [
      {
        sector: "Publishing and print group",
        title: "Rankings up sharply, then finding the clicks again",
        text: "Google rankings improved a lot, but Google AI Overviews now answer more and more searches themselves. We fixed the lead tracking and are now rebuilding the website.",
        did: ["SEO", "Custom lead tracking", "Rebuild"],
      },
      {
        sector: "Financial adviser · 't Gooi",
        title: "A new website in three months, and they own it",
        text: "Built to be found in Google and in AI answers, with local pages. An adviser approves every advice page before it goes live.",
        did: ["Website", "Approval in the system", "Ownership"],
      },
      {
        sector: "EximPe · international payments",
        title: "From blog traffic to tools buyers use",
        text: "We rebuilt the site from blog posts into trade tools and payment pages. After new titles and descriptions, people clicked through about twice as often.",
        did: ["SEO", "Content structure", "Conversion"],
      },
    ],
  },
};
