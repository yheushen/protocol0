// pnpm test: runs the tests of every package, always all of them, and fails if any fails.
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const order = ['protocol0', 'protocol0-tests', 'relay', 'tiny-example', 'pubstad'];
const results = [];
for (const pkg of order) {
  const file = join(root, pkg, 'package.json');
  if (!existsSync(file) || !JSON.parse(readFileSync(file, 'utf8')).scripts?.test) continue;
  console.log(`\n=== ${pkg} ===`);
  const r = spawnSync('pnpm', ['--filter', pkg, 'run', 'test'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (r.error) console.log(`could not start: ${r.error.message}`);
  results.push([pkg, r.status === 0]);
}
console.log('\n=== Summary ===');
for (const [pkg, ok] of results) console.log(`${ok ? 'passed' : 'FAILED'}  ${pkg}`);
process.exit(results.every(([, ok]) => ok) ? 0 : 1);
