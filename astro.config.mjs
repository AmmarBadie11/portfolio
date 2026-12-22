import { defineConfig } from 'astro/config';
import oneFile from './one-file.mjs';

export default defineConfig({
  site: 'https://ammarbadie.me',
  // styles and scripts travel inside each page, so nothing can go missing on a weak connection
  build: { assets: 'assets', format: 'file', inlineStylesheets: 'always' },
  integrations: [oneFile()],
  // preview builds load three.js from a CDN instead of bundling it
  vite: process.env.CDN_THREE ? { build: { rollupOptions: { external: ['three'] } } } : {},
});
