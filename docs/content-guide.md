# Content publishing guide

Everything is a Markdown/MDX file in `src/content/`. Nothing is published until you set `draft: false`.

## The daily loop (10 minutes)

1. Create the entry:
   ```bash
   pnpm new:learning "IAM roles vs users" --category aws --tags iam
   ```
   Leave out the arguments to be prompted. The date is today in Asia/Kolkata. The script never overwrites.
2. Fill it in. Templates (`templates/*.mdx`) show every section with guidance comments.
3. Preview with `pnpm dev` → the entry appears with a **Draft** badge, and counts in the preview heatmap.
4. Run `pnpm content:scan`. Fix or redact anything it reports (see below).
5. Re-read it as a recruiter would. It must describe what **you** did. Do not publish AI-written text as
   your experience without rewriting and checking it.
6. Set `draft: false`, commit, push. Cloudflare Pages rebuilds and the heatmap updates.

## Entry types

| Command | Folder | Use it for |
|---|---|---|
| `pnpm new:lab` | `src/content/labs/<slug>/index.mdx` | A hands-on task: objective, architecture, steps, commands, screenshots, errors, root cause, fix, verification, lessons |
| `pnpm new:learning` | `src/content/journal/<date>-<slug>.mdx` | A daily learning note: what, where applied, mistakes, next |
| `pnpm new:troubleshooting` | `src/content/troubleshooting/<slug>/index.mdx` | One problem: symptoms, cause, fix, verification, prevention |

Categories: `aws, docker, linux, networking, cicd, security, databases, software`.
Screenshots go next to a lab's `index.mdx` and are referenced relatively (`./alb-healthy.png`).

## Before publishing: sanitize

Replace real values with documentation placeholders:

| Real | Use instead |
|---|---|
| Account ID `123456789012`, ARNs | `<account-id>`, `arn:aws:iam::<account-id>:role/...` |
| Private IPs `10.x`, `172.16–31.x`, `192.168.x` | CIDR ranges you describe in words, or `203.0.113.10` (doc range) |
| Keys, tokens, passwords | never include — not even revoked ones |
| Hostnames, internal DNS, instance IDs | `web-1`, `i-xxxxxxxx` |

To keep a deliberate example (e.g. a CIDR in a networking lab), put `<!-- scan-ignore: reason -->` on
the line above. Use sparingly.

## The roadmap

`src/content/roadmap.yaml` lists skills by category with a status (`planned`, `learning`, `practised`,
`applied`) and evidence references (`labs/<slug>`, `projects/<slug>`). Evidence pointing at a draft is
hidden in production automatically.

## Projects and writing

Case studies live in `src/content/projects/*.mdx` with 15 fixed sections. Each has `reviewed: false`
until you have checked every claim; keep it honest — a planned feature is labelled planned.
Articles go in `src/content/writing/`.

## Sample content

The repo ships sample labs, journal entries and notes as `draft: true` so the Lab can be previewed.
They are test data: delete or rewrite them before you publish your own. They never appear in production.
