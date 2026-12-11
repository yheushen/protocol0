// All 17 attacks, in order.
import { attack01 } from './attacks/a01-silent-copies.js';
import { attack02 } from './attacks/a02-changed-entry.js';
import { attack03 } from './attacks/a03-one-signature.js';
import { attack04 } from './attacks/a04-maker.js';
import { attack05 } from './attacks/a05-helper-reads.js';
import { attack06 } from './attacks/a06-helper-signs.js';
import { attack07 } from './attacks/a07-two-versions.js';
import { attack08 } from './attacks/a08-removed-member.js';
import { attack09 } from './attacks/a09-two-relays.js';
import { attack10 } from './attacks/a10-objection.js';
import { attack11 } from './attacks/a11-own-relay.js';
import { attack12 } from './attacks/a12-final.js';
import { attack13 } from './attacks/a13-community.js';
import { attack14 } from './attacks/a14-pause.js';
import { attack15 } from './attacks/a15-rival-lists.js';
import { attack16 } from './attacks/a16-rename-few.js';
import { attack17 } from './attacks/a17-closed-group.js';
import type { AttackResult } from './report.js';

export const ATTACKS: (() => Promise<AttackResult>)[] = [
  attack01, attack02, attack03, attack04, attack05, attack06, attack07,
  attack08, attack09, attack10, attack11, attack12, attack13, attack14, attack15,
  attack16, attack17,
];

export { changedEntry } from './attacks/a02-changed-entry.js';
export { oneSignature } from './attacks/a03-one-signature.js';
export { removedKey } from './attacks/a08-removed-member.js';
export { makerOrder } from './attacks/a04-maker.js';
export { Report, type AttackResult, type CopyLine } from './report.js';
export type { Fixture } from './fixture.js';
