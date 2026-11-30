// Runs the Playwright tests of Pubstad with the Node condition "protocol0-source", so the tests (for example
// the story, which builds a group with protocol0) read protocol0 from its TypeScript source, never from a built
// dist/. NODE_OPTIONS reaches every process that Playwright and the tests start.
// A Node launcher, not "NODE_OPTIONS=... playwright", so it works on Windows too.
// Usage: node scripts/playwright.mjs <spec files>
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(pkg, 'node_modules', '@playwright', 'test', 'cli.js');
const nodeOptions = [process.env.NODE_OPTIONS, '--conditions=protocol0-source'].filter(Boolean).join(' ');
const r = spawnSync(process.execPath, [cli, 'test', '--config', join(pkg, 'e2e', 'playwright.config.ts'), ...process.argv.slice(2)], {
  cwd: pkg,
  stdio: 'inherit',
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});
process.exit(r.status ?? 1);
