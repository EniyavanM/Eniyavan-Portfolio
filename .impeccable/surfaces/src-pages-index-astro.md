---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/layouts/BaseLayout.astro"]
---

## Scope

Route `/` (homepage) of Eniyavan M.'s portfolio; the base layout (status bar, header, footer) it establishes is shared by every route. Mode: Persuade (recruiter decides to open the resume or a case study). Case-study, lab and writing detail pages are Read surfaces inheriting this world.

## Audience, job, action

Recruiter on a laptop or phone, 30–90 s scan. Job: decide fit for entry-level Software / Cloud / DevOps role. Actions: View projects (primary), Download resume (secondary), contact. Proof: the real deploy pipeline of this site, honest project statuses, applied-vs-learning skills. Constraints: no fabricated metrics, placeholders visible as placeholders.

## Direction contract

THESIS: The portfolio is a control plane for one engineer: every surface reads like a well-run infrastructure console (resources, states, pipelines) while staying calm editorial reading. It refuses the category default of hero-with-avatar + skill-logo cloud + same-size project cards.

OWN-WORLD: Off-white/near-black neutral fields with a faint 24px blueprint grid on hero and diagram planes; 1px hairline rules define every region; corners 2–4px; one teal-green signal accent used only for live state, primary action and pipeline flow; Geist for prose and display, Geist Mono only for real data (sha, dates, identifiers, commands); authored SVG status marks (filled, half, ring, diamond) beside text labels.

STORY: Visitor learns in one viewport who Eniyavan is, what roles fit, and sees the actual pipeline that ships this site; scrolls to three "stacks" with honest status, capabilities split applied/learning, principles; acts via projects or resume.

FIRST VIEWPORT: Mono status strip (handle · region · build sha · state) above a quiet header. Blueprint plane: h1 combining name line and two-line display headline "Building software. / Engineering infrastructure." at ~6rem desktop, left-aligned over 8 of 12 columns; intro + primary "View projects" and secondary "Download resume" beneath. Full-bleed pipeline rail spans the bottom of the hero: commit → check → test → build → Cloudflare Pages → edge, nodes on hairlines, one packet travels once on load.

FORM: Pinned control-plane console world, first surface pinned by owner. seed: none (pinned) — owner selected "Control plane (Recommended)": "The site looks like a polished infrastructure console. A thin status bar sits at the top (region, build, commit), projects appear as deployed 'stacks' with status labels".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

The pipeline rail: a single packet runs from the commit sha to the edge once, then rests; the sha matches the status bar.

## Unresolved

Real personal details, project evidence, repo links (owner supplies later).
