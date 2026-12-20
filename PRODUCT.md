# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7 (static output) + TypeScript, React islands only where interaction needs it, Tailwind CSS v4, MDX content collections, pnpm, Biome, Vitest, Playwright, GitHub Actions, GitHub Pages. Fixed by the owner's brief.

## Users

Primary: technical recruiters doing a 30–90 second scan to decide whether Eniyavan M. fits an entry-level Software Developer, Cloud Engineer or DevOps Engineer opening (confirmed by owner: "recruiter scan first"). They need the role fit, the resume, and a credible signal of practical work, in plain language.

Secondary: hiring managers and engineering leads who follow a link into a case study, lab or troubleshooting note to judge depth of reasoning. Occasional: potential clients.

The owner (Eniyavan) is also a user: they publish labs, daily learning entries and troubleshooting notes regularly via CLI-generated Markdown.

## Product Purpose

Establish Eniyavan's professional engineering identity as an aspiring Software Developer and Cloud & DevOps Engineer, and keep it current: a "living engineering portfolio" where published practical work (labs, journal, troubleshooting) visibly accumulates over a career. Success: a recruiter reaches a resume or a case study in one click and leaves with an accurate, credible picture; an engineer finds real reasoning, not buzzwords.

## Positioning

Evidence over claims. Every skill is marked applied vs. currently learning; every project and feature carries an honest status; activity metrics are computed only from published entries. The site's own deploy path is shown as real infrastructure. A generic portfolio cannot truthfully copy a public, dated trail of labs and fixes.

## Operating Context

Read on laptops during screening and on phones from LinkedIn or email links. Resumes are downloaded as PDFs and parsed by ATS. Owner updates content from the terminal (`pnpm new:lab`, `pnpm new:learning`, `pnpm new:troubleshooting`), commits, and GitHub Actions builds and deploys main to GitHub Pages. Dates are Asia/Kolkata.

## Capabilities and Constraints

- Routes: home, about, projects + case studies, experience, writing, resume, contact, 404, and the Lab (tasks, journal, troubleshooting, roadmap, activity).
- Two ATS resumes (Software Developer; Cloud & DevOps), one A4 page, generated as PDFs.
- No backend, database, auth, analytics, trackers or contact form; email link only.
- Drafts never appear in production pages, sitemaps or metrics.
- Empty sections stay out of navigation until real content exists.
- Personal details (education, links, email, location) are currently placeholders.

## Brand Commitments

- Name: Eniyavan M. Headline: "Building software. Engineering infrastructure."
- Voice: plain, precise, modest; entry-level and honest about it; no marketing superlatives, no implied seniority.
- Owner-approved visual direction (binding): "Control plane" — a refined infrastructure-console identity; Geist + Geist Mono; near-black/off-white neutrals with a single teal-green accent; faint blueprint grid; real build commit hash; shape+label status vocabulary. Must not become a cluttered monitoring dashboard or terminal cosplay.

## Evidence on Hand

Currently test data only. Three project case studies (CrowdGuard AI, Daymark, AWS Cloud Infrastructure) are drafts pending owner review; no repository links, screenshots, metrics, employers or certifications are confirmed. Do not fabricate any of them. CrowdGuard's risk model is not validated; the AWS project makes no production high-availability claim.

## Product Principles

1. Recruiter first, engineer rewarded: plain-language summary on top, engineering depth one click down.
2. Every claim is traceable to evidence or labelled as planned/learning.
3. Content-driven: adding a project, lab or entry never requires touching a component.
4. Static, fast, private: no tracking, minimal JavaScript.
5. Built to grow with a career: structures that look right with 3 entries and with 300.

## Accessibility & Inclusion

WCAG 2.2 AA contrast in both themes, full keyboard operation, visible focus, status never conveyed by colour alone, `prefers-reduced-motion` honoured, screen-reader text equivalents for diagrams and the heatmap.
