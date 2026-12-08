# Architecture

## Shape

Static site, no backend, no database. Astro renders every page at build time; Cloudflare Pages serves
the `dist/` folder. JavaScript ships only for the theme toggle and mobile menu (inline, small) and two
React islands: the project filter and the resume switcher.

```
src/
  content/            Markdown/MDX content (projects, labs, journal, troubleshooting, writing, roadmap.yaml)
  content.config.ts   Collection schemas (Zod). Every collection has draft + date.
  data/               Typed data: profile, skills, resume, navigation, diagrams, categories
  utils/              Pure functions (dates, visibility, activity, seo, placeholders) — unit tested
  components/         layout/, ui/, diagrams/, projects/, lab/, resume/, sections/
  layouts/            BaseLayout (head, theme, status bar), DocLayout (long-form pages)
  pages/              Routes
scripts/              CLI and build helpers (new-entry, content-scan, preview build, PDFs, OG image)
tests/unit, tests/e2e
```

## Content modes

| Mode | How | Drafts | Indexing |
|---|---|---|---|
| Production | `pnpm build` | excluded everywhere | sitemap, robots allow |
| Preview | `pnpm dev` or `pnpm build:preview` (`SHOW_DRAFTS=true`) | shown with a "Draft" badge | `noindex`, robots `Disallow: /`, no sitemap |

All pages read content through `getVisible()` (`src/utils/content.ts`), which applies `isVisible()`.
The activity heatmap and streaks (`src/utils/activity.ts`) are computed from the same visible set, so a
draft can never count. Sections with nothing published (Lab, Writing) disappear from navigation and the
sitemap automatically (`getNavVisibility()`, `astro.config.mjs`).

Evidence links between entries (roadmap → lab, lab → project) are resolved by `resolveEvidence()`,
which drops links whose target is not visible, so production never links to a draft.

## Design

Tokens (oklch, light and dark) in `src/styles/global.css`; documented in [DESIGN.md](../DESIGN.md).
Architecture diagrams are hand-built SVG from specs in `src/data/diagrams.ts` — no Mermaid, no runtime JS.

## Security

- Hashed Content-Security-Policy per page (Astro `security.csp`) plus headers in `public/_headers`.
- No forms, no third-party scripts, no analytics.
- `pnpm content:scan` blocks AWS keys, account IDs/ARNs, private IPs, private keys, tokens, secret
  assignments and unknown email addresses in published content (CI runs it).
