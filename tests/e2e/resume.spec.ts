import { expect, test } from '@playwright/test';

test('switching resume version updates the URL and visible resume', async ({ page }) => {
  await page.goto('/resume');
  const visibleTitle = () => page.locator('[data-resume-panel]:visible').first();
  await expect(visibleTitle()).toHaveAttribute('data-resume-panel', 'software');
  await page.getByRole('radio', { name: /Cloud/ }).click();
  await expect(page).toHaveURL(/\?v=cloud-devops/);
  await expect(visibleTitle()).toHaveAttribute('data-resume-panel', 'cloud-devops');
  await expect(visibleTitle()).toContainText('Cloud & DevOps Engineer');
});
