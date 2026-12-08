import type { APIContext } from 'astro';
import { contentMode } from '@/data/site';
import { absoluteUrl } from '@/utils/url';

/** Production: crawlable with sitemap. Preview (drafts visible): nothing is crawlable. */
export function GET(context: APIContext) {
  const body =
    contentMode === 'preview'
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\nDisallow: /resume/print/\nDisallow: /og\n\nSitemap: ${absoluteUrl('/sitemap-index.xml', context.site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
