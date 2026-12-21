import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

// public/ holds source notes next to the media they describe (SOURCES.md, CREDITS.md). They stay in the repo but are not served: drop *.md from the build output.
const dropNotes = { name: 'drop-source-notes', apply: 'build', closeBundle() { const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : /\.md$/i.test(n) && rmSync(p); } }; try { walk(process.env.OUT_DIR || 'dist'); } catch { /* no dist yet */ } } };

// Dev and preview are bound to localhost only.
export default defineConfig({
  plugins: [react(), dropNotes],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: process.env.OUT_DIR || 'dist' },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
