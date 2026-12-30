import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so one build works on GitHub Pages and itch.io.
  base: './',
  // Phaser alone is larger than Vite's default warning size.
  build: { chunkSizeWarningLimit: 1600 },
});
