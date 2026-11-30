// Check 4. The tests page: each of the tests 1 to 14 on the page matches a file in protocol0-tests/src/attacks/.
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, fileFor, PORTS } from './lib/pages.ts';

const ATTACKS = join(REPO, 'protocol0-tests', 'src', 'attacks');

function testsOn(path: string): { n: number; file: string | null; html: string }[] {
  const file = fileFor('protocol0.org', path);
  expect(file, `the page ${path} exists`).not.toBeNull();
  const html = readFileSync(file!, 'utf8');
  return [...html.matchAll(/<[a-z]+\b[^>]*\sdata-test="(\d+)"[^>]*>/g)].map((m) => ({
    n: Number(m[1]),
    file: m[0].match(/\sdata-file="([^"]+)"/)?.[1] ?? null,
    html: m[0],
  }));
}

for (const path of ['/tests/', '/']) {
  test(`the tests on ${path} match the attack files`, () => {
    const files = readdirSync(ATTACKS).filter((f) => /^a\d\d-.*\.ts$/.test(f)).sort();
    const tests = testsOn(path);
    // Tests 1 to 15, each once. The tests page shows them in the 5 groups of the board, so the order is free.
    expect(tests.map((t) => t.n).sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    for (const t of tests.filter((t) => t.n <= 14)) {
      const want = 'a' + String(t.n).padStart(2, '0') + '-';
      expect(t.file, `test ${t.n} names its file`).not.toBeNull();
      expect(t.file!.startsWith(want), `test ${t.n} names a file that starts with ${want}`).toBe(true);
      expect(files, `the file of test ${t.n} exists in protocol0-tests/src/attacks/`).toContain(t.file);
    }
    // Every attack file of 1 to 14 is on the page.
    expect(tests.filter((t) => t.n <= 14).map((t) => t.file).sort()).toEqual(files.filter((f) => Number(f.slice(1, 3)) <= 14));
  });
}

test('test 15 carries the tag "Comes with the next build" until its file exists, then names its file', async ({ page }) => {
  const file15 = readdirSync(ATTACKS).find((f) => f.startsWith('a15-'));
  await page.goto(`http://127.0.0.1:${PORTS['protocol0.org']}/tests/`);
  const t15 = page.locator('[data-test="15"]');
  if (file15) await expect(t15).toHaveAttribute('data-file', file15);
  else await expect(t15).toContainText('Comes with the next build');
});
