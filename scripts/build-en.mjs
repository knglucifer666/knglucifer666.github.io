/**
 * Génère les pages anglaises (/en/*.html) à partir des pages françaises,
 * via scripts/en-dictionary.json, et ajoute le sélecteur de langue FR/EN.
 * Usage: node scripts/build-en.mjs
 */
import * as cheerio from 'cheerio';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dict = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'en-dictionary.json'), 'utf8'));
const DOMAIN = 'https://knglucifer666.github.io';
const PAGES = ['index.html', 'carte.html', 'evenements.html', 'galerie.html', 'avis.html', 'contact.html', '404.html'];
const PAGE_HREFS = new Set(PAGES.map((p) => '/' + p));
const missing = { texts: new Set(), attrs: new Set(), wa: new Set() };

/* ---------- 1. pages FR : sélecteur de langue + hreflang ---------- */
for (const page of PAGES) {
  const file = path.join(root, page);
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('class="lang-switch"')) {
    html = html.replace(
      /(<div class="nav-right">\s*\n)(\s*)(<button class="theme-toggle")/,
      `$1$2<a class="lang-switch" href="/en/${page}" hreflang="en" lang="en" aria-label="EN — English version">EN</a>\n$2$3`,
    );
  }
  if (page !== '404.html' && !html.includes('rel="alternate"')) {
    const alt =
      `  <link rel="alternate" hreflang="fr" href="${DOMAIN}/${page}" />\n` +
      `  <link rel="alternate" hreflang="en" href="${DOMAIN}/en/${page}" />\n` +
      `  <link rel="alternate" hreflang="x-default" href="${DOMAIN}/${page}" />\n`;
    if (html.includes('<link rel="canonical"')) {
      html = html.replace(/(\s*)(<link rel="canonical")/, `\n${alt}$2`);
    } else {
      html = html.replace('</head>', alt + '</head>');
    }
  }
  fs.writeFileSync(file, html, 'utf8');
}

/* ---------- 2. pages EN ---------- */
function translateTextNodes(node, $) {
  // $(node).contents() sur chaque élément du body
  const visit = (el) => {
    $(el)
      .contents()
      .each((i, child) => {
        if (child.type === 'text') {
          const raw = child.data;
          const t = raw.replace(/\s+/g, ' ').trim();
          if (!t) return;
          if (dict.texts[t] !== undefined) {
            const lead = raw.match(/^\s*/)[0];
            const trail = raw.match(/\s*$/)[0];
            child.data = lead + dict.texts[t] + trail;
          } else if (/[A-Za-zÀ-ÿ]/.test(t)) {
            missing.texts.add(t);
          }
        } else if (
          child.type === 'tag' &&
          child.name !== 'script' &&
          child.name !== 'style' &&
          child.name !== 'template'
        ) {
          visit(child);
        }
      });
  };
  visit($('body')[0]);
}

function translateAttrValue(v) {
  if (!v) return v;
  const norm = v.replace(/\s+/g, ' ').trim();
  if (dict.attrs[norm] !== undefined) return dict.attrs[norm];
  if (/[A-Za-zÀ-ÿ]/.test(norm)) missing.attrs.add(norm);
  return v;
}

function translateHref(h) {
  if (!h) return h;
  if (h.startsWith('https://wa.me/')) {
    try {
      const u = new URL(h);
      const text = u.searchParams.get('text');
      if (text) {
        if (dict.wa[text] !== undefined) u.searchParams.set('text', dict.wa[text]);
        else missing.wa.add(text);
      }
      return u.toString();
    } catch {
      return h;
    }
  }
  if (h === '/') return '/en/index.html';
  if (PAGE_HREFS.has(h)) return '/en' + h;
  return h;
}

fs.mkdirSync(path.join(root, 'en'), { recursive: true });

for (const page of PAGES) {
  const src = fs.readFileSync(path.join(root, page), 'utf8');
  const $ = cheerio.load(src);
  $('html').attr('lang', 'en');
  $('meta[property="og:locale"]').attr('content', 'en_US');

  // <title> et métadescriptions
  const titleText = $('title').text().replace(/\s+/g, ' ').trim();
  if (dict.attrs[titleText] !== undefined) $('title').text(dict.attrs[titleText]);
  else if (/[A-Za-zÀ-ÿ]/.test(titleText)) missing.attrs.add('TITLE:: ' + titleText);

  $('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').each((i, el) => {
    const $el = $(el);
    const v = $el.attr('content');
    if (!v) return;
    const norm = v.replace(/\s+/g, ' ').trim();
    if (dict.attrs[norm] !== undefined) $el.attr('content', dict.attrs[norm]);
    else if (/[A-Za-zÀ-ÿ]/.test(norm)) missing.attrs.add(norm);
  });

  // attributs visibles
  $('body [alt], body [aria-label], body [placeholder], body [title], body [data-title]').each((i, el) => {
    const $el = $(el);
    for (const a of ['alt', 'aria-label', 'placeholder', 'title', 'data-title']) {
      const v = $el.attr(a);
      if (v === undefined) continue;
      const t = translateAttrValue(v);
      if (t !== v) $el.attr(a, t);
    }
  });

  translateTextNodes($('body')[0], $);

  // liens internes, WhatsApp, canonical
  $('a[href]').each((i, el) => {
    const $el = $(el);
    const href = $el.attr('href');
    const nh = translateHref(href);
    if (nh !== href) $el.attr('href', nh);
  });
  $('link[rel="canonical"]').each((i, el) => {
    const $el = $(el);
    const href = $el.attr('href');
    if (href && href.startsWith(DOMAIN + '/')) {
      $el.attr('href', href.replace(DOMAIN + '/', DOMAIN + '/en/'));
    }
  });
  // le sélecteur de langue pointe vers la version FR
  $('.lang-switch')
    .attr('href', '/' + page)
    .attr('hreflang', 'fr')
    .attr('lang', 'fr')
    .attr('aria-label', 'FR — Version française')
    .text('FR');

  fs.writeFileSync(path.join(root, 'en', page), $.html(), 'utf8');
  console.log('en/' + page);
}

console.log('\n--- chaînes manquantes ---');
for (const k of Object.keys(missing)) {
  if (missing[k].size) {
    console.log(k, missing[k].size);
    for (const s of missing[k]) console.log('  ', JSON.stringify(s));
  }
}
if (!Object.values(missing).some((s) => s.size)) console.log('aucune');
