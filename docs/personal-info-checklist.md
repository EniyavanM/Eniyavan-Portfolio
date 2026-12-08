# Before going public

The site currently runs on test data. Replace each item and tick it off.

## `src/data/profile.ts`
- [ ] `email` (currently `you@example.com`) — the address recruiters should use
- [ ] `location` (currently `[City, Country]`)
- [ ] `links.github`, `links.linkedin` (currently not shown)
- [ ] `education` — degree, institution, years (currently placeholders)
- [ ] `intro`, `availability`, `roles` — read them aloud; they should sound like you
- [ ] `showExperience` — leave `false` until there is real experience to list

## Projects (`src/content/projects/*.mdx`)
- [ ] Every claim is true and checked; planned features say "planned"
- [ ] Repository and demo links are real (or removed)
- [ ] Set `reviewed: true` on each after review

## Resume (`src/data/resume.ts`)
- [ ] Bullets match the reviewed case studies
- [ ] `pnpm resume:pdf` succeeds (it refuses while placeholders remain); commit the PDFs

## Lab and writing
- [ ] Delete or rewrite the sample drafts (they are test data)
- [ ] Publish only entries you wrote or rewrote yourself, after `pnpm content:scan`

## Deployment
- [ ] `SITE_URL` set in Cloudflare Pages
- [ ] Replace `public/og-default.png` if you want your own social image (`pnpm og:image` regenerates it)
