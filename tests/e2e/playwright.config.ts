import { resolve } from 'node:path';

import { defineConfig, devices } from '@playwright/test';

const workspace = resolve(__dirname, '../..');
// The test dev servers serve one locale build each: English at its root, French below `/fr/`. They
// use their own ports, not those of `pnpm start` (4300) and `pnpm serve:fr` (4301), so a server a
// developer started with hot module replacement is never reused by the tests.
const localOrigins = { en: 'http://localhost:4310', fr: 'http://localhost:4311' } as const;
// The origin of a site that serves both locales already (the image, the ops stack).
const externalOrigin = process.env['E2E_BASE_URL']?.replace(/\/+$/u, '');

/** The base address of a locale build: specs navigate to relative paths below it (`help`). */
function localeBase(locale: keyof typeof localOrigins): string {
  const origin = externalOrigin ?? localOrigins[locale];
  return locale === 'en' ? `${origin}/` : `${origin}/${locale}/`;
}

export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results',
  forbidOnly: process.env['CI'] !== undefined,
  reporter: [['list'], ['html', { open: 'never', outputFolder: '../../playwright-report' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Specs assert the English copy at the root; `*.fr.spec.ts` assert the French build below /fr/.
  projects: [
    {
      name: 'en',
      testIgnore: '**/*.fr.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: localeBase('en') },
    },
    {
      name: 'fr',
      testMatch: '**/*.fr.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: localeBase('fr') },
    },
  ],
  // A test server already running on its port is reused and left running: never stop a server you
  // did not start. These servers run without hot module replacement, which loads every `@defer`
  // block eagerly (NG0751) and would defeat the incremental hydration checks.
  webServer:
    externalOrigin === undefined
      ? [
          {
            command: 'pnpm exec ng serve --port 4310 --no-hmr',
            cwd: workspace,
            url: localeBase('en'),
            reuseExistingServer: true,
            timeout: 120_000,
          },
          {
            command: 'pnpm exec ng serve --configuration fr --port 4311 --no-hmr',
            cwd: workspace,
            url: localeBase('fr'),
            reuseExistingServer: true,
            timeout: 120_000,
          },
        ]
      : undefined,
});
