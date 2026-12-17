import { expect, test } from '@playwright/test';

test('masthead links reach each section and the résumé', async ({ page, request }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  for (const [name, id] of [
    ['Work', 'work'],
    ['About', 'about'],
    ['Contact', 'contact'],
  ] as const) {
    await nav.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }

  await expect(nav.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', '/resume.pdf');
  const pdf = await request.get('/resume.pdf');
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('contact and résumé destinations are intact', async ({ page }) => {
  await page.goto('/#contact');
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link', { name: 'garrett.ai.automation@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:garrett.ai.automation@gmail.com',
  );
  await expect(contact.getByRole('link', { name: 'github.com/beaudgarrett' })).toHaveAttribute(
    'href',
    'https://github.com/beaudgarrett',
  );
  await expect(contact.getByRole('link', { name: 'Beau Garrett on LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/beau-garrett-42675832b/',
  );
  const resume = page.locator('#resume');
  await expect(resume.getByRole('link', { name: 'View résumé' })).toHaveAttribute('href', '/resume.pdf');
  await expect(resume.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('download', '');
});

test('direct links to sections work after a reload', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.getByRole('heading', { name: 'Beau Garrett', level: 1 })).toBeInViewport();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Beau Garrett', level: 1 })).toBeInViewport();
});

test('the old /about/ address forwards to the About section', async ({ page }) => {
  await page.goto('/about/');
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.getByRole('heading', { name: 'Beau Garrett', level: 1 })).toBeVisible();
});

test('metadata describes the site', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Beau Garrett | AI and ML Engineering');
  await expect(page.locator('.tagline')).toHaveText('AI and ML Engineering');
  const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content');
  for (const name of ['Bultron', 'Frankr', 'CelestiML', 'gAIn', 'Blindside', 'The Line Is Still Open', 'Echo Runner']) {
    expect(await meta('description')).toContain(name);
  }
  expect(await meta('og:image')).toBe('https://beaudgarrett.github.io/og.png');
  expect((await request.get('/og.png')).ok()).toBe(true);
  expect((await request.get('/favicon.svg')).ok()).toBe(true);
});
