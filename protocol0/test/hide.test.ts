import { describe, it, expect, beforeAll } from 'vitest';
import { ready, syncDirect } from '../src/index.js';
import { group } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('hiding a post (P10)', () => {
  it('a group decision deletes the words and keeps the code', () => {
    const { copies } = group(3);
    const post = copies[1]!.post({ subchat: 'general', text: 'Something unkind' });
    syncDirect(...copies);
    expect(copies[2]!.view().posts.find((p) => p.code === post)?.text).toBe('Something unkind');
    expect(copies[2]!.items().find((i) => i.code === post)?.att).toBeDefined();

    const decision = copies[0]!.propose({ title: 'Hide it', change: { type: 'hide', post } });
    syncDirect(...copies);
    copies[2]!.sign(decision);
    syncDirect(...copies);

    for (const c of copies) {
      const posts = c.view().posts;
      const p = posts.find((x) => x.code === post);
      expect(p, 'the code is still in posts').toBeDefined();
      expect(p!.hidden).toBe(true);
      expect(p!.text).toBeNull();
      expect(p!.hiddenBy).toBeDefined();
      const item = c.items().find((i) => i.code === post);
      expect(item, 'the entry is kept').toBeDefined();
      expect(item!.att).toBeUndefined();
      expect(JSON.stringify(c.items())).not.toContain('Something unkind');
    }
  });

  it('a single signature does not hide the post', () => {
    const { copies } = group(3);
    const post = copies[1]!.post({ subchat: 'general', text: 'Fine words' });
    syncDirect(...copies);
    copies[0]!.propose({ title: 'Hide it', change: { type: 'hide', post } });
    syncDirect(...copies);
    const p = copies[2]!.view().posts.find((x) => x.code === post)!;
    expect(p.hidden).toBe(false);
    expect(p.text).toBe('Fine words');
  });
});
