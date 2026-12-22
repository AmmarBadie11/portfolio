// The list of pages for search engines. It rebuilds by itself whenever a project is added from the dashboard.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { link } from '../i18n';

export const GET: APIRoute = async ({ site }) => {
  const projects = (await getCollection('projects', p => !p.data.draft)).sort((a, b) => a.data.order - b.data.order);
  const abs = (p: string) => encodeURI(new URL(p, site).href);
  const urls = ['/', '/work', ...projects.map(p => `/work/${p.id}`)].flatMap(p => {
    const en = abs(p), ar = abs(link(p, 'ar'));
    const alt = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="ar" href="${ar}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`;
    return [en, ar].map(u => `  <url><loc>${u}</loc>${alt}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
