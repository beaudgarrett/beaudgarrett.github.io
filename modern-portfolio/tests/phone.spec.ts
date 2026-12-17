import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('every project stacks its image under its text', async ({ page }) => {
  const stacked = await page.locator('#work > article').evaluateAll((entries) =>
    entries.map((entry) => {
      const text = entry.querySelector('.entry-text')!.getBoundingClientRect();
      const figure = entry.querySelector('.entry-figure')!.getBoundingClientRect();
      return figure.top >= text.bottom && figure.width <= window.innerWidth;
    }),
  );
  expect(stacked).toEqual(Array(7).fill(true));
});

test('diagram labels stay legible on a phone', async ({ page }) => {
  await page.locator('.diagram').scrollIntoViewIfNeeded();
  const labelPx = await page
    .locator('[data-layer="0"] .layer-label text')
    .evaluate((el) => el.getBoundingClientRect().height);
  expect(labelPx).toBeGreaterThanOrEqual(11);
});

test('touch scrolling separates the layers while the title stays in view', async ({ page }) => {
  const pinTop = await page.evaluate(() => {
    const entry = document.getElementById('bultron')!;
    return entry.getBoundingClientRect().top + window.scrollY + Number.parseFloat(getComputedStyle(entry).paddingTop) - 56;
  });
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), pinTop);
  const progress = () => page.locator('.diagram').getAttribute('data-progress').then(Number);
  await expect.poll(progress).toBeLessThan(0.05);

  await page.mouse.move(195, 600);
  await page.mouse.wheel(0, 300);
  await expect.poll(progress).toBeGreaterThan(0.3);
  await expect(page.locator('#bultron h3')).toBeInViewport();
  await expect(page.locator('.diagram')).toBeInViewport({ ratio: 0.95 });
});

test('smallest supported phone keeps contact and résumé inside the header', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const link of await page.locator('.nav a').all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await page.locator('.nav a[href="#contact"]').tap();
  await expect(page.locator('#contact')).toBeInViewport();
});
