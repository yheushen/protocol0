import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ProtocolError, PROTOCOL, PROTOCOL_0_1, PROTOCOL_0_2, TWO_OF_THREE, ready, syncDirect } from '../src/index.js';
import { group, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('version 0.2: rename and close by decision (P12, P14, P18)', () => {
  it('new groups start on 0.2, and the 2 versions have their own codes from the same 18 names', () => {
    const { copies } = group(3);
    expect(PROTOCOL.version).toBe('0.2');
    expect(copies[0]!.view().settings.protocol).toEqual(PROTOCOL_0_2);
    expect(PROTOCOL_0_1.version).toBe('0.1');
    expect(PROTOCOL_0_1.code).not.toBe(PROTOCOL_0_2.code);
  });

  it('a rename passes at the number for the constitution and not below it', () => {
    const { copies } = group(5, { settings: { constitution: TWO_OF_THREE } });
    const code = copies[0]!.rename({ name: '  Riverside Pantry  ' });
    syncDirect(...copies);
    expect(proposalOf(copies[1]!, code).needed).toBe(4);
    copies[1]!.sign(code);
    copies[2]!.sign(code);
    syncDirect(...copies);
    // 3 of 5 is more than half, but the constitution asks for 4.
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('open');
      expect(c.view().name).toBe('Test group');
    }
    copies[3]!.sign(code);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('decided');
      expect(c.view().name).toBe('Riverside Pantry');
    }
  });

  it('a rename that claims fewer signatures than the number is refused by every copy', () => {
    const { copies } = group(5);
    const forced = copies[1]!.forceWrite({
      kind: 'propose',
      title: 'Rename',
      change: { type: 'group.rename', name: 'Bob rules' },
      body: { type: 'group' },
      size: 5,
      needed: 1,
    });
    syncDirect(...copies);
    for (const c of [copies[0]!, copies[2]!, copies[3]!, copies[4]!]) {
      expect(refusedCodes(c)).toContain(forced);
      expect(c.view().name).toBe('Test group');
    }
  });

  it('a name is trimmed and has 1 to 60 characters', () => {
    const { copies } = group(3);
    expect(() => copies[0]!.rename({ name: '   ' })).toThrow(ProtocolError);
    expect(() => copies[0]!.rename({ name: 'x'.repeat(61) })).toThrow(ProtocolError);
    expect(() => copies[0]!.rename({ name: 'x'.repeat(60) })).not.toThrow();
  });

  it('an objection to a rename gives back the old name', () => {
    const { copies } = group(3);
    const code = copies[0]!.rename({ name: 'New name' });
    syncDirect(...copies);
    copies[1]!.sign(code);
    syncDirect(...copies);
    expect(copies[2]!.view().name).toBe('New name');
    const obj = copies[2]!.object({ target: code, reason: 'We liked the old name.' });
    syncDirect(...copies);
    copies[1]!.sign(obj);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('undone');
      expect(c.view().name).toBe('Test group');
    }
  });

  it('a closed group refuses a post, a proposal and a signature', () => {
    const { copies } = group(3);
    const open = copies[0]!.propose({ title: 'A new page', change: { type: 'page', page: 'trips', name: 'Trips', content: 'None yet.' } });
    syncDirect(...copies);
    const close = copies[0]!.close();
    syncDirect(...copies);
    copies[1]!.sign(close);
    syncDirect(...copies);
    for (const c of copies) {
      expect(c.view().closed).toBe(true);
      expect(c.view().closedBy).toBe(close);
    }
    expect(() => copies[1]!.post({ subchat: 'general', text: 'Hello?' })).toThrow(ProtocolError);
    expect(() => copies[1]!.propose({ title: 'Another page', change: { type: 'page', page: 'more', name: 'More', content: 'x' } })).toThrow(ProtocolError);
    expect(() => copies[1]!.sign(open)).toThrow(ProtocolError);
    // The same entries from a changed app: every other copy refuses them.
    const post = copies[1]!.forceWrite({ kind: 'post', subchat: 'general' }, { text: 'Hello?' });
    const sig = copies[1]!.forceWrite({ kind: 'sign', proposal: open });
    syncDirect(...copies);
    for (const c of [copies[0]!, copies[2]!]) {
      expect(refusedCodes(c)).toContain(post);
      expect(refusedCodes(c)).toContain(sig);
      expect(proposalOf(c, open).status).toBe('open');
    }
    // Nothing is deleted: every member keeps the full record.
    expect(copies[2]!.items().length).toBe(copies[0]!.items().length);
  });

  it('an objection to the closing that reaches its number opens the group again', () => {
    const { copies } = group(3);
    const close = copies[0]!.close();
    syncDirect(...copies);
    copies[1]!.sign(close);
    syncDirect(...copies);
    const obj = copies[2]!.object({ target: close, reason: 'We still need this group.' });
    syncDirect(...copies);
    expect(copies[0]!.view().closed).toBe(true);
    copies[1]!.sign(obj);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, close).status).toBe('undone');
      expect(c.view().closed).toBe(false);
    }
    const post = copies[1]!.post({ subchat: 'general', text: 'We are open again.' });
    syncDirect(...copies);
    for (const c of copies) expect(c.view().posts.find((p) => p.code === post)?.text).toBe('We are open again.');
  });

  it('a 0.1 group refuses both new kinds, in every copy', () => {
    const { copies } = group(3, { runs: PROTOCOL_0_1 });
    expect(copies[1]!.view().settings.protocol).toEqual(PROTOCOL_0_1);
    expect(() => copies[1]!.rename({ name: 'New name' })).toThrow(ProtocolError);
    expect(() => copies[1]!.close()).toThrow(ProtocolError);
    const rename = copies[1]!.forceWrite({ kind: 'propose', title: 'Rename', change: { type: 'group.rename', name: 'New name' }, body: { type: 'group' }, size: 3, needed: 2 });
    const close = copies[1]!.forceWrite({ kind: 'propose', title: 'Close', change: { type: 'group.close' }, body: { type: 'group' }, size: 3, needed: 2 });
    syncDirect(...copies);
    for (const c of [copies[0]!, copies[2]!]) {
      expect(refusedCodes(c)).toContain(rename);
      expect(refusedCodes(c)).toContain(close);
      expect(c.view().refused.find((r) => r.code === rename)?.reason).toBe('it names a change that does not exist');
      expect(c.view().name).toBe('Test group');
      expect(c.view().closed).toBe(false);
    }
  });

  it('a copy that runs only 0.1 refuses the new kinds, so it shows the old name until it updates', () => {
    const { copies, keys, clock } = group(3);
    const code = copies[0]!.rename({ name: 'New name' });
    syncDirect(...copies);
    copies[1]!.sign(code);
    syncDirect(...copies);
    const old = Copy.load({ key: keys[2]!, items: copies[0]!.items(), clock, runs: PROTOCOL_0_1 });
    expect(copies[2]!.view().name).toBe('New name');
    expect(old.view().name).toBe('Test group');
    expect(old.view().canWrite).toBe(false);
  });

  it('a group made before this run still takes posts and decisions, on 0.1', () => {
    const { copies } = group(3, { runs: PROTOCOL_0_1 });
    // copies 1 and 2 run both versions, as protocol0 0.2 does.
    expect(copies[1]!.view().canWrite).toBe(true);
    const post = copies[1]!.post({ subchat: 'general', text: 'Still here.' });
    const code = copies[1]!.propose({ title: 'Notes', change: { type: 'page', page: 'notes', content: 'Bring water.' } });
    syncDirect(...copies);
    copies[2]!.sign(code);
    syncDirect(...copies);
    for (const c of copies) {
      expect(c.view().posts.find((p) => p.code === post)?.text).toBe('Still here.');
      expect(proposalOf(c, code).status).toBe('decided');
      expect(c.view().settings.protocol).toEqual(PROTOCOL_0_1);
    }
  });

  it('a group moves from 0.1 to 0.2 by a decision at the number for the constitution, and can then rename', () => {
    const { copies } = group(5, { runs: PROTOCOL_0_1, settings: { constitution: TWO_OF_THREE } });
    const move = copies[1]!.propose({ title: 'Move to protocol0 0.2', change: { type: 'constitution', settings: { protocol: PROTOCOL_0_2 } } });
    syncDirect(...copies);
    copies[2]!.sign(move);
    copies[3]!.sign(move);
    syncDirect(...copies);
    expect(copies[1]!.view().settings.protocol).toEqual(PROTOCOL_0_1);
    copies[4]!.sign(move);
    syncDirect(...copies);
    for (const c of copies.slice(1)) expect(c.view().settings.protocol).toEqual(PROTOCOL_0_2);
    // Ann's copy runs only 0.1: it reads but no longer writes.
    expect(copies[0]!.view().canWrite).toBe(false);
    const code = copies[1]!.rename({ name: 'Moved group' });
    syncDirect(...copies);
    for (const i of [2, 3, 4]) copies[i]!.sign(code);
    syncDirect(...copies);
    for (const c of copies.slice(1)) expect(c.view().name).toBe('Moved group');
  });
});
