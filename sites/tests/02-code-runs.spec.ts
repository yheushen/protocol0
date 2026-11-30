// Check 2. The code runs.
// The check opens every page of protocol0.org and reads the code blocks that are marked to run
// (figure data-run="ID"). Blocks with the same ID on 1 page, in page order, make 1 program, and the
// block data-output="ID" on the same page says what that program prints. For each program the check
// points `from 'protocol0'` at the built package protocol0/dist/index.js of this worktree (the global setup
// tests/lib/build-protocol0.ts builds it with protocol0/scripts/build.mjs before the checks), swaps the address
// https://relay.protocol0.org for a relay that it starts on this Mac from relay/, writes the program
// to sites/.run/ and runs it with tsx. The program must exit with code 0 and print exactly what the
// page says. The check fails if the specification page or a main docs page holds no program, if protocol0/dist is
// missing, or if a program passes an email (no entry of the record holds one).
import { test, expect } from '@playwright/test';
import { sitePages } from './lib/pages.ts';
import { PUBLIC_RELAY, builtPackageProblem, normalise, prepare, runProgram, startLocalRelay } from './lib/run-code.ts';
import { BUILD_REPORT } from './lib/build-protocol0.ts';

/** These pages must hold at least 1 program, so the check cannot pass with nothing. */
const MUST_RUN = ['/', '/docs/', '/docs/start-a-community/', '/docs/propose-and-sign/', '/docs/teams/', '/docs/relay/'];

const pages = sitePages().filter((p) => p.folder === 'protocol0.org');

test('the pages that must hold code exist', () => {
  const paths = pages.map((p) => p.path);
  for (const path of MUST_RUN) expect(paths, `protocol0.org has the page ${path}`).toContain(path);
});

test('the code runs against the built package protocol0/dist', () => {
  const problem = builtPackageProblem(BUILD_REPORT);
  expect(problem, problem ?? '').toBeNull();
});

interface Block {
  run?: string;
  output?: string;
  text: string;
}

for (const p of pages) {
  test(`the code runs: protocol0 ${p.path}`, async ({ page }) => {
    await page.goto(p.url);
    const blocks: Block[] = await page.$$eval('figure.code[data-run], figure.code[data-output]', (els) =>
      els.map((e) => {
        const f = e as HTMLElement;
        return { run: f.dataset.run, output: f.dataset.output, text: f.querySelector('pre')?.textContent ?? '' };
      }),
    );

    // Group by run ID: the code blocks in page order, and the output blocks.
    const programs = new Map<string, { code: string[]; outputs: string[] }>();
    const entry = (id: string) => programs.get(id) ?? programs.set(id, { code: [], outputs: [] }).get(id)!;
    for (const b of blocks) {
      if (b.run !== undefined) entry(b.run).code.push(b.text);
      if (b.output !== undefined) entry(b.output).outputs.push(b.text);
    }

    if (MUST_RUN.includes(p.path)) expect(programs.size, `${p.path} holds at least 1 program marked to run`).toBeGreaterThan(0);

    for (const [id, prog] of programs) {
      expect(prog.outputs.length, `${p.path} run "${id}" has exactly 1 block that says what it prints`).toBe(1);
      expect(prog.code.length, `${p.path} output "${id}" has code blocks marked to run`).toBeGreaterThan(0);
    }

    if (programs.size > 0) {
      const problem = builtPackageProblem(BUILD_REPORT);
      expect(problem, problem ?? '').toBeNull();
    }

    for (const [id, prog] of programs) {
      await test.step(`${p.path} ${id}`, async () => {
        const program = prog.code.join('\n\n');
        // A member is a name and a list of keys: no program of the pages passes an email.
        expect.soft(program, `${p.path} run "${id}" passes no email`).not.toMatch(/\bemail\b|@/i);
        const relay = program.includes(PUBLIC_RELAY) ? await startLocalRelay() : null;
        try {
          const source = prepare(program, relay?.url ?? PUBLIC_RELAY);
          const result = await runProgram(`${p.name}-${id}`, source);
          const expected = normalise(prog.outputs[0]);
          const real = normalise(result.stdout);
          const report = [
            `page: ${p.path}`,
            `run ID: ${id}`,
            `exit code: ${result.code}${result.timedOut ? ' (stopped after the time limit)' : ''}`,
            `expected output:\n${expected}`,
            `real output:\n${real}`,
            `as JSON, to show hidden characters:\n${JSON.stringify(expected)}\n${JSON.stringify(real)}`,
            `stderr:\n${result.stderr.trim()}`,
          ].join('\n');
          const same = result.code === 0 && real === expected;
          console.log(`ran ${p.path} "${id}" (${prog.code.length} blocks${relay ? ', local relay' : ''}): ${same ? 'prints what the page says' : 'FAILED'}`);
          expect.soft(result.code, `the program exits with code 0\n${report}`).toBe(0);
          expect.soft(real, `the program prints what the page says\n${report}`).toBe(expected);
        } finally {
          await relay?.stop();
        }
      });
    }
  });
}
