import { it, expect } from 'vitest';
import { attack06 } from '../src/attacks/a06-helper-signs.js';

it("Attack 6: the helper cannot sign or change the member list", async () => {
  const r = await attack06();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
