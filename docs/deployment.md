# Deployment

The site is hosted on **GitHub Pages** as a project site:
`https://eniyavanm.github.io/Eniyavan-Portfolio/`. Cloudflare Pages remains a documented alternative below.

## GitHub Pages

`.github/workflows/deploy.yml` builds on every push to `main` with
`SITE_URL=https://<owner>.github.io` and `BASE_PATH=/<repo>`. After the build, `scripts/apply-base.mjs`
prefixes every internal link with the base path.

To go live (one time):

1. Complete [personal-info-checklist.md](personal-info-checklist.md). The site must not go public with
   placeholder details.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Go to **Settings → Secrets and variables → Actions → Variables** and add `DEPLOY_PAGES` = `true`.
4. Push to `main`, or run the workflow manually from the Actions tab.

To take the site offline, set `DEPLOY_PAGES` to `false` and unpublish in Settings → Pages.

GitHub Pages ignores `public/_headers`. The hashed CSP still applies (it is in each page), but HSTS,
frame-blocking and similar headers are not sent. If those matter, use Cloudflare Pages.

To build the GitHub Pages version locally:

```powershell
$env:BASE_PATH='/Eniyavan-Portfolio'; $env:SITE_URL='https://eniyavanm.github.io'; pnpm build
```

If you move to a custom domain or a `<user>.github.io` repository, remove `BASE_PATH` from the workflow.

# Alternative: Cloudflare Pages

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
