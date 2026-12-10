// pnpm check:border
// Fails when protocol0 uses code from another folder, or when another folder
// reaches into protocol0 past its package entry.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.argv[2] ? resolve(process.argv[2]) : resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FOLDERS = ['protocol0', 'protocol0-tests', 'pubstad', 'tiny-example', 'relay'];
const SKIP = new Set(['node_modules', 'dist', 'out', 'release', '.e2e-data', 'test-results']);
const CODE = /\.(ts|tsx|js|mjs|cjs|jsx)$/;
// Static imports start a line; dynamic import() and require() can stand anywhere in a line.
const IMPORT = /^\s*(?:import|export)\s[^'";]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s*['"]([^'"]+)['"]/gm;

function files(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else if (CODE.test(name)) out.push(p);
  }
  return out;
}

const problems = [];
let checked = 0;
const p0 = join(root, 'protocol0');
// Paths are compared with forward slashes, so the check is the same on Windows (backslashes) and elsewhere.
const slash = (p) => p.split(sep).join('/');
const p0s = slash(p0);
const p0Pkg = JSON.parse(readFileSync(join(p0, 'package.json'), 'utf8'));
const p0Deps = new Set(Object.keys({ ...(p0Pkg.dependencies ?? {}), ...(p0Pkg.devDependencies ?? {}) }));
const workspacePkgs = new Set(['protocol0-tests', 'pubstad', 'tiny-example', 'relay', 'pubstad-workspace']);

for (const folder of FOLDERS) {
  const base = join(root, folder);
  let list = [];
  try {
    list = files(base);
  } catch {
    continue;
  }
  for (const file of list) {
    checked++;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(IMPORT)) {
      const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
      if (!spec) continue;
      const where = relative(root, file);
      if (folder === 'protocol0') {
        if (spec.startsWith('.')) {
          const target = slash(resolve(dirname(file), spec));
          if (!target.startsWith(p0s + '/')) problems.push(`${where}: protocol0 uses code from outside its folder: ${spec}`);
        } else if (!spec.startsWith('node:')) {
          const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
          if (workspacePkgs.has(pkg)) problems.push(`${where}: protocol0 uses another folder of this project: ${spec}`);
          else if (!p0Deps.has(pkg) && pkg !== 'vitest') problems.push(`${where}: protocol0 uses a package it does not list: ${spec}`);
        }
      } else {
        if (spec.startsWith('protocol0/')) problems.push(`${where}: reaches into protocol0 past its entry: ${spec}`);
        if (spec.startsWith('.')) {
          const target = slash(resolve(dirname(file), spec));
          if (target === p0s || target.startsWith(p0s + '/')) problems.push(`${where}: reaches into the protocol0 folder by path: ${spec}`);
        }
      }
    }
  }
}

if (problems.length) {
  console.log(`Border check FAILED. ${problems.length} problem(s):`);
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}
console.log(`Border check passed. ${checked} files checked. protocol0 uses only its own folder and its listed packages, and every other folder uses protocol0 only through its package entry.`);
