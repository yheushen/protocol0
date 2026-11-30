import { it, expect } from 'vitest';
import { attack07 } from '../src/attacks/a07-two-versions.js';

it("Attack 7: 2 versions signed on 2 branches: both kept as proof, the member counts once at most", async () => {
  const r = await attack07();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
