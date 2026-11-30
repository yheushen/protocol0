import { defineConfig, defaultClientConditions, defaultServerConditions } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(import.meta.dirname, 'src/renderer'),
  base: './',
  plugins: [react()],
  // Read protocol0 from its TypeScript source (export condition "protocol0-source"), never from a built dist/.
  // Setting conditions replaces Vite's defaults, so the defaults stay in the list.
  resolve: { conditions: ['protocol0-source', ...defaultClientConditions] },
  ssr: { resolve: { conditions: ['protocol0-source', ...defaultServerConditions] } },
  build: { outDir: resolve(import.meta.dirname, 'out/renderer'), emptyOutDir: true, assetsInlineLimit: 0 },
});
