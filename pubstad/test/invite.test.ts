// An invite is a text with a code and relay addresses. Reading it back gives both,
// and a second person who uses the same code is refused by every copy (D5).
import { beforeAll, describe, expect, it } from 'vitest';
import { Copy, MemoryHub, TestClock, newKeyPair, ready, sync } from 'protocol0';
import { inviteText, normalizeRelay, normalizeRelays, parseInvite } from '../src/screens/a-outside/invite-text';
import { words } from '../src/words/en';

beforeAll(async () => {
  await ready();
});

const RELAYS = ['https://relay.protocol0.org', 'http://127.0.0.1:4100'];

describe('reading an invite text', () => {
  it('finds the code and every http or https address, whatever surrounds them', () => {
    const text = inviteText(words.outside.invite.sentence('Flood Relief Network'), 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', RELAYS);
    expect(parseInvite(text)).toEqual({ code: 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', relays: RELAYS });
    // pasted into a chat: other words around it, an address at the end of a sentence
    const chat = `Hi Ann, here it is.\n\nfloodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV\nUse ${RELAYS[0]}, or ${RELAYS[1]}.`;
    expect(parseInvite(chat)).toEqual({ code: 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', relays: RELAYS });
  });

  it('keeps the old code@address form working, also with a bare host name', () => {
    expect(parseInvite('floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV@http://127.0.0.1:4100')).toEqual({ code: 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', relays: ['http://127.0.0.1:4100'] });
    expect(parseInvite('floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV@relay.example.org')).toEqual({ code: 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', relays: ['https://relay.example.org'] });
    expect(parseInvite('floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV')).toEqual({ code: 'floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV', relays: [] });
  });

  it('reads the code of a linked computer and refuses a text with no code', () => {
    expect(parseInvite('Type 7K2M-91QX-AB34 on the other computer')?.code).toBe('7K2M-91QX-AB34');
    expect(parseInvite('no code in these words')).toBeNull();
  });

  it('accepts only http and https relay addresses, and a bare host gets https', () => {
    expect(normalizeRelay('relay.protocol0.org')).toBe('https://relay.protocol0.org');
    expect(normalizeRelay('http://127.0.0.1:4100/')).toBe('http://127.0.0.1:4100');
    expect(normalizeRelay('ftp://relay.example.org')).toBeNull();
    expect(normalizeRelay('file:///etc/passwd')).toBeNull();
    expect(normalizeRelay('two words')).toBeNull();
    expect(normalizeRelays(['relay.a.org', 'https://relay.a.org/', ''])).toEqual(['https://relay.a.org']);
    expect(() => normalizeRelays(['ftp://relay.example.org'])).toThrow(/http or https/);
  });
});

describe('an invite code works once', () => {
  it('a second join with the same code is refused by every copy', async () => {
    const clock = new TestClock();
    const hub = new MemoryHub();
    const alma = newKeyPair();
    const first = Copy.start({ key: alma, me: { name: 'Alma' }, name: 'Flood Relief Network', clock, settings: { relays: RELAYS } });
    const { code } = first.invite();
    const text = inviteText(words.outside.invite.sentence('Flood Relief Network'), code, first.view().settings.relays);
    await sync(first, [hub]);

    // The text holds what a newcomer needs, and the relays of the group came with it.
    const read = parseInvite(text)!;
    expect(read.code).toBe(code);
    expect(read.relays).toEqual(RELAYS);

    const nora = await Copy.join({ code: read.code, key: newKeyPair(), me: { name: 'Nora' }, transport: hub, clock });
    await sync(nora, [hub]);
    await sync(first, [hub]);
    expect(first.view().guests.map((g) => g.name)).toEqual(['Nora']);

    // A second person pastes the same text. It is stopped at once or its entry is refused.
    let second: Copy | null = null;
    let stopped = false;
    try {
      second = await Copy.join({ code: parseInvite(text)!.code, key: newKeyPair(), me: { name: 'Mallory' }, transport: hub, clock });
    } catch {
      stopped = true;
    }
    const copies = [first, nora, ...(second ? [second] : [])];
    for (let round = 0; round < 3; round++) for (const c of copies) await sync(c, [hub]);

    for (const c of [first, nora]) {
      const v = c.view();
      expect(v.guests.map((g) => g.name)).toEqual(['Nora']);
      if (!stopped) expect(v.refused.some((r) => /used already/.test(r.reason))).toBe(true);
    }
  });
});
