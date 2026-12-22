# ammarbadie.me — portfolio

Personal portfolio of Ammar Badie, UI/UX designer & front-end developer.
Built with Astro, plain WebGL, dark style with liquid-glass surfaces.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # production build in dist/
```

## Folders

- `src/pages/[...lang]` — the pages (English at `/`, Arabic at `/ar`)
- `src/components` — page sections
- `src/content/projects` — one file per project (edited from the dashboard)
- `src/data/site.json` — CV files
- `public/images` — all images (WebP)
- `public/buqsha` — the interactive Buqsha app
- `public/admin` — the dashboard, at `/admin`

Every push to `main` is built and published by Cloudflare.
