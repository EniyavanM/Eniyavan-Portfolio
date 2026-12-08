// @ts-check
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

const showDrafts = process.env.SHOW_DRAFTS === 'true';
const site = process.env.SITE_URL ?? 'https://example.com';

/** Pages that exist for tooling only and must never be indexed. */
const NON_INDEXABLE = ['/resume/print/', '/og/', '/404'];

export default defineConfig({
  site,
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
    plugins: [tailwindcss()],
    define: {
      'import.meta.env.SHOW_DRAFTS': JSON.stringify(showDrafts ? 'true' : 'false'),
    },
  },
});
