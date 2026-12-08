---
name: Eniyavan M. — Portfolio
description: A control plane for one engineer; calm editorial reading inside a well-run infrastructure console.
colors:
  bg: "oklch(0.985 0.002 95)"
  surface: "oklch(0.965 0.003 95)"
  surface-2: "oklch(0.94 0.004 95)"
  fg: "oklch(0.2 0.01 255)"
  fg-muted: "oklch(0.42 0.012 255)"
  fg-subtle: "oklch(0.5 0.01 255)"
  line: "oklch(0.885 0.005 255)"
  line-strong: "oklch(0.78 0.008 255)"
  grid: "oklch(0.925 0.005 255)"
  accent: "oklch(0.47 0.1 172)"
  accent-strong: "oklch(0.4 0.09 172)"
  on-accent: "oklch(0.99 0.005 172)"
  accent-soft: "oklch(0.94 0.035 172)"
  accent-line: "oklch(0.75 0.08 172)"
  warn: "oklch(0.5 0.12 65)"
  bg-dark: "oklch(0.16 0.006 255)"
  surface-dark: "oklch(0.19 0.007 255)"
  surface-2-dark: "oklch(0.225 0.008 255)"
  fg-dark: "oklch(0.95 0.004 95)"
  fg-muted-dark: "oklch(0.76 0.008 255)"
  fg-subtle-dark: "oklch(0.66 0.008 255)"
  line-dark: "oklch(0.27 0.007 255)"
  line-strong-dark: "oklch(0.36 0.009 255)"
  grid-dark: "oklch(0.205 0.007 255)"
  accent-dark: "oklch(0.8 0.12 170)"
  accent-strong-dark: "oklch(0.86 0.11 170)"
  on-accent-dark: "oklch(0.17 0.02 172)"
  accent-soft-dark: "oklch(0.25 0.04 172)"
  accent-line-dark: "oklch(0.5 0.08 172)"
  warn-dark: "oklch(0.8 0.12 75)"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 1.1rem + 5.6vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.4rem + 3vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  headline-sm:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1.2rem + 1.4vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.45vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
    fontFeature: "\"ss01\", \"cv11\""
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.45
  data-mono:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "\"tnum\""
rounded:
  xs: "2px"
  sm: "4px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 2.5rem)"
  container: "76rem"
  measure: "68ch"
  section: "6rem"
  section-lg: "8rem"
  row: "1.75rem"
  status-bar: "2rem"
  header: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.xs}"
    padding: "0 1rem"
    height: "2.5rem"
  button-primary-lg:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.xs}"
    padding: "0 1.25rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-secondary:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    rounded: "{rounded.xs}"
    padding: "0 1rem"
    height: "2.5rem"
  button-ghost:
    textColor: "{colors.fg}"
    padding: "0 0.5rem"
    height: "2.5rem"
  button-ghost-hover:
    textColor: "{colors.accent-strong}"
  tag:
    textColor: "{colors.fg-muted}"
    typography: "{typography.data-mono}"
    rounded: "{rounded.xs}"
    padding: "1px 0.375rem"
  skill-chip-applied:
    textColor: "{colors.fg}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0.25rem 0.625rem"
  skill-chip-learning:
    textColor: "{colors.fg-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0.25rem 0.625rem"
  draft-badge:
    textColor: "{colors.warn}"
    typography: "{typography.data-mono}"
    rounded: "{rounded.xs}"
    padding: "1px 0.375rem"
  status-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.fg-muted}"
    typography: "{typography.data-mono}"
    height: "{spacing.status-bar}"
  site-header:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg-muted}"
    height: "{spacing.header}"
  pipeline-stage:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0.625rem 0.75rem"
---

# Design System: Eniyavan M. — Portfolio

## Overview

**Creative North Star: "The Control Plane"**

The site reads like a well-run infrastructure console for one engineer: resources with states, a real pipeline, a status strip carrying the actual build sha. It stays calm editorial reading underneath. The console is a frame, not a costume: neutral off-white and near-black fields, 1px hairlines that define every region, a single teal-green signal, and Geist set large and tight for the few moments that need presence.

Density is moderate. Lists are rows on hairlines rather than cards; data lives in definition lists and small mono strings; prose runs at a 68–70ch measure. Depth comes from tone (bg, surface, surface-2) and lines, almost never from shadow. Motion is one-shot and purposeful: content rises in on load, the pipeline lights stage by stage, and a single packet travels the rail once and rests.

The world rejects the category default (hero with avatar, skill-logo cloud, same-size project cards) and must never become a cluttered monitoring dashboard or terminal cosplay.

**Key Characteristics:**
- Two themes (light and dark) from one set of semantic tokens, switched by `data-theme` on the root.
- Hairline-ruled regions; corners 2px, 4px at most.
- One accent, teal-green, carrying meaning: live, go, flowing.
- Status is always an authored SVG shape beside a text word.
- Geist for everything readable; Geist Mono only for real data.
- A faint 24px blueprint grid as a top-of-page plane, never as wallpaper.

## Colors

Quiet warm-neutral paper and cool ink, with one teal-green signal and one amber for warnings. Every value is OKLCH and is redefined per theme under `[data-theme="dark"]`; components only ever reference the semantic names.

### Primary
- **Signal Teal** (`accent`; dark `accent-dark`): availability dots, the primary button fill, pipeline nodes and packet, live/shipped status marks (filled and half discs), the focus ring, the current-nav underline, the top of the activity heatmap ramp. 6.1:1 on bg in light, 10.9:1 in dark.
- **Deep Teal** (`accent-strong`): hover state for the primary button and hover text colour for links and row titles.
- **Teal Wash** (`accent-soft`): text selection and the halo around the pipeline packet. Never a panel fill.
- **Teal Hairline** (`accent-line`): resting underline colour for links; lit pipeline-stage borders.
- **On Teal** (`on-accent`): text on the primary button.

### Secondary
- **Amber Notice** (`warn`): drafts and preview mode only (DraftBadge, the "preview · drafts visible" status-bar chip), plus string tokens in code blocks. Never decorative.

### Neutral
- **Paper** (`bg`): the page field and the fill behind anything that sits on the grid.
- **Tray** (`surface`): status bar, blockquotes, inline code and code blocks.
- **Recess** (`surface-2`): the empty heatmap cell.
- **Ink** (`fg`): headings, body text, applied skills, current breadcrumb.
- **Graphite** (`fg-muted`): ledes, summaries, metadata, nav at rest. 8.1:1 on bg.
- **Pencil** (`fg-subtle`): separators, list dashes, code comments, out-of-focus arrows. Still AA (5.7:1).
- **Hairline** (`line`): region rules, row dividers, borders on tags and diagram frames.
- **Strong Hairline** (`line-strong`): section-head rules, secondary-button border, skill-chip border, the pipeline track.
- **Blueprint** (`grid`): the 24px grid lines only.

The heatmap uses a five-step teal ramp (`--heat-0` to `--heat-4`, `heat-0` = `surface-2`), defined per theme in `global.css`.

### Named Rules
**The One Signal Rule.** Teal means live, go or flowing: availability, the primary action, the pipeline, and live/shipped statuses. Everything else is neutral. Applied skills render in Ink, not teal; a planned, prototype or blocked status renders in Graphite.

**The Amber Means Unfinished Rule.** `warn` marks drafts and preview mode. It is not a second brand colour.

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui)
**Body Font:** Geist (same family)
**Label/Mono Font:** Geist Mono (with ui-monospace, SFMono-Regular, Menlo)

**Character:** One grotesk carries everything from 6rem display to 13px labels, set tight at the top (−0.04em) and relaxed in body (1.65). The mono is a data voice, not a style.

### Hierarchy
- **Display** (600, clamp to 6rem, 0.98): the homepage hero headline only; its second line drops to Graphite.
- **Headline** (`text-h1`, 600, clamp to 3.75rem, 1.04): page titles via PageHeader; the homepage closing CTA.
- **Headline small** (`text-h2`, 600, clamp to 2.25rem, 1.12): section titles.
- **Title** (`text-h3`, 600, 1.1875rem, 1.35): row titles (projects, entries, skill domains), footer name. Prose h2 is 1.5rem/600 with a hairline above.
- **Lede** (400–500, clamp to 1.3125rem, 1.55): intros under titles, in Graphite.
- **Body** (400, 1.0625rem, 1.65; prose 1.72): running text, 68–70ch.
- **Label** (`text-data`, 0.8125rem, 1.45): metadata, breadcrumbs, pipeline stage names, chip text, small links.
- **Micro** (`text-micro`, 0.75rem, 1.4): status bar, tags, pipeline details, captions.

### Named Rules
**The Real Data Rule.** Geist Mono is for real data only: commit sha, dates and times, regions, handles, commands, identifiers, route keys, computed counts. Headings, labels, prose and buttons are Geist. If the text is not something a machine produced or would accept, it is not mono.

**The No Eyebrow Rule.** No kicker or eyebrow labels above headings, uppercase tracked or otherwise. A heading stands on its own; context goes in the breadcrumb or the lede.

## Layout

A single 76rem container with fluid gutters (`clamp(1.25rem, 4vw, 2.5rem)`) and a 12-column grid at `md` and up. Rows split roughly 6/5/1 (project rows), 2/7/3 (entry rows) or 4/8 (section intro / content). Sections are separated by 6rem, 8rem from `md` (`mt-24 md:mt-32`); each section head sits on a `line-strong` rule with 1.25rem below it. Rows breathe at 1.75–2rem vertical padding on `line` dividers.

The chrome is fixed: a 2rem mono status bar (handle, region, build sha, build date, availability) above a 4rem sticky header. Primary nav appears at `lg` (64rem); below that a full-width disclosure menu lists routes with their mono `/key`. Prose is capped at 70ch; non-prose text blocks use `max-w-xl`/`max-w-2xl`.

### Named Rules
**The Plane, Not Wallpaper Rule.** The 24px blueprint grid is an owner-pinned choice. On the homepage it appears in exactly two places: the hero (faded to transparent from 55% down) and the closing CTA panel. Elsewhere it backs the faded top plane of page headers and the diagram canvas. It never sits behind body content, lists or cards.

## Elevation & Depth

The system is flat. Depth comes from tonal steps (Paper, Tray, Recess) and hairlines. There is one shadow in the system, `--shadow-panel`, used only to lift the A4 resume preview off the page as a sheet of paper; it is removed in print. The pipeline packet carries a 3px Teal Wash ring as a halo, which is a signal, not elevation.

### Shadow Vocabulary
- **Paper sheet** (`box-shadow: 0 1px 2px oklch(0.2 0.01 255 / 0.06), 0 8px 24px -12px oklch(0.2 0.01 255 / 0.18)`; dark: `0 1px 2px oklch(0 0 0 / 0.3), 0 12px 32px -16px oklch(0 0 0 / 0.6)`): the resume preview only.

### Named Rules
**The Hairline Rule.** Regions are defined by 1px lines, not by boxes with shadows. If something needs separating, give it a rule.

## Shapes

Nearly square. Interactive elements, tags, chips, pipeline stages and the monogram use 2px corners (`rounded-xs`); bordered panels (closing CTA, diagram frames, blockquotes, code blocks, images) use 4px (`rounded-sm`). Fully round only for dots: status discs, the packet. Borders are always 1px; dashed borders mean "not yet" (learning skills, planned diagram groups). The status vocabulary is the system's one recurring geometry, drawn as 12px SVG at 1.5px stroke.

## Components

### Buttons
Rectangular, firm, quiet until hovered.
- **Shape:** 2px corners; 2.5rem tall (md) or 3rem (lg); 0.9375rem medium text; icon gap 0.5rem.
- **Primary:** Signal Teal fill, On Teal text. One per view region; it is the "go" action (View projects, Get the resume).
- **Hover / Focus:** fill deepens to Deep Teal; 200ms expo-out; presses down 1px on active; focus is the global 2px teal outline at 3px offset.
- **Secondary:** transparent with a Strong Hairline border and Ink text; border goes to Ink on hover.
- **Ghost:** text only, Ink to Deep Teal on hover.

### Status Mark (signature)
Shape plus word, never colour alone. Disc = completed / implemented / applied; half disc = in progress / in development / practicing / learning; ring = planned; diamond = prototype / experimental; rounded square = learning lab; slashed ring = blocked. Discs and half discs are teal except `applied`, which is Ink; all other shapes are Graphite. Icon-only use is allowed only when the label is rendered adjacently, and still carries screen-reader text.

### Pipeline Rail (signature)
The real ship path: Commit (the build sha, mono) → Check → Test → Build → Deploy (Cloudflare Pages) → Edge. Stages are small bordered tiles on a Strong Hairline track, each with a teal node. On load each stage lights from Hairline/Graphite to Teal Hairline/Ink in 180ms steps, and a single packet crosses the track once (1.4s) and fades. Vertical list with a left rule below `lg`.

### Rows (projects, lab entries)
Full-width rows on `line` dividers; the whole row is the link (stretched pseudo-element). Title in Title type turns Deep Teal on hover; a trailing arrow nudges up-right. Project rows carry a Status Mark, areas and a stack line in Graphite; entry rows lead with a mono date.

### Chips and Tags
- **Skill chip:** 2px corners, Label type. Applied: solid Strong Hairline border, Ink text, Ink disc. Learning: dashed border, Graphite text, teal half disc.
- **Tag:** mono micro, Hairline border, Graphite text, for identifiers and technologies.
- **Draft badge:** same form as Tag in Amber, reading "Draft · hidden in production"; only renders in preview builds.

### Navigation
Sticky header on Paper with a bottom hairline. Monogram tile (2px, Strong Hairline, teal on hover), name, then nav links in Graphite turning Ink on hover; the current page is Ink with a 1px teal underline sitting on the header rule. Theme and menu toggles are 2.25rem square 2px tiles. Breadcrumbs use Label type with Pencil slashes.

### Status Bar
A 2rem Tray strip in mono micro: handle, region, `build <sha>`, build date in IST, an amber preview chip when drafts are visible, and on the right a teal dot with the availability sentence (set in Geist, since it is prose).

### Diagrams
Authored SVG on the blueprint inside a 4px Hairline frame that scrolls horizontally below 680px. Groups are 4px rectangles: boundary groups on translucent Tray, logical groups dashed. Group labels are mono 10.5px Graphite. Every diagram has a title and description for assistive tech.

### Activity Heatmap
53 weeks of 11px cells with 3px gaps and 2px corners on the five-step teal ramp; mono month labels; a caption that states what is counted and that dates are Asia/Kolkata. The figure has a full-sentence accessible name.

### Long-form Prose
`.prose-doc`: 70ch, 1.72 line height; h2 sits under a hairline with 3.25rem above; unordered lists use a short Pencil dash; ordered markers are mono Graphite; links underline in Teal Hairline; code blocks on Tray with a 4px Hairline frame and Prism tokens themed from the palette (teal for keywords, amber for strings, neutrals for the rest).

### Resume Document
A scoped print system (`.resume`): white A4 sheet, hex ink `#111418` and muted `#4a5058`, point sizes, uppercase tracked section headings with a hairline. This is an ATS document convention scoped to the resume only, not a web rule.

## Do's and Don'ts

### Do:
- **Do** reference semantic tokens (`bg`, `fg`, `muted`, `line`, `accent`…) through Tailwind utilities; never write raw colours in components.
- **Do** pair every status with a Status Mark shape and its word.
- **Do** reserve Signal Teal for availability, the primary action, the pipeline and live/shipped statuses.
- **Do** set real data (sha, dates, regions, handles, commands, counts) in Geist Mono with tabular figures.
- **Do** separate regions with 1px hairlines and rows with `line` dividers.
- **Do** keep motion one-shot, expo-out (`cubic-bezier(0.16, 1, 0.3, 1)`), and fully disabled under `prefers-reduced-motion`.
- **Do** put styles in classes, Tailwind utilities or scoped `<style>` blocks: the CSP is hashed per page and forbids inline `style` attributes.

### Don't:
- **Don't** colour applied skills, headings or decorative shapes teal.
- **Don't** use mono for headings, labels, buttons or prose.
- **Don't** add eyebrows or kickers above headings.
- **Don't** spread the blueprint grid behind body content, lists or cards.
- **Don't** use shadows to separate surfaces; the only shadow is the resume paper sheet.
- **Don't** round corners past 4px, except dots.
- **Don't** convey status by colour alone.
- **Don't** drift into dashboard clutter or terminal cosplay: no gauges or invented metrics, no blinking cursors, no phosphor terminal screens.
