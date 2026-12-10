import os from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * The run harness (contract section 1) starts a throw-away server and database and sets E2E_BASE_URL:
 *
 *   npm run e2e:serve -- <test command>        (in the application repository)
 *
 * There is no port or database variable to set here. E2E_BASE_URL is read, never defaulted, so a test
 * cannot silently run against some other server. The check lives in tests/setup/global-setup.ts, which does
 * not run for `--list`.
 *
 * Tests live in tier folders by maturity (see docs/01-strategy/README.md):
 *   tests/001_smoke/  tests/002_sanity/  tests/003_integration/  tests/004_e2e/
 * A spec that only calls HTTP routes sits in a folder named `api` inside its tier; the `api` project runs those
 * without a browser. Everything else is the `ui` project. Unit specs (tests/000_unit_test/) have their own
 * config, playwright.unit.config.ts, because they need no server.
 *
 * E2E_BROWSER_CHANNEL=chrome (or msedge) uses the installed browser instead of Playwright's Chromium.
 */
const channel = process.env.E2E_BROWSER_CHANNEL || undefined;
const desktopChrome = { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) };

export default defineConfig({
  testDir: './tests',
  // Outside the repository (it sits in OneDrive). Traces, videos and screenshots stay off, so this is
  // normally empty: the repository is public and so are CI logs.
  outputDir: path.join(os.tmpdir(), 'potatoflow-playwright-output'),
  globalSetup: './tests/setup/global-setup.ts',
  testIgnore: ['**/000_unit_test/**', '**/099_codegen_drafts/**'],
  fullyParallel: false,
  workers: 1, // one throw-away database per run, and some specs change people in it
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [['dot']],
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.E2E_BASE_URL,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  projects: [
    // HTTP routes only: no browser is launched.
    { name: 'api', testMatch: /[\\/]api[\\/].*\.spec\.ts$/ },
    // The screens, driven in a browser. A wide window with a mouse is the desktop layout the screens are
    // described for (contract 5.5).
    { name: 'ui', testMatch: /\.spec\.ts$/, testIgnore: [/[\\/]api[\\/]/, /[\\/]000_unit_test[\\/]/, /[\\/]099_codegen_drafts[\\/]/], use: desktopChrome },
  ],
});
