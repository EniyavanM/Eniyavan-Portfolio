# Eniyavan M. Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, "control plane"-styled portfolio + living engineering lab + dual ATS resume system for Eniyavan M., shipped with clearly-marked test data.

**Architecture:** Astro 7 static output. All content in Zod-validated content collections and `src/data/*.ts`; build-time pure functions (activity, visibility, placeholders) unit-tested with Vitest; two React islands (project filter, resume switcher); everything else zero-JS Astro components. A single `contentMode` ("production" | "preview") decides draft visibility and indexing.

**Tech Stack:** Node ≥22.12 (local 24.22), pnpm 12, astro 7.4, @astrojs/react 7.1, @astrojs/mdx 8.1, @astrojs/sitemap 3.7, @astrojs/rss 4.0, @astrojs/check 0.9 + typescript 6.x (check does not support TS 7), tailwindcss 4.3 + @tailwindcss/vite, react 19.3, @lucide/astro + lucide-react, @biomejs/biome 2.6, vitest 5.1, @playwright/test 1.65, @axe-core/playwright 4.14. Fonts via Astro Fonts API (fontsource provider, Geist + Geist Mono).

**Spec:** `docs/superpowers/specs/2026-12-08-portfolio-design.md` (including the Addendum).

## Global Constraints

- Imports: `z` from `astro/zod`; `defineCollection`, `reference`, `getCollection`, `render` from `astro:content`; `glob`, `file` from `astro/loaders`; config at `src/content.config.ts`; entries keyed by `entry.id` (no `slug`).
- Zod 4: `z.email()`, `z.url()`; custom messages use `error:`.
- `astro.config.mjs`: `output: 'static'`, `compressHTML: true`, `site: process.env.SITE_URL ?? 'https://example.com'`.
- Dates in frontmatter are `YYYY-MM-DD` strings interpreted as Asia/Kolkata calendar dates. Never `new Date('YYYY-MM-DD')` for display/grouping (UTC shift).
- Production mode: drafts excluded from pages, nav, sitemap, RSS, activity. Preview mode (`astro dev` or `SHOW_DRAFTS=true`): drafts shown with "Draft" badge, `noindex` everywhere, robots `Disallow: /`, no sitemap.
- No fabricated metrics, employers, certifications, uptime. Placeholders use the `[Bracketed]` convention or `example.com`.
- Accessibility: WCAG AA contrast both themes, status never by color alone, visible focus, `prefers-reduced-motion` disables motion.
- Client JS only in: theme toggle + mobile menu inline scripts, `ProjectFilter` island, `ResumeSwitcher` island, `ClientRouter`.
- No database, backend, trackers, or deployment.
- Resume filenames: `Eniyavan_M_Software_Developer_Resume.pdf`, `Eniyavan_M_Cloud_DevOps_Resume.pdf` in `public/resumes/`.

## Review Focus

1. An entry dated today in IST but built at 23:30 UTC the previous day: the heatmap and streak must use IST "today" (TZ-pinned tests in Task 5).
2. A roadmap or lab `related` link pointing at a draft: in production the link must disappear, not 404 (test in Task 9).
3. Profile with GitHub/LinkedIn unset: no empty `href`, no `sameAs` entry, no broken footer icon (tests in Tasks 3 and 12).
4. The resume growing past one A4 page after real data: the PDF script must fail loudly, not silently produce two pages (assertion in Task 11).
5. Pasting a real AWS key/account ID/private IP into a published troubleshooting note: `content:scan` must fail CI (tests in Task 13).

---

### Task 1: Scaffold and tooling

**Files:** Create `package.json`, `astro.config.mjs`, `tsconfig.json`, `biome.json`, `.gitignore`, `.nvmrc` (`24`), `src/env.d.ts`, `src/pages/index.astro` (temporary), `src/styles/global.css`, `vitest.config.ts`.

- [ ] Step 1: Write `package.json` scripts: `dev`, `build` (`astro build`), `build:preview` (`SHOW_DRAFTS=true astro build --outDir dist-preview` via `cross-env`-free node wrapper `scripts/build-preview.mjs`), `preview`, `check` (`biome check . && astro check`), `format`, `test` (`vitest run && playwright test`), `test:unit`, `test:e2e`, `resume:pdf`, `new:lab`, `new:learning`, `new:troubleshooting`, `content:scan`. `packageManager: pnpm@12.21.0`, `engines.node >=22.12`.
- [ ] Step 2: `pnpm add` runtime + dev deps listed in Tech Stack. Add Tailwind via `@tailwindcss/vite` plugin; integrations: mdx, react, sitemap (filter set in Task 12).
- [ ] Step 3: Fonts API config: Geist (`--font-geist`) and Geist Mono (`--font-geist-mono`) via `fontProviders.fontsource()`.
- [ ] Step 4: Verify: `pnpm build` → exits 0 and `dist/index.html` exists; `pnpm check` → 0 errors.
- [ ] Step 5: Commit `chore: scaffold astro 7 project with tooling`.

### Task 2: Site mode, profile, navigation data

**Files:** Create `src/data/site.ts`, `src/data/profile.ts`, `src/data/navigation.ts`, `src/utils/placeholders.ts`; Test `tests/unit/placeholders.test.ts`, `tests/unit/navigation.test.ts`.

**Interfaces — Produces:**
- `contentMode: 'production' | 'preview'` and `showDrafts: boolean` (from `import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === 'true'`; for node scripts `process.env`).
- `profile: Profile` with `name, shortName, handle, roles[], headline, intro, location: string|null, email: string|null, links: { github: string|null, linkedin: string|null }, education: {...}|null, region: string, availability: string`.
- `isPlaceholder(value: string|null|undefined): boolean` → true for null/empty, `[...]` bracketed, or `example.com`.
- `listPlaceholderFields(obj: object, prefix?): string[]` (dot paths).
- `getNavItems(visibility: { lab: boolean; writing: boolean; experience: boolean }): NavItem[]` returning Home, About, Projects, Lab?, Writing?, Resume, Contact in that order.

- [ ] Step 1: Tests: `isPlaceholder('[Your University]') === true`, `isPlaceholder('you@example.com') === true`, `isPlaceholder('Chennai') === false`, `isPlaceholder(null) === true`; `listPlaceholderFields({a:{b:'[X]'},c:'ok'})` → `['a.b']`; `getNavItems({lab:false,writing:false,experience:false}).map(i=>i.label)` → `['Home','About','Projects','Resume','Contact']`; with `lab:true` "Lab" sits between Projects and Writing/Resume.
- [ ] Step 2: run `pnpm test:unit` → FAIL. Step 3: implement. Step 4: PASS. Step 5: commit `feat: profile, navigation and placeholder utilities`.

### Task 3: Design system + base layout (Impeccable pass)

**Files:** `src/styles/global.css` (tokens via `@theme`), `src/layouts/BaseLayout.astro`, `src/components/layout/{StatusBar,SiteHeader,MobileMenu,ThemeToggle,SiteFooter,Seo,SkipLink}.astro`, `src/components/ui/{Eyebrow,StatusMark,Tag,Button,Panel,Breadcrumbs,DraftBadge}.astro`, `src/utils/build-info.ts`, `docs/design-system.md`.

**Interfaces — Produces:** `BaseLayout` props `{ title: string; description: string; canonicalPath?: string; ogImage?: string; type?: 'website'|'article'; noindex?: boolean; breadcrumbs?: {label:string; href:string}[]; jsonLd?: object[] }`. `StatusMark` props `{ status: Status }` where `Status = 'completed'|'in-development'|'prototype'|'learning-lab'|'implemented'|'in-progress'|'planned'|'experimental'|'blocked'`, renders shape + text. `getBuildInfo(): { sha: string; builtAt: string /* YYYY-MM-DD IST */ }` (sha from `git rev-parse --short HEAD`, fallback `local`; `CF_PAGES_COMMIT_SHA` preferred when set).

- [ ] Step 1: Invoke Impeccable to set tokens (neutrals, single teal-green accent with AA-checked light/dark variants, type scale, spacing, radius 2–6px, grid background utility, motion durations) and write `docs/design-system.md`.
- [ ] Step 2: Build layout components. Theme: inline `is:inline` head script reading `localStorage.theme` / `prefers-color-scheme`, setting `data-theme` on `<html>` before paint; toggle button `aria-pressed`. Mobile menu: `<button aria-expanded aria-controls>` + Escape closes + focus returns.
- [ ] Step 3: Footer links rendered only when `!isPlaceholder(link)`.
- [ ] Step 4: Verify `pnpm build` and `pnpm check` pass; visual inspection via Playwright screenshot at 390/768/1440 widths.
- [ ] Step 5: Commit `feat: control plane design system and base layout`.

### Task 4: Content collections + visibility

**Files:** `src/content.config.ts`, `src/utils/content.ts`, `src/utils/dates.ts`; Test `tests/unit/content.test.ts`, `tests/unit/dates.test.ts`.

**Interfaces — Produces:**
- Collections: `projects` (glob `src/content/projects/**/*.mdx`), `writing`, `labs` (glob `src/content/labs/*/index.mdx`, id = folder name), `journal`, `troubleshooting` (folder per entry), `roadmap` (`file('src/content/roadmap.yaml')`). Fields as spec Addendum; `draft: z.boolean().default(true)` for labs/journal/troubleshooting/writing; projects have `draft: z.boolean().default(false)` and `reviewed: z.boolean().default(false)`.
- `dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)`.
- `isVisible(entry: { data: { draft?: boolean } }, showDrafts: boolean): boolean`.
- `getVisible<C>(collection: C): Promise<CollectionEntry<C>[]>` sorted by `data.date` desc (projects by `order`).
- `istToday(now?: Date): string`, `formatDate(d: string): string` (e.g. `8 Dec 2026`), `readingMinutes(body: string): number` (200 wpm, min 1).

- [ ] Step 1: Tests: `isVisible({data:{draft:true}}, false) === false`, `(…, true) === true`; `istToday(new Date('2026-12-07T18:45:00Z')) === '2026-12-08'`; `istToday(new Date('2026-12-07T18:15:00Z')) === '2026-12-07'`; `formatDate('2026-12-08') === '8 Dec 2026'` regardless of `process.env.TZ`; `readingMinutes('word '.repeat(450)) === 3`.
- [ ] Step 2: FAIL → implement → PASS. Step 3: `pnpm build` validates (empty collections allowed). Commit `feat: content collections and visibility rules`.

### Task 5: Activity engine (TDD)

**Files:** `src/utils/activity.ts`; Test `tests/unit/activity.test.ts`.

**Interfaces — Produces:**
```ts
type ActivityItem = { date: string; kind: 'lab'|'journal'|'troubleshooting'; topics: string[]; completed?: boolean; title: string; href: string };
type ActivitySummary = { completedLabs: number; activeDays: number; currentStreak: number; longestStreak: number; topics: string[]; total: number };
type HeatCell = { date: string; count: number; level: 0|1|2|3|4; items: ActivityItem[]; inRange: boolean };
summarize(items: ActivityItem[], today: string): ActivitySummary;
buildHeatmap(items: ActivityItem[], today: string, weeks = 53): HeatCell[][]; // columns = weeks, Monday-first rows, last column contains today; future days inRange=false
```
Topic normalization: lowercase, trim, collapse whitespace/hyphens.
Current streak: consecutive active days ending at `today`, or at `today-1` if today has none; else 0.

- [ ] Step 1: Tests: empty → all zeros; dates `['2026-12-06','2026-12-07','2026-12-08']`, today `2026-12-08` → current 3, longest 3; same with today `2026-12-09` → current 3; today `2026-12-10` → current 0, longest 3; two items same day → activeDays 1, count 2; topics `['AWS IAM','aws-iam',' Docker ']` → `['aws iam','docker']`; completedLabs counts only `kind==='lab' && completed`; heatmap has 53 columns × 7 rows, cell for today exists, cells after today `inRange:false`; levels: 0 for 0, 4 for max count; month boundary/leap day `2028-02-29` handled.
- [ ] Step 2: FAIL → implement → PASS → commit `feat: activity summary and heatmap engine`.

### Task 6: Architecture diagram component

**Files:** `src/components/diagrams/Diagram.astro`, `src/data/diagrams.ts`.

**Interfaces — Produces:** `type DiagramSpec = { id: string; title: string; description: string; width: number; height: number; groups: {id,label,x,y,w,h,kind?:'vpc'|'subnet'|'zone'}[]; nodes: {id,label,sub?,x,y,w?,kind?:'service'|'user'|'store'|'external'}[]; edges: {from,to,label?,dashed?}[] }`; `diagrams: Record<string, DiagramSpec>` with ids `site-deploy`, `crowdguard`, `daymark`, `aws-infra`. `<Diagram id="…" animate?>` renders responsive `<svg role="img" aria-labelledby>` with `<title>`/`<desc>`, `viewBox`, orthogonal edge routing (simple L-shapes), plus a visually-hidden `<ol>` text equivalent of edges. Throws at build if id or edge endpoints are unknown.

- [ ] Step 1: Implement; Step 2: render all 4 on a temporary page, screenshot light/dark, inspect. Step 3: commit `feat: data-driven SVG architecture diagrams`.

### Task 7: Homepage + skills

**Files:** `src/data/skills.ts`, `src/pages/index.astro`, `src/components/sections/{Hero,FeaturedStacks,Capabilities,Principles,ActivityStrip,ContactStrip}.astro`.

**Interfaces:** `skills: { id: string; title: string; plain: string /* recruiter-friendly line */; items: { name: string; level: 'applied'|'learning' }[] }[]` with the four categories and items from the brief (level guesses marked in a comment as test data). `ActivityStrip` renders only when `summary.total > 0`.

- [ ] Step 1: Build sections per spec (hero with `site-deploy` diagram; CTA hrefs `/projects` and `/resume`). Step 2: build + screenshot 3 widths. Step 3: commit `feat: homepage`.

### Task 8: Projects

**Files:** `src/content/projects/{crowdguard-ai,daymark,aws-cloud-infrastructure}.mdx`, `src/pages/projects/index.astro`, `src/pages/projects/[slug].astro`, `src/components/projects/{ProjectFilter.tsx,ProjectRow.astro,ResourceHeader.astro,FeatureStatusList.astro,CaseStudyToc.astro}`.

**Interfaces:** `ProjectFilter` props `{ projects: { id, title, summary, status, categories: ('software'|'cloud'|'devops'|'ai')[], stack: string[], href }[] }`, filter buttons `All, Software development, Cloud engineering, DevOps, Artificial intelligence` with `aria-pressed`; server-rendered list is visible without JS (island `client:load` progressively enhances; URL `?category=`). Case study page: ResourceHeader, review-pending note when `!reviewed`, TOC from `render()` headings (h2), the 15 sections as h2s, feature status list, prev/next.

- [ ] Step 1: Write the three case studies (15 sections each; CrowdGuard validation disclaimer; AWS no-HA claim). Step 2: build pages. Step 3: e2e later (Task 14). Commit `feat: projects and case studies`.

### Task 9: Living lab

**Files:** `src/content/labs/<3 samples>/index.mdx`, `src/content/journal/<6 samples>.mdx`, `src/content/troubleshooting/<2 samples>/index.mdx`, `src/content/roadmap.yaml`, `src/pages/lab/{index,activity,roadmap}.astro`, `src/pages/lab/tasks/{index,[slug]}.astro`, `src/pages/lab/journal/{index,[slug]}.astro`, `src/pages/lab/troubleshooting/{index,[slug]}.astro`, `src/components/lab/{Heatmap,ActivitySummary,EntryRow,LabSubnav,EvidenceLinks}.astro`, `src/utils/lab.ts`.

**Interfaces:** `getActivityItems(): Promise<ActivityItem[]>` (visible entries only); `resolveEvidence(refs): Promise<{label, href}[]>` dropping invisible targets. All samples `draft: true`. Pages render honest empty state when no entries. Lab pages are only generated when visible entries exist **or** always generated? → Always generated (stable URLs); nav hides Lab until `getActivityItems().length > 0`.

- [ ] Step 1: Write samples (clearly "Sample entry — replace" in summary). Step 2: build pages + heatmap (CSS grid, `role="img"` summary label, each cell `<span>` with `aria-label`/`title`, table alternative on `/lab/activity`). Step 3: commit `feat: engineering lab, journal, troubleshooting, roadmap, activity`.

### Task 10: Remaining pages

**Files:** `src/pages/{about,experience,contact,404}.astro`, `src/pages/writing/{index,[slug]}.astro`, `src/pages/rss.xml.ts`, `src/content/writing/sample-docker-networking.mdx` (draft), `src/data/experience.ts`.

- [ ] Step 1: Build pages; writing detail has TOC, reading time, tags, related (shared tags). Contact uses `mailto:` only when email configured, otherwise explains how to reach via configured links. 404 styled as "404 · route not found" with links home. Step 2: commit `feat: about, experience, writing, contact, 404`.

### Task 11: Resume system

**Files:** `src/data/resume.ts`, `src/components/resume/{ResumeDocument.astro,ResumeSwitcher.tsx}`, `src/pages/resume/index.astro`, `src/pages/resume/print/[variant].astro`, `src/styles/resume-print.css`, `scripts/generate-resumes.mjs`.

**Interfaces:** `type ResumeVariant = 'software' | 'cloud-devops'`; `getResume(v: ResumeVariant): ResumeView` (`{ variant, title, fileName, summary, skills: {label, items: string[]}[], projects: {name, line, bullets: string[]}[], education, links }`). Script: `node scripts/generate-resumes.mjs [--allow-placeholders]` → builds preview server from `dist`, prints both variants with `format: 'A4'`, then re-opens the PDF page count check (`page.evaluate` of `document.documentElement.scrollHeight <= A4 px` before printing, and counting `/Type /Page` in output). Exit 1 if >1 page or if placeholders remain without the flag.

- [ ] Step 1: Unit test `tests/unit/resume.test.ts`: both variants return same name/education; software variant lists "Software development" skills group first; cloud-devops lists "Cloud" first; `fileName` values match Global Constraints. Step 2: FAIL → implement → PASS. Step 3: page + print route + script; run `pnpm resume:pdf --allow-placeholders` → 2 PDFs, each 1 page. Commit `feat: dual ATS resume system with PDF generation`.

### Task 12: SEO, security headers, favicon, OG

**Files:** `src/utils/seo.ts`, `src/pages/robots.txt.ts`, `public/_headers`, `public/favicon.svg`, `public/og-default.png` (generated by `scripts/generate-og.mjs` via Playwright screenshot of `/og` page), `src/pages/og.astro` (noindex), `astro.config.mjs` sitemap `filter`.

**Interfaces:** `personJsonLd(profile): object` (omit unset fields; `sameAs` only configured links), `articleJsonLd(...)`, `breadcrumbJsonLd(items)`.

- [ ] Step 1: Unit test `tests/unit/seo.test.ts`: with github/linkedin null → no `sameAs`; with github set → `sameAs` equals `[github]`; email placeholder omitted. Step 2: FAIL → implement → PASS. Step 3: sitemap filter excludes `/resume/print/`, `/og`, `/404`; preview mode disables sitemap integration. CSP: `default-src 'self'; script-src 'self' 'sha256-<theme>'…` — Astro inlines scripts, so use `script-src 'self' 'unsafe-inline'`-free approach: hash computed by a post-build script `scripts/csp-hashes.mjs` that writes `_headers` into `dist`. Commit `feat: seo, structured data and security headers`.

### Task 13: Content CLI + scanner

**Files:** `scripts/new-entry.mjs`, `scripts/content-scan.mjs`, `scripts/lib/{slug.mjs,ist-date.mjs,scan-rules.mjs}`, `templates/{lab,learning,troubleshooting}.mdx`; Test `tests/unit/cli.test.ts`.

**Interfaces:** `slugify(s): string`; `istDate(now?): string`; `scanText(text): { rule: string; match: string; line: number }[]` with rules `aws-access-key` (`AKIA|ASIA[0-9A-Z]{16}`), `aws-account-id` (12 digits in ARN or standalone with `account` context), `arn`, `private-ipv4` (10/8, 172.16/12, 192.168/16), `secret-assignment` (`(secret|token|password|api[_-]?key)\s*[:=]\s*\S{8,}`), `private-key` (`-----BEGIN .* PRIVATE KEY-----`), `email` (except configured public email and `example.com`). Allow-list comment `<!-- scan-ignore: reason -->` on the same/previous line. CLI args: `pnpm new:lab "Title" --category aws --tags vpc,nginx` (also interactive prompts via `node:readline` when args missing).

- [ ] Step 1: Tests: `slugify('VPC + ALB: Day 1!') === 'vpc-alb-day-1'`; `scanText('key AKIAABCDEFGHIJKLMNOP')` has `aws-access-key`; `scanText('host 10.0.1.25')` has `private-ipv4`; `scanText('host 8.8.8.8')` empty; `scanText('arn:aws:iam::123456789012:role/x')` has `arn`; ignore comment suppresses. Step 2: FAIL → implement → PASS. Step 3: run `pnpm new:learning "Test entry"` → file created with `draft: true`, rerun refuses overwrite; delete test file. Commit `feat: content publishing cli and secret scanner`.

### Task 14: End-to-end tests

**Files:** `playwright.config.ts`, `tests/e2e/{navigation,theme,projects,resume,seo,lab-preview,a11y,links,errors}.spec.ts`.

Projects: `prod` (webServer `pnpm build && pnpm preview --port 4321`) and `preview` (`node scripts/build-preview.mjs && astro preview --outDir dist-preview --port 4322`); viewports mobile 390×844, tablet 768×1024, desktop 1440×900 for nav/layout specs.

- [ ] Tests (assertions): nav links reach 200 pages; Lab and Writing absent from prod nav; mobile menu opens with Enter, closes with Escape, focus returns to toggle; theme toggle flips `data-theme` and persists after reload; project filter "Cloud engineering" shows only aws project, URL has `?category=cloud`; each project page has 15 h2 sections and title; resume switch sets `?v=cloud-devops` and heading changes; every page has unique `<title>`, meta description, canonical; `/sitemap-index.xml` has no `/lab/journal/` sample slugs and no `/resume/print/`; `robots.txt` in preview disallows all; unknown route returns 404 page; internal link crawl from `/` finds no 404s; axe has no serious/critical violations on `/`, `/projects`, a case study, `/resume`, `/lab` (preview), both themes; preview build: `/lab` shows heatmap with ≥1 active cell and Draft badges.
- [ ] Run `pnpm test:e2e` → all pass. Commit `test: end-to-end coverage`.

### Task 15: CI, docs, review, measurement

**Files:** `.github/workflows/ci.yml`, `README.md`, `CLAUDE.md`, `docs/{architecture,content-guide,resume-guide,deployment,testing,personal-info-checklist}.md`.

- [ ] Step 1: CI: checkout (fetch-depth 0 for sha), pnpm/action-setup, setup-node 24 with pnpm cache, `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm content:scan`, `pnpm test:unit`, `pnpm exec playwright install --with-deps chromium`, `pnpm test:e2e`, upload report on failure. No deploy job.
- [ ] Step 2: Docs incl. Cloudflare Pages settings (framework preset Astro, build `pnpm build`, output `dist`, `NODE_VERSION=24`, `SITE_URL`), optional deploy-hook cron (documented, disabled).
- [ ] Step 3: Impeccable critique/audit of rendered pages (screenshots light/dark × 3 widths); fix issues.
- [ ] Step 4: Lighthouse (`npx lighthouse` against `pnpm preview`) on `/`, a case study, `/resume`; record real scores in `docs/testing.md`.
- [ ] Step 5: Full verification: `pnpm check && pnpm test && pnpm build`. Commit `docs: ci, guides and verification results`.
