// Generates both resume PDFs from the built site with Playwright (Chromium).
//
//   pnpm resume:pdf                       → refuses while placeholder personal data remains
//   pnpm resume:pdf --allow-placeholders  → local preview PDFs, stamped "PREVIEW"
//   --no-build                            → reuse the existing dist/
//
// Output: real data → public/resumes/<file>.pdf (commit it) and dist/resumes/.
//         placeholder preview → resume-preview/<file>.pdf (git-ignored, never published).
// Fails if any resume would exceed one A4 page.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const args = new Set(process.argv.slice(2));
const allowPlaceholders = args.has('--allow-placeholders');
const PORT = 4329;
const VARIANTS = [
  { id: 'software', file: 'Eniyavan_M_Software_Developer_Resume.pdf' },
  { id: 'cloud-devops', file: 'Eniyavan_M_Cloud_DevOps_Resume.pdf' },
];
const A4_HEIGHT_PX = (297 / 25.4) * 96; // 1122.5px at 96dpi

function run(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

if (!args.has('--no-build')) run('pnpm', ['build']);

const server = spawn(process.execPath, ['scripts/serve-static.mjs', 'dist', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 600));

let failed = false;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  mkdirSync('public/resumes', { recursive: true });
  mkdirSync('dist/resumes', { recursive: true });
  mkdirSync('resume-preview', { recursive: true });

  for (const v of VARIANTS) {
    const res = await page.goto(`http://localhost:${PORT}/resume/print/${v.id}`, {
      waitUntil: 'networkidle',
    });
    if (!res?.ok()) throw new Error(`Print page for ${v.id} returned ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);

    const placeholders = await page.locator('.resume-ph, .resume-preview-note').count();
    if (placeholders > 0 && !allowPlaceholders) {
      console.error(
        `✗ ${v.id}: resume still contains placeholder data. Complete src/data/profile.ts ` +
          '(see docs/personal-info-checklist.md), or pass --allow-placeholders for a local preview.',
      );
      failed = true;
      continue;
    }

    const height = await page.locator('.resume').evaluate((el) => el.scrollHeight);
    if (height > A4_HEIGHT_PX + 1) {
      console.error(
        `✗ ${v.id}: content is ${Math.round(height)}px tall, more than one A4 page (${Math.round(A4_HEIGHT_PX)}px). Shorten it in src/data/resume.ts.`,
      );
      failed = true;
      continue;
    }

    const out = placeholders ? `resume-preview/${v.file}` : `public/resumes/${v.file}`;
    await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
    const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
    if (pages !== 1) {
      console.error(`✗ ${v.id}: PDF has ${pages} pages; expected exactly 1.`);
      failed = true;
      continue;
    }
    if (!placeholders) copyFileSync(out, `dist/resumes/${v.file}`);
    console.log(`✓ ${out} (1 page${placeholders ? ', PREVIEW with placeholders' : ''})`);
  }
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
