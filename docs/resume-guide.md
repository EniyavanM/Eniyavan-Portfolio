# Resumes

Two versions from one source: **Software Developer** and **Cloud & DevOps Engineer**.

- Personal details: `src/data/profile.ts`
- Summaries, project bullets, ordering: `src/data/resume.ts`
- Skills: `src/data/skills.ts` (only `applied` skills appear as skills; `learning` ones are listed as "Currently learning")

The web page is `/resume` (switch versions with the toggle; `?v=cloud-devops` links straight to one).

## PDFs

```bash
pnpm resume:pdf
```

Builds the site, prints `/resume/print/<variant>` with Chromium, and writes
`public/resumes/Eniyavan_M_Software_Developer_Resume.pdf` and `..._Cloud_DevOps_Resume.pdf`. Commit them.

The script **refuses** while placeholder personal data remains (email `you@example.com`, `[City, Country]`,
placeholder education). For a local look, `pnpm resume:pdf --allow-placeholders` writes preview PDFs to
`resume-preview/` (git-ignored, never published). It also fails if a version would exceed one A4 page.

Download buttons appear on `/resume` only once the PDFs exist.
