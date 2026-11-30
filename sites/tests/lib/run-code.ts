// Helpers for check 2: start a relay from relay/ on this Mac, and run a program of a page with tsx.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, SITES } from './pages.ts';

export const TSX = join(SITES, 'node_modules', '.bin', 'tsx');
export const RUN_DIR = join(SITES, '.run');
export const PUBLIC_RELAY = 'https://relay.protocol0.org';
/** The built package: the global setup (build-protocol0.ts) builds it before the checks run. */
export const PROTOCOL0_DIST = join(REPO, 'protocol0', 'dist', 'index.js');
const PROTOCOL0 = PROTOCOL0_DIST;

export interface LocalRelay {
  url: string;
  stop: () => Promise<void>;
}

/** Starts relay/src/main.ts on a free port of 127.0.0.1 and waits until it answers GET /health. */
export async function startLocalRelay(): Promise<LocalRelay> {
  const child = spawn(TSX, [join(REPO, 'relay', 'src', 'main.ts'), '--port', '0', '--host', '127.0.0.1'], { cwd: SITES, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stderr!.on('data', (d) => (err += d));
  const port = await new Promise<number>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`the relay did not start within 30 s.\nstdout: ${out}\nstderr: ${err}`)), 30_000);
    child.stdout!.on('data', (d) => {
      out += d;
      const m = out.match(/running on port (\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`the relay stopped with code ${code} before it ran.\nstdout: ${out}\nstderr: ${err}`));
    });
  });
  const url = `http://127.0.0.1:${port}`;
  const health = await fetch(url + '/health');
  if (!health.ok) throw new Error(`the relay at ${url} answered GET /health with ${health.status}`);
  return { url, stop: () => stopChild(child) };
}

function stopChild(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => child.kill('SIGKILL'), 5_000);
    child.on('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    child.kill('SIGINT');
  });
}

/** Points the imports of 'protocol0' at the built package of this worktree and the public relay at the local one. */
export function prepare(program: string, relayUrl: string): string {
  return program
    .replace(/from\s*(['"])protocol0\1/g, `from ${JSON.stringify(PROTOCOL0)}`)
    .split(PUBLIC_RELAY)
    .join(relayUrl);
}

export interface RunResult {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

/** Writes the program to sites/.run/<name>.ts and runs it with tsx, cwd sites/, within the timeout. */
export function runProgram(name: string, source: string, timeoutMs = 60_000): Promise<RunResult> {
  mkdirSync(RUN_DIR, { recursive: true });
  const file = join(RUN_DIR, name.replace(/[^a-z0-9-]+/gi, '-') + '.ts');
  writeFileSync(file, source);
  return new Promise((resolve) => {
    // The test runner sets FORCE_COLOR, which would wrap printed numbers in colour codes.
    const env = { ...process.env, NO_COLOR: '1' };
    delete env.FORCE_COLOR;
    const child = spawn(TSX, [file], { cwd: SITES, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    child.stdout!.on('data', (d) => (stdout += d));
    child.stderr!.on('data', (d) => (stderr += d));
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

/** Line ends to \n, trailing white space off every line and off the end, blank lines off the start. */
export function normalise(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\s+$/, '');
}

/** Why the built package cannot run, or null when protocol0/dist/index.js is there. */
export function builtPackageProblem(reportFile: string): string | null {
  if (existsSync(PROTOCOL0_DIST)) return null;
  let report = 'the global setup wrote no report of the build';
  if (existsSync(reportFile)) {
    const r = JSON.parse(readFileSync(reportFile, 'utf8')) as { ok: boolean; code: number | null; output: string };
    report = `the build exited with code ${r.code}:\n${r.output}`;
  }
  return `protocol0/dist/index.js is missing, so the code of the pages cannot run against the built package. Build it with "node protocol0/scripts/build.mjs" from the root of the repository.\n${report}`;
}
