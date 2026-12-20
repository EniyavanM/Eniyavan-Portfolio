import { expect, test } from '@playwright/test';
import { resolveTheme } from '../../theme.config';

const theme = resolveTheme(process.env.PORTFOLIO_THEME);

test('the selected homepage keeps the shared projects in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hero-title')).toHaveText('Eniyavan M.');
  expect(
    await page
      .locator('[data-project]')
      .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-project'))),
  ).toEqual(['daymark', 'pottalam', 'insightstack']);
});

test('Control Plane respects dark mode and has no Arctic White intro or animation', async ({
  page,
}) => {
  test.skip(theme !== 'theme-1');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('[data-theme-toggle]')).toBeVisible();
  await expect(page.locator('#portfolio-intro, [data-stack], .summit')).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="hero-title"] .blueprint')).toHaveCount(1);
});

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
  test.skip(theme !== 'articwhite');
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
