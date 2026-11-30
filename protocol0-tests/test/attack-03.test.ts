import { it, expect } from 'vitest';
import { attack03 } from '../src/attacks/a03-one-signature.js';

it("Attack 3: a rule change with 1 signature marked as decided is refused", async () => {
  const r = await attack03();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
