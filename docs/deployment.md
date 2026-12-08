# Deployment (Cloudflare Pages)

Nothing in this repo deploys automatically. You connect it once in the Cloudflare dashboard; the free
plan is enough (no paid resources).

## Settings

| Setting | Value |
|---|---|
| Product | **Pages** (not Workers) → Connect to Git |
| Framework preset | Astro |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Environment variables | `NODE_VERSION=24`, `SITE_URL=https://<your-domain>` |

`SITE_URL` sets canonical URLs, the sitemap, RSS and Open Graph URLs. Without it they point at
`https://example.com`.

`public/_headers` supplies security and cache headers; Astro adds a hashed CSP to every page.
Pages serves `404.html` for unknown routes.

## Preview deployments

Pull-request previews build in production mode (drafts hidden). To share drafts privately, build
`pnpm build:preview` locally and open `dist-preview/` — it is `noindex` and blocks all crawlers.

## Before the first public deploy

Work through [personal-info-checklist.md](personal-info-checklist.md).

## Optional: daily rebuild

The heatmap's "today" is fixed at build time. If you publish nothing for a few days, the streak shown
stays as of the last build. To refresh daily, create a **Deploy Hook** in Pages settings and call it from
a scheduled GitHub Action. This is **not enabled**; add it yourself only if you want it:

```yaml
# .github/workflows/daily-rebuild.yml (not included)
on: { schedule: [{ cron: '30 18 * * *' }] } # 00:00 IST
jobs:
  rebuild:
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "${{ secrets.CF_PAGES_DEPLOY_HOOK }}"
```
