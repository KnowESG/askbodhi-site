# Contributing to the AskBodhi website

How the site is put together and the rules for changing it. The step-by-step release process is in [docs/WEBSITE-CHANGES.md](docs/WEBSITE-CHANGES.md); the non-negotiables are in [CLAUDE.md](CLAUDE.md).

## What the site says

**Line:** "Word gevonden in Google én ChatGPT. Groei zonder verspilling." / "Get found in Google and ChatGPT. Grow without the waste."

Use this line, word for word, wherever the site introduces itself: the hero, the homepage title, the footer, the share images (`src/app/og-*.png`), the company data (`src/components/JsonLd.tsx`) and `public/llms.txt`.

**Order of the offer:** findability in Google and AI (SEO, GEO, conversion, advice on ads) comes first. From month 7 the client's own AI colleague (technology: the Bodhi Engine). Custom process work follows once the client is found well. AskBodhi does not manage ads.

**Tone:** plain, direct, no jargon. Numbers only with a source and a date. Write Dutch first; the English says the same thing.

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
src/middleware.ts              Language redirects
src/components/home/           HomeSections.tsx (all homepage sections), Clients.tsx
src/components/assessment/     Steps of the free scan
src/components/CallLink.tsx    "Book a call": calendar if configured, else the contact form
src/components/WhatsAppLink.tsx  WhatsApp button, hidden until a number is configured
src/lib/leads.ts               Lead email (Resend) plus stored copy (Upstash)
src/lib/kv.ts                  Upstash client, also used for scan limits
src/lib/events.ts              Conversion events for Vercel Web Analytics
src/lib/source.ts              Referrer and campaign tags, sent along with a lead
src/lib/flags.ts               ONE_SCREEN_SCAN: switch for the new one-screen scan
src/content/legal.ts           Privacy statement, terms, colofon (NL and EN)
src/components/JsonLd.tsx      Organization, services, website and FAQ structured data
```

## Measurement and privacy

- Vercel Web Analytics is cookieless. Events: `scan_started`, `scan_completed`, `call_clicked`, `contact_sent`, `whatsapp_clicked`. Never send what a visitor typed.
- A lead carries where the visit came from (referrer and `utm_*` tags). Stored in `sessionStorage` only.
- Change the privacy statement (`src/content/legal.ts`) **before** collecting anything new.

## Brand: Luminous Clarity

Teal `#0F766E` (primary), warm stone background `#FAFAF9`, charcoal `#1C1917` headings. Lora for headings, Instrument Sans for body text, Geist Mono for numbers. Use the tokens in `globals.css`, not new colours.

## Open items outside the code

- Register askbodhi.ai in Google Search Console and set up a Google Business Profile.
- Archive the old `repositioning-v5` branch and the `aapka4u/askbodhi-site` copy.
