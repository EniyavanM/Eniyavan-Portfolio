// Creates a new draft content entry from a template.
//   pnpm new:lab "Title" [--category aws] [--tags vpc,nginx]
//   pnpm new:learning "Title" [--category linux] [--tags systemd]
//   pnpm new:troubleshooting "Title" [--category networking] [--tags nat]
// Missing values are asked for interactively. Dates use Asia/Kolkata. Never overwrites.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { istToday } from '../src/utils/dates.ts';
import { entryPath, KINDS, renderEntry, slugify } from './lib/entries.mjs';

const CATEGORIES = [
  'aws',
  'docker',
  'linux',
  'networking',
  'cicd',
  'security',
  'databases',
  'software',
];

const [kind, ...rest] = process.argv.slice(2);
if (!KINDS[kind]) {
  console.error(
    `Usage: node scripts/new-entry.mjs <${Object.keys(KINDS).join('|')}> "Title" [--category c] [--tags a,b]`,
  );
  process.exit(1);
}

const opts = { title: '', category: '', tags: '' };
for (let i = 0; i < rest.length; i++) {
  if (rest[i] === '--category') opts.category = rest[++i] ?? '';
  else if (rest[i] === '--tags') opts.tags = rest[++i] ?? '';
  else opts.title = [opts.title, rest[i]].filter(Boolean).join(' ');
}

const interactive = process.stdin.isTTY;
const rl = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null;
const ask = async (q, fallback) => (rl ? (await rl.question(q)).trim() || fallback : fallback);

if (!opts.title) opts.title = await ask('Title: ', '');
if (!opts.title) {
  console.error('A title is required.');
  process.exit(1);
}
if (!opts.category) opts.category = await ask(`Category (${CATEGORIES.join(', ')}) [aws]: `, 'aws');
if (!CATEGORIES.includes(opts.category)) {
  console.error(`Unknown category "${opts.category}". Use one of: ${CATEGORIES.join(', ')}`);
  process.exit(1);
}
if (!opts.tags) opts.tags = await ask('Tags, comma separated (optional): ', '');
rl?.close();

const date = istToday();
const slug = slugify(opts.title);
if (!slug) {
  console.error('The title must contain letters or numbers.');
  process.exit(1);
}
const path = entryPath(kind, slug, date);
if (existsSync(path)) {
  console.error(`✗ ${path} already exists. Choose a different title.`);
  process.exit(1);
}
const tags = opts.tags
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);
mkdirSync(dirname(path), { recursive: true });
writeFileSync(path, renderEntry(kind, { title: opts.title, date, category: opts.category, tags }));
console.log(`✓ Created ${path} (draft: true, date ${date} IST)`);
console.log('  Preview with `pnpm dev`. Set draft: false and commit when it is ready to publish.');
