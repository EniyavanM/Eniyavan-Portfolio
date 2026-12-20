import { expect, test } from '@playwright/test';

const PAGES = [
  '/',
  '/about',
  '/contact',
  '/projects',
  '/projects/daymark',
  '/projects/pottalam',
  '/projects/insightstack',
  '/resume',
];

test('each indexable page has a unique title, description and canonical', async ({ page }) => {
  const titles = new Set<string>();
  const descs = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    const title = await page.title();
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(title, path).toBeTruthy();
    expect(desc, path).toBeTruthy();
    expect(canonical, path).toMatch(/^https?:\/\//);
    titles.add(title);
    descs.add(desc as string);
  }
  expect(titles.size).toBe(PAGES.length);
  expect(descs.size).toBe(PAGES.length);
});

test('sitemap excludes drafts, tooling and hidden sections', async ({ request }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const paths: string[] = [];
  for (const l of locs) {
    const xml = await (await request.get(l)).text();
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) paths.push(new URL(m[1]).pathname);
  }
  for (const bad of ['/lab', '/writing', '/resume/print/', '/og', '/404']) {
    expect(
      paths.filter((p) => p.startsWith(bad)),
      bad,
    ).toEqual([]);
  }
  expect(paths).toContain('/projects/daymark/');
  expect(paths).toContain('/projects/pottalam/');
  expect(paths).toContain('/projects/insightstack/');
});

test('production robots.txt allows crawling and names the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);
  expect(robots).toMatch(/Sitemap:/);
});

test('unknown routes serve the 404 page with status 404', async ({ page }) => {
  const res = await page.goto('/definitely-not-a-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
});
