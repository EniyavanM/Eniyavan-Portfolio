# Working on this repo

- Astro 7 static site, Tailwind 4 (`src/styles/global.css` tokens), minimal React islands (project filter, resume switcher only).
- `pnpm check && pnpm test && pnpm build` must pass before committing. Biome formats; do not hand-format.
- CSP is hashed (`security.csp`): never add inline `style=` attributes or Shiki; code highlighting is Prism.
- Content collections are defined in `src/content.config.ts`. Anything with `draft: true` must never reach production pages, sitemap, RSS, search or activity metrics — use `getVisible()` from `src/utils/content.ts`, never `getCollection` directly in pages.
- Personal data lives only in `src/data/profile.ts`; resumes in `src/data/resume.ts`.
- Never invent experience, metrics, certifications or achievements. Sample content is test data and stays `draft: true`.
- Never deploy or create paid cloud resources. CI verifies only.
- Dates use Asia/Kolkata (`istToday()` in `src/utils/dates.ts`).
