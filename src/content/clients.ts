/*
 * Client stories on the homepage (Results section). The big numbers live only in the dark band
 * (messages → home.results.stats), so the stories carry no numbers. Purpose: show how we work, not divulge client data.
 * Rules: high level only (multiples, direction), no raw client metrics, no page counts, one line each.
 * Named only with written consent (EximPe: yes; others anonymised). No logos.
 * Figures are rounded from Google Search Console, 2026. Ahrefs disagrees with GSC on EximPe traffic,
 * so no visit counts are shown. The source note lives in messages → home.results.note.
 */

export type ClientCard = {
  /** Who the client is: sector, and the name only with written consent. */
  title: string;
  /** What changed, in one line. */
  text: string;
  did: string[];
};

export const CLIENTS: Record<"nl" | "en", { cards: ClientCard[] }> = {
  nl: {
    cards: [
      { title: "Uitgeverij- en drukkerijgroep", text: "Posities omhoog, leadmeting op orde, nu een nieuwe site.", did: ["SEO", "Leadmeting op maat", "Herbouw"] },
      { title: "Financieel adviseur, 't Gooi", text: "Nieuwe site in drie maanden, gebouwd voor Google en AI.", did: ["Website", "Goedkeuring in het systeem", "Eigendom"] },
      { title: "EximPe, internationale betalingen", text: "Van blogverkeer naar tools die kopers gebruiken.", did: ["SEO", "Contentstructuur", "Conversie"] },
    ],
  },
  en: {
    cards: [
      { title: "Publishing and print group", text: "Rankings up, lead tracking fixed, now a new site.", did: ["SEO", "Custom lead tracking", "Rebuild"] },
      { title: "Financial adviser, 't Gooi", text: "New site in three months, built for Google and AI.", did: ["Website", "Approval in the system", "Ownership"] },
      { title: "EximPe, international payments", text: "From blog traffic to tools buyers use.", did: ["SEO", "Content structure", "Conversion"] },
    ],
  },
};
