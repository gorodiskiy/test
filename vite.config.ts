import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The preview build is a single classic (IIFE) script loaded with `defer`, so
 * `dist/index.html` also works when opened from disk (file://), where browsers
 * refuse to load `type="module"` / `crossorigin` assets. Teams that only serve
 * over http can delete this plugin and the `rollupOptions.output` block.
 */
function classicScriptForFileUrls(): Plugin {
  return {
    name: 'classic-script-for-file-urls',
    apply: 'build',
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
        .replace(/ crossorigin(?=[\s>])/g, '');
    },
  };
}

export default defineConfig({
  // Relative asset URLs: dist/ can be served from any sub-folder.
  base: './',
  plugins: [react(), classicScriptForFileUrls()],
  build: {
    modulePreload: false,
    // One extracted stylesheet (with IIFE output Vite would otherwise inject CSS from JS).
    cssCodeSplit: false,
    rollupOptions: {
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
});
