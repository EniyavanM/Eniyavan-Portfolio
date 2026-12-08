import { expect, test } from '@playwright/test';

test('filter by Cloud engineering shows only cloud projects and updates the URL', async ({
  page,
}) => {
  await page.goto('/projects');
  await page.getByRole('button', { name: /Cloud engineering/ }).click();
  await expect(page).toHaveURL(/\?category=cloud/);
  const visible = page.locator('[data-categories]:visible');
  await expect(visible).toHaveCount(1);
  await expect(visible.first()).toHaveAttribute('data-categories', /cloud/);
});

for (const slug of ['crowdguard-ai', 'daymark', 'aws-cloud-infrastructure']) {
  test(`case study ${slug} has a title and all 15 sections`, async ({ page }) => {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.prose-doc h2')).toHaveCount(15);
  });
}
