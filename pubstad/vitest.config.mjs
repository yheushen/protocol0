import { defineConfig } from 'vitest/config';

// protocol0 lists its TypeScript source under the export condition "protocol0-source", so the tests read
// protocol0/src and never need a build or read a stale dist/. Vitest merges its own Node conditions
// ("node", "development|production") after this list, so the defaults stay.
const conditions = ['protocol0-source'];

export default defineConfig({
  resolve: { conditions },
  ssr: { resolve: { conditions } },
  test: { include: ['test/**/*.test.ts'], testTimeout: 300000, hookTimeout: 300000 },
});
