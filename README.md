# Postcodehub 🇳🇬

A free, fast, SEO-optimised **Nigerian postal code directory** — every code mapped to its state, local government area (LGA) and town. Built for Google + AI search, designed to scale worldwide (Nigeria first).

- **1,680 static pages** — 37 states · 774 LGAs · 420 towns with codes · 444 postal codes
- **Instant client-side search** (Pagefind) — no backend, no database, $0 to run
- **2026 SEO**: canonical, sitemap, robots, OpenGraph/Twitter, JSON-LD (WebSite, Organization, Place, PostalAddress, BreadcrumbList, FAQPage), `llms.txt` for AI crawlers
- **Clean, modern, responsive** UI (Astro + Tailwind v4), tourradar-inspired
- **No fabricated data** — code-less areas are shown honestly with a state-code reference, never guessed

## Tech stack

| Layer | Choice |
|------|--------|
| Framework | [Astro 5](https://astro.build) (static output) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Search | [Pagefind](https://pagefind.app) (generated at build) |
| Sitemap | `@astrojs/sitemap` |
| Hosting | Vercel (free tier) — static, no server cost |

## Data source

Postal codes come from the openly-licensed **[Nigeria-Dataset](https://github.com/Vickylove5223/Nigeria-Dataset)** (MIT licence), consolidated from Nigerian government and community sources (INEC, NBS). State/capital coordinates are public-domain geographic references. The raw file lives at `data/sources/nigeria-data.json`.

## Project structure

```
scripts/build-data.js        # normalises raw source → src/data/*.json (runs in prebuild)
src/data/                    # generated JSON (gitignored; rebuilt from source)
src/lib/lookup.ts            # typed data access helpers
src/layouts/Base.astro       # SEO-rich HTML shell (head, schema, header, footer)
src/components/              # Header, Footer, SearchBar, StateCard, Breadcrumbs, Faq
src/pages/
  index.astro                # home
  search.astro               # Pagefind search (noindex)
  about.astro, faq.astro     # E-E-A-T + FAQ (FAQPage schema)
  robots.txt.ts              # dynamic robots (sitemap + AI crawler rules)
  nigeria/index.astro        # country hub (states by region)
  nigeria/[state]/           # state page (map, all LGAs, Place schema)
  nigeria/[state]/[lga]/     # LGA page (town directory)
  nigeria/[state]/[lga]/[town].astro  # town page (code, copy, PostalAddress)
  postal-code/[code]/        # code lookup (all locations using a code)
public/                      # favicon.svg, og.png, llms.txt
```

## URL structure

```
/nigeria/{state}/                    e.g. /nigeria/lagos/
/nigeria/{state}/{lga}/              e.g. /nigeria/lagos/agege/
/nigeria/{state}/{lga}/{town}/       e.g. /nigeria/lagos/agege/agege/
/postal-code/{code}/                 e.g. /postal-code/100001/
```

## Getting started

```bash
npm install
npm run dev       # http://localhost:4321
```

### Production build

```bash
npm run build     # prebuild (data) → astro build → pagefind index
npm run preview   # serve dist/
```

## Deploy to Vercel

This is a static site — Vercel auto-detects Astro.

1. Push to GitHub.
2. Import the repo in Vercel → framework preset **Astro**.
3. Build command `npm run build`, output dir `dist`.
4. (Optional) Add your domain and update `SITE` in `astro.config.mjs` + `src/consts.ts` to the final URL (used for canonical, sitemap, OG).

> Before launch, change `SITE`/`url` from `https://postcodehub.com.ng` to your real domain in `astro.config.mjs` and `src/consts.ts`, then rebuild.

## Licence & attribution

Code: MIT. Postal code data: MIT via Nigeria-Dataset — please retain attribution. Geographic coordinates: public domain.
