import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ammarbadie.me',
  build: { assets: 'assets', format: 'file' },
  // preview builds load three.js from a CDN instead of bundling it
  vite: process.env.CDN_THREE ? { build: { rollupOptions: { external: ['three'] } } } : {},
});
