// A computer that holds several keys writes with any of them, and its copy still checks each entry.
import { beforeAll, describe, expect, it } from 'vitest';
import { newKeyPair, ProtocolError, ready, syncDirect } from '../src/index.js';
import { group } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('acting as another key held on this computer', () => {
  it('signs as another member, and the signature counts for that member', () => {
    const { copies, keys } = group(5);
    const [ann, bob] = copies;
    const code = ann.propose({ change: { type: 'page', page: 'rules', content: 'Quiet.' }, title: 'Quiet' });
    ann.actAs(keys[2]).sign(code);
    syncDirect(ann, bob);
    const p = bob.view().proposals.find((x) => x.code === code)!;
    expect(p.count).toBe(2);
    expect(p.signers).toContain(bob.view().members.find((m) => m.name === 'Cat')!.id);
  });

  it('refuses to act as a key that is not on the member list', () => {
    const { copies } = group(3);
    const [ann] = copies;
    const code = ann.propose({ change: { type: 'page', page: 'rules', content: 'Quiet.' }, title: 'Quiet' });
    expect(() => ann.actAs(newKeyPair()).sign(code)).toThrow(ProtocolError);
    expect(ann.view().proposals.find((x) => x.code === code)!.count).toBe(1);
  });
});
