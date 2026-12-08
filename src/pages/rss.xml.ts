import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '@/data/site';
import { getVisible } from '@/utils/content';
import { withBase } from '@/utils/url';

export async function GET(context: APIContext) {
  const posts = await getVisible('writing');
  return rss({
    title: `Writing — ${site.title}`,
    description: site.description,
    site: context.site ?? 'https://example.com',
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: new Date(`${p.data.date}T00:00:00+05:30`),
      link: withBase(`/writing/${p.id}/`),
    })),
  });
}
