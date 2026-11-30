import { it, expect } from 'vitest';
import { attack12 } from '../src/attacks/a12-final.js';

it("Attack 12: a reached decision stands against a take-back and a late older branch", async () => {
  const r = await attack12();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
