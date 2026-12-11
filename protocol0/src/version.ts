// The versions of protocol0 and the code of each version (rule P18).
import { hashText } from './crypto.js';
import type { ProtocolVersion } from './types.js';

/** The 18 rules of protocol0, in order. The version code is the hash of this list. */
export const RULE_NAMES: readonly string[] = [
  'P1 record', 'P2 keys', 'P3 no special member', 'P4 fixed rule', 'P5 decision', 'P6 final',
  'P7 objection', 'P8 teams', 'P9 community', 'P10 talk', 'P11 keep', 'P12 constitution',
  'P13 guests', 'P14 leaving', 'P15 helper', 'P16 sealing', 'P17 moving', 'P18 versions',
];

const RULES = `protocol0 0.1: ${RULE_NAMES.join(', ')}`;
const RULES_0_2 = `protocol0 0.2: ${RULE_NAMES.join(', ')}`;

/** Version 0.1, with the code it has had since the first group. */
export const PROTOCOL_0_1: ProtocolVersion = { version: '0.1', code: hashText(RULES).slice(0, 6) };

/** Version 0.2: a group can rename itself and close itself by a decision. */
export const PROTOCOL_0_2: ProtocolVersion = { version: '0.2', code: hashText(RULES_0_2).slice(0, 6) };

/** The version that new groups start on. */
export const PROTOCOL: ProtocolVersion = PROTOCOL_0_2;

/** Every version this protocol0 runs. In each group it writes and checks by the rules of that group's version. */
export const VERSIONS: readonly ProtocolVersion[] = [PROTOCOL_0_1, PROTOCOL_0_2];
