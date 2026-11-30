import { it, expect } from 'vitest';
import { attack02 } from '../src/attacks/a02-changed-entry.js';

it("Attack 2: a changed old entry is refused and named by its number and code", async () => {
  const r = await attack02();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
