# Eniyavan M. — Portfolio & Resume Site: Design

Date: 2026-12-08 · Status: awaiting approval

## Intent

A personal engineering brand site for Eniyavan M., an entry-level engineer targeting
Software Developer, Cloud Engineer and DevOps Engineer roles. Readers are technical
recruiters, hiring managers and engineering leads, who typically spend 30–90 seconds deciding
whether to read further. The site must (1) make the Cloud/DevOps identity obvious from the
visuals alone, (2) let a reader reach a project case study or a resume PDF in one click,
and (3) never overstate experience.

It ships now with **test data**; the owner replaces it with real information later.

## Goals

- A visually distinctive "control plane" identity: the site reads like a well-made
  infrastructure console, not a template.
- Three in-depth engineering case studies (CrowdGuard AI, Daymark, AWS Cloud Infrastructure),
  plus a content model that adds projects without touching components.
- Two targeted ATS-friendly resumes (Software Developer; Cloud & DevOps) from one data
  source, with reproducible PDF generation.
- Static output, minimal JS, Lighthouse 95+ targets (measured, not claimed).
- Tests, CI and Cloudflare Pages docs ready to use.

## Non-goals

- No backend, database, auth, analytics or contact form (email link only).
- No actual deployment or paid resources; deployment is documented, not performed.
- No CMS.

## Anti-goals (failure even if it "works")

- Fabricated claims: invented employers, metrics, certifications, uptime, or "production-ready"
  language. Placeholders must look like placeholders.
- A terminal-cosplay gimmick (green-on-black, typing animations, fake shells) that hurts
  readability.
- Skill bars, fake stats, gradient blobs, glassmorphism, loading screens.
- Heavy client JS (Mermaid runtime, animation libraries) that hurts performance.

## Constraints

- Stack fixed by the brief: Astro + TypeScript, React islands, Tailwind CSS, Lucide icons,
  Content Collections (Markdown/MDX), pnpm, Playwright, GitHub Actions, Cloudflare Pages.
- Environment: Windows 11, Node 24, pnpm 12, git. Fresh empty folder.
- WCAG AA contrast in both themes; full keyboard access; `prefers-reduced-motion` honored.

## Approaches considered (visual concept)

| Concept | Trade-off | Decision |
|---|---|---|
| **Control plane** — the site as a refined infra console: status bar, "stacks", status states, grid | Strong identity, stays readable and recruiter-friendly; status labels make the honesty rules visible | **Chosen by owner** |
| Topology map — homepage as an interactive VPC diagram | Most striking; weak on mobile, heavy accessibility work | Rejected |
| Pipeline run — page as CI stages | On-theme but drifts toward the "terminal portfolio" cliché | Rejected |

Build approach: one sensible path, since the brief fixes the stack. Builder's calls are listed below.

## Design: the "control plane" identity

**Signature elements** (used with restraint, never decoration-for-its-own-sake):

1. **Status bar** — a thin mono strip above the nav: `eniyavan.dev · region <configurable> ·
   build <short git sha at build time> · ● all systems nominal`. The sha comes from the real
   build (`git rev-parse`), falling back to `local`. No fake uptime numbers.
2. **Deploy-path diagram in the hero** — an SVG showing how *this site* actually ships:
   `git push → GitHub Actions (check · test · build) → Cloudflare Pages → edge`. True by
   construction. A subtle one-shot "packet" animation along the path; static under reduced motion.
3. **Projects as "stacks"** — list rows with a resource identifier (`stack/crowdguard-ai`),
   a status (shape + label), domain tags and the stack. Case-study pages open with a
   "resource header" (status, category, updated, repo/demo links) like a console detail view.
4. **Status vocabulary**, used everywhere implementation honesty matters:
   project status: Completed · In Development · Prototype · Learning Lab;
   feature status inside case studies: ● Implemented · ◐ In progress · ○ Planned · ◇ Experimental.
   Skills: "Applied in projects" vs "Currently learning".
5. **Fine grid + hairline borders** — a faint 24px blueprint grid in the hero and diagram
   panels only; 1px borders define panels; corners near-square (2–6px radius).
6. **Mono metadata** — section eyebrows (`// projects`), identifiers, dates, tags and
   keyboard hints in Geist Mono; prose and headings in Geist Sans.

**Color**: near-black `#0a0b0d`-ish / off-white `#f6f6f3`-ish neutrals with one accent
(proposal: a "signal" green-teal around `oklch(0.78 0.14 165)` on dark, darkened for light
theme to keep AA). Final values set in the design-system pass. Status is never conveyed by
color alone.

**Type**: Geist Sans + Geist Mono, self-hosted, `font-display: swap`, preloaded. Display
headings large and tight; body 16–17px, ~68ch measure for case studies.

**Motion**: CSS only. Short fades and translate on scroll-into-view, hover states, one hero path
animation, Astro view transitions for page navigation. All disabled under reduced motion.

## Information architecture

Routes: `/`, `/about`, `/projects`, `/projects/[slug]`, `/experience`, `/writing`,
`/writing/[slug]`, `/resume`, `/contact`, `/404`, plus `/resume/print/[variant]` (print-only
render used for PDFs, `noindex`), `sitemap`, `robots.txt`, `rss.xml` (writing).

Nav: Home, About, Projects, Writing, Resume, Contact, theme toggle. `Experience` and `Writing`
appear in nav **only if they have content** (computed from data/collections). With test
data, Writing has one clearly marked sample article flagged `draft: true` → excluded from
production builds; so Writing is hidden in production until a real article exists.

Homepage sections: status bar + nav → hero (name, designation, headline, intro, CTAs,
GitHub/LinkedIn if configured, deploy-path diagram) → featured stacks (3) → capabilities
by domain (Software, Cloud, DevOps & Infra, Security & Data) with applied/learning split →
engineering principles (7 from brief, each one line) → contact strip → footer.

## Content model

- `src/data/profile.ts` — name, roles, headline, location, email, links, site URL, region
  label. Unset values are `null`/placeholders; UI hides links that are not configured;
  a `isPlaceholder()` helper lets the UI/test flag unfinished fields.
- `src/data/skills.ts` — categories → items `{ name, level: 'applied' | 'learning' }`.
- `src/data/resume.ts` — one source: shared header/education/projects, per-variant ordering
  and emphasis for `software` and `cloud-devops`.
- `src/data/navigation.ts`.
- Content collections (`src/content.config.ts`, Zod-validated): `projects` (MDX, frontmatter:
  title, summary, category[], status, featured, order, stack[], repo?, demo?, updated,
  features[{name,status}], architecture id) and `writing` (MDX: title, description, date,
  tags, draft).
- Case studies follow the 15-section structure in the brief. Test-data prose is written as a
  plausible **draft** and each file carries `reviewed: false`; unreviewed case studies show a
  small "Draft — pending author review" note. CrowdGuard explicitly states the risk model is
  not validated and needs approved venue rules + independently validated severity models.
  AWS infra does not claim production HA.
- Architecture diagrams: data-driven Astro SVG component (nodes, groups, edges), responsive,
  with `<title>/<desc>` and a text equivalent list for screen readers.

## Resume system

- `/resume` page: React island switcher (Software Developer / Cloud & DevOps), URL synced
  (`?v=cloud-devops`), download PDF and Print buttons. Screen preview mirrors the PDF.
- Single-column, standard headings (Summary, Skills, Projects, Education, Certifications only
  if any, Links), selectable text, no tables/graphics/bars, A4 print CSS.
- `scripts/generate-resumes.ts`: builds/serves site, Playwright prints
  `/resume/print/<variant>` to `public/resumes/Eniyavan_M_Software_Developer_Resume.pdf` and
  `..._Cloud_DevOps_Resume.pdf`, asserting one A4 page. Script **refuses to write PDFs for
  publication** while placeholders remain unless `--allow-placeholders` (local preview) is
  passed; placeholder PDFs get a "PREVIEW — placeholder data" footer.

## SEO, security, performance

- Per-page title/description/canonical/OG/Twitter; generated OG image (build-time SVG→PNG
  via a small script or static default); `@astrojs/sitemap`; robots.txt; JSON-LD Person
  (only configured fields, `sameAs` only real links), Article, BreadcrumbList.
- `public/_headers` for Cloudflare Pages: CSP (self + inline hash for theme script), HSTS,
  X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors none; long
  cache for hashed assets.
- External links `rel="noopener noreferrer"`; no third-party scripts or trackers.
- No raw HTML injection from data; content validated by Zod.

## Tooling, tests, CI

- Biome (format + lint), `astro check` (types), Playwright tests at mobile/tablet/desktop:
  navigation, mobile menu (keyboard), theme toggle persistence, project filtering, detail
  pages, resume switching, PDF generation (one page), internal link crawl, SEO tags, 404,
  hidden empty sections, axe accessibility smoke checks.
- `pnpm` scripts: `dev`, `build`, `preview`, `check` (biome + astro check), `test`,
  `resume:pdf`.
- GitHub Actions: install → check → build → Playwright tests. Docs for Cloudflare Pages
  (build `pnpm build`, output `dist`, Node version env) — Pages, not Workers.

## Docs to ship

README, CLAUDE.md, `docs/architecture.md`, `docs/content-guide.md`, `docs/resume-guide.md`,
`docs/deployment.md`, `docs/design-system.md` (DESIGN.md via impeccable), `docs/testing.md`,
`docs/personal-info-checklist.md`.

## Builder's calls (owner may override)

- Hand-built SVG diagrams instead of Mermaid (performance).
- Biome instead of ESLint + Prettier (one tool).
- React only for project filter and resume switcher; vanilla script for theme + mobile menu.
- Accent color proposal above; finalised in the design pass.
- Writing ships one sample article as `draft` (visible in dev only).
- `/experience` ships with a "Practical learning" timeline of placeholder entries clearly
  labelled; hidden from nav until `profile.showExperience` is true.

- Production URL comes from `SITE_URL` (env) with `https://example.com` as the placeholder
  default; the status bar shows a configurable handle, not an unowned real domain.

## Addendum (approved 2026-12-08): Living Engineering Portfolio

Owner approved all builder's calls above and added a "living" layer the owner updates daily.

### Sections and routes (all under one nav item, **Lab**)

| Route | Purpose |
|---|---|
| `/lab` | Hub: activity summary + heatmap, latest entries, links to sub-sections |
| `/lab/tasks`, `/lab/tasks/[slug]` | Engineering Lab tasks (AWS, Docker, Linux, networking, CI/CD, security, software) |
| `/lab/journal`, `/lab/journal/[slug]` | Daily learning journal |
| `/lab/troubleshooting`, `/lab/troubleshooting/[slug]` | Troubleshooting knowledge base |
| `/lab/roadmap` | Learning roadmap: Learning now · Practicing · Planned · Completed, linked to evidence |
| `/lab/activity` | Full activity heatmap + metrics + accessible table alternative |

Plain-language labels for recruiters: "Hands-on labs", "Learning journal", "Troubleshooting
notes", "Roadmap", "Activity". Progressive disclosure: list pages show a one-paragraph summary
and key facts; detail pages hold full engineering documentation.

### Content collections (Zod-validated)

- `labs` (folder per entry, MDX, co-located screenshots via `image()`): title, summary, date
  (`YYYY-MM-DD`, IST), category, tags, status (completed · in-progress · blocked), objective,
  outcome?, architecture? (diagram id), related projects/journal/troubleshooting, draft.
  Body template headings: Objective · Architecture · Steps · Commands · Errors · Root cause ·
  Solution · Verification · Lessons learned.
- `journal` (flat MDX `YYYY-MM-DD-topic.mdx`): date, title, topics, category, summary,
  applied (practical application), mistakes?, references[{title,url}], relatedLabs, draft.
- `troubleshooting`: title, date, category, tags, symptom, environment (sanitized), severity
  (learning-impact wording, not prod incident), resolved, relatedLabs, draft. Body: Symptom ·
  Investigation · Root cause · Solution · Verification · Prevention.
- `roadmap` (YAML file via `file()` loader): topic, category, stage, note, evidence
  (`reference()` to labs/journal/troubleshooting/projects). Evidence links render only if the
  target is published.

### Activity metrics (computed at build time, never stored)

- Source: published `labs`, `journal`, `troubleshooting` entries only. Dates are calendar dates
  in **Asia/Kolkata**; "today" is computed in Asia/Kolkata at build time.
- Metrics: completed lab tasks (status = completed), active learning days (distinct dates
  with ≥1 entry), current streak (consecutive days ending today or yesterday, as of build),
  longest streak, topics explored (distinct normalized tags/topics).
- Heatmap: last 53 weeks, static HTML/SVG (no client JS), 5 intensity steps of the accent,
  each cell with an accessible label; a table alternative on `/lab/activity`; labelled
  "as of <build date> IST". No fabricated numbers: zero entries → an honest empty state.
- Pure functions in `src/utils/activity.ts`, unit-tested with Vitest (timezone edges,
  streaks, draft exclusion).
- Freshness: Cloudflare Pages rebuilds on every push. Optional daily rebuild via a Pages
  deploy hook called from a scheduled GitHub Action is documented but **not enabled**
  (needs the owner's secret).

### Drafts and content modes

- New content defaults to `draft: true`.
- `production` build (default): drafts excluded from pages, nav, sitemap, RSS, search index
  and activity metrics.
- `preview` mode (`astro dev`, or `SHOW_DRAFTS=true` build): drafts included with a visible
  "Draft" badge; the whole site is `noindex`, robots disallows all, no sitemap.
- All test-data labs/journal/troubleshooting/writing ship as drafts, so production shows
  honest empty states and hides Lab from nav until real entries are published.
- Playwright runs against both a production build (exclusion, SEO, core pages) and a preview
  build (rendering of Lab sections with sample data).

### Publishing CLI

`pnpm new:lab`, `pnpm new:learning`, `pnpm new:troubleshooting` (Node scripts, no extra
deps): prompt for title/category/tags, compute today's IST date, create the file from a
template with `draft: true`, refuse to overwrite. `pnpm content:scan` checks non-draft
content for secrets and internal details (AWS keys, account IDs, private IPs, tokens, emails
other than the configured public one, ARNs) and fails CI; it warns on drafts.

### Design extension

Same Control Plane language: lab entries read as "runs" with status markers; troubleshooting
entries as "incident notes" with symptom → root cause → fix; roadmap as a four-lane board
that collapses to a list on mobile. Workspace feel, not a monitoring wall: at most one
heatmap per page, no gauges, no live counters.

## Left to the builder

Exact spacing scale, component breakdown, test file layout, and copy polish within the
honesty rules above.
