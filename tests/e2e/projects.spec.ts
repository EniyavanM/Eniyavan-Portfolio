import { expect, test } from '@playwright/test';

test('filter by Cloud engineering shows only cloud projects and updates the URL', async ({
  page,
}) => {
  await page.goto('/projects');
  await expect(page.getByText('Case study under review')).toHaveCount(0);
  await expect(page.locator('[data-project]')).toHaveCount(3);
  expect(
    await page
      .locator('[data-project]')
      .evaluateAll((rows) => rows.map((row) => row.getAttribute('data-project'))),
  ).toEqual(['daymark', 'pottalam', 'insightstack']);
  await page.getByRole('button', { name: /Cloud engineering/ }).click();
  await expect(page).toHaveURL(/\?category=cloud/);
  const visible = page.locator('[data-categories]:visible');
  await expect(visible).toHaveCount(2);
  expect(
    await visible.evaluateAll((rows) => rows.map((row) => row.getAttribute('data-project'))),
  ).toEqual(['daymark', 'pottalam']);
});

for (const slug of ['daymark', 'pottalam', 'insightstack']) {
  test(`case study ${slug} has a title and its sections`, async ({ page }) => {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('[data-review-pending]')).toHaveCount(0);
    expect(await page.locator('.prose-doc h2').count()).toBeGreaterThanOrEqual(5);
  });
}
