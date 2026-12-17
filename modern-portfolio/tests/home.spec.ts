import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

const PROJECTS = [
  ['bultron', 'Bultron'],
  ['frankr', 'Frankr'],
  ['celestiml', 'CelestiML'],
  ['gain', 'gAIn'],
  ['blindside', 'Blindside'],
  ['the-line-is-still-open', 'The Line Is Still Open'],
  ['echo-runner', 'Echo Runner'],
] as const;

const APP_STORE = 'https://apps.apple.com/us/app/blindside-siege-strategy/id6839376496';
const QUOTE = '“The true test of an autonomous system is not just what it generates, but its capacity to verify, refine, and correct its own work.”';

const SOURCES = {
  celestiml: 'https://github.com/beaudgarrett/celestiml',
  gain: 'https://github.com/beaudgarrett/gAIn',
  'echo-runner': 'https://github.com/beaudgarrett/echo_runner',
} as const;

/** Vertical distance between the top two diagram layers, in SVG units. */
const pitch = (page: Page) =>
  page.evaluate(() => {
    const y = (i: number) =>
      new DOMMatrixReadOnly(getComputedStyle(document.querySelector(`[data-layer="${i}"]`)!).transform).m42;
    return Math.round((y(1) - y(0)) * 100) / 100;
  });

const labelOpacity = (page: Page) =>
  page.locator('[data-layer="0"] .layer-label').evaluate((el) => Number(getComputedStyle(el).opacity));

/** Scrolls to a fraction (0–1) of the Bultron entry's pinned scroll distance. */
async function scrollBultron(page: Page, fraction: number) {
  await page.evaluate((f) => {
    const entry = document.getElementById('bultron')!;
    const start =
      entry.getBoundingClientRect().top + window.scrollY + Number.parseFloat(getComputedStyle(entry).paddingTop);
    const masthead = document.querySelector<HTMLElement>('.masthead')!.offsetHeight;
    const travel = entry.querySelector<HTMLElement>('.scroll-spacer')!.offsetHeight;
    window.scrollTo({ top: start - masthead + travel * f, behavior: 'instant' });
  }, fraction);
  await expect
    .poll(() => page.locator('.diagram').getAttribute('data-progress').then(Number))
    .toBeCloseTo(Math.min(1, fraction / 0.8), 1);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('lists all seven projects, in order', async ({ page }) => {
  const entries = page.locator('#work > article');
  await expect(entries).toHaveCount(PROJECTS.length);
  for (const [i, [id, name]] of PROJECTS.entries()) {
    await expect(entries.nth(i)).toHaveAttribute('id', id);
    expect((await entries.nth(i).locator('h3').innerText()).replace(/\s+/g, ' ')).toBe(name);
  }
  await expect(page.locator('#blindside h3')).toHaveAccessibleName('Blindside: Siege Strategy');
});

test('open-source projects link to their code; the rest have no made-up links', async ({ page }) => {
  for (const [id, href] of Object.entries(SOURCES)) {
    const entry = page.locator(`#${id}`);
    await expect(entry.locator('h3 a')).toHaveAttribute('href', href);
    await expect(entry.locator('h3 .arrow')).toBeVisible();
    await expect(entry.locator('.release')).toContainText('Open source');
    await expect(entry.locator('.release a')).toHaveAttribute('href', href);
  }
  const external = await page
    .locator('#work a[href^="http"]')
    .evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href')))].sort());
  expect(external).toEqual([...Object.values(SOURCES), APP_STORE].sort());

  for (const id of ['bultron', 'frankr', 'the-line-is-still-open']) {
    await expect(page.locator(`#${id} h3 a`)).toHaveCount(0);
    await expect(page.locator(`#${id} .arrow`)).toHaveCount(0);
  }
  await expect(page.locator('#frankr .release')).toHaveText('Coming soon');
  await expect(page.locator('#blindside h3 a')).toHaveAttribute('href', APP_STORE);
  await expect(page.getByRole('link', { name: 'Download on the App Store' })).toHaveAttribute('href', APP_STORE);
  await expect(page.locator('#blindside')).not.toContainText('Coming soon');
  await expect(page.locator('#the-line-is-still-open .release')).toHaveText('Coming soon to Steam');
  await expect(page.locator('video, audio, iframe')).toHaveCount(0);
});

test('carries over the earlier site’s information', async ({ page }) => {
  await expect(page.locator('#frankr .desc')).toHaveText('Agentic coding harness');
  await expect(page.locator('#frankr .entry-body')).toContainText('Frankr coordinates terminal workflows');
  await expect(page.locator('#frankr .entry-meta li')).toHaveCount(8);
  await expect(page.locator('#about blockquote')).toHaveText(QUOTE);
  await expect(page.locator('#about figcaption')).toHaveText('Beau Garrett');
  await expect(page.locator('#about .portrait img')).toHaveAttribute('src', '/images/headshot.webp');
  await expect(page.locator('#resume')).toContainText('machine learning research');
  await expect(page.locator('#contact')).toContainText('always open to discussing new projects');
});

test('there is no slider; scrolling separates the diagram layers', async ({ page }) => {
  await expect(page.locator('input[type="range"]')).toHaveCount(0);
  await expect(page.getByText('Assembled')).toHaveCount(0);
  await expect(page.getByText('Exploded')).toHaveCount(0);

  await scrollBultron(page, 0);
  expect(await pitch(page)).toBeCloseTo(18, 0);
  expect(await labelOpacity(page)).toBeLessThan(0.05);
  await expect(page.locator('#bultron h3')).toBeInViewport();
  await expect(page.locator('.diagram')).toBeInViewport({ ratio: 0.95 });

  const seen: number[] = [];
  for (const fraction of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) {
    await scrollBultron(page, fraction);
    seen.push(await pitch(page));
    // Pinned: the title and drawing stay on screen while the layers move.
    await expect(page.locator('#bultron h3')).toBeInViewport();
    await expect(page.locator('.diagram')).toBeInViewport({ ratio: 0.95 });
  }
  expect(seen).toEqual([...seen].sort((a, b) => a - b));
  expect(new Set(seen).size).toBe(seen.length);

  await scrollBultron(page, 0.9);
  expect(await pitch(page)).toBeCloseTo(18 + 112 * 0.93, 1);
  expect(await labelOpacity(page)).toBe(1);

  const labels = await page.evaluate(() =>
    [...document.querySelectorAll<SVGTextElement>('.layer-label text')]
      .map((t) => ({ text: t.textContent, y: t.getBoundingClientRect().y }))
      .sort((a, b) => a.y - b.y)
      .map((l) => l.text),
  );
  expect(labels).toEqual(['Research loop', 'Verification', 'Memory', 'Model weights', 'Local inference']);

  await scrollBultron(page, 0); // scrolling back reassembles it
  expect(await pitch(page)).toBeCloseTo(18, 0);
});

test('reduced motion shows the diagram exploded without pinning', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.entry-pin')).toHaveCSS('position', 'static');
  await expect(page.locator('.scroll-spacer')).toBeHidden();
  await expect(page.locator('.scroll-hint')).toBeHidden();
  expect(await pitch(page)).toBeCloseTo(18 + 112 * 0.93, 1);
  expect(await labelOpacity(page)).toBe(1);
  await context.close();
});

test('masthead stays available while scrolling', async ({ page }) => {
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeInViewport();
});

test('screenshots are served intact and drawn uncropped', async ({ page, request }) => {
  const supplied = {
    '/assets/blindside.webp': '990b0e05967c013a83a81d97c31eeafa0deb6e98c4d5815a9867d6852cc3e2dc',
    '/assets/dispatch.jpeg': '2bf2a4e5369542b9f725210616e105c62001494d40fd6235d8a8265016fc8c17',
  };
  for (const [path, sha] of Object.entries(supplied)) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(sha);
  }
  const images = page.locator('#work img');
  await expect(images).toHaveCount(6);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty('complete', true);
    const drawn = await img.evaluate((el: HTMLImageElement) => ({
      natural: el.naturalWidth / el.naturalHeight,
      ratio: el.getBoundingClientRect().width / el.getBoundingClientRect().height,
      declared: Number(el.getAttribute('width')) / Number(el.getAttribute('height')),
      loaded: el.naturalWidth > 0,
    }));
    expect(drawn.loaded).toBe(true);
    expect(drawn.ratio).toBeCloseTo(drawn.natural, 1);
    expect(drawn.declared).toBeCloseTo(drawn.natural, 2);
    expect((await img.getAttribute('alt'))!.length).toBeGreaterThan(40);
  }
});

test('opens on the portfolio, then skills, then the projects, and leaves the school to the résumé', async ({ page }) => {
  await expect(page.locator('main > :first-child')).toHaveAttribute('id', 'about');
  await expect(page.locator('#about h1')).toHaveText('Beau Garrett');
  await expect(page.locator('#about h1')).toBeInViewport();
  await expect(page.locator('main > :nth-child(2)')).toHaveAttribute('id', 'stack');
  await expect(page.locator('main > :nth-child(3)')).toHaveAttribute('id', 'work');
  // The old four-row focus list is replaced by the skills section.
  await expect(page.locator('#about')).not.toContainText('Agentic Systems');
  await expect(page.getByRole('heading', { name: 'Index' })).toHaveCount(0);
  expect(await page.content()).not.toMatch(/Clemson|Building intelligent systems/i);
});

test('the page uses no em or en dashes', async ({ page }) => {
  expect(await page.content()).not.toMatch(/[\u2013\u2014]/);
  for (const path of ['/404.html', '/about/']) {
    const response = await page.request.get(path);
    expect(await response.text()).not.toMatch(/[\u2013\u2014]/);
  }
});

test('Bultron is described in the owner’s words', async ({ page }) => {
  const body = page.locator('#bultron .entry-body');
  await expect(body).toHaveCount(2);
  await expect(body.first()).toContainText('Bultron is an independent AI research system I built');
  await expect(body.first()).toContainText('Mac Studio with 96 GB of unified memory');
  await expect(body.last()).toContainText('test that lead before reporting its findings.');
});

test('the capability map opens on Python with AI agents selected', async ({ page }) => {
  const map = page.locator('#capabilities');
  await expect(map.getByRole('heading', { name: 'Capability Map' })).toBeVisible();
  await expect(map.getByRole('tab')).toHaveText(['Python', 'SQL', 'Rust', 'TypeScript']);
  await expect(map.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');

  const python = map.locator('#map-python');
  await expect(python).toBeVisible();
  await expect(python.locator('.map-via-label')).toHaveText(['scikit-learn', 'pandas', 'Orchestration']);
  await expect(python.locator('.map-stop')).toHaveCount(3);
  await expect(python.getByRole('button', { name: 'AI agents, by way of Orchestration' })).toHaveAttribute('aria-pressed', 'true');

  await expect(map.locator('.route:visible')).toHaveCount(1);
  await expect(map.locator('.route:visible h3')).toHaveText('AI agents');
  await expect(map.locator('.route:visible')).toContainText('Bultron checks competing hypotheses before it settles on an answer.');
  await expect(map.locator('.route:visible a')).toHaveAttribute('href', '#bultron');
});

test('choosing a stop or a language changes the selected route', async ({ page }) => {
  const map = page.locator('#capabilities');
  const shown = map.locator('.route:visible');

  await map.getByRole('button', { name: 'Machine learning, by way of scikit-learn' }).click();
  await expect(shown.locator('h3')).toHaveText('Machine learning');
  await expect(map.getByRole('button', { name: 'AI agents, by way of Orchestration' })).toHaveAttribute('aria-pressed', 'false');

  await map.getByRole('tab', { name: 'TypeScript' }).click();
  await expect(map.locator('#map-python')).toBeHidden();
  await expect(map.locator('#map-typescript')).toBeVisible();
  await expect(shown.locator('h3')).toHaveText('Full-stack engineering');
  await expect(shown).toHaveCount(1);

  // Keyboard: arrows move between languages, Enter picks a stop.
  await map.getByRole('tab', { name: 'TypeScript' }).press('ArrowLeft');
  await expect(map.getByRole('tab', { name: 'Rust' })).toBeFocused();
  await expect(map.locator('#map-rust')).toBeVisible();
  await map.getByRole('tab', { name: 'Rust' }).press('Home');
  await expect(shown.locator('h3')).toHaveText('Machine learning');
  await map.getByRole('button', { name: 'Data engineering, by way of pandas' }).press('Enter');
  await expect(shown.locator('h3')).toHaveText('Data engineering');

  await shown.getByRole('link', { name: 'Explore gAIn' }).click();
  await expect(page).toHaveURL(/#gain$/);
  await expect(page.locator('#gain h3')).toBeInViewport();
});

test('every route on the map leads somewhere real', async ({ page }) => {
  const routes = page.locator('#capabilities .route');
  expect(await routes.count()).toBe(await page.locator('#capabilities .map-stop').count());
  for (const href of await routes.locator('a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!))) {
    if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
    else expect((await page.request.get(href)).ok()).toBe(true);
  }
});

test('the skills section lists languages and four areas of expertise', async ({ page }) => {
  const stack = page.locator('#stack');
  await expect(stack.locator('.lang-list li')).toHaveText([
    'Python', 'TypeScript', 'SQL', 'Rust', 'Java', 'C#',
    'C', 'C++', 'HTML', 'CSS', 'Go', 'Assembly',
  ]);
  // Every language has a mark with something drawn in it.
  await expect(stack.locator('.lang-list svg')).toHaveCount(12);
  await expect(stack.locator('.lang-list svg:has(path, ellipse)')).toHaveCount(12);
  await expect(stack.locator('.expertise-title')).toHaveText([
    'Machine learning',
    'AI agents',
    'Full-stack engineering',
    'Automation',
  ]);
  // Every panel has three steps, its tools, and a link that goes somewhere real.
  for (const panel of await stack.locator('.expertise').all()) {
    await expect(panel.locator('.flow li')).toHaveCount(3);
    expect(await panel.locator('.entry-meta li').count()).toBeGreaterThan(2);
    const href = (await panel.locator('.expertise-link a').getAttribute('href'))!;
    if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
    else expect((await page.request.get(href)).ok()).toBe(true);
  }
});

test('expertise opens one area at a time, starting on AI agents', async ({ page }) => {
  const area = (name: string) => page.locator('.expertise', { has: page.getByRole('heading', { name, exact: true }) });
  await expect(area('AI agents')).toHaveAttribute('open', '');
  await expect(area('AI agents').locator('.flow li')).toHaveText(['Planning', 'Memory', 'Verification']);
  await expect(area('AI agents').getByRole('link', { name: 'Explore Bultron' })).toBeVisible();
  await expect(area('Machine learning').locator('.flow')).toBeHidden();

  await area('Machine learning').locator('summary').click();
  await expect(area('Machine learning').locator('.flow li')).toHaveText(['Data', 'Training', 'Prediction']);
  await expect(area('Machine learning').locator('.flow')).toBeVisible();
  await expect(area('AI agents').locator('.flow')).toBeHidden();

  await area('Machine learning').getByRole('link', { name: 'Explore gAIn' }).click();
  await expect(page).toHaveURL(/#gain$/);
  await expect(page.locator('#gain h3')).toBeInViewport();
});

test('marks and icons animate in when their block is first seen, and not before', async ({ page }) => {
  await expect(page.locator('html')).toHaveClass(/has-motion/);
  const blocks = page.locator('[data-reveal]');
  await expect(blocks).toHaveCount(3);
  // The map is far down the page, so it has not started yet.
  await expect(page.locator('.capmap-main')).not.toHaveClass(/is-in/);

  await page.locator('.lang-list').scrollIntoViewIfNeeded();
  await expect(page.locator('.lang-list')).toHaveClass(/is-in/);
  await expect(page.locator('.lang-list .lang-icon').first()).toHaveCSS('opacity', '1');

  await page.locator('.capmap-main').scrollIntoViewIfNeeded();
  await expect(page.locator('.capmap-main')).toHaveClass(/is-in/);
  await expect(page.locator('#map-python .map-logo')).toHaveCount(1);
  await expect(page.locator('#map-python')).toHaveCSS('opacity', '1');
});

test('with reduced motion nothing is hidden or animated', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/has-motion/);
  await expect(page.locator('.lang-list li').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('#map-python .map-line').first()).toHaveCSS('animation-name', 'none');
  await context.close();
});

test('expertise areas slide open and closed instead of snapping', async ({ page }) => {
  const area = (name: string) => page.locator('.expertise', { has: page.getByRole('heading', { name, exact: true }) });
  await area('AI agents').scrollIntoViewIfNeeded();
  const openHeight = await area('AI agents').locator('.expertise-panel').evaluate((el) => el.getBoundingClientRect().height);
  expect(openHeight).toBeGreaterThan(150);

  // Record both panels' heights on every frame while one opens and the other closes.
  const samples = page.evaluate(
    () =>
      new Promise<{ opening: number[]; closing: number[] }>((resolve) => {
        const panels = [...document.querySelectorAll<HTMLElement>('.expertise')];
        const panel = (title: string) =>
          panels.find((el) => el.querySelector('h3')!.textContent === title)!.querySelector<HTMLElement>('.expertise-panel')!;
        const out = { opening: [] as number[], closing: [] as number[] };
        const started = performance.now();
        const tick = (): void => {
          out.opening.push(panel('Automation').getBoundingClientRect().height);
          out.closing.push(panel('AI agents').getBoundingClientRect().height);
          if (performance.now() - started < 900) requestAnimationFrame(tick);
          else resolve(out);
        };
        requestAnimationFrame(tick);
      }),
  );
  await area('Automation').locator('summary').click();
  const { opening, closing } = await samples;

  // Each passes through several in-between heights instead of jumping.
  const between = (values: number[], top: number) => new Set(values.filter((v) => v > 1 && v < top - 1).map(Math.round));
  expect(between(opening, Math.max(...opening)).size).toBeGreaterThan(5);
  expect(between(closing, openHeight).size).toBeGreaterThan(5);
  expect(Math.max(...opening)).toBeGreaterThan(150);

  // Then they settle: one open, the other closed.
  await expect(area('Automation')).toHaveAttribute('open', '');
  await expect(area('AI agents')).not.toHaveAttribute('open', '');
  await expect(area('Automation').locator('.flow li')).toHaveText(['Workflows', 'CI/CD', 'Cloud']);

  // Clicking the open area closes it.
  await area('Automation').locator('summary').click();
  await expect(area('Automation')).not.toHaveAttribute('open', '');
});

test('the icons are drawn again every time an area opens', async ({ page }) => {
  const summary = (name: string) =>
    page.locator('.expertise', { has: page.getByRole('heading', { name, exact: true }) }).locator('summary');
  await summary('AI agents').scrollIntoViewIfNeeded();
  await expect(page.locator('.stack-body[data-reveal]')).toHaveClass(/is-in/);
  await page.waitForTimeout(2200); // let the first entrance finish

  // How many different stages of the first icon's outline are seen while `name` opens.
  const stagesWhileOpening = async (name: string): Promise<number> => {
    const stages = page.evaluate(
      (title) =>
        new Promise<number>((resolve) => {
          const area = [...document.querySelectorAll('.expertise')].find((el) => el.querySelector('h3')!.textContent === title)!;
          const stroke = area.querySelector('.flow-icon [pathLength]')!;
          const seen = new Set<string>();
          const started = performance.now();
          const tick = (): void => {
            if (area.hasAttribute('open')) seen.add(getComputedStyle(stroke).strokeDashoffset);
            if (performance.now() - started < 1400) requestAnimationFrame(tick);
            else resolve(seen.size);
          };
          requestAnimationFrame(tick);
        }),
      name,
    );
    await summary(name).click();
    return stages;
  };

  // A first opening, a second area, then back to the first: each one draws.
  expect(await stagesWhileOpening('Automation')).toBeGreaterThan(5);
  expect(await stagesWhileOpening('Machine learning')).toBeGreaterThan(5);
  expect(await stagesWhileOpening('Automation')).toBeGreaterThan(5);
});

test('the portrait resolves out of noise into the photo itself', async ({ page }) => {
  // Reload so the animation is watched from its first frame.
  await page.goto('/', { waitUntil: 'commit' });
  const frame = page.locator('#about .portrait');
  await expect(frame.locator('canvas')).toHaveCount(1);
  await expect(frame.locator('.portrait-note')).toHaveText(/^Denoising \d\d \/ \d\d$/);

  // At the last step, compare the canvas with the photo drawn at the same size.
  const difference = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const el = document.querySelector('#about .portrait')!;
        const compare = (): void => {
          const canvas = el.querySelector('canvas')!;
          const shown = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
          const copy = document.createElement('canvas');
          copy.width = canvas.width;
          copy.height = canvas.height;
          const ctx = copy.getContext('2d')!;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(el.querySelector('img')!, 0, 0, copy.width, copy.height);
          const photo = ctx.getImageData(0, 0, copy.width, copy.height).data;
          let total = 0;
          for (let i = 0; i < shown.length; i++) total += Math.abs(shown[i] - photo[i]);
          resolve(total / shown.length);
        };
        if (el.classList.contains('is-resolved')) return compare();
        new MutationObserver((_, observer) => {
          if (!el.classList.contains('is-resolved')) return;
          observer.disconnect();
          compare();
        }).observe(el, { attributes: true, attributeFilter: ['class'] });
      }),
  );
  expect(difference).toBe(0);

  // The canvas then lifts away and leaves the real photo.
  await expect(frame.locator('canvas')).toHaveCount(0);
  await expect(frame.locator('.portrait-note')).toHaveCount(0);
  await expect(frame.locator('img')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).not.toHaveClass(/portrait-wait/);
});

test('with reduced motion the portrait is simply shown', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#about .portrait img')).toHaveCSS('opacity', '1');
  await expect(page.locator('#about .portrait canvas')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/portrait-wait/);
  await context.close();
});

test('the introduction is written out token by token without moving anything', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  const about = page.locator('#about');
  await expect(about.locator('.tok').first()).toBeAttached();

  // The whole text is in place from the start, cut into tokens.
  await expect(about.locator('.title')).toHaveText('Beau Garrett');
  await expect(about.locator('.title .tok')).toHaveCount(0);
  await expect(about.locator('.actions a').first()).toBeInViewport();
  expect((await about.locator('.prose .tok').allTextContents()).slice(0, 4)).toEqual(['“The', 'true', 'test', 'of']);
  const heightWhileWriting = await about.evaluate((el) => el.getBoundingClientRect().height);

  // Tokens come out in order: part way through, the written ones are a prefix.
  await expect.poll(() => about.locator('.tok.is-out').count()).toBeGreaterThan(8);
  const order = await about.locator('.tok').evaluateAll((tokens) => tokens.map((t) => t.classList.contains('is-out')));
  expect(order.lastIndexOf(true)).toBe(order.filter(Boolean).length - 1);
  await expect(about.locator('.tok.is-head')).toHaveCount(1);

  // When it finishes, the markup is exactly as it was written in index.html.
  await expect(about.locator('.tok')).toHaveCount(0);
  await expect(about.locator('.title')).toHaveText('Beau Garrett');
  expect(await about.locator('.title').innerHTML()).toBe('Beau Garrett');
  await expect(about.locator('.desc')).toHaveText('B.S. Computer Science & AI');
  await expect(about.locator('.prose p').first()).toHaveText(QUOTE);
  await expect(page.locator('html')).not.toHaveClass(/intro-wait/);
  expect(await about.evaluate((el) => el.getBoundingClientRect().height)).toBe(heightWhileWriting);
});

test('with reduced motion the introduction is simply shown', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#about .title')).toHaveCSS('opacity', '1');
  await expect(page.locator('#about .tok')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/intro-wait/);
  await context.close();
});

test('each preview leads to its matching project', async ({ page }) => {
  const links = page.locator('.catalog a');
  await expect(links).toHaveCount(PROJECTS.length);
  for (const [i, [id, name]] of PROJECTS.entries()) {
    await expect(links.nth(i)).toHaveAccessibleName(name);
    await expect(links.nth(i)).toHaveAttribute('href', '#' + id);
    await expect(page.locator('#' + id)).toHaveCount(1);
  }
});

test('pointer and keyboard both trigger the impact, with a reduced-motion opt-out', async ({ page }) => {
  const nav = page.locator('.nav');
  const waves = nav.locator('.impact span');
  const running = () => waves.evaluateAll(nodes => nodes.some(n => n.getAnimations().some(a => a.playState === 'running')));
  await nav.getByText('About').hover();
  await expect.poll(running).toBe(true);
  await expect.poll(running).toBe(false);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(nav.getByText('About')).toBeFocused();
  await expect.poll(running).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nav.getByText('Contact').hover();
  await expect(nav.locator('.impact')).toBeHidden();
  expect(await running()).toBe(false);
});
