// Packs the Mac app with electron-builder after scripts/build.mjs has built out/.
//
// Signing reads its values from the environment (see electron-builder.yml). When CSC_LINK and
// CSC_NAME are both missing, this script sets CSC_IDENTITY_AUTO_DISCOVERY=false. electron-builder
// then signs nothing, instead of searching the key chain of this Mac and taking any
// "Developer ID Application" certificate it finds there.
//
// The script prints only the names of the values it found, never a value.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env };
const set = (name) => typeof env[name] === 'string' && env[name].trim() !== '';

const certificate = set('CSC_LINK') || set('CSC_NAME');
if (!certificate) {
  env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
  console.log('No CSC_LINK or CSC_NAME is set, so the Mac app is built unsigned.');
} else {
  console.log(`The Mac app is signed with the certificate named by ${set('CSC_LINK') ? 'CSC_LINK' : 'CSC_NAME'}.`);
  // The same order as electron-builder 26 (app-builder-lib/out/mac/MacTargetHelper.js).
  const notarize =
    set('APPLE_ID') || set('APPLE_APP_SPECIFIC_PASSWORD')
      ? 'the Apple ID (APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD, APPLE_TEAM_ID)'
      : set('APPLE_API_KEY') || set('APPLE_API_KEY_ID') || set('APPLE_API_ISSUER')
        ? 'the App Store Connect API key (APPLE_API_KEY, APPLE_API_KEY_ID, APPLE_API_ISSUER)'
        : set('APPLE_KEYCHAIN_PROFILE')
          ? 'the notarytool profile (APPLE_KEYCHAIN_PROFILE)'
          : null;
  console.log(notarize ? `Apple notarizes the app with ${notarize}.` : 'No notarization values are set, so the signed app is not notarized.');
}

// An older app in release/ (for example a build for 1 kind of Mac only) must never be taken for the new one.
for (const old of ['mac', 'mac-arm64', 'mac-x64', 'mac-universal']) rmSync(join(root, 'release', old), { recursive: true, force: true });

const cli = join(root, 'node_modules', 'electron-builder', 'cli.js');
const result = spawnSync(process.execPath, [cli, '--mac', '--config', 'electron-builder.yml', '--publish', 'never'], {
  cwd: root,
  env,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
