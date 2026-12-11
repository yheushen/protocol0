import { it, expect } from 'vitest';
import { attack16 } from '../src/attacks/a16-rename-few.js';

it('Attack 16: a rename with fewer signatures than the number for the constitution is refused', async () => {
  const r = await attack16();
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.what);
  expect(failed).toEqual([]);
  expect(r.ok).toBe(true);
}, 120_000);
