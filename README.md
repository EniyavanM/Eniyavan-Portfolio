# Eniyavan M — engineering portfolio

A static Astro site for a fresher targeting **Software Developer** and **Cloud/DevOps Engineer** roles.
It holds case studies, two resume versions, and a "living" Engineering Lab: hands-on tasks, a daily
learning journal, troubleshooting notes, a roadmap and an activity heatmap built only from published entries.

> **Status:** test data. Personal details, project facts and lab entries are placeholders until they are
> replaced and reviewed. See [docs/personal-info-checklist.md](docs/personal-info-checklist.md).

## Quick start

```bash
pnpm install
pnpm dev            # http://localhost:4321, drafts visible with a "Draft" badge
pnpm build          # production build → dist/ (drafts excluded)
pnpm build:preview  # drafts included → dist-preview/ (noindex, no sitemap)
pnpm check          # Biome + astro check
pnpm test           # unit (Vitest) + end-to-end (Playwright)
```

Requires Node 24 and pnpm (version pinned in `package.json`).

## Homepage designs

`theme.config.ts` lists the available designs. Its `activeTheme` is the default for
`pnpm dev`, `pnpm build` and GitHub Pages. Visitors see one design at the same URL.
The Control Plane light/dark preference is independent of the homepage design.

```bash
pnpm theme list         # Show registered designs and the default
pnpm theme theme-1      # Preview Control Plane locally
pnpm theme articwhite   # Preview the emerald intro and white-and-gold 3D homepage
```

Previews run Astro's development server and leave the default unchanged. Each design
owns a `src/themes/<name>/Home.astro` layout and its assets. The slot receives shared
homepage sections from `src/pages/index.astro`. Projects, labs, experience, résumés
and inner pages use the same content for both designs. Keep design-specific files
out of `public/`, which Astro copies into every build.

To publish a switch, change `activeTheme` to a registered name, run `pnpm check`
and `pnpm test`, then ship the reviewed change to `main`. The Pages workflow builds
only the selected layout. To switch back, restore the previous name and repeat.
`PORTFOLIO_THEME` overrides the selection for a single preview or CI process.

## Daily publishing

```bash
pnpm new:learning "What I learned today" --category linux --tags systemd
pnpm new:lab "ALB health checks" --category aws --tags alb,ec2
pnpm new:troubleshooting "NAT route missing" --category networking
pnpm content:scan   # secrets / private IPs / account IDs check before publishing
```

New entries are always `draft: true`. Full workflow: [docs/content-guide.md](docs/content-guide.md).

## Docs

| Topic | File |
|---|---|
| Architecture and content modes | [docs/architecture.md](docs/architecture.md) |
| Writing and publishing content | [docs/content-guide.md](docs/content-guide.md) |
| Resumes and PDFs | [docs/resume-guide.md](docs/resume-guide.md) |
| Deploying to Cloudflare Pages | [docs/deployment.md](docs/deployment.md) |
| Tests and measured results | [docs/testing.md](docs/testing.md) |
| What to replace before launch | [docs/personal-info-checklist.md](docs/personal-info-checklist.md) |
| Design system | [DESIGN.md](DESIGN.md) |
