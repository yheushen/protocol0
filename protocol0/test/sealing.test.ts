import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, newKeyPair, ready, syncDirect } from '../src/index.js';
import { group } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('sealing (P16)', () => {
  it('the plain words of posts and pages do not appear anywhere in the entries', () => {
    const { copies } = group(3);
    const words = 'zebra crossing secret words';
    const post = copies[0]!.post({ subchat: 'general', text: words });
    const pageWords = 'Quiet hours start at twenty-two sharp';
    const code = copies[1]!.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: pageWords } });
    syncDirect(...copies);
    copies[2]!.sign(code);
    syncDirect(...copies);

    // The members can read the words ...
    expect(copies[2]!.view().posts.find((p) => p.code === post)?.text).toBe(words);
    // ... but the bytes that a relay would hold show nothing.
    for (const c of copies) {
      const bytes = JSON.stringify(c.items());
      expect(bytes).not.toContain(words);
      expect(bytes).not.toContain('zebra');
      expect(bytes).not.toContain(pageWords);
      expect(bytes).not.toContain('twenty-two');
      expect(bytes).not.toContain('Quiet hours');
    }
  });

  it('a copy loaded with a key that is not a member cannot read the words', () => {
    const { copies, clock } = group(3);
    const post = copies[0]!.post({ subchat: 'general', text: 'Only for members' });
    const outsider = Copy.load({ key: newKeyPair(), items: copies[0]!.items(), clock });
    const p = outsider.view().posts.find((x) => x.code === post);
    expect(p?.text ?? null).toBeNull();
  });
});
