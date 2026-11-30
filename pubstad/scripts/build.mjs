// Builds the app into out/: the main process and preload with esbuild, the window with Vite.
import { build } from 'esbuild';
import { build as viteBuild } from 'vite';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
rmSync(resolve(root, 'out'), { recursive: true, force: true });
// conditions: read protocol0 from its TypeScript source (export condition "protocol0-source"), never from a built dist/.
const common = { bundle: true, platform: 'node', format: 'cjs', target: 'node22', external: ['electron'], logLevel: 'warning', sourcemap: false, conditions: ['protocol0-source'] };
await build({ ...common, entryPoints: [resolve(root, 'src/main/main.ts')], outfile: resolve(root, 'out/main/main.cjs') });
await build({ ...common, entryPoints: [resolve(root, 'src/preload/preload.ts')], outfile: resolve(root, 'out/preload/preload.cjs') });
await viteBuild({ configFile: resolve(root, 'vite.config.mjs'), logLevel: 'warn' });
console.log('Built Pubstad into out/.');
