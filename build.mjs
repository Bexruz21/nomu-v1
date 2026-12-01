// Builds the three language versions of the site from one template.
//   uz -> index.html, ru -> ru/index.html, en -> en/index.html (+ sitemap.xml)
// Usage: node build.mjs
// Edit texts in src/i18n/*.json and markup in src/template.html, then run this again.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// TODO: replace with the real domain (keep the trailing slash)
const SITE = 'https://example.com/';

const root = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(root, 'src/template.html'), 'utf8');
const LANGS = [
  { code: 'uz', dir: '', base: '' },
  { code: 'ru', dir: 'ru/', base: '../' },
  { code: 'en', dir: 'en/', base: '../' },
];
const dicts = Object.fromEntries(LANGS.map(l => [l.code, JSON.parse(readFileSync(join(root, `src/i18n/${l.code}.json`), 'utf8'))]));

// Every language must have exactly the same keys
const ref = Object.keys(dicts.uz).sort().join();
for (const l of LANGS) {
  const keys = Object.keys(dicts[l.code]);
  const missing = Object.keys(dicts.uz).filter(k => !keys.includes(k));
  const extra = keys.filter(k => !(k in dicts.uz));
  if (missing.length || extra.length) throw new Error(`${l.code}.json: missing [${missing}] extra [${extra}]`);
}
void ref;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = code => SITE + (LANGS.find(l => l.code === code).dir);

for (const l of LANGS) {
  const vars = {
    ...dicts[l.code],
    site: SITE,
    base: l.base,
    lang_upper: l.code.toUpperCase(),
    url: url(l.code),
    url_uz: url('uz'), url_ru: url('ru'), url_en: url('en'),
    href_uz: l.base || './',
    href_ru: `${l.base}ru/`,
    href_en: `${l.base}en/`,
    cur_uz: l.code === 'uz' ? 'aria-current="page" class="is-current"' : '',
    cur_ru: l.code === 'ru' ? 'aria-current="page" class="is-current"' : '',
    cur_en: l.code === 'en' ? 'aria-current="page" class="is-current"' : '',
  };
  const raw = new Set(['cur_uz', 'cur_ru', 'cur_en']);
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown key {{${k}}} (${l.code})`);
    return raw.has(k) ? vars[k] : esc(vars[k]);
  });
  const out = join(root, l.dir, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log('built', out);
}

const today = new Date().toISOString().slice(0, 10);
const alts = LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${url(l.code)}"/>`).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l => `  <url>
    <loc>${url(l.code)}</loc>
    <lastmod>${today}</lastmod>
${alts}
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'sitemap.xml'), sitemap);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log('built sitemap.xml, robots.txt');
