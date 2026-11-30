import { it, expect } from 'vitest';
import { attack13 } from '../src/attacks/a13-community.js';

it("Attack 13: a community counts groups: 10 signatures and 0 groups, 12 and 2, 9 and 3", async () => {
  const r = await attack13();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
