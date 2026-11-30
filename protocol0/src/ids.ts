// Ids that every copy works out the same way.
import { hashText } from './crypto.js';

/** A member id comes from the member's first public signing key. */
export function memberId(signPub: string): string {
  return 'm' + hashText('member ' + signPub).slice(0, 16);
}
