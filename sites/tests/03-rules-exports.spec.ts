// Check 3. The rules and the exports. The 18 rules on the pages match protocol0/src/version.ts.
// The code reference lists every export of protocol0/src/index.ts and nothing else.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO, SITES, fileFor } from './lib/pages.ts';

/** The rules as version.ts states them, read here on their own, apart from the build. */
function rulesOfVersion(): { id: string; codeName: string }[] {
  const src = readFileSync(join(REPO, 'protocol0', 'src', 'version.ts'), 'utf8');
  // version.ts lists the rules as RULE_NAMES = ['P1 record', 'P2 keys', ...].
  const text = src.match(/RULE_NAMES[^=]*=\s*\[([^\]]+)\]/)![1];
  return [...text.matchAll(/'P(\d+) ([^']+)'/g)].map((m) => ({ id: 'P' + m[1], codeName: m[2].trim() }));
}

function rulesOnPage(path: string): { id: string; text: string }[] {
  const file = fileFor('protocol0.org', path);
  expect(file, `the page ${path} exists`).not.toBeNull();
  const html = readFileSync(file!, 'utf8');
  return [...html.matchAll(/data-rule="(P\d+)"[^>]*>([\s\S]*?)(?=data-rule="P\d+"|$)/g)].map((m) => ({ id: m[1], text: m[2].replace(/<[^>]+>/g, ' ') }));
}

test('version.ts holds 18 rules', () => {
  const rules = rulesOfVersion();
  expect(rules.map((r) => r.id)).toEqual(Array.from({ length: 18 }, (_, i) => 'P' + (i + 1)));
});

for (const path of ['/', '/docs/fixed-rule/']) {
  test(`the rules on ${path} match version.ts`, () => {
    const expected = rulesOfVersion().map((r) => r.id);
    const onPage = rulesOnPage(path);
    // Each rule once, in the order of version.ts, and no rule that version.ts does not hold.
    expect(onPage.map((r) => r.id)).toEqual(expected);
  });
}

/** The exports of index.ts: the values from running it, the types from its text. */
function exportsOfIndex(): string[] {
  const out = execFileSync(join(SITES, 'node_modules', '.bin', 'tsx'), ['--eval', "import * as P from '../protocol0/src/index.ts'; console.log(JSON.stringify(Object.keys(P)))"], { cwd: SITES, encoding: 'utf8' });
  const values = JSON.parse(out.trim().split('\n').pop()!) as string[];
  const dir = join(REPO, 'protocol0', 'src');
  const index = readFileSync(join(dir, 'index.ts'), 'utf8');
  const types: string[] = [];
  for (const m of index.matchAll(/^export\s+(\*|\{([^}]*)\})\s+from\s+'\.\/([\w-]+)\.js'/gm)) {
    if (m[1] === '*') {
      const inner = readFileSync(join(dir, m[3] + '.ts'), 'utf8');
      for (const t of inner.matchAll(/^export\s+(interface|type)\s+([A-Za-z_$][\w$]*)/gm)) types.push(t[2]);
    } else {
      for (const part of m[2].split(',').map((s) => s.trim()).filter((s) => s.startsWith('type '))) types.push(part.replace(/^type\s+/, '').split(/\s+as\s+/).pop()!.trim());
    }
  }
  return [...new Set([...values, ...types])].sort();
}

test('the code reference lists every export of index.ts and nothing else', () => {
  const file = fileFor('protocol0.org', '/docs/code-reference/');
  expect(file, 'the code reference page exists').not.toBeNull();
  const html = readFileSync(file!, 'utf8');
  const listed = [...html.matchAll(/data-export="([^"]+)"/g)].map((m) => m[1]);
  expect(listed.length, 'no export is listed twice').toBe(new Set(listed).size);
  expect([...listed].sort()).toEqual(exportsOfIndex());
});
