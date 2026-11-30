import { it, expect } from 'vitest';
import { attack09 } from '../src/attacks/a09-two-relays.js';

it("Attack 9: with relay A silent and then dropping entries, copies agree through relay B", async () => {
  const r = await attack09();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
