// pnpm --filter protocol0 build
// Turns src/ into JavaScript with type files in dist/, with the TypeScript already installed,
// then checks that plain Node can import the built dist/index.js and use it.
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(pkg, 'dist');

// 1. A clean dist/, so no file of an older build stays behind.
rmSync(dist, { recursive: true, force: true });

// 2. Compile with tsc (TypeScript 7 of the workspace) and tsconfig.build.json.
const tsc = spawnSync('tsc', ['-p', join(pkg, 'tsconfig.build.json')], { cwd: pkg, stdio: 'inherit' });
if (tsc.status !== 0) {
  console.error(`Build FAILED: tsc exited with ${tsc.status}.`);
  process.exit(1);
}
for (const f of ['index.js', 'index.d.ts']) {
  if (!existsSync(join(dist, f))) {
    console.error(`Build FAILED: dist/${f} is missing.`);
    process.exit(1);
  }
}

// 3. Plain Node, in its own process with no custom condition and no TypeScript loader, imports
//    dist/index.js, runs ready() and makes a key pair. This catches an import that Node cannot follow.
//    It prints no key.
const check = `
  const p0 = await import(${JSON.stringify(pathToFileURL(join(dist, 'index.js')).href)});
  await p0.ready();
  const k = p0.newKeyPair();
  if (typeof k.sign.pub !== 'string' || k.sign.pub.length !== 64) throw new Error('newKeyPair gave no public key');
  console.log('Plain Node imported dist/index.js and ran ready() and newKeyPair().');
`;
const env = { ...process.env };
delete env.NODE_OPTIONS;
const run = spawnSync(process.execPath, ['--input-type=module', '-e', check], { cwd: pkg, stdio: 'inherit', env });
if (run.status !== 0) {
  console.error('Build FAILED: plain Node could not run dist/index.js.');
  process.exit(1);
}
console.log('Built protocol0 into dist/.');
