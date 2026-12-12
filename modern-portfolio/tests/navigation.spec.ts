import { expect, test } from '@playwright/test';

test('masthead links reach About and the résumé', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Beau Garrett' })).toBeVisible();

  const resume = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Résumé' });
  await expect(resume).toHaveAttribute('href', '/resume.pdf');
  const pdf = await request.get('/resume.pdf');
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');

  await page.getByRole('link', { name: 'BG/ Beau Garrett' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.title-button')).toHaveCount(3);
});

test('About survives a direct reload and keeps every contact destination', async ({ page }) => {
  await page.goto('/about/');
  await page.reload();
  await expect(page).toHaveTitle('About — Beau Garrett');
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link', { name: 'garrett.ai.automation@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:garrett.ai.automation@gmail.com',
  );
  await expect(contact.getByRole('link', { name: 'github.com/beaudgarrett' })).toHaveAttribute(
    'href',
    'https://github.com/beaudgarrett',
  );
  await expect(contact.getByRole('link', { name: /linkedin\.com/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/beau-garrett-42675832b/',
  );
  await expect(contact.getByRole('link', { name: 'resume.pdf' })).toHaveAttribute('href', '/resume.pdf');
});

test('old single-page anchors land on the About page', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page).toHaveURL(/\/about\/#contact$/);
  await expect(page.locator('#contact')).toBeVisible();
});

test('metadata describes the new site', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Beau Garrett — AI & Software Engineering');
  const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content');
  expect(await meta('description')).toContain('Bultron');
  expect(await meta('og:image')).toBe('https://beaudgarrett.github.io/og.png');
  const html = await page.content();
  for (const stale of ['Frankr', 'CelestiML', 'gAIn', 'Echo Runner', 'Senior CS']) expect(html).not.toContain(stale);
  expect((await request.get('/og.png')).ok()).toBe(true);
  expect((await request.get('/favicon.svg')).ok()).toBe(true);
});
