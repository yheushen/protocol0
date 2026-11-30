import { it, expect } from 'vitest';
import { attack01 } from '../src/attacks/a01-silent-copies.js';

it("Attack 1: 2 of 5 copies go silent, the other 3 decide, all 5 agree after the return", async () => {
  const r = await attack01();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
