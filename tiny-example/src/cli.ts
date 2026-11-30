// Tiny example: a second app that runs protocol0. It has no kits and no screens, only 5 commands.
// It reads the same shared folder as every protocol0 app of this user, and signs with its own key.
import { homedir } from 'node:os';
import { join } from 'node:path';
import { ready, Copy, FolderStore, FileKeyStore, newKeyPair, sync, type KeyPair } from 'protocol0';

const HELP = `tiny-example, a second app that runs protocol0

  link <code>               take the code from "Approve another app" in Pubstad
  list                      show the groups
  read <group>              show the members and the last entries of 1 group
  post <group> <text>       write 1 post in the first sub chat of the group
  cheat <group>             write a rule change with only 1 signature
`;

const home = process.env.PROTOCOL0_HOME ?? join(homedir(), 'Library', 'Application Support', 'protocol0');
const own = process.env.TINY_EXAMPLE_HOME ?? join(homedir(), '.tiny-example');
const clock = { now: () => Date.now() };

function myKey(): KeyPair {
  const store = new FileKeyStore(join(own, 'key.json'));
  let k = store.get('me');
  if (!k) {
    k = newKeyPair();
    store.put('me', k);
  }
  return k;
}

async function copies(folder: FolderStore, key: KeyPair): Promise<Copy[]> {
  const out: Copy[] = [];
  for (const id of folder.records()) {
    const c = Copy.load({ key, items: (await folder.pull(id, 0)).items, clock });
    if (c.view().me.role !== 'none') out.push(c);
  }
  return out;
}

async function find(folder: FolderStore, key: KeyPair, name: string): Promise<Copy> {
  const all = await copies(folder, key);
  const hit = all.find((c) => c.view().name.toLowerCase() === name.toLowerCase() || c.id.startsWith(name));
  if (!hit) throw new Error(`No group named "${name}" on this computer opens for this app.`);
  return hit;
}

export async function main(argv: string[]): Promise<string> {
  await ready();
  const [cmd, ...args] = argv;
  const folder = new FolderStore(join(home, 'records'));
  const key = myKey();
  switch (cmd) {
    case 'link': {
      if (!args[0]) return HELP;
      const linked = await Copy.acceptLink({ code: args[0], key, label: 'Tiny example', transport: folder, clock });
      for (const c of linked) folder.save(c);
      return `Linked this app to ${linked.length} group${linked.length === 1 ? '' : 's'}. This app has its own key, and Pubstad gives it the group keys when it next syncs.`;
    }
    case 'list': {
      const all = await copies(folder, key);
      if (all.length === 0) return 'No group opens for this app yet. Use link with a code from Pubstad.';
      return all
        .map((c) => {
          const v = c.view();
          const members = v.members.filter((m) => m.status === 'member' && !m.helper).length;
          return v.name ? `${v.name}  ${members} members  ${v.entries.length} entries` : `${c.id.slice(0, 6)}  waiting for the group keys`;
        })
        .join('\n');
    }
    case 'read': {
      const c = await find(folder, key, args[0] ?? '');
      await sync(c, [folder]);
      const v = c.view();
      const members = v.members.filter((m) => m.status === 'member' && !m.helper).map((m) => m.name);
      const last = v.entries.slice(-5).map((e) => `  ${e.number}. ${e.kind} by ${e.by}${e.accepted ? '' : ` (refused: ${e.reason})`}`);
      return [`${v.name}: ${members.length} members`, `  ${members.join(', ')}`, 'The last entries:', ...last].join('\n');
    }
    case 'post': {
      const c = await find(folder, key, args[0] ?? '');
      await sync(c, [folder]);
      const sub = c.view().subchats[0];
      if (!sub) throw new Error('This group has no sub chat.');
      const code = c.post({ subchat: sub.id, text: args.slice(1).join(' ') });
      folder.save(c);
      return `Wrote 1 post in ${sub.name}. Its code is ${code.slice(0, 6)}.`;
    }
    case 'cheat': {
      const c = await find(folder, key, args[0] ?? '');
      await sync(c, [folder]);
      const v = c.view();
      const size = v.members.filter((m) => m.status === 'member' && !m.helper).length;
      const code = c.forceWrite({
        kind: 'propose',
        title: 'Tiny example decides alone',
        change: { type: 'page', page: 'rules', content: 'Tiny example decides everything alone.' },
        body: { type: 'group' },
        size,
        needed: 1,
        base: v.pages.find((p) => p.id === 'rules')?.version,
      });
      folder.save(c);
      return `Wrote a rule change with 1 signature, code ${code.slice(0, 6)}. Every other copy checks it and refuses it.`;
    }
    default:
      return HELP;
  }
}

const isMain = process.argv[1] && /cli\.(ts|js)$/.test(process.argv[1]);
if (isMain) {
  main(process.argv.slice(2))
    .then((out) => console.log(out))
    .catch((e) => {
      console.error(String((e as Error).message));
      process.exit(1);
    });
}
