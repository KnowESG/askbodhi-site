# AskBodhi

**Get found in Google and ChatGPT. Grow without the waste.**
*Word gevonden in Google én ChatGPT. Groei zonder verspilling.*

Website of AskBodhi, an SEO and GEO growth partner for Dutch SMEs. Dutch is the default language; every page also exists in English.

**Live:** [askbodhi.ai](https://askbodhi.ai) · **Repo is public**: read [CLAUDE.md](CLAUDE.md) before changing anything.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- next-intl: locales `nl` (default) and `en`, always prefixed (`/nl/…`, `/en/…`). Copy lives in `messages/nl.json` and `messages/en.json`.
- Tailwind CSS 4 plus the Luminous Clarity tokens in `src/app/globals.css`
- Vercel (team KnowESG, project `askbodhi-site`): merging to `main` deploys production
- Vercel Web Analytics (cookieless) for page views and conversion events

## Routes

| Route | What it is |
|---|---|
| `/nl`, `/en` | Homepage: hero with website field, three leaks, what we build, the AI colleague, clients, how we work, FAQ |
| `/[locale]/assessment` | Free one-screen scan. `?site=` pre-fills the website. |
| `/[locale]/scan/[id]` | A visitor's scan report: private link, `noindex`, not in the sitemap |
| `/[locale]/contact` | Book a call: calendar link and WhatsApp when configured, plus a contact form |
| `/[locale]/privacy`, `/voorwaarden`, `/colofon` | Legal pages (`src/content/legal.ts`) |
| `/api/scan/start`, `/api/scan/[id]`, `/api/scan/[id]/submit` | One-screen scan: Ahrefs, Google PageSpeed, Perplexity. Shared limits per visitor and a monthly cap. |
| `/api/scan` | Measurements for the old 14-step scan (only used when `ONE_SCREEN_SCAN` is off) |
| `/api/assessment`, `/api/contact` | Lead delivery: email via Resend plus a stored copy in Upstash (`src/lib/leads.ts`) |
| `/og-nl.png`, `/og-en.png` | Share images, rendered at build time (`src/lib/og.tsx`) |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt` | Crawlers, including AI crawlers |

`/` and any path without a language are redirected by `src/middleware.ts` (Dutch for visitors from NL and BE, English for everyone else).

## Settings (Vercel environment variables)

See [.env.example](.env.example). Without the lead-delivery keys, both forms show an error instead of losing a lead. Booking and WhatsApp buttons only appear once their variables are set.

## Development

```bash
npm ci
npm run dev       # http://localhost:3000
npm run verify    # type-check + NL/EN message keys + production build: run before every push
```

## Deployment

Branch → pull request → green CI and a Ready Vercel preview → squash-merge with the site owner's go-ahead. Never push to `main`. Full process and rollback: [docs/WEBSITE-CHANGES.md](docs/WEBSITE-CHANGES.md).
