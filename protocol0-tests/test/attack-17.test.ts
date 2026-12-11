import { it, expect } from 'vitest';
import { attack17 } from '../src/attacks/a17-closed-group.js';

it('Attack 17: a post and a proposal in a closed group are refused by every copy', async () => {
  const r = await attack17();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
