import { it, expect } from 'vitest';
import { attack15 } from '../src/attacks/a15-rival-lists.js';

it('Attack 15: 2 rival moderator lists; the first takes effect and the second closes as replaced, even after it reaches its number', async () => {
  const r = await attack15();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
