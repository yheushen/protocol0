import { it, expect } from 'vitest';
import { attack08 } from '../src/attacks/a08-removed-member.js';

it("Attack 8: a removed member cannot sign and cannot open later entries", async () => {
  const r = await attack08();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
