import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ProtocolError, newKeyPair, publicOf, ready, syncDirect } from '../src/index.js';
import { group, idOf, pageOf, proposalOf, pump, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

/** A group of 3 with a guest named Nora who has joined through a hub. */
async function withGuest() {
  const g = group(3);
  const member = g.copies[0]!;
  const { code } = member.invite();
  await pump(g.hub, [member], 1);
  const guestKey = newKeyPair();
  const guest = await Copy.join({
    code,
    key: guestKey,
    me: { name: 'Nora' },
    transport: g.hub,
    clock: g.clock,
  });
  await pump(g.hub, [member, guest, ...g.copies.slice(1)]);
  const guestId = member.view().guests.find((x) => x.name === 'Nora')!.id;
  const all = [...g.copies, guest];
  return { ...g, member, guest, guestKey, guestId, all };
}

describe('guests (P13)', () => {
  it('a guest joins through an invite and appears in the guest list', async () => {
    const { member, guestId, guestKey } = await withGuest();
    const v = member.view();
    expect(v.guests).toHaveLength(1);
    const g = v.guests[0]!;
    expect(g.id).toBe(guestId);
    expect(g.name).toBe('Nora');
    // A guest is a name and a key: no entry of the record holds an email.
    expect(g).not.toHaveProperty('email');
    expect(g.key).toBe(publicOf(guestKey).sign);
    expect(g.invitedBy).toBe(v.me.id);
    expect(g.letIn).toBe(false);
    expect(v.members).toHaveLength(3);
  });

  it('a guest post before letIn throws, and a forced one is refused', async () => {
    const { guest, member, hub, all } = await withGuest();
    expect(() => guest.post({ subchat: 'newcomers', text: 'Hello' })).toThrow(ProtocolError);
    const forced = guest.forceWrite({ kind: 'post', subchat: 'newcomers' });
    await pump(hub, all);
    expect(refusedCodes(member)).toContain(forced);
    expect(member.view().posts.find((p) => p.code === forced)?.text ?? null).toBeNull();
  });

  it('after letIn the guest posts in Newcomers', async () => {
    const { guest, member, guestId, hub, all } = await withGuest();
    member.letIn(guestId);
    await pump(hub, all);
    expect(member.view().guests.find((x) => x.id === guestId)?.letIn).toBe(true);
    const code = guest.post({ subchat: 'newcomers', text: 'Hello from Nora' });
    await pump(hub, all);
    const post = member.view().posts.find((p) => p.code === code)!;
    expect(post.author).toBe(guestId);
    expect(post.subchat).toBe('newcomers');
    expect(post.text).toBe('Hello from Nora');
  });

  it('a guest cannot post in a sub chat that is closed to guests', async () => {
    const { guest, member, guestId, hub, all } = await withGuest();
    member.letIn(guestId);
    await pump(hub, all);
    expect(() => guest.post({ subchat: 'general', text: 'Let me in' })).toThrow(ProtocolError);
  });

  it('the 21st guest post within 24 hours is refused, and a post works again after a day', async () => {
    const { guest, member, guestId, hub, all, clock } = await withGuest();
    member.letIn(guestId);
    await pump(hub, all);
    for (let i = 1; i <= 20; i++) guest.post({ subchat: 'newcomers', text: 'post ' + i });
    expect(() => guest.post({ subchat: 'newcomers', text: 'post 21' })).toThrow(ProtocolError);
    const forced = guest.forceWrite({ kind: 'post', subchat: 'newcomers' });
    await pump(hub, all);
    expect(refusedCodes(member)).toContain(forced);
    expect(member.view().posts.filter((p) => p.author === guestId)).toHaveLength(20);

    clock.advanceDays(1);
    const again = guest.post({ subchat: 'newcomers', text: 'a new day' });
    await pump(hub, all);
    expect(member.view().posts.find((p) => p.code === again)?.text).toBe('a new day');
  });

  it('a forced guest signature does not count', async () => {
    const { guest, member, hub, all } = await withGuest();
    const code = member.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: 'Quiet.' } });
    await pump(hub, all);
    const forced = guest.forceWrite({ kind: 'sign', proposal: code });
    await pump(hub, all);
    const p = proposalOf(member, code);
    expect(p.count).toBe(1);
    expect(p.status).toBe('open');
    expect(refusedCodes(member)).toContain(forced);
  });

  it('a forced guest proposal is refused', async () => {
    const { guest, member, hub, all } = await withGuest();
    const before = pageOf(member, 'rules');
    const forced = guest.forceWrite({
      kind: 'propose',
      title: 'Guest rules',
      change: { type: 'page', page: 'rules', content: 'Guests rule.' },
      body: { type: 'group' },
      size: 3,
      needed: 2,
    });
    await pump(hub, all);
    expect(refusedCodes(member)).toContain(forced);
    expect(pageOf(member, 'rules')).toBe(before);
    expect(member.view().proposals.find((p) => p.code === forced && p.status === 'open')).toBeUndefined();
  });

  it('the guest becomes a member by a member.add decision with the guest id', async () => {
    const { guest, member, guestKey, guestId, hub, all, copies } = await withGuest();
    const code = member.propose({
      title: 'Admit Nora',
      change: {
        type: 'member.add',
        people: [{ name: 'Nora', key: publicOf(guestKey), guest: guestId }],
      },
    });
    syncDirect(...copies);
    copies[1]!.sign(code);
    syncDirect(...copies);
    await pump(hub, all);

    expect(proposalOf(member, code).status).toBe('decided');
    const v = member.view();
    expect(v.members).toHaveLength(4);
    const nora = v.members.find((m) => m.name === 'Nora')!;
    expect(nora.status).toBe('member');
    expect(nora.invitedBy).toBe(v.me.id);
    expect(idOf(copies[2]!, 'Nora')).toBe(nora.id);
    expect(guest.view().me.role).toBe('member');
  });
});
