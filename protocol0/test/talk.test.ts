import { describe, it, expect, beforeAll } from 'vitest';
import { ProtocolError, ready, syncDirect } from '../src/index.js';
import { group } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('talk (P10)', () => {
  it('a post and its answer are seen by other copies with their text', () => {
    const { copies } = group(3);
    const [c0, c1, c2] = copies as [typeof copies[0], typeof copies[0], typeof copies[0]];
    const first = c0.post({ subchat: 'general', text: 'Who brings bread?' });
    syncDirect(...copies);
    const answer = c1.post({ subchat: 'general', text: 'I do.', replyTo: first });
    syncDirect(...copies);

    const posts = c2.view().posts;
    const p1 = posts.find((p) => p.code === first)!;
    const p2 = posts.find((p) => p.code === answer)!;
    expect(p1.text).toBe('Who brings bread?');
    expect(p1.hidden).toBe(false);
    expect(p2.text).toBe('I do.');
    expect(p2.replyTo).toBe(first);
    expect(p2.subchat).toBe('general');
    expect(p2.author).toBe(c1.view().me.id);
  });

  it('with subchats any-member, any member can open a sub chat', () => {
    const { copies } = group(3, { settings: { subchats: 'any-member' } });
    const c2 = copies[2]!;
    const id = c2.openSubchat({ name: 'Garden' });
    syncDirect(...copies);
    for (const c of copies) {
      const chat = c.view().subchats.find((s) => s.id === id);
      expect(chat?.name).toBe('Garden');
    }
    const code = copies[1]!.post({ subchat: id, text: 'Tomatoes are ready' });
    syncDirect(...copies);
    expect(copies[0]!.view().posts.find((p) => p.code === code)?.text).toBe('Tomatoes are ready');
  });

  it('with subchats decision, opening a sub chat directly throws', () => {
    const { copies } = group(3, { settings: { subchats: 'decision' } });
    expect(() => copies[1]!.openSubchat({ name: 'Garden' })).toThrow(ProtocolError);
  });
});
