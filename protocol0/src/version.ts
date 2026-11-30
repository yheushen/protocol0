// The version of protocol0 and the code of that version (rule P18).
import { hashText } from './crypto.js';
import type { ProtocolVersion } from './types.js';

/** The 18 rules of protocol0, in order. The version code is the hash of this list. */
export const RULE_NAMES: readonly string[] = [
  'P1 record', 'P2 keys', 'P3 no special member', 'P4 fixed rule', 'P5 decision', 'P6 final',
  'P7 objection', 'P8 teams', 'P9 community', 'P10 talk', 'P11 keep', 'P12 constitution',
  'P13 guests', 'P14 leaving', 'P15 helper', 'P16 sealing', 'P17 moving', 'P18 versions',
];

const RULES = `protocol0 0.1: ${RULE_NAMES.join(', ')}`;

export const PROTOCOL: ProtocolVersion = { version: '0.1', code: hashText(RULES).slice(0, 6) };
