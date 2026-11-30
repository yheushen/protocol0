import { it, expect } from 'vitest';
import { attack04 } from '../src/attacks/a04-maker.js';

it("Attack 4: the maker gets no power: silence, changed entries, 1 signature, maker orders and a changed app are all refused", async () => {
  const r = await attack04();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
