import { it, expect } from 'vitest';
import { attack14 } from '../src/attacks/a14-pause.js';

it("Attack 14: a paused member cannot post, can read and object, and posts again after the objection", async () => {
  const r = await attack14();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
