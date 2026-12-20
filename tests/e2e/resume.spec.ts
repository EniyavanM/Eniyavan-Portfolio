import { expect, test } from '@playwright/test';

test('resume page links to the provided PDF and the file is served', async ({ page, request }) => {
  await page.goto('/resume');
  const link = page.locator('[data-resume-download]');
  await expect(link).toBeVisible();
  const preview = page.getByRole('img', { name: /Preview of the original resume PDF/ });
  await expect(preview).toBeVisible();
  await expect
    .poll(() => preview.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const href = (await link.getAttribute('href')) as string;
  expect(href).toMatch(/\.pdf$/);
  const res = await request.get(href);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});
