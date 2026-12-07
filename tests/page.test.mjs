import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderProjectsHead, renderProjectsPage } from '../src/page.js';
import { locales } from '../src/content.js';
import { projects, kinds, projectsPath, localeFromPath } from '../src/data.js';

test('every project has an image, a kind and copy in all three languages', () => {
  assert.equal(projects.length, 22);
  for (const p of projects) {
    assert.ok(kinds.includes(p.kind), p.slug);
    assert.match(p.image.src, /^\/projects\/.+\.webp$/);
    for (const l of locales) for (const key of ['name', 'line', 'alt']) assert.ok(p[key][l], `${p.slug} ${key} ${l}`);
  }
});

test('each language renders the full page with no links to the old main site', () => {
  for (const l of locales) {
    const html = renderProjectsHead(l, 'https://example.com') + renderProjectsPage(l);
    assert.equal((html.match(/class="pj-item"/g) || []).length, projects.length, l);
    assert.equal((html.match(/class="pj-foot"/g) || []).length, 3, l + ': footer on end screen, detail and list');
    assert.doesNotMatch(html, /href="\/(fr\/|ar\/)?(#|projects)/, l);
    assert.match(html, new RegExp(`rel="canonical" href="https://example.com${projectsPath(l)}"`));
    for (const a of [...locales, 'x-default']) assert.match(html, new RegExp(`hreflang="${a}"`), l + ' hreflang ' + a);
    assert.match(html, /property="og:image" content="https:\/\/example.com\/og-image.jpg"/);
    JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, l + ': duplicate ids');
  }
});

test('language comes from the path', () => {
  assert.equal(localeFromPath('/'), 'en');
  assert.equal(localeFromPath('/fr/'), 'fr');
  assert.equal(localeFromPath('/ar'), 'ar');
  assert.equal(localeFromPath('/area/'), 'en');
});
