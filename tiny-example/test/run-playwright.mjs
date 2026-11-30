// Starts the Playwright test of tiny-example with the Node condition "protocol0-source", so the test and the
// tiny-example command line it starts with tsx read protocol0 from its TypeScript source, never
// from a built dist/. NODE_OPTIONS reaches every process Playwright and the test start.
// A Node launcher, not "NODE_OPTIONS=... playwright", so it works on Windows too.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..');
const cli = join(pkg, 'node_modules', '@playwright', 'test', 'cli.js');
const nodeOptions = [process.env.NODE_OPTIONS, '--conditions=protocol0-source'].filter(Boolean).join(' ');
const r = spawnSync(process.execPath, [cli, 'test', '--config', join(here, 'playwright.config.ts'), ...process.argv.slice(2)], {
  cwd: pkg,
  stdio: 'inherit',
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});
process.exit(r.status ?? 1);
