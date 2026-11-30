import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, PROTOCOL, TWO_OF_THREE, ready, syncDirect } from '../src/index.js';
import { group, proposalOf } from './helpers.js';

beforeAll(async () => {
  await ready();
});

const NEXT = { version: '0.2', code: 'abc123' };

describe('versions (P18)', () => {
  it('a version move needs the constitution number and then stops a copy that runs 0.1 from writing', () => {
    const { copies, keys, clock } = group(5, { settings: { constitution: TWO_OF_THREE } });
    expect(copies[0]!.view().settings.protocol.version).toBe(PROTOCOL.version);
    expect(copies[0]!.view().canWrite).toBe(true);

    const code = copies[0]!.propose({
      title: 'Move to 0.2',
      change: { type: 'constitution', settings: { protocol: NEXT } },
    });
    syncDirect(...copies);
    expect(proposalOf(copies[1]!, code).needed).toBe(4);

    copies[1]!.sign(code);
    copies[2]!.sign(code);
    syncDirect(...copies);
    // 3 of 5 is more than half, but the constitution asked for 4.
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('open');
      expect(c.view().settings.protocol.version).toBe(PROTOCOL.version);
      expect(c.view().canWrite).toBe(true);
    }

    copies[3]!.sign(code);
    syncDirect(...copies);
    for (const c of copies) {
      const v = c.view();
      expect(proposalOf(c, code).status).toBe('decided');
      expect(v.settings.protocol.version).toBe('0.2');
      expect(v.settings.protocol.code).toBe('abc123');
      expect(v.canWrite).toBe(false);
    }
    expect(() => copies[0]!.post({ subchat: 'general', text: 'still here?' })).toThrow();

    // A copy that runs 0.2 can write.
    const upgraded = Copy.load({ key: keys[4]!, items: copies[0]!.items(), clock, runs: NEXT });
    expect(upgraded.view().settings.protocol.version).toBe('0.2');
    expect(upgraded.view().canWrite).toBe(true);
    const post = upgraded.post({ subchat: 'general', text: 'Hello from 0.2' });
    expect(upgraded.view().posts.find((p) => p.code === post)?.text).toBe('Hello from 0.2');
  });
});
