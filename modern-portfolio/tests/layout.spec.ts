import { expect, test } from '@playwright/test';

// Runs at 1440 × 1024, 1280 × 800 and 390 × 844.
for (const path of ['/', '/about/']) {
  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    await page.goto(path);
    const { scroll, inner } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(inner);
  });
}

test('titles keep their order and the horror title breaks after “Is”', async ({ page }) => {
  await page.goto('/');
  const tops = await page
    .locator('.title-button')
    .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().top));
  expect([...tops].sort((a, b) => a - b)).toEqual(tops);

  const lines = await page.locator('[data-project="line"]').evaluate((button) => {
    const range = document.createRange();
    range.selectNodeContents(button);
    const tops = [...range.getClientRects()].filter((r) => r.width > 20).map((r) => Math.round(r.top));
    return new Set(tops).size;
  });
  expect(lines).toBe(2);
  await expect(page.locator('[data-project="line"] br')).toHaveCount(1);
});

test('desktop sizes fit the index and its preview on one screen', async ({ page, viewport }) => {
  test.skip(viewport!.width <= 900, 'stacked layout scrolls by design');
  await page.goto('/');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(height).toBeLessThanOrEqual(viewport!.height);
});
