import { it, expect } from 'vitest';
import { attack05 } from '../src/attacks/a05-helper-reads.js';

it("Attack 5: the helper key gets only sealed bytes for a page no decision opened", async () => {
  const r = await attack05();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
