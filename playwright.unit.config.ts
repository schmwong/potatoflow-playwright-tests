import { defineConfig } from '@playwright/test';

/**
 * Unit specs for the Screenplay pieces and data builders. They need no server and no browser, so this config has
 * no global setup and does not read E2E_BASE_URL.
 */
export default defineConfig({
  testDir: './tests/000_unit_test',
  fullyParallel: true,
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [['dot']],
});
