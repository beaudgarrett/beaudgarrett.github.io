import { expect, test } from '@playwright/test';

// Runs at 1440 × 1024, 1280 × 800 and 390 × 844.
test('no horizontal overflow anywhere on the page', async ({ page }) => {
  await page.goto('/');
  const { scroll, inner, wide } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
    wide: [...document.querySelectorAll<HTMLElement>('main *, .masthead *')]
      .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
      .map((el) => el.className || el.tagName),
  }));
  expect(scroll).toBeLessThanOrEqual(inner);
  expect(wide).toEqual([]);
});

test('the horror title breaks after “Is”', async ({ page }) => {
  await page.goto('/');
  const heading = page.locator('#the-line-is-still-open h3');
  await expect(heading.locator('br')).toHaveCount(1);
  const lines = await heading.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = [...range.getClientRects()].filter((r) => r.width > 20).map((r) => Math.round(r.top));
    return new Set(tops).size;
  });
  expect(lines).toBe(2);
});

test('the pinned Bultron entry fits on screen', async ({ page, viewport }) => {
  await page.goto('/');
  const { pin, masthead } = await page.evaluate(() => ({
    pin: document.querySelector<HTMLElement>('.entry-pin')!.offsetHeight,
    masthead: document.querySelector<HTMLElement>('.masthead')!.offsetHeight,
  }));
  expect(pin + masthead).toBeLessThanOrEqual(viewport!.height);
});
