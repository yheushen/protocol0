import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ProtocolError, publicOf, newKeyPair, ready, syncDirect, type TeamSeed } from '../src/index.js';
import { group, idOf, pageOf, proposalOf } from './helpers.js';

beforeAll(async () => {
  await ready();
});

/** A group of 5. The group decides (3 signatures) and the decision is in every copy. */
function decide(copies: Copy[], change: Parameters<Copy['propose']>[0]['change'], title: string): string {
  const code = copies[0]!.propose({ change, title });
  syncDirect(...copies);
  copies[1]!.sign(code);
  copies[2]!.sign(code);
  syncDirect(...copies);
  expect(proposalOf(copies[0]!, code).status).toBe('decided');
  return code;
}

function setup(opts: Parameters<typeof group>[1] = {}) {
  const g = group(5, opts);
  const ids = ['Ann', 'Bob', 'Cat'].map((n) => idOf(g.copies[0]!, n));
  const finance: TeamSeed = {
    id: 'finance',
    name: 'Finance',
    members: ids,
    pages: ['fund'],
    powers: ['keep-pages'],
  };
  decide(g.copies, { type: 'team.create', team: finance }, 'Make the finance team');
  return { ...g, ids, finance };
}

describe('teams (P8)', () => {
  it('team.create by a group decision makes the team in every copy', () => {
    const { copies, ids } = setup();
    for (const c of copies) {
      const team = c.view().teams.find((r) => r.id === 'finance');
      expect(team, 'team exists').toBeDefined();
      expect(team!.members).toEqual(ids);
      expect(team!.pages).toEqual(['fund']);
      expect(team!.powers).toEqual(['keep-pages']);
    }
  });

  it('a team with keep-pages changes its page with more than half of the team', () => {
    const { copies } = setup();
    const code = copies[0]!.propose({
      title: 'Spend 10 coins',
      change: { type: 'page', page: 'fund', content: 'The fund holds 90 coins.' },
      body: { type: 'team', id: 'finance' },
    });
    syncDirect(...copies);
    const p = proposalOf(copies[3]!, code);
    expect(p.size).toBe(3);
    expect(p.needed).toBe(2);
    expect(p.status).toBe('open');
    expect(pageOf(copies[3]!, 'fund')).toBe('The fund holds 100 coins.');

    copies[1]!.sign(code);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('decided');
      // Every member of the group can read the pages of a team, also a member outside the team.
      expect(pageOf(c, 'fund')).toBe('The fund holds 90 coins.');
    }
  });

  it('a team without that power cannot change a page', () => {
    const g = setup();
    const { copies } = g;
    decide(
      copies,
      { type: 'team.create', team: { id: 'chat', name: 'Chat', members: g.ids, pages: ['notes'], powers: [] } },
      'Make the chat team',
    );
    expect(() =>
      copies[0]!.propose({
        title: 'Edit notes',
        change: { type: 'page', page: 'notes', content: 'Changed.' },
        body: { type: 'team', id: 'chat' },
      }),
    ).toThrow(ProtocolError);
  });

  it('a team cannot change the member list', () => {
    const { copies } = setup();
    const daveId = idOf(copies[0]!, 'Dan');
    expect(() =>
      copies[0]!.propose({
        title: 'Remove Dan',
        change: { type: 'member.remove', member: daveId },
        body: { type: 'team', id: 'finance' },
      }),
    ).toThrow(ProtocolError);
    expect(() =>
      copies[0]!.propose({
        title: 'Add Zed',
        change: { type: 'member.add', people: [{ name: 'Zed', key: publicOf(newKeyPair()) }] },
        body: { type: 'team', id: 'finance' },
      }),
    ).toThrow(ProtocolError);
  });

  it('a team inside a team is allowed and a third level is refused', () => {
    const { copies, ids } = setup();
    decide(
      copies,
      { type: 'team.create', team: { id: 'audit', name: 'Audit', parent: 'finance', members: ids.slice(0, 2), pages: [], powers: [] } },
      'Make the audit team',
    );
    const audit = copies[4]!.view().teams.find((r) => r.id === 'audit');
    expect(audit?.parent).toBe('finance');

    expect(() =>
      copies[0]!.propose({
        title: 'Make a third level',
        change: { type: 'team.create', team: { id: 'deep', name: 'Deep', parent: 'audit', members: ids.slice(0, 1), pages: [], powers: [] } },
      }),
    ).toThrow(ProtocolError);
  });

  it('team talk: a post in a team sub chat has text for team members and null for others', () => {
    const { copies } = setup({ settings: { subchats: 'any-member' } });
    const chat = copies[0]!.openSubchat({ name: 'Finance talk', team: 'finance' });
    syncDirect(...copies);
    expect(copies[3]!.view().subchats.find((s) => s.id === chat)?.team).toBe('finance');

    const post = copies[0]!.post({ subchat: chat, text: 'The budget is secret' });
    syncDirect(...copies);

    // Ann, Bob and Cat are in the team. Dan and Eve are not.
    for (const i of [0, 1, 2]) {
      expect(copies[i]!.view().posts.find((p) => p.code === post)?.text).toBe('The budget is secret');
    }
    for (const i of [3, 4]) {
      const p = copies[i]!.view().posts.find((x) => x.code === post);
      expect(p, 'the post is listed').toBeDefined();
      expect(p!.text).toBeNull();
    }
  });
});
