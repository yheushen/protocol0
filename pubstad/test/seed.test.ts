// The seed makes the 6 example groups as real records, and protocol0 accepts every entry.
import { beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ready, newKeyPair, type Copy, type GroupView } from 'protocol0';
import { seedExamples, FLOOD_ENTRIES, FLOOD_TOWNS, FLOOD_D9 } from '../src/main/seed';

let copies: Copy[] = [];
let views: Record<string, GroupView> = {};

beforeAll(async () => {
  await ready();
  const dir = mkdtempSync(join(tmpdir(), 'seed-'));
  const t0 = Date.now();
  copies = await seedExamples({ me: { name: 'Yheu-Shen' }, key: newKeyPair(), keyFile: join(dir, 'keys.json') });
  console.log(`seeded in ${Date.now() - t0} ms`);
  views = Object.fromEntries(copies.map((c) => [c.view().meta.example as string, c.view()]));
}, 300_000);

describe('the 6 example groups', () => {
  it('makes 6 groups in the order of the plan, and the user is a member of each', () => {
    expect(copies.map((c) => c.view().meta.example)).toEqual(['flood', 'fishers', 'land', 'riders', 'renters', 'scam']);
    for (const v of Object.values(views)) expect(v.me.role).toBe('member');
  });

  it('protocol0 accepts every entry of every group', () => {
    for (const c of copies) {
      const v = c.view();
      expect(v.refused, v.name).toEqual([]);
      expect(v.entries.every((e) => e.accepted && e.kind !== 'sealed'), v.name).toBe(true);
    }
  });

  it('no entry of any example group holds an email', () => {
    for (const c of copies) for (const item of c.items()) expect(JSON.stringify(item.entry).includes('email'), c.view().name).toBe(false);
  });

  it('Flood Relief Network is a network of 6 towns with 214 volunteers, 2 teams and network decision 9 at 3 of 6 towns', () => {
    const v = views.flood;
    expect(v.community).toBe(true);
    expect(v.entries.length).toBe(FLOOD_ENTRIES);
    expect(v.groups.map((g) => [g.name, v.members.filter((m) => m.group === g.id && m.status === 'member' && !m.helper).length])).toEqual([
      ['Hill End', 41],
      ['Mill Lane', 30],
      ['Northgate', 33],
      ['Riverside', 46],
      ['Old Quay', 28],
      ['Elm Bridge', 36],
    ]);
    expect(v.members.filter((m) => m.status === 'member' && !m.helper).length).toBe(214);
    expect(v.members.find((m) => m.id === v.me.id)!.group).toBe('riverside');
    expect(v.teams.map((r) => [r.name, r.members.length])).toEqual([['Treasurers team', 3], ['Boat crews team', 12]]);
    const net = (no: number) => v.proposals.find((p) => p.body.type === 'community' && p.no === no && p.change.type !== 'object')!;
    const d9 = net(9);
    expect(d9.title).toBe('Send the next $40,000 from the relief fund to Hill End where the river broke its bank');
    expect([d9.groupsSigned, d9.needed, d9.size, d9.status, d9.count]).toEqual([3, 4, 6, 'open', 105]);
    expect(d9.groups!.map((g) => [g.id, g.count, g.needed, g.size, g.signed])).toEqual([
      ['hillend', 25, 21, 41, true],
      ['millane', 17, 16, 30, true],
      ['northgate', 20, 17, 33, true],
      ['riverside', 23, 24, 46, false],
      ['oldquay', 9, 15, 28, false],
      ['elmbridge', 11, 19, 36, false],
    ]);
    expect(d9.groups!.map((g) => g.count)).toEqual(FLOOD_TOWNS.map((t) => FLOOD_D9[t.id as keyof typeof FLOOD_D9]));
    // Riverside is 1 signature short and the user has not signed: the user's signature brings in the 4th town.
    expect(d9.signers.includes(v.me.id!)).toBe(false);
    expect([net(10).groupsSigned, net(10).count, net(11).groupsSigned, net(11).count]).toEqual([1, 26, 0, 5]);
    expect(net(11).change.type).toBe('constitution');
    expect(v.proposals.filter((p) => p.body.type === 'community' && p.no <= 8 && p.change.type !== 'object').every((p) => p.status === 'decided')).toBe(true);
    const objection = v.proposals.find((p) => p.change.type === 'object' && p.change.target === d9.code)!;
    expect([objection.groupsSigned, objection.count, objection.title]).toEqual([2, 34, 'Split the money between Hill End and Old Quay.']);
    const team = (id: string) => v.proposals.filter((p) => p.body.type === 'team' && p.body.id === id && p.status === 'open');
    expect(team('boats').map((p) => [p.no, p.count, p.needed, p.size])).toEqual([[8, 5, 7, 12]]);
    expect(team('treasurers').map((p) => [p.no, p.count, p.needed, p.size])).toEqual([[5, 1, 2, 3]]);
    expect(v.teams.find((r) => r.id === 'boats')!.members.includes(v.me.id!)).toBe(true);
    expect(v.pages.map((p) => [p.id, p.name, p.keeper, p.versions.length])).toEqual([
      ['constitution', 'Constitution', 'group', 3],
      ['rules', 'Rule book', 'group', 1],
      ['fund', 'Relief fund', 'community', 4],
      ['netrules', 'Rules', 'community', 4],
      ['schedule', 'Boat rota', 'boats', 8],
      ['notes', 'Notes of the treasurers', 'treasurers', 5],
    ]);
    expect(v.guests.map((g) => [g.name, g.letIn])).toEqual([['Nora', true], ['Sam', false]]);
    expect(v.posts.filter((p) => p.hidden).length).toBe(1);
    expect(v.members.filter((m) => m.status === 'removed').map((m) => m.name)).toEqual(['Ray Dunn']);
  });

  it('the helper of Flood Relief Network is off: it is a member with no vote, and no decision has opened a page to it', () => {
    const v = views.flood;
    expect(v.members.some((m) => m.helper && m.status === 'member')).toBe(true);
    expect(v.settings.helperPages).toEqual([]);
    expect(v.pages.some((p) => p.openToHelper)).toBe(false);
  });

  it('Bay Fishers Co-op: 60 families, a season rule needs 2 of 3, and decision 14 has 37 of 40 with 2 objections', () => {
    const v = views.fishers;
    expect(v.members.filter((m) => m.status === 'member' && !m.helper).length).toBe(60);
    const d14 = v.proposals.find((p) => p.body.type === 'group' && p.no === 14 && p.change.type !== 'object')!;
    expect([d14.title, d14.count, d14.needed, d14.size, d14.status]).toEqual(['Close the bay to nets from June to August so the fish come back', 37, 40, 60, 'open']);
    expect(v.proposals.filter((p) => p.change.type === 'object' && p.change.target === d14.code).map((p) => [p.title, p.count])).toEqual([
      ['Close it for 2 months and count the catch in August.', 6],
      ['Let small boats with lines keep fishing.', 11],
    ]);
    expect(v.proposals.filter((p) => p.body.type === 'group' && p.no < 14 && p.change.type !== 'object').every((p) => p.status === 'decided')).toBe(true);
  });

  it('Greenfield Land Trust: 150 households, selling land needs 3 of 4, and decision 6 has 98 of 113 with 1 objection', () => {
    const v = views.land;
    expect(v.members.filter((m) => m.status === 'member' && !m.helper).length).toBe(150);
    const d6 = v.proposals.find((p) => p.body.type === 'group' && p.no === 6 && p.change.type !== 'object')!;
    expect([d6.title, d6.count, d6.needed, d6.size, d6.status]).toEqual(['Sell the north field to the county for a new school', 98, 113, 150, 'open']);
    expect(v.proposals.filter((p) => p.change.type === 'object' && p.change.target === d6.code).map((p) => [p.title, p.count])).toEqual([
      ['Lease the field to the county for 20 years and keep the land.', 27],
    ]);
    expect(v.proposals.filter((p) => p.body.type === 'group' && p.no < 6 && p.change.type !== 'object').every((p) => p.status === 'decided')).toBe(true);
  });

  it('the Renters Forum holds a join request with 5 of 12 and a hide with 6 of 12', () => {
    const v = views.renters;
    expect(v.members.filter((m) => m.status === 'member').length).toBe(12);
    const mia = v.proposals.find((p) => p.title === 'Let Mia in')!;
    const hide = v.proposals.find((p) => p.change.type === 'hide')!;
    expect([mia.count, mia.needed, hide.count, hide.needed]).toEqual([5, 7, 6, 7]);
    expect(v.subchats.map((s) => s.name)).toEqual(['General', 'Repairs', 'Heating', 'Deposits', 'Letters that worked', 'Newcomers']);
  });

  it('Scam List Central is a community of 5 groups where network decision 4 has 2 of 5 groups', () => {
    const v = views.scam;
    expect(v.community).toBe(true);
    expect(v.groups.map((g) => g.members.length)).toEqual([5, 5, 5, 5, 5]);
    const net = v.proposals.find((p) => p.body.type === 'community' && p.no === 4)!;
    expect([net.groupsSigned, net.needed, net.status]).toEqual([2, 3, 'open']);
    expect(net.groups!.map((g) => g.count)).toEqual([3, 4, 2, 1, 0]);
  });

  it('the Riders Forum has 300 members, 12 moderators and a pause with 6 of 12', () => {
    const v = views.riders;
    expect(v.members.filter((m) => m.status === 'member').length).toBe(300);
    expect(v.teams[0].members.length).toBe(12);
    const pause = v.proposals.find((p) => p.change.type === 'pause')!;
    expect([pause.count, pause.needed, pause.status]).toEqual([6, 7, 'open']);
    expect(v.posts.filter((p) => p.hidden).length).toBe(1);
  });
});
