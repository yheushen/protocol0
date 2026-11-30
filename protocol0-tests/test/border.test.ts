// The border check itself must fail on a broken border, or it proves nothing.
import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const script = resolve(__dirname, '../scripts/check-border.mjs');

function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'border-'));
  mkdirSync(join(root, 'protocol0'), { recursive: true });
  writeFileSync(join(root, 'protocol0', 'package.json'), JSON.stringify({ name: 'protocol0', dependencies: { '@noble/hashes': '1' } }));
  for (const [p, text] of Object.entries(files)) {
    mkdirSync(join(root, p, '..'), { recursive: true });
    writeFileSync(join(root, p), text);
  }
  return root;
}

function run(root: string) {
  return spawnSync(process.execPath, [script, root], { encoding: 'utf8' });
}

it('the border check passes on a clean tree', () => {
  const r = run(tree({ 'protocol0/src/a.ts': "import { x } from './b.js';\nimport { sha256 } from '@noble/hashes/sha2.js';", 'pubstad/src/m.ts': "import { Copy } from 'protocol0';" }));
  expect(r.status).toBe(0);
});

it('the border check fails when protocol0 uses code from another folder', () => {
  const r = run(tree({ 'protocol0/src/a.ts': "import { words } from '../../pubstad/src/words/en.js';" }));
  expect(r.status).toBe(1);
  expect(r.stdout).toContain('outside its folder');
});

it('the border check fails when protocol0 imports another workspace package', () => {
  const r = run(tree({ 'protocol0/src/a.ts': "import { startRelay } from 'relay';" }));
  expect(r.status).toBe(1);
});

it('the border check fails when another folder reaches into protocol0 past its entry', () => {
  const r = run(tree({ 'pubstad/src/m.ts': "import { Copy } from 'protocol0/src/copy.js';" }));
  expect(r.status).toBe(1);
  expect(r.stdout).toContain('past its entry');
});

it('the border check fails when another folder reaches into protocol0 by a path', () => {
  const r = run(tree({ 'tiny-example/src/m.ts': "import { Copy } from '../../protocol0/src/copy.js';" }));
  expect(r.status).toBe(1);
});
