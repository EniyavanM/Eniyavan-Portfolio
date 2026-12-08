# Design system: adding a page

The full system (tokens, rules, rationale) lives in [`/DESIGN.md`](../DESIGN.md). This is the short version
for building a new route without leaving the "control plane" world. Tokens are defined once in
`src/styles/global.css` and switch per theme via `[data-theme="dark"]`; you never need a `dark:` variant for colour.

## 1. Pick a layout

| Page type | Use |
|---|---|
| Index / listing (projects, lab, writing) | `BaseLayout` + `<PageHeader title lede crumbs />` |
| Long-form (case study, lab, journal, article) | `DocLayout` (`heading`, `lede`, `crumbs`, `headings` for the TOC); body goes through `.prose-doc` automatically |
| Anything else | `BaseLayout`, content inside `<div class="container-page">` |

`BaseLayout` already renders the status bar, header and footer. Don't add your own chrome.

## 2. Use the tokens, not values

Colour utilities (Tailwind v4 `@theme inline`):

| Utility | Use for |
|---|---|
| `bg-bg`, `bg-surface`, `bg-surface-2` | page field, tray (code, quotes), recess |
| `text-fg`, `text-muted`, `text-subtle` | primary text, secondary/ledes/meta, separators |
| `border-line`, `border-line-strong` | row dividers and frames; section-head rules and outlined controls |
| `text-accent`, `bg-accent-fill`, `text-on-accent`, `text-accent-strong` | **only** availability, primary action, pipeline, live/shipped status; hover text |
| `text-warn`, `border-warn` | drafts and preview mode only |

Type utilities: `text-display` (homepage hero only), `text-h1` (page title), `text-h2` (section title),
`text-h3` (row title), `text-lede`, `text-body`, `text-data` (labels/meta), `text-micro` (captions, status bar).
Headings are `font-semibold`.

Shape and space: `rounded-xs` (2px) for controls, chips, tags; `rounded-sm` (4px) for framed panels; nothing rounder
except dots. Sections: `mt-24 md:mt-32`. Section head: `border-b border-line-strong pb-5`. Rows: `border-b border-line py-6`–`py-8`.
Text width: `measure` (68ch) or `max-w-xl` / `max-w-2xl`.

## 3. Reuse the components

| Need | Component |
|---|---|
| Link that looks like a button | `ui/Button.astro` (`variant="primary" \| "secondary" \| "ghost"`, `size="md" \| "lg"`). One primary per region. |
| Any status (project, feature, skill, roadmap) | `ui/StatusMark.astro` with a `status` value. Shape + word; never colour alone. Use `iconOnly` only when the word is rendered next to it. |
| Technology / identifier label | `ui/Tag.astro` (mono) |
| Draft marker | `ui/DraftBadge.astro draft={entry.data.draft}` (renders only in preview) |
| Breadcrumbs | `ui/Breadcrumbs.astro` (already inside `PageHeader` / `DocLayout`) |
| Project list | `projects/ProjectRow.astro` |
| Dated entry list | `lab/EntryRow.astro` (mono date, title, summary, meta slot) |
| Architecture figure | `diagrams/Diagram.astro id="…"`; add the spec to `src/data/diagrams.ts` with a title and description |
| Activity | `lab/Heatmap.astro` (computed from published entries only) |
| Inline prose link | class `link` |
| Social / brand mark | `ui/BrandIcon.astro`; UI icons come from `@lucide/astro` with `aria-hidden="true"` |

## 4. Rules that reviews will catch

- **Mono is for real data only**: sha, dates, regions, handles, commands, identifiers, computed counts. Not headings, labels or buttons.
- **Teal is a signal**: availability, the primary action, the pipeline, live/shipped statuses. Applied skills render in `text-fg`.
- **No eyebrows**: no small (uppercase) label above a heading. Use the breadcrumb or the lede.
- **Blueprint grid** (`blueprint`, plus `blueprint-fade` for header planes) is an owner-pinned choice: homepage hero and closing CTA, page-header planes, diagram canvases. Never behind body content, lists or cards.
- **Hairlines, not shadows**: separate with `border-line`; the only shadow (`shadow-panel`) is the resume sheet.
- **No inline `style` attributes**: the per-page CSP is hashed and blocks them. Use utilities, classes, or a scoped `<style>` block in the component.
- **Motion**: one-shot, `var(--ease-out-expo)`, existing keyframes (`rise`, `stage-on`). Reduced motion is handled globally; don't add infinite loops.
- **Accessibility**: AA contrast is guaranteed if you stay on tokens; keep visible focus (global teal outline), give figures and SVGs text equivalents.

## Measured contrast (WCAG 2.x)

Computed from the OKLCH tokens in `global.css`.

| Pair | Light | Dark |
|---|---|---|
| `fg` on `bg` | 17.3:1 | 16.8:1 |
| `fg-muted` on `bg` | 8.1:1 | 9.0:1 |
| `fg-muted` on `surface` | 7.6:1 | 8.6:1 |
| `fg-subtle` on `bg` | 5.7:1 | 6.2:1 |
| `fg-subtle` on `surface-2` | 5.0:1 | 5.5:1 |
| `accent` on `bg` | 6.1:1 | 10.9:1 |
| `accent` on `surface` | 5.8:1 | 10.4:1 |
| `accent-strong` on `bg` | 8.3:1 | 13.3:1 |
| `on-accent` on `accent` (primary button) | 6.2:1 | 10.7:1 |
| `warn` on `bg` | 5.9:1 | 10.2:1 |
| `warn` on `surface` (status-bar chip) | 5.6:1 | 9.7:1 |
| `line-strong` on `bg` (borders) | 1.9:1 | 1.8:1 |

`line-strong` is below the 3:1 non-text threshold, so a border must never be the only thing that identifies
a control or a state: buttons carry text, and the dashed "learning" chip also carries a status mark and muted text.
