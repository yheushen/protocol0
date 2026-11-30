import { describe, it, expect } from 'vitest';
import { RULE_NAMES, PROTOCOL } from '../src/version.js';
import { hashText } from '../src/crypto.js';

describe('the 18 rules (P18)', () => {
  it('the list holds exactly these 18 names in this order', () => {
    expect(RULE_NAMES).toEqual([
      'P1 record', 'P2 keys', 'P3 no special member', 'P4 fixed rule', 'P5 decision', 'P6 final',
      'P7 objection', 'P8 teams', 'P9 community', 'P10 talk', 'P11 keep', 'P12 constitution',
      'P13 guests', 'P14 leaving', 'P15 helper', 'P16 sealing', 'P17 moving', 'P18 versions',
    ]);
    expect(RULE_NAMES).toHaveLength(18);
  });

  it('the version code is the hash of the 18 names', () => {
    expect(PROTOCOL.code).toBe(hashText(`protocol0 0.1: ${RULE_NAMES.join(', ')}`).slice(0, 6));
  });
});
