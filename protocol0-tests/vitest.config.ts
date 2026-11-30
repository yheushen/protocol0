import { defineConfig } from 'vitest/config';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// protocol0 lists its TypeScript source under the export condition "protocol0-source", so these tests read
// protocol0/src and never need a build or read a stale dist/. Vitest merges its own Node conditions
// ("node", "development|production") after this list, so the defaults stay; "module" stays out,
// as Vitest leaves it out for Node tests. Vitest also passes these to Node as --conditions.
const conditions = ['protocol0-source'];

export default defineConfig({
  resolve: {
    conditions,
    // The ESM build of libsodium-wrappers-sumo 0.7.16 (used by @localfirst/crdx in the probe)
    // imports a file it does not ship. Its CommonJS build works.
    alias: { 'libsodium-wrappers-sumo': require.resolve('libsodium-wrappers-sumo') },
  },
  ssr: { resolve: { conditions } },
  test: {
    server: { deps: { inline: [/@localfirst/] } },
    testTimeout: 30000,
  },
});
