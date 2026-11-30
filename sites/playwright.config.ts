// The checks of the 2 sites. `pnpm --dir sites --ignore-workspace run test` serves sites/dist/ on this Mac and runs them.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Check 2 runs the code of protocol0.org against the built package: protocol0 is built once before the checks.
  globalSetup: './tests/lib/build-protocol0.ts',
  fullyParallel: true,
  workers: 4,
  timeout: 120_000,
  reporter: [['list', { printSteps: false }]],
  use: { browserName: 'chromium', headless: true },
  webServer: {
    // serve.mjs reads SITES_PORT from the environment, and the tests read the same value (tests/lib/pages.ts).
    command: 'node serve.mjs',
    url: `http://127.0.0.1:${Number(process.env.SITES_PORT || 4301) + 1}/`,
    reuseExistingServer: true,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
