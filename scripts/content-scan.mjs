// Scans content for secrets and internal details before publishing.
// Fails (exit 1) on findings in published entries; warns on drafts.
// Silence a deliberate example with <!-- scan-ignore: reason --> on the same or previous line.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { frontmatterDraft } from './lib/entries.mjs';
import { scanText } from './lib/scan-rules.mjs';

const ROOTS = ['src/content', 'src/data', 'src/pages', 'src/components', 'src/themes'];
const profileSrc = readFileSync('src/data/profile.ts', 'utf8');
const publicEmail = /email:\s*'([^']+)'/.exec(profileSrc)?.[1];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(mdx?|ya?ml|json|ts)$/.test(name)) yield p;
  }
}

let errors = 0;
let warnings = 0;
for (const root of ROOTS) {
  for (const file of files(root)) {
    const text = readFileSync(file, 'utf8');
    const draft = frontmatterDraft(text) === true;
    for (const f of scanText(text, { allowEmails: publicEmail ? [publicEmail] : [] })) {
      const where = `${file.split(sep).join('/')}:${f.line}`;
      if (draft) {
        warnings++;
        console.warn(`warn  ${where}  ${f.rule}  ${f.match}  (draft — fix before publishing)`);
      } else {
        errors++;
        console.error(`ERROR ${where}  ${f.rule}  ${f.match}`);
      }
    }
  }
}
console.log(`content:scan — ${errors} error(s), ${warnings} warning(s) in drafts`);
process.exit(errors ? 1 : 0);
