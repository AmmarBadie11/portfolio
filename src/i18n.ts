// Two languages, one set of pages: English at /, Arabic at /ar.
export type Lang = 'en' | 'ar';
/** clean path: no .html, no trailing slash ("/index.html" -> "/") */
export const cleanPath = (url: URL) => url.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/';
export const langOf = (url: URL): Lang => (/^\/ar(\/|$)/.test(cleanPath(url)) ? 'ar' : 'en');
/** a site path in the given language: link('/work', 'ar') -> /ar/work, link('/#about', 'ar') -> /ar#about */
export const link = (path: string, lang: Lang) => (lang === 'en' ? path : '/ar' + path.replace(/^\/(?=#|$)/, ''));
/** the same page in both languages */
export const twins = (url: URL) => {
  const p = cleanPath(url), en = langOf(url) === 'ar' ? p.replace(/^\/ar/, '') || '/' : p;
  return { en, ar: link(en, 'ar') };
};
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'ar' } }];

export const categories: Record<string, Record<Lang, string>> = {
  'UI UX Design': { en: 'UI UX Design', ar: 'تصميم UI UX' },
  'Web Design': { en: 'Web Design', ar: 'تصميم مواقع' },
};

/** project text in the page's language: every field can have an Arabic twin named field_ar.
    Where the Arabic is missing, the English text shows. */
export function localize(v: any, lang: Lang): any {
  if (Array.isArray(v)) return v.map(x => localize(x, lang));
  if (!v || typeof v !== 'object' || v instanceof Date) return v;
  const out: any = {};
  for (const k of Object.keys(v)) {
    if (k.endsWith('_ar')) continue;
    const a = v[k + '_ar'];
    out[k] = lang === 'ar' && a && a.length ? a : localize(v[k], lang);
  }
  return out;
}

/** a project's type in words; both types become one short phrase */
export const typeLabel = (cats: string[], lang: Lang) =>
  cats.length > 1 ? (lang === 'ar' ? 'تصميم UI UX ومواقع' : 'UI UX & Web Design') : categories[cats[0]][lang];
