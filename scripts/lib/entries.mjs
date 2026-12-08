// Shared helpers for `pnpm new:*`. Templates live in templates/*.mdx.
import { readFileSync } from 'node:fs';

export const KINDS = {
  lab: { dir: 'labs', folder: true, template: 'lab.mdx' },
  learning: { dir: 'journal', folder: false, template: 'learning.mdx' },
  troubleshooting: { dir: 'troubleshooting', folder: true, template: 'troubleshooting.mdx' },
};

export function slugify(input) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function entryPath(kind, slug, date) {
  const k = KINDS[kind];
  if (!k) throw new Error(`Unknown kind "${kind}"`);
  return k.folder
    ? `src/content/${k.dir}/${slug}/index.mdx`
    : `src/content/${k.dir}/${date}-${slug}.mdx`;
}

/** Fills a template. New content is always a draft. */
export function renderEntry(kind, { title, date, category, tags }, readTemplate = defaultRead) {
  const tpl = readTemplate(KINDS[kind].template);
  return tpl
    .replaceAll('{{title}}', JSON.stringify(title))
    .replaceAll('{{date}}', date)
    .replaceAll('{{category}}', category)
    .replaceAll('{{tags}}', `[${tags.join(', ')}]`)
    .replace(/^draft:.*$/m, 'draft: true');
}

function defaultRead(name) {
  return readFileSync(new URL(`../../templates/${name}`, import.meta.url), 'utf8');
}

/**
 * The `draft` value from a file's leading frontmatter block only (code samples in the body are ignored).
 * @param {string} text
 * @returns {boolean | undefined}
 */
export function frontmatterDraft(text) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const m = fm && /^draft:\s*(true|false)\b/m.exec(fm[1]);
  return m ? m[1] === 'true' : undefined;
}
