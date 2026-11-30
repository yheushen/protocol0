// Invites and relay addresses as plain text. Pure functions with no window and no file,
// used by the main process (service.ts) and by the unit test pubstad/test/invite.test.ts.

/** What an invite text holds: the one-time code and the relay addresses of the group. */
export interface InviteParts {
  code: string;
  relays: string[];
}

/**
 * One relay address. Only http and https are accepted. A bare host name gets https://.
 * Returns null when the text is not an address of that kind.
 */
export function normalizeRelay(text: string): string | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(t);
  if (hasScheme && !/^https?:\/\//i.test(t)) return null;
  try {
    const u = new URL(hasScheme ? t : 'https://' + t);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname || u.username || u.password) return null;
    // Only the scheme, the host and the port: a path, a query or a fragment could carry words out of the
    // computer, or aim the app at a command address of a device.
    return u.origin;
  } catch {
    return null;
  }
}

/** Every relay address of a list that the user typed, or a refusal that names the first bad one. */
export function normalizeRelays(list: string[]): string[] {
  const out: string[] = [];
  for (const raw of list.map((x) => x.trim()).filter(Boolean)) {
    const r = normalizeRelay(raw);
    if (!r) throw new Error(`the relay address ${raw} must start with http or https`);
    if (!out.includes(r)) out.push(r);
  }
  return out;
}

const LINK_CODE = /(?<![A-Za-z0-9-])[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}(?![A-Za-z0-9-])/;
// An invite code: the short name of the group, then 7 groups of 4 letters, 140 bits of chance.
const INVITE_CODE = /(?<![A-Za-z0-9-])[a-z0-9]{1,12}(?:-[0-9A-Z]{4}){7}(?![A-Za-z0-9-])/;
const ADDRESS = /https?:\/\/[^\s<>"'`]+/gi;

/**
 * Reads a pasted invite: the code (a one-time invite code or the code of a linked computer) and
 * the http or https addresses on the lines right after the code, up to the first empty line. The old short form code@address still works, and the
 * address after the @ may be a bare host name. Returns null when the text holds no code.
 */
export function parseInvite(text: string): InviteParts | null {
  const code = text.match(LINK_CODE)?.[0] ?? text.match(INVITE_CODE)?.[0];
  if (!code) return null;
  const relays: string[] = [];
  const add = (raw: string) => {
    const r = normalizeRelay(raw.replace(/[.,;:!?)\]}>]+$/, ''));
    if (r && !relays.includes(r)) relays.push(r);
  };
  // The relay addresses of an invite follow the code: after it on its line, and on the lines right after it, up
  // to the first empty line. Any other address in the pasted text (the footer of an email after an empty line, a link
  // before the code) is never contacted.
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const at = lines.findIndex((l) => l.includes(code));
  // The rest of the line of the code counts too, because an invite copied from the screen comes as 1 line.
  if (at >= 0) for (const m of lines[at]!.slice(lines[at]!.indexOf(code) + code.length).matchAll(ADDRESS)) add(m[0]);
  for (let i = at + 1; at >= 0 && i < lines.length; i++) {
    const l = lines[i]!;
    if (!l) break;
    for (const m of l.matchAll(ADDRESS)) add(m[0]);
  }
  const old = text.trim().match(/^(\S+?)@([^\s@]+)$/);
  if (old && old[1] === code) add(old[2]!);
  return { code, relays };
}

/** The text of an invite: a sentence, then the code, then the relay addresses, each on its own line. */
export function inviteText(sentence: string, code: string, relays: string[]): string {
  return [sentence, code, ...relays].join('\n');
}
