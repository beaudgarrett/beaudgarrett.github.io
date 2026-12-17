// Regenerates public/og.png (1200 × 630 social preview) from the built site.
// Usage: npm run preview (in another terminal), then npm run og
import { chromium } from '@playwright/test';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://localhost:4173/';
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/og.png');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await page.goto(url, { waitUntil: 'networkidle' });
// Fit the entire project strip in the social crop without changing the live layout.
await page.addStyleTag({ content: [
  '.profile { padding-block: 24px; row-gap: 22px; }',
  '.philosophy { margin-block: 18px; }',
  '.philosophy blockquote p { font-size: 22px; }',
  '.plate { width: 90%; justify-self: center; }',
  '.catalog h2 { display: none; }',
  '.catalog ul { border-top: 1px solid var(--rule); padding-top: 22px; }',
].join('\n') });
await page.screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out}`);
