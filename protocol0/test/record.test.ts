import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ready, syncDirect } from '../src/index.js';
import { group, pageOf } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('the record (P1)', () => {
  it('2 copies that hold the same entries in a different order give equal views', () => {
    const { copies, keys, clock } = group(3);
    const [c0, c1, c2] = copies as [Copy, Copy, Copy];
    c0.post({ subchat: 'general', text: 'Hello all' });
    syncDirect(...copies);
    const reply = c1.post({ subchat: 'general', text: 'Hello Ann', replyTo: c0.view().posts[0]!.code });
    const code = c2.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' } });
    syncDirect(...copies);
    c0.sign(code);
    syncDirect(...copies);
    c1.post({ subchat: 'general', text: 'Thanks', replyTo: reply });
    syncDirect(...copies);

    const items = c0.items();
    expect(items.length).toBeGreaterThan(5);
    const a = Copy.load({ key: keys[1]!, items, clock });
    const b = Copy.load({ key: keys[1]!, items: [...items].reverse(), clock });

    const va = a.view();
    const vb = b.view();
    expect(vb.members).toEqual(va.members);
    expect(vb.proposals).toEqual(va.proposals);
    expect(vb.posts).toEqual(va.posts);
    expect(vb.pages).toEqual(va.pages);
    expect(vb.entries).toEqual(va.entries);
    expect(va.posts.length).toBe(3);
    expect(pageOf(b, 'rules')).toBe('Quiet hours start at 22:00.');
  });

  it('a changed body under the same code is refused with a reason', () => {
    const { copies, keys, clock } = group(3);
    const [c0] = copies as [Copy, Copy, Copy];
    const before = c0.items();
    const postCode = c0.post({ subchat: 'general', text: 'Original words' });
    const post = c0.items().find((i) => i.code === postCode)!;

    // A copy that holds everything but the post.
    const fresh = Copy.load({ key: keys[1]!, items: before, clock });
    const tampered = { ...post, entry: { ...post.entry, body: post.entry.body + 'AAAA' } };
    const report = fresh.receive([tampered]);

    expect(report.added).not.toContain(postCode);
    expect(report.refused.length).toBeGreaterThan(0);
    expect(report.refused[0]!.reason.length).toBeGreaterThan(0);
    expect(fresh.view().posts.find((p) => p.code === postCode)).toBeUndefined();

    // The real entry is still welcome afterwards.
    const ok = fresh.receive([post]);
    expect(ok.refused).toEqual([]);
    expect(fresh.view().posts.find((p) => p.code === postCode)?.text).toBe('Original words');
  });
});
