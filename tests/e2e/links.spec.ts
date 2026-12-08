import { expect, test } from '@playwright/test';

test('internal link crawl from / finds no broken links', async ({ request, baseURL }) => {
  const seen = new Set<string>(['/']);
  const queue = ['/'];
  const broken: string[] = [];
  while (queue.length && seen.size < 200) {
    const path = queue.shift() as string;
    const res = await request.get(path);
    if (res.status() >= 400) {
      broken.push(`${path} → ${res.status()}`);
      continue;
    }
    if (!(res.headers()['content-type'] ?? '').includes('html')) continue;
    for (const [, href] of (await res.text()).matchAll(/href="([^"#]+)/g)) {
      const url = new URL(href, `${baseURL}${path}`);
      if (url.origin !== baseURL) continue;
      if (!seen.has(url.pathname)) {
        seen.add(url.pathname);
        queue.push(url.pathname);
      }
    }
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(8);
});
