import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

const JADE = 'rgb(0, 118, 87)';
const INK = 'rgb(17, 17, 15)';
const title = (page: Page, id: string) => page.locator(`[data-project="${id}"]`);
const panel = (page: Page, id: string) => page.locator(`[data-panel="${id}"]`);

async function expectSelected(page: Page, id: string) {
  for (const other of ['bultron', 'blindside', 'line']) {
    const selected = other === id;
    await expect(title(page, other)).toHaveAttribute('aria-pressed', String(selected));
    await expect(title(page, other)).toHaveCSS('color', selected ? JADE : INK);
    await expect(title(page, other).locator('.arrow')).toHaveCSS('opacity', selected ? '1' : '0');
    if (selected) await expect(panel(page, other)).toBeVisible();
    else await expect(panel(page, other)).toBeHidden();
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows exactly three projects with Bultron selected', async ({ page }) => {
  await expect(page.locator('.title-button')).toHaveCount(3);
  await expect(title(page, 'bultron')).toHaveText('Bultron');
  await expect(title(page, 'blindside')).toHaveText('Blindside');
  await expect(title(page, 'blindside')).toHaveAccessibleName('Blindside: Siege Strategy');
  await expect(title(page, 'line')).toHaveAccessibleName('The Line Is Still Open');
  await expect(page.getByText('A local AI research agent')).toBeVisible();
  await expect(page.getByText('Siege Strategy · iOS')).toBeVisible();
  await expect(page.getByText('Coming soon to the Apple App Store')).toBeVisible();
  await expect(page.getByText('Story-driven horror game')).toBeVisible();
  await expect(page.getByText('Coming soon to Steam')).toBeVisible();
  await expectSelected(page, 'bultron');
});

test('hover selects, the selection persists, and nothing shifts', async ({ page }) => {
  const boxes = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.kicker, .title-button, .desc, .release, .stage')].map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, width, height].map(Math.round).join(',');
      }),
    );
  const before = await boxes();

  await title(page, 'blindside').hover();
  await expectSelected(page, 'blindside');
  expect(await boxes()).toEqual(before);

  await page.mouse.move(900, 1000); // leave the index: selection stays
  await expectSelected(page, 'blindside');

  await title(page, 'line').hover();
  await expectSelected(page, 'line');
  expect(await boxes()).toEqual(before);
  await expect(page.locator('figcaption:visible')).toHaveText(/The Line Is Still Open\s+\/\s+Title screen/);
});

test('keyboard focus and arrow keys select', async ({ page }) => {
  await title(page, 'bultron').focus();
  await page.keyboard.press('Tab');
  await expect(title(page, 'blindside')).toBeFocused();
  await expectSelected(page, 'blindside');

  await page.keyboard.press('ArrowDown');
  await expect(title(page, 'line')).toBeFocused();
  await expectSelected(page, 'line');

  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expectSelected(page, 'bultron');

  await page.keyboard.press('Enter');
  await expectSelected(page, 'bultron');
  const outline = await title(page, 'bultron').evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).toBe('solid');
});

test('diagram lists the five layers top to bottom', async ({ page }) => {
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll<SVGTextElement>('.layer-label text')]
      .map((t) => ({ text: t.textContent, y: t.getBoundingClientRect().y }))
      .sort((a, b) => a.y - b.y)
      .map((l) => l.text),
  );
  expect(labels).toEqual(['Research loop', 'Verification', 'Memory', 'Model weights', 'Local inference']);
});

test('slider moves the layers continuously between its endpoints', async ({ page }) => {
  const range = page.locator('#separation');
  const pitch = () =>
    page.evaluate(() => {
      const y = (i: number) =>
        Number(/translate\(0 ([\d.-]+)\)/.exec(document.querySelector(`[data-layer="${i}"]`)!.getAttribute('transform')!)![1]);
      return Math.round((y(1) - y(0)) * 100) / 100;
    });
  const labelOpacity = () =>
    page.locator('[data-layer="0"] .layer-label').evaluate((el) => Number(getComputedStyle(el).opacity));

  await expect(range).toHaveValue('93');
  expect(await pitch()).toBeCloseTo(18 + 112 * 0.93, 1);

  await range.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(range).toHaveValue('92');
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('93');

  await page.keyboard.press('Home');
  await expect(range).toHaveValue('0');
  await expect(range).toHaveAttribute('aria-valuetext', 'Assembled');
  expect(await pitch()).toBe(18);
  expect(await labelOpacity()).toBe(0);

  await page.keyboard.press('End');
  await expect(range).toHaveValue('100');
  expect(await pitch()).toBe(130);
  expect(await labelOpacity()).toBe(1);

  // Dragging the thumb: every step in between is drawn.
  const box = (await range.boundingBox())!;
  await page.mouse.move(box.x + box.width - 9, box.y + box.height / 2);
  await page.mouse.down();
  const seen = new Set<number>();
  for (let step = 1; step <= 10; step++) {
    await page.mouse.move(box.x + box.width - 9 - (box.width - 18) * (step / 20), box.y + box.height / 2);
    seen.add(await pitch());
  }
  await page.mouse.up();
  expect(seen.size).toBeGreaterThan(5);
  expect(Number(await range.inputValue())).toBeGreaterThan(40);
  expect(Number(await range.inputValue())).toBeLessThan(60);
});

test('supplied screenshots are served unchanged and uncropped', async ({ page, request }) => {
  const expected = {
    '/assets/blindside.webp': ['990b0e05967c013a83a81d97c31eeafa0deb6e98c4d5815a9867d6852cc3e2dc', 707, 1536],
    '/assets/dispatch.jpeg': ['2bf2a4e5369542b9f725210616e105c62001494d40fd6235d8a8265016fc8c17', 1320, 715],
  } as const;
  for (const [path, [sha, width, height]] of Object.entries(expected)) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(sha);
    const img = page.locator(`img[src="${path}"]`);
    await title(page, path.includes('blindside') ? 'blindside' : 'line').hover();
    await expect(img).toBeVisible();
    const drawn = await img.evaluate((el: HTMLImageElement) => ({
      natural: [el.naturalWidth, el.naturalHeight],
      ratio: el.getBoundingClientRect().width / el.getBoundingClientRect().height,
      fit: getComputedStyle(el).objectFit,
    }));
    expect(drawn.natural).toEqual([width, height]);
    expect(drawn.ratio).toBeCloseTo(width / height, 2);
    expect(drawn.fit).toBe('fill');
    expect((await img.getAttribute('alt'))!.length).toBeGreaterThan(40);
  }
});

test('reduced motion removes the fade', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  expect(await panel(page, 'bultron').evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  await context.close();
});

test('preview fades for 150ms by default', async ({ page }) => {
  expect(await panel(page, 'bultron').evaluate((el) => getComputedStyle(el).transitionDuration)).toContain('0.15s');
});

test('no store links, downloads or extra projects', async ({ page }) => {
  const hrefs = await page.locator('a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs.sort()).toEqual(['#projects', '/', '/about/', '/resume.pdf']);
  await expect(page.locator('video, audio, iframe, a[download]')).toHaveCount(0);
});
