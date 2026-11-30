// pnpm release:mac: zips the built universal Mac app into the release file of this version, prints its size and its
// SHA-256 code, and writes the code into releases.macSha256 of sites/config.json, so the download page shows it.
// Run pnpm build:mac first. The zip stays out of git (release/ is ignored).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const app = join(root, 'release', 'mac-universal', 'Pubstad.app');
if (!existsSync(app)) {
  console.error('No universal app in pubstad/release/mac-universal/. Run pnpm build:mac first.');
  process.exit(1);
}
const name = `Pubstad-${version}-mac.zip`;
const zip = join(root, 'release', name);
rmSync(zip, { force: true });
// ditto keeps the app as macOS needs it (links, rights and extended attributes), as Apple recommends for apps.
execFileSync('ditto', ['-c', '-k', '--sequesterRsrc', '--keepParent', app, zip], { stdio: 'inherit' });

const bytes = statSync(zip).size;
const sha = createHash('sha256').update(readFileSync(zip)).digest('hex');
const config = resolve(root, '..', 'sites', 'config.json');
const c = JSON.parse(readFileSync(config, 'utf8'));
const expected = `https://github.com/yheushen/protocol0/releases/download/v${version}/${name}`;
c.releases.macSha256 = sha;
writeFileSync(config, JSON.stringify(c, null, 2) + '\n');

console.log(`Wrote pubstad/release/${name}`);
console.log(`Size: ${bytes} bytes (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
console.log(`SHA-256: ${sha}`);
console.log(`Wrote the SHA-256 into releases.macSha256 of sites/config.json.`);
if (c.releases.mac !== expected) console.log(`Note: releases.mac in sites/config.json is "${c.releases.mac}", not ${expected}.`);
