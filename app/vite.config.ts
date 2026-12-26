import { defineConfig } from 'vite';

// The playground app. Run from the repo root: npm run dev
export default defineConfig({
  root: __dirname,
  // Relative paths so the built site also works from a sub-folder (GitHub Pages, step 3).
  base: './',
  esbuild: { jsx: 'automatic' },
  server: { open: true },
  build: { outDir: '../dist/app', emptyOutDir: true },
});
