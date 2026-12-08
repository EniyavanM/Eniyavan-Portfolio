# CLAUDE.md

Guidance for Claude (and other agents) working in this repository.

## What this is

Eniyavan M.'s engineering portfolio: a static Astro 7 site for Software Developer and Cloud/DevOps
roles. It has case studies, two resume versions and a "living" Engineering Lab (hands-on labs, a daily
learning journal, troubleshooting notes, a roadmap and an activity heatmap). There is no backend and no
database, and there must not be one unless the owner asks for it.

Repository: https://github.com/EniyavanM/Eniyavan-Portfolio
Hosting: GitHub Pages project site, https://eniyavanm.github.io/Eniyavan-Portfolio/ (see Deployment).

## Commands

```bash
pnpm dev               # local dev server; drafts visible with a "Draft" badge
pnpm build             # content:scan → astro build → apply-base (production, drafts excluded)
pnpm build:preview     # drafts included → dist-preview/ (noindex, no sitemap)
pnpm check             # Biome lint/format + astro check (types, content schemas)
pnpm test              # Vitest unit + Playwright e2e (builds and serves both modes itself)
pnpm content:scan      # secrets/private-IP/account-ID scan of content
pnpm new:lab|new:learning|new:troubleshooting "Title" --category aws --tags a,b
pnpm resume:pdf        # resume PDFs; refuses while placeholder personal data remains
```

Before every commit: `pnpm check && pnpm test && pnpm build` must pass. Biome formats; don't hand-format.

## Layout

- `src/content/` — Markdown/MDX collections; schemas in `src/content.config.ts`
- `src/data/` — `profile.ts` (all personal data), `resume.ts`, `skills.ts`, `navigation.ts`, `diagrams.ts`
- `src/utils/` — pure, unit-tested logic (dates in IST, visibility, activity/streaks, SEO, URLs)
- `src/components/`, `src/layouts/`, `src/pages/` — UI
- `scripts/` — CLIs and build helpers; `tests/unit`, `tests/e2e`
- Docs: `docs/*.md`, design system in `DESIGN.md` and `docs/design-system.md`

## Rules that must hold

**Content honesty**
- Never invent experience, education, certifications, metrics or project achievements.
- Never publish AI-written text as the owner's own experience. New entries are created as `draft: true`
  and only the owner sets `draft: false`, after review.
- Sample content in the repo is test data and stays `draft: true`.

**Drafts never leak**
- Pages read collections through `getVisible()` (`src/utils/content.ts`), never `getCollection()` directly.
- Drafts must not reach production pages, RSS, the sitemap, evidence links or activity metrics.
- Draft status is read from frontmatter only (`frontmatterDraft()` in `scripts/lib/entries.mjs`).

**Security**
- No secrets, account IDs, ARNs with account numbers, private IPs or internal hostnames in content;
  `pnpm content:scan` enforces this and `pnpm build` runs it first.
- The CSP is hashed per page (`security.csp`): no inline `style=` attributes, no Shiki (Prism is used),
  and no third-party scripts, trackers or analytics.
- No contact form.

**URLs and base path**
- The site may be built under a base path (`BASE_PATH=/Eniyavan-Portfolio` on GitHub Pages).
- Write internal links as root-relative (`/projects`). The `apply-base` post-build step prefixes them.
- In code that builds absolute URLs, use `absoluteUrl()`/`withBase()` from `src/utils/url.ts`.
- Compare against `stripBase(Astro.url.pathname)`, never the raw pathname.

**Dates**
- Asia/Kolkata everywhere (`istToday()` in `src/utils/dates.ts`).

**Design**
- Follow `DESIGN.md`: one teal accent, mono only for real data, no eyebrow labels, hairlines, and status
  shown by shape + word.
- Light and dark themes must both pass WCAG AA.

## Deployment and CI

- `.github/workflows/ci.yml` runs lint, types, content scan, unit tests and e2e tests on pushes and PRs.
- `.github/workflows/deploy.yml` builds for GitHub Pages on pushes to `main`. It publishes only when the
  repository variable `DEPLOY_PAGES` is `true`.
- Do not set that variable, change Pages settings, push to `main`, or create any cloud or paid resource
  without the owner's explicit permission.
