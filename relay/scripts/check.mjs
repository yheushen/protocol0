// pnpm relay:check
// Starts the relay as its own program in production mode, on a free port that is not 8080,
// with small limits so it runs fast. Then it checks the health address, the size limits,
// the rate limit and that the relay never prints the content of an item or a box name.
// It uses only Node built-ins and the machine it runs on. It exits 0 only when every check passes.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

const relayDir = join(dirname(fileURLToPath(import.meta.url)), '..');

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

let port = await freePort();
while (port === 8080) port = await freePort();
const dataDir = mkdtempSync(join(tmpdir(), 'relay-check-'));
const tag = randomBytes(6).toString('hex');
const marker = `CHECK-MARKER-${tag}`;
const box = (what) => `check-${what}-${tag}`;
const base = `http://127.0.0.1:${port}`;

// Small limits so the check is quick. Each one is set by its environment value.
const env = {
  ...process.env,
  PORT: String(port),
  HOST: '127.0.0.1',
  RELAY_MODE: 'production',
  RELAY_DIR: dataDir,
  RELAY_MAX_ITEM_BYTES: '2000',
  RELAY_MAX_BOX_ITEMS: '5',
  RELAY_WRITES_PER_MINUTE_ADDRESS: '20',
};
delete env.RELAY_TRUST_PROXY_HEADER;

let output = '';
const child = spawn(process.execPath, ['--import', 'tsx', 'src/main.ts'], { cwd: relayDir, env, stdio: ['ignore', 'pipe', 'pipe'] });
child.stdout.on('data', (d) => (output += d));
child.stderr.on('data', (d) => (output += d));
let exited = false;
const exitedPromise = new Promise((resolve) => child.once('exit', () => ((exited = true), resolve())));

const results = [];
const check = async (what, fn) => {
  let ok = false;
  let why = '';
  try {
    const r = await fn();
    ok = r === true;
    if (!ok) why = typeof r === 'string' ? r : 'the answer was not what we expect';
  } catch (e) {
    why = e instanceof Error ? e.message : 'it threw';
  }
  results.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${results.length}. ${what}${ok ? '' : ' (' + why + ')'}`);
};
const post = (name, items) => fetch(`${base}/box/${name}`, { method: 'POST', body: JSON.stringify({ items }) });

async function waitUntilUp() {
  for (let i = 0; i < 150 && !exited; i++) {
    try {
      if ((await fetch(`${base}/health`)).status === 200) return true;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

try {
  const up = await waitUntilUp();
  await check(`the relay starts in production mode on port ${port} (not 8080)`, () =>
    up ? (/production mode/.test(output) ? true : 'the start line did not say production mode') : 'the relay did not start: ' + output.split('\n')[0],
  );
  if (up) {
    await check('/health answers 200 with ok true', async () => {
      const r = await fetch(`${base}/health`);
      const j = await r.json();
      return r.status === 200 && j.ok === true;
    });
    await check('an item can be pushed and read back', async () => {
      const item = { code: 'one', note: marker };
      const r = await post(box('basic'), [item]);
      const back = await (await fetch(`${base}/box/${box('basic')}`)).json();
      return r.status === 200 && back.items.length === 1 && back.items[0].note === marker;
    });
    await check('an item that is too big gets 413', async () => {
      const r = await post(box('big'), [{ code: 'big', note: marker, pad: 'x'.repeat(5000) }]);
      return r.status === 413;
    });
    await check('a box that is too full gets 413', async () => {
      const first = await post(box('full'), [1, 2, 3, 4, 5].map((n) => ({ code: 'n' + n, note: marker })));
      const second = await post(box('full'), [{ code: 'n6', note: marker }]);
      return first.status === 200 && second.status === 413;
    });
    await check('rapid writes get 429', async () => {
      let seen429 = false;
      for (let i = 0; i < 40 && !seen429; i++) seen429 = (await post(box('rapid'), [{ code: 'r' + i, note: marker }])).status === 429;
      return seen429;
    });
    await check('what the relay prints holds no item content and no box name', async () => {
      await new Promise((r) => setTimeout(r, 300)); // let the last lines come through
      if (output.includes(marker)) return 'the output held the marker of an item';
      if (output.includes(tag)) return 'the output held a box name';
      return output.length > 0 ? true : 'the relay printed nothing, so the check proves nothing';
    });
  }
} finally {
  if (!exited) child.kill('SIGTERM');
  await Promise.race([exitedPromise, new Promise((r) => setTimeout(r, 3000))]);
  if (!exited) child.kill('SIGKILL');
  rmSync(dataDir, { recursive: true, force: true });
}

const total = 7;
const passed = results.filter(Boolean).length;
console.log(`The relay passed ${passed} of ${total} checks in production mode.`);
process.exit(passed === total && results.length === total ? 0 : 1);
