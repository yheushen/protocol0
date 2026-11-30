import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, newKeyPair, publicOf, ready, syncDirect } from '../src/index.js';
import { group, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

function withHelper() {
  const g = group(3);
  const helperKey = newKeyPair();
  const add = g.copies[0]!.propose({
    title: 'Add a helper',
    change: { type: 'helper.add', name: 'Helper', key: publicOf(helperKey) },
  });
  syncDirect(...g.copies);
  g.copies[1]!.sign(add);
  syncDirect(...g.copies);
  const helper = Copy.load({ key: helperKey, items: g.copies[0]!.items(), clock: g.clock });
  return { ...g, helperKey, helper, add };
}

describe('the helper (P15)', () => {
  it('helper.add puts a helper on the member list', () => {
    const { copies, add } = withHelper();
    expect(proposalOf(copies[0]!, add).status).toBe('decided');
    const h = copies[2]!.view().members.find((m) => m.name === 'Helper');
    expect(h?.helper).toBe(true);
    expect(copies[2]!.view().members.filter((m) => !m.helper)).toHaveLength(3);
  });

  it('a page that was not opened is sealed for the helper, and opens after a constitution change', () => {
    const { copies, helper } = withHelper();
    const closed = helper.readPage('fund');
    expect(closed.opened).toBe(false);
    expect(closed.content).toBeNull();
    expect(closed.sealed).not.toBeNull();

    const open = copies[0]!.propose({
      title: 'Open the fund page to the helper',
      change: { type: 'constitution', settings: { helperPages: ['fund'] } },
    });
    syncDirect(...copies);
    copies[1]!.sign(open);
    syncDirect(...copies);
    expect(copies[2]!.view().settings.helperPages).toEqual(['fund']);

    helper.receive(copies[0]!.items());
    const opened = helper.readPage('fund');
    expect(opened.opened).toBe(true);
    expect(opened.content).toBe('The fund holds 100 coins.');

    // The other page stays closed to the helper.
    expect(helper.readPage('notes').opened).toBe(false);
  });

  it('a helper answer is seen by members as a post', () => {
    const { copies, helper } = withHelper();
    const question = copies[0]!.post({ subchat: 'general', text: 'How much is in the fund?' });
    syncDirect(...copies, helper);
    const answer = helper.answer('I cannot say.', question);
    syncDirect(...copies, helper);

    const helperId = copies[1]!.view().members.find((m) => m.name === 'Helper')!.id;
    const post = copies[1]!.view().posts.find((p) => p.code === answer)!;
    expect(post.author).toBe(helperId);
    expect(post.text).toBe('I cannot say.');
    expect(post.replyTo).toBe(question);
  });

  it('a forced helper signature does not count', () => {
    const { copies, helper } = withHelper();
    const code = copies[0]!.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: 'Quiet.' } });
    syncDirect(...copies, helper);
    const forced = helper.forceWrite({ kind: 'sign', proposal: code });
    syncDirect(...copies, helper);
    const p = proposalOf(copies[2]!, code);
    expect(p.count).toBe(1);
    expect(p.status).toBe('open');
    expect(refusedCodes(copies[2]!)).toContain(forced);
  });
});
