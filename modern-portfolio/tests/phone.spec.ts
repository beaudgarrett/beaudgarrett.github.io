import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('preview is stacked below the index', async ({ page }) => {
  const indexBottom = await page.locator('.index').evaluate((el) => el.getBoundingClientRect().bottom);
  const stageTop = await page.locator('.stage').evaluate((el) => el.getBoundingClientRect().top);
  expect(stageTop).toBeGreaterThanOrEqual(indexBottom);
});

test('tapping a title selects it and brings its preview into view', async ({ page }) => {
  for (const [id, target] of [
    ['blindside', 'img'],
    ['line', 'img'],
    ['bultron', '.diagram'],
  ] as const) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(`[data-project="${id}"]`).tap();
    await expect(page.locator(`[data-project="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
    const preview = page.locator(`[data-panel="${id}"] ${target}`);
    await expect(preview).toBeVisible();
    await expect(preview).toBeInViewport({ ratio: 0.9 });
  }
});

test('slider is usable by touch and labels stay legible', async ({ page }) => {
  await page.locator('[data-project="bultron"]').tap();
  const range = page.locator('#separation');
  await expect(range).toBeInViewport();
  // Let the smooth scroll to the preview finish before measuring.
  let last = -1;
  await expect.poll(async () => {
    const y = await page.evaluate(() => window.scrollY);
    const settled = y === last;
    last = y;
    return settled;
  }).toBe(true);
  const box = (await range.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);

  await page.touchscreen.tap(box.x + box.width * 0.25, box.y + box.height / 2);
  const value = Number(await range.inputValue());
  expect(value).toBeGreaterThan(10);
  expect(value).toBeLessThan(40);

  await page.touchscreen.tap(box.x + box.width - 4, box.y + box.height / 2);
  await expect(range).toHaveValue('100');
  const labelPx = await page
    .locator('[data-layer="0"] .layer-label text')
    .evaluate((el) => el.getBoundingClientRect().height);
  expect(labelPx).toBeGreaterThanOrEqual(11);
});
