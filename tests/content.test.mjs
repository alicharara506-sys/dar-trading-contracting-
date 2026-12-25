import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { renderProjectsHead, renderProjectsPage } from '../src/page.js';
import { company, content, locales, waLink } from '../src/content.js';
import { copy, projects, promises, projectsPath, localeFromPath, stages } from '../src/data.js';

const publicPath = p => new URL('../public' + p, import.meta.url);

test('project slugs are unique and every image file exists (full and -sm)', () => {
  const slugs = projects.map(p => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, 'duplicate project slug');
  for (const p of projects) {
    assert.ok(existsSync(publicPath(p.image.src)), `${p.slug} missing ${p.image.src}`);
    assert.ok(existsSync(publicPath(p.image.sm)), `${p.slug} missing ${p.image.sm}`);
    assert.ok(p.image.src.endsWith('.webp') && p.image.sm.endsWith('-sm.webp'), p.slug);
  }
  const ids = [...projects.map(p => p.slug), ...promises.map(p => p.slug)];
  assert.equal(new Set(ids).size, ids.length, 'project/promise slug collision');
});

test('every copy key the page and gallery use exists in all three languages', () => {
  const src = readText('../src/page.js') + readText('../src/gallery.js');
  const used = new Set([...src.matchAll(/\bc\.([a-zA-Z0-9_]+)/g)].map(m => m[1]));
  assert.ok(used.size > 15);
  for (const l of locales) for (const k of used) assert.ok(k in copy[l], `${l} missing copy.${k}`);
});

test('every language has the same copy, stage and about-us keys, all filled', () => {
  const keys = o => Object.keys(o).sort().join(',');
  for (const l of locales) {
    assert.equal(keys(copy[l]), keys(copy.en), l + ' copy keys');
    assert.equal(keys(copy[l].views), keys(copy.en.views), l + ' views keys');
    assert.equal(keys(copy[l].foot), keys(copy.en.foot), l + ' foot keys');
    assert.ok(copy[l].foot.languages.trim(), l + ' foot.languages');
    assert.equal(keys(copy[l].kinds), keys(copy.en.kinds), l + ' kinds keys');
    assert.equal(stages[l].length, stages.en.length, l + ' stages count');
    assert.equal(keys(content[l]), keys(content.en), l + ' content keys');
    assert.equal(content[l].trades.length, content.en.trades.length, l + ' trades');
    assert.equal(content[l].values.length, content.en.values.length, l + ' values');
    assert.equal(copy[l].introTitle.length, 2, l + ' intro title lines');
    assert.equal(copy[l].endTitle.length, 2, l + ' end title lines');
    assert.ok(copy[l].whatsapp.includes('{name}'), l + ' whatsapp placeholder');
  }
  for (const p of projects) for (const l of locales) for (const k of ['name', 'line', 'alt']) assert.ok(p[k][l].trim(), `${p.slug} ${k} ${l}`);
  for (const l of locales) for (const [h, b] of stages[l]) assert.ok(h.trim() && b.trim(), l + ' stage');
  assert.equal(copy.en.kind1, undefined, 'kind1 must not duplicate kinds');
});

test('locale detection handles query strings and fragments without false matches', () => {
  for (const [p, want] of [['/', 'en'], ['/ar', 'ar'], ['/ar/', 'ar'], ['/ar?debug', 'ar'], ['/ar/?debug', 'ar'], ['/fr', 'fr'], ['/fr/', 'fr'], ['/fr?debug', 'fr'], ['/fr/?debug', 'fr'], ['/area/', 'en'], ['/arabc', 'en'], ['/AR/', 'en'], ['/fr#x', 'fr'], ['/projects/ar', 'en']]) {
    assert.equal(localeFromPath(p), want, p);
  }
});

test('WhatsApp links come from one source of truth and encode the message', () => {
  assert.match(company.whatsapp, /^\d+$/);
  assert.equal(waLink(), `https://wa.me/${company.whatsapp}`);
  const msg = copy.fr.whatsapp.replace('{name}', 'Cuisine avec îlot');
  assert.equal(waLink(msg), `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(msg)}`);
  for (const l of locales) {
    const html = renderProjectsPage(l);
    const links = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m => m[1]);
    assert.ok(links.length >= 3, l + ' has wa.me links');
    for (const href of links) assert.ok(href.startsWith(`https://wa.me/${company.whatsapp}`), `${l} ${href}`);
    assert.ok(links.every(h => !/%20/.test(h) || h.includes('?text=')), l + ' encoded text');
  }
  assert.ok(renderProjectsPage('fr').includes(encodeURIComponent(copy.fr.whatsappGeneral)));
});

test('each language gets its own html lang/dir, localized JSON-LD, canonical and alternates', () => {
  const origin = 'https://example.com';
  for (const l of locales) {
    const html = renderProjectsHead(l, origin) + renderProjectsPage(l);
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    const [business, page] = json['@graph'];
    assert.equal(business.slogan, copy[l].endBody, l + ' slogan');
    assert.equal(page.inLanguage, l);
    assert.equal(page.name, copy[l].title);
    assert.equal(page.mainEntity.itemListElement.length, projects.length);
    assert.equal(page.url, `${origin}${projectsPath(l)}`);
    assert.match(html, new RegExp(`rel="canonical" href="${origin}${projectsPath(l)}"`));
    assert.match(html, /hreflang="x-default" href="https:\/\/example\.com\/"/);
    assert.match(html, new RegExp(`property="og:locale" content="${({ en: 'en_US', fr: 'fr_FR', ar: 'ar_LB' })[l]}"`));
    assert.ok(html.includes(`<a href="${projectsPath(l)}" lang="${l}" hreflang="${l}" aria-current="page">`), l + ' aria-current nav');
    const others = locales.filter(o => o !== l);
    for (const o of others) assert.ok(html.includes(`<a href="${projectsPath(o)}" lang="${o}" hreflang="${o}">`), `${l} link to ${o}`);
  }
  // dir is set by renderHtml in vite.config.js / build-locales; the built pages are checked in the build test.
});

test('About counter is LTR in every language so Arabic reads 01 / 07', () => {
  for (const l of locales) {
    const html = renderProjectsPage(l);
    assert.match(html, /<p class="pj-about__n" dir="ltr"[^>]*><span>01<\/span> \/ 07<\/p>/, l);
  }
});

test('views are a labelled button group; project detail is a labelled dialog', () => {
  for (const l of locales) {
    const html = renderProjectsPage(l);
    assert.match(html, /<div class="pj-views" role="group" aria-label="[^"]+" hidden>/);
    assert.equal((html.match(/aria-pressed="(true|false)"/g) || []).length, 3);
    assert.doesNotMatch(html, /role="tab"/);
    assert.match(html, /<div class="pj-detail" role="dialog" aria-modal="true" aria-labelledby="pj-detail-name" hidden>/);
    assert.match(html, /<h2 class="pj-detail__name" id="pj-detail-name"><\/h2>/);
    assert.equal((html.match(/id="pj-detail-name"/g) || []).length, 1);
  }
});

test('assistive technology reaches the gallery canvas and every language nav has its own label', () => {
  for (const l of locales) {
    const html = renderProjectsPage(l);
    // the stage must not be aria-hidden: the canvas inside it is the keyboard route to the projects
    assert.match(html, /<div class="pj-stage"><\/div>/, l + ' stage is not hidden from assistive technology');
    assert.doesNotMatch(html, /class="pj-stage"[^>]*aria-hidden/);
    // the header and each footer carry a differently named language navigation (landmark-unique)
    const labels = [...html.matchAll(/<nav[^>]*aria-label="([^"]+)"/g)].map(m => m[1]);
    assert.equal(labels.length, 4, l + ' language navs (header + 3 footers)');
    assert.equal(new Set(labels).size, 2, l + ' header label and footer label differ: ' + JSON.stringify(labels));
    assert.equal(labels.filter(x => x === labels[0]).length, 1, l + ' header language label is unique');
  }
});

test('every local href, src and srcset path exists in public/', () => {
  const html = locales.map(l => renderProjectsHead(l, '') + renderProjectsPage(l)).join('');
  const local = new Set([
    ...[...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map(m => m[1]),
    ...[...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(',').map(s => s.trim().split(' ')[0])),
  ]);
  for (const p of local) {
    if (p.endsWith('/')) continue; // page routes (/fr/, /ar/), not files
    assert.ok(existsSync(publicPath(p)), 'missing asset: ' + p);
  }
  for (const asset of ['/brand/dar-logo.png', '/og-image.jpg', '/dar-icon.svg', '/404.html']) assert.ok(existsSync(publicPath(asset)), asset);
});

test('404 page keeps noindex and offers all three languages and links', () => {
  const html = readText('../public/404.html');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /Page not found/);
  assert.match(html, /Page introuvable/);
  assert.match(html, /الصفحة غير موجودة/);
  for (const href of ['href="/"', 'href="/fr/"', 'href="/ar/"']) assert.ok(html.includes(href), href);
  assert.ok(/b\.dir = 'rtl'/.test(html) && /documentElement\.dir = 'rtl'/.test(html), 'Arabic sets RTL on body and html');
});

function readText(rel) { return readFileSync(new URL(rel, import.meta.url), 'utf8'); }
