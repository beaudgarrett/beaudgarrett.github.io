import { defineConfig } from '@playwright/test';

// Tests run against the production build served by `vite preview`.
// Set BASE_URL to test another copy instead, e.g. the synced repository root.
const external = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: external ?? 'http://localhost:4173', trace: 'off' },
  webServer: external
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --port 4173 --strictPort',
        url: 'http://localhost:4173',
        reuseExistingServer: true,
      },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 1024 } }, testIgnore: /phone/ },
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } }, testMatch: /layout/ },
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
      testMatch: /phone|layout/,
    },
  ],
});
