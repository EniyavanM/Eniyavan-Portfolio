import { expect, test } from '@playwright/test';

test('primary nav links reach live pages; Lab and Writing hidden while unpublished, Achievements and AWS Labs shown', async ({
  page,
  request,
  isMobile,
}, info) => {
  await page.goto('/');
  const narrow = isMobile || info.project.name === 'tablet';
  if (narrow) await page.locator('[aria-controls="mobile-nav"]').click();
  const nav = page.locator(narrow ? '#mobile-nav' : 'nav[aria-label="Primary"]');
  const hrefs = await nav.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(3);
  expect(hrefs.some((h) => h?.startsWith('/lab'))).toBe(false);
  expect(hrefs.some((h) => h?.startsWith('/writing'))).toBe(false);
  expect(hrefs).toContain('/achievements');
  expect(hrefs).toContain('/aws-labs');
  for (const h of hrefs) expect((await request.get(h as string)).status(), h as string).toBe(200);
});

test('mobile menu opens with Enter, closes with Escape and returns focus', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'desktop', 'menu toggle is hidden on desktop');
  await page.goto('/');
  await expect(page.locator('#portfolio-intro')).toBeHidden({ timeout: 7500 });
  const toggle = page.locator('[aria-controls="mobile-nav"]');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('page does not scroll horizontally', async ({ page }) => {
  for (const path of [
    '/',
    '/projects',
    '/projects/daymark',
    '/projects/pottalam',
    '/projects/insightstack',
    '/resume',
    '/about',
    '/aws-labs',
    '/aws-labs/task-06-async-order-processing',
    '/achievements',
    '/experience',
    '/contact',
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('long case studies make their contents accessible on narrow screens', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'desktop');
  await page.goto('/aws-labs/task-06-async-order-processing');
  const contents = page.locator('details', {
    has: page.locator('summary', { hasText: 'On this page' }),
  });
  await expect(contents).toBeVisible();
  await contents.locator('summary').click();
  await contents.getByRole('link', { name: 'Architecture', exact: true }).click();
  await expect(page).toHaveURL(/#architecture$/);
});
