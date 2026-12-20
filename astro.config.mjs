// @ts-check
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import { resolveTheme } from './theme.config.ts';

const theme = resolveTheme(process.env.PORTFOLIO_THEME);
const showDrafts = process.env.SHOW_DRAFTS === 'true';
const site = process.env.SITE_URL ?? 'https://example.com';

/** Pages that exist for tooling only and must never be indexed. */
const NON_INDEXABLE = ['/resume/print/', '/og', '/404'];
// /experience stays out of the sitemap until it is switched on in src/data/profile.ts.
const { profile } = await import('./src/data/profile.ts');
if (!profile.showExperience) NON_INDEXABLE.push('/experience');

// Sections stay out of the sitemap (as they stay out of nav) until something is published.
const { readdirSync, readFileSync, statSync } = await import('node:fs');
const { frontmatterDraft } = await import('./scripts/lib/entries.mjs');
/** @param {string} dir */
const hasPublished = (dir) => {
  /** @type {(d: string) => boolean} */
  const walk = (d) =>
    readdirSync(d).some((name) => {
      const p = `${d}/${name}`;
      if (statSync(p).isDirectory()) return walk(p);
      return /\.mdx?$/.test(name) && frontmatterDraft(readFileSync(p, 'utf8')) === false;
    });
  try {
    return walk(dir);
  } catch {
    return false;
  }
};
if (!['labs', 'journal', 'troubleshooting'].some((c) => hasPublished(`src/content/${c}`))) {
  NON_INDEXABLE.push('/lab');
}
if (!hasPublished('src/content/writing')) NON_INDEXABLE.push('/writing');
if (!hasPublished('src/content/achievements')) NON_INDEXABLE.push('/achievements');
if (!hasPublished('src/content/aws-labs')) NON_INDEXABLE.push('/aws-labs');

export default defineConfig({
  site,
  // GitHub Pages project sites live under /<repo>/; unset everywhere else.
  base: process.env.BASE_PATH || undefined,
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    mdx(),
    react(),
    // Preview builds (drafts visible) are never indexed, so they get no sitemap.
    ...(showDrafts
      ? []
      : [
          sitemap({
            filter: (page) => !NON_INDEXABLE.some((p) => new URL(page).pathname.startsWith(p)),
          }),
        ]),
  ],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--font-geist',
      weights: ['300 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
    },
  ],
  markdown: {
    // Prism emits class names (themed from our tokens in prose.css); Shiki's inline
    // styles would require 'unsafe-inline' and break the hashed CSP.
    syntaxHighlight: 'prism',
  },
  security: {
    csp: true,
  },
  vite: {
    // Resolve one layout before bundling so inactive artwork and scripts stay out of dist.
    resolve: {
      alias: { '@theme': fileURLToPath(new URL(`./src/themes/${theme}`, import.meta.url)) },
    },
    plugins: [tailwindcss()],
    define: {
      'import.meta.env.SHOW_DRAFTS': JSON.stringify(showDrafts ? 'true' : 'false'),
    },
  },
});
