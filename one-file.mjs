// After the build: every page carries its own scripts inside it, as one piece.
// A phone on a weak connection (or a visitor arriving while a new version goes live) can then never
// get the page without its scripts, which used to leave the glass and motion missing until a refresh.
import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

export default () => ({
  name: 'one-file',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir), assets = join(root, 'assets');
      const pages = (await readdir(root, { recursive: true })).filter(f => f.endsWith('.html') && !/^(admin|buqsha)[\\/]/.test(f));
      const done = new Map(); let n = 0;
      for (const p of pages) {
        const file = join(root, p); let html = await readFile(file, 'utf8');
        const parts = [], temps = [];
        html = html.replace(/<script type="module"([^>]*)>([\s\S]*?)<\/script>/g, (_, attr, code) => {
          const src = attr.match(/src="([^"]+)"/); parts.push(src ? { src: src[1] } : { code }); return '';
        });
        if (!parts.length) continue;
        const key = JSON.stringify(parts);
        if (!done.has(key)) {
          let entry = '';
          for (const s of parts) {
            if (s.src) entry += `import ${JSON.stringify('./' + relative(assets, join(root, s.src)).replace(/\\/g, '/'))};\n`;
            else { const t = `_inline${n++}.js`; await writeFile(join(assets, t), s.code); temps.push(t); entry += `import "./${t}";\n`; }
          }
          const out = await build({ stdin: { contents: entry, resolveDir: assets, loader: 'js' }, bundle: true, minify: true, format: 'iife', target: 'es2022', charset: 'utf8', write: false, logLevel: 'error',
            plugins: [{ name: 'root', setup(b) { b.onResolve({ filter: /^\/assets\// }, a => ({ path: join(root, a.path) })); } }] });
          done.set(key, out.outputFiles[0].text.trim());
          for (const t of temps) await rm(join(assets, t));
        }
        html = html.replace('</body>', () => `<script type="module">${done.get(key)}</script></body>`);
        await writeFile(file, html);
      }
      for (const f of await readdir(assets).catch(() => [])) if (f.endsWith('.js')) await rm(join(assets, f));
      console.log(`one-file: ${pages.length} pages carry their scripts`);
    },
  },
});
