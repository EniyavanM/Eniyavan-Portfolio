# Testing

| Command | What it covers |
|---|---|
| `pnpm check` | Biome lint/format, `astro check` (types, content schemas) |
| `pnpm content:scan` | Secrets and internal details in content (fails on published entries, warns on drafts) |
| `pnpm test:unit` | Vitest: dates (IST), visibility, activity/streaks/heatmap, navigation, placeholders, resume, SEO, diagram geometry, CLI and scanner |
| `pnpm test:e2e` | Playwright against both static builds (production on :4401, preview on :4402) |

End-to-end specs (`tests/e2e/`): navigation at 1440/768/390 widths, mobile menu keyboard
behaviour, theme persistence, project filter, case-study structure, resume switching, unique
title/description/canonical, sitemap exclusions, robots, 404, internal link crawl, axe (WCAG 2.1 AA,
light and dark), console/CSP errors, and the preview-only Lab (heatmap, Draft badges, noindex).

## Results — 8 Dec 2026 (test data)

- `pnpm check`: 0 errors, 0 warnings (95 files)
- Unit: 71 / 71 passed
- E2E: 37 passed, 1 skipped (the mobile-menu test on desktop, where the toggle is hidden)
- Contrast: every token pair passes WCAG AA (`node scripts/contrast-report.mjs`)

### Lighthouse (production build, local static server, default mobile throttling)

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 |
| `/projects/aws-cloud-infrastructure` | 100 | 100 | 100 | 100 |
| `/resume` | 100 | 100 | 100 | 100 |

The first cold run of `/` scored 78 for performance (970 ms total blocking time); two reruns
scored 100 with 0 ms. Treat that as machine noise, but re-measure on the deployed site.
Real-network numbers on Cloudflare Pages are not measured yet.
