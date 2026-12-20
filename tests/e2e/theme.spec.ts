import { expect, test } from '@playwright/test';

test('theme toggle flips data-theme and persists after reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/projects');
  const html = page.locator('html');
  const before = await html.getAttribute('data-theme');
  await page.locator('[data-theme-toggle]').click();
  const after = await html.getAttribute('data-theme');
  expect(after).not.toBe(before);
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', after as string);
});

test('homepage stays white without changing a saved dark preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/projects');
  await page.evaluate(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('[data-theme-toggle]')).toHaveCount(0);
  await expect(page.locator('#hero-title')).toHaveCSS('color', 'rgb(29, 28, 25)');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/projects');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
