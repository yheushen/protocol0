import { it, expect } from 'vitest';
import { attack10 } from '../src/attacks/a10-objection.js';

it("Attack 10: an objection undoes a team decision and the maker cannot cancel it", async () => {
  const r = await attack10();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
