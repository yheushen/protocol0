// Global setup of the checks: builds protocol0 once into protocol0/dist before any check runs, with
// `node protocol0/scripts/build.mjs` from the root of the repository. Check 2 runs the code of protocol0.org against
// that built package, as an app gets it from npm. The result goes to sites/.run/protocol0-build.json, and check 2
// fails with the output of the build when the build failed or protocol0/dist/index.js is missing.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { REPO, SITES } from './pages.ts';

export const BUILD_REPORT = join(SITES, '.run', 'protocol0-build.json');

export default function buildProtocol0(): void {
  // The build script calls tsc by name, so the TypeScript of the workspace goes first on the PATH.
  const PATH = [join(REPO, 'protocol0', 'node_modules', '.bin'), join(REPO, 'node_modules', '.bin'), process.env.PATH ?? ''].join(delimiter);
  const env = { ...process.env, PATH };
  delete env.NODE_OPTIONS;
  const r = spawnSync(process.execPath, [join('protocol0', 'scripts', 'build.mjs')], { cwd: REPO, env, encoding: 'utf8' });
  mkdirSync(join(SITES, '.run'), { recursive: true });
  const report = { ok: r.status === 0, code: r.status, output: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? String(r.error) : ''}`.trim() };
  writeFileSync(BUILD_REPORT, JSON.stringify(report, null, 2));
  console.log(report.ok ? 'Built protocol0 into protocol0/dist for check 2.' : `The build of protocol0 FAILED (code ${r.status}). Check 2 will fail.`);
}
