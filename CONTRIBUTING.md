# Contributing to the AskBodhi website

How the site is put together and the rules for changing it. The step-by-step release process is in [docs/WEBSITE-CHANGES.md](docs/WEBSITE-CHANGES.md); the non-negotiables are in [CLAUDE.md](CLAUDE.md).

## What the site says

**Headline:** "Meer klanten en minder handwerk, met AI die voor uw bedrijf is gebouwd." / "More customers and less manual work, with AI built for your business." Used in the hero, the share images (`src/app/og-*.png`), the company data (`src/components/JsonLd.tsx`) and `public/llms.txt`. Above it on the homepage: "Uw AI-groeipartner" / "Your AI growth partner". The Google title leads with that too and keeps the search terms: "AI-groeipartner voor het mkb: SEO, GEO en maatwerk". AskBodhi is a growth partner, not an SEO agency, and every partnership starts with the diagnosis. The scan field carries the findability promise.
**Footer tagline only:** "Groei zonder verspilling." / "Grow without the waste."

**Order of the offer:** findability in Google and AI (SEO, GEO, conversion, advice on ads) comes first. From month 7 the client's own AI colleague (technology: the Bodhi Engine). Custom process work follows once the client is found well. AskBodhi does not manage ads.

**Writing rules (every string, both languages):**
1. Formal "u", plain Dutch (about B1), sentences under 20 words.
2. Headlines are plain statements, not slogans. At most one punchy headline per page.
3. At most one "Geen …" sentence per section. Say what we do.
4. The AI colleague is never "hij"/"he": "uw AI-collega", "die", "it".
5. Every number has a verifiable source next to it, or it goes.
6. One claim, one wording everywhere: scan free and "about a minute"; prices from €2,450 (months 1–6) and €1,950 (from month 7), excl. VAT, nine months, cancel in month 3, no automatic renewal; client figures "rounded, from Google Search Console, 2026".
7. Say each idea once. 8. Delete dead copy. 9. Explain SEO and GEO the first time; "lek" only in the nav and one heading. 10. No em-dash chains, no exclamation marks.

**Design:** lines and space instead of boxes, one dark band (results), labels at most three per page, monospace only for numbers, no people, screenshots, logos or case pages.

**Colour (tokens in `src/app/globals.css`, nothing else):**
- Proportions: about 70% stone/white, 20% charcoal and stone text, 8% teal, 2% ember.
- Teal = action and good outcomes (buttons, links, results, approval, "after"). Ember = problems only (`--color-ember` for marks, `--color-ember-text` for words). Never teal on a problem, never ember on a good outcome, never ember on a button.
- Buttons: primary teal with white text; secondary white with a charcoal border and charcoal text.
- Every story ends in teal: the problem may be ember, the next step and its button are teal.
- One dark section: the results band in `--color-teal-dark`, white figures, `--color-teal-line` secondary text, dividers white at 18%.
- Pale teal fills at most one full-width section per page (now none), plus small highlights.
- Teal-bright is decoration only; stone-500 is the lightest text (13px minimum). No purple, indigo, violet, red, gradients, glows or dark mode.
- Hex values only in `globals.css`, `LogoMark.tsx`, the generated images and `themeColor`. `npm run verify` runs `scripts/check-contrast.mjs`.

## Rules (the repo is public)

- No personal names of the people behind AskBodhi, and no Person, founder or employee schema.
- Clients are only named with their permission. Use sector and country otherwise. Client cards live in `src/content/clients.ts`.
- No secrets in code. Phone numbers and booking links come from environment variables (`src/lib/contact.ts`).
- Every text change goes into both `messages/nl.json` and `messages/en.json`. `npm run verify` checks the keys match.

## Where things live

```
messages/nl.json, en.json      All copy, per page and section
src/app/[locale]/              Pages: homepage, assessment (scan), contact, legal pages
src/app/api/                   scan (measurements), assessment and contact (lead delivery)
src/proxy.ts                   Language redirects (Next.js 16 name for middleware)
src/components/home/           HomeSections.tsx (all homepage sections), Clients.tsx
src/components/CallLink.tsx    "Book a call": calendar if configured, else the contact form
src/components/WhatsAppLink.tsx  WhatsApp button, hidden until a number is configured
src/lib/leads.ts               Lead email (Resend) plus stored copy (Upstash)
src/lib/kv.ts                  Upstash client, also used for scan limits
src/lib/events.ts              Conversion events for Vercel Web Analytics
src/lib/source.ts              Referrer and campaign tags, sent along with a lead
src/lib/scan/                  One-screen scan: measurements, storage, limits, leaks
src/components/scan/           One-screen scan form and the report page view
src/app/[locale]/scan/[id]/    Report page: long random address, noindex, not in the sitemap
src/content/legal.ts           Privacy statement, terms, colofon (NL and EN)
src/components/JsonLd.tsx      Organization, services, website and FAQ structured data
```

## The free scan

One screen: website, then company, product and region (pre-filled from the homepage, editable), then email.
- While the visitor types, the free part runs: reading the homepage and mobile speed (`/api/scan/start`).
- "Show my result" delivers the lead first, then runs the paid part: Google top-3 rankings in the visitor's
  country against the strongest competitor (Ahrefs) and five buyer questions to Perplexity without the company
  name (`/api/scan/[id]/submit`).
- The report shows evidence per topic and the three biggest leaks in plain words. No overall score. A failed
  lookup reads "not measured", never 0. Reports hold no name or email and are kept for 180 days.
- Limits: 8 starts per visitor per 10 minutes, 5 full scans per visitor per day, `SCAN_MONTHLY_CAP` paid scans a month.

## Measurement and privacy

- Vercel Web Analytics is cookieless. Events: `scan_started`, `scan_completed`, `call_clicked`, `contact_sent`, `whatsapp_clicked`. Never send what a visitor typed.
- A lead carries where the visit came from (referrer and `utm_*` tags). Stored in `sessionStorage` only.
- Change the privacy statement (`src/content/legal.ts`) **before** collecting anything new.

## Brand: Luminous Clarity

Teal `#0F766E` (primary), warm stone background `#FAFAF9`, charcoal `#1C1917` headings. Lora for headings, Instrument Sans for body text, Geist Mono for numbers. Use the tokens in `globals.css`, not new colours.

## Open items outside the code

- Register askbodhi.ai in Google Search Console and set up a Google Business Profile.
- Archive the old `repositioning-v5` branch and the `aapka4u/askbodhi-site` copy.
