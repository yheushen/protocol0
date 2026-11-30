// Rival proposals on the members of a team (P5 and P8): a proposal to change who is in a team names
// the team's current member list version. When a decision changes that team's members, every older
// open proposal on the same team closes as "replaced" and never takes effect.
import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ready, syncDirect, type TeamSeed } from '../src/index.js';
import { group, idOf, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

/** A group of 7 with a team of 3 (Ann, Bob, Cat). The group decides with 4 of 7. */
function setup() {
  const g = group(7);
  const c = g.copies;
  const id = (n: string) => idOf(c[0]!, n);
  const mods: TeamSeed = { id: 'mods', name: 'Moderators team', members: [id('Ann'), id('Bob'), id('Cat')], pages: [], powers: ['hide-post'] };
  const made = c[0]!.propose({ change: { type: 'team.create', team: mods }, title: 'Make the team' });
  syncDirect(...c);
  for (const i of [1, 2, 3]) c[i]!.sign(made);
  syncDirect(...c);
  expect(proposalOf(c[0]!, made).status).toBe('decided');
  return { ...g, id, made };
}

const teamOf = (copy: Copy, id: string) => copy.view().teams.find((t) => t.id === id)!;

describe('rival proposals on the members of a team', () => {
  it('a team carries a member list version, set by the decision that last changed its members', () => {
    const { copies, id, made } = setup();
    expect(teamOf(copies[0]!, 'mods').version).toBe(made);
    const change = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Ann'), id('Dan')] }, title: 'List A' });
    syncDirect(...copies);
    for (const i of [1, 2, 3]) copies[i]!.sign(change);
    syncDirect(...copies);
    for (const c of copies) {
      expect(teamOf(c, 'mods').members).toEqual([id('Ann'), id('Dan')]);
      expect(teamOf(c, 'mods').version).toBe(change);
    }
  });

  it('the first list to reach its number takes effect, and the rival closes as replaced at once', () => {
    const { copies, id } = setup();
    const a = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Ann'), id('Dan'), id('Eve')] }, title: 'List A' });
    const b = copies[1]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Bob'), id('Fay'), id('Gus')] }, title: 'List B' });
    syncDirect(...copies);
    expect(proposalOf(copies[0]!, b).status).toBe('open');
    for (const i of [2, 3, 4]) copies[i]!.sign(a);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, a).status).toBe('decided');
      // B has 1 of the 4 signatures it needs and is closed already
      expect(proposalOf(c, b).count).toBe(1);
      expect(proposalOf(c, b).status).toBe('replaced');
    }
  });

  it('a replaced list never takes effect, even after it reaches its number', () => {
    const { copies, id } = setup();
    const listA = [id('Ann'), id('Dan'), id('Eve')];
    const a = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: listA }, title: 'List A' });
    const b = copies[1]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Bob'), id('Fay'), id('Gus')] }, title: 'List B' });
    syncDirect(...copies);
    for (const i of [2, 3, 4]) copies[i]!.sign(a);
    syncDirect(...copies);
    for (const i of [2, 5, 6]) copies[i]!.sign(b);
    syncDirect(...copies);
    for (const c of copies) {
      const pb = proposalOf(c, b);
      expect(pb.count).toBeGreaterThanOrEqual(pb.needed);
      expect(pb.status).toBe('replaced');
      expect(pb.decidedAt).toBeUndefined();
      expect(teamOf(c, 'mods').members).toEqual(listA);
    }
  });

  it('a list written on an older member list version is replaced from the start', () => {
    const { copies, id, made } = setup();
    const a = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Ann'), id('Dan')] }, title: 'List A' });
    syncDirect(...copies);
    for (const i of [1, 2, 3]) copies[i]!.sign(a);
    syncDirect(...copies);
    const p = copies[0]!.view().proposals.find((x) => x.code === a)!;
    const late = copies[4]!.forceWrite({
      kind: 'propose', title: 'Late list', change: { type: 'team.members', team: 'mods', members: [id('Eve')] },
      body: p.body, size: p.size, needed: p.needed, base: made,
    });
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, late).status).toBe('replaced');
      expect(teamOf(c, 'mods').members).toEqual([id('Ann'), id('Dan')]);
    }
  });

  it('a list that names no member list version is refused', () => {
    const { copies, id } = setup();
    const p = proposalOf(copies[0]!, copies[0]!.view().proposals[0]!.code);
    const bad = copies[4]!.forceWrite({
      kind: 'propose', title: 'No version', change: { type: 'team.members', team: 'mods', members: [id('Eve')] },
      body: p.body, size: p.size, needed: p.needed,
    });
    syncDirect(...copies);
    for (const c of copies.slice(0, 4)) expect(refusedCodes(c)).toContain(bad);
  });

  it('a decision on the members of 1 team leaves open lists of another team alone', () => {
    const { copies, id } = setup();
    const water: TeamSeed = { id: 'water', name: 'Water pump team', members: [id('Dan'), id('Eve')], pages: [], powers: [] };
    const w = copies[3]!.propose({ change: { type: 'team.create', team: water }, title: 'Make the water team' });
    syncDirect(...copies);
    for (const i of [4, 5, 6]) copies[i]!.sign(w);
    syncDirect(...copies);
    const onWater = copies[3]!.propose({ change: { type: 'team.members', team: 'water', members: [id('Dan'), id('Fay')] }, title: 'Water list' });
    const onMods = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Ann'), id('Gus')] }, title: 'Mods list' });
    syncDirect(...copies);
    for (const i of [1, 2, 3]) copies[i]!.sign(onMods);
    syncDirect(...copies);
    expect(proposalOf(copies[0]!, onMods).status).toBe('decided');
    expect(proposalOf(copies[0]!, onWater).status).toBe('open');
  });

  it('a copy that reads the same entries in another order reaches the same statuses', () => {
    const { copies, id, clock, keys } = setup();
    const a = copies[0]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Ann'), id('Dan')] }, title: 'List A' });
    const b = copies[1]!.propose({ change: { type: 'team.members', team: 'mods', members: [id('Bob'), id('Eve')] }, title: 'List B' });
    syncDirect(...copies);
    for (const i of [2, 3, 4]) copies[i]!.sign(a);
    syncDirect(...copies);
    for (const i of [2, 5, 6]) copies[i]!.sign(b);
    syncDirect(...copies);
    const fresh = Copy.load({ key: keys[6]!, items: copies[0]!.items().slice().reverse(), clock });
    for (const c of [...copies, fresh]) {
      expect(proposalOf(c, a).status).toBe('decided');
      expect(proposalOf(c, b).status).toBe('replaced');
      expect(teamOf(c, 'mods').members).toEqual([id('Ann'), id('Dan')]);
    }
  });
});
