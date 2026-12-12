// Copies the production build (dist/) to the repository root, which is what
// GitHub Pages serves. Only paths owned by the build are replaced; everything
// else in the repository is left alone.
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const root = resolve(here, '../..');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/ is missing — run `npm run build` first.');
  process.exit(1);
}

// Build output from this and earlier versions of the site.
const owned = new Set([...readdirSync(dist), 'icons.svg', 'images']);

for (const name of owned) rmSync(join(root, name), { recursive: true, force: true });
for (const name of readdirSync(dist)) cpSync(join(dist, name), join(root, name), { recursive: true });

console.log(`Synced ${readdirSync(dist).length} entries from dist/ to ${root}`);
