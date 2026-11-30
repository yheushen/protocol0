import { it, expect } from 'vitest';
import { attack11 } from '../src/attacks/a11-own-relay.js';

it("Attack 11: with the maker gone, a member's own relay carries the group and admits a member", async () => {
  const r = await attack11();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
