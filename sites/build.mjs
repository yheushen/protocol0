// Builds both sites into sites/dist/. Run it with: pnpm --dir sites --ignore-workspace run build
// The pages are TypeScript modules in src/pages/. tsx lets this plain Node script load them.
import { register } from 'tsx/esm/api';

register();
const { build } = await import('./src/build.ts');
await build();
