// Post-build: when BASE_PATH is set (GitHub Pages project site), prefix root-relative links in dist/.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { applyBase } from './lib/base.mjs';

const base = process.env.BASE_PATH;
const out = process.argv[2] ?? 'dist';
if (!base || base === '/') process.exit(0);

let changed = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      const next = applyBase(html, base);
      if (next !== html) {
        writeFileSync(p, next);
        changed++;
      }
    }
  }
};
walk(out);
console.log(`apply-base: prefixed links with ${base} in ${changed} file(s)`);
