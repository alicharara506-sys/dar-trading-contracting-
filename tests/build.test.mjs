// Runs the production build in a throwaway copy of the repo so the repository itself is never written to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const copy = () => {
  const dir = mkdtempSync(join(tmpdir(), 'dar-build-'));
  for (const f of ['index.html', 'package.json', 'vite.config.js', 'eslint.config.js', 'wrangler.jsonc', 'README.md']) cpSync(join(root, f), join(dir, f));
  for (const d of ['src', 'public', 'tools', 'docs']) cpSync(join(root, d), join(dir, d), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction');
  return dir;
};
const build = (cwd, env) => execFileSync(process.execPath, ['tools/build-locales.mjs'], { cwd, env: { ...process.env, ...env, CI: '' }, stdio: 'pipe' }).toString();
const viteBuild = cwd => execFileSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd, stdio: 'pipe' }).toString();

test('production build writes three localized pages plus robots, llms and sitemap', () => {
  const dir = copy();
  try {
    viteBuild(dir);
    build(dir, { SITE_URL: 'https://dar.example' });
    for (const loc of ['en', 'ar', 'fr']) {
      const f = loc === 'en' ? 'index.html' : `${loc}/index.html`;
      assert.ok(existsSync(join(dir, 'dist', f)), f);
      const html = readFileSync(join(dir, 'dist', f), 'utf8');
      assert.match(html, new RegExp(`<html lang="${loc}" dir="${loc === 'ar' ? 'rtl' : 'ltr'}">`), loc);
      const json = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
      const origin = 'https://dar.example';
      assert.equal(json['@graph'][0].slogan, { en: 'Results First. Payment Follows.', fr: 'Les résultats d’abord. Le paiement ensuite.', ar: 'النتائج أولاً. الدفع لاحقاً.' }[loc]);
      assert.equal(json['@graph'][1].inLanguage, loc);
      assert.match(html, new RegExp(`rel="canonical" href="${origin}${loc === 'en' ? '/' : `/${loc}/`}"`));
      assert.match(html, /rel="alternate" hreflang="x-default" href="https:\/\/dar\.example\/"/);
      assert.equal((html.match(/<link rel="alternate" hreflang="(en|fr|ar|x-default)"/g) || []).length, 4, loc + ' alternates');
      assert.match(html, /property="og:image" content="https:\/\/dar\.example\/og-image\.jpg"/);
      assert.doesNotMatch(html, /<!-- DAR (HEAD|PAGE) -->\s*<!-- \/DAR (HEAD|PAGE) -->/);
    }
    const dist = join(dir, 'dist');
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    for (const loc of ['/', '/ar/', '/fr/']) assert.ok(sitemap.includes(`<loc>https://dar.example${loc}</loc>`), loc);
    assert.equal((sitemap.match(/<url>/g) || []).length, 3);
    assert.match(sitemap, /hreflang="x-default" href="https:\/\/dar\.example\/"/);
    const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
    assert.match(robots, /User-agent: ClaudeBot\nAllow: \//);
    assert.match(robots, /Sitemap: https:\/\/dar\.example\/sitemap\.xml/);
    const llms = readFileSync(join(dist, 'llms.txt'), 'utf8');
    assert.match(llms, /\[EN\]\(https:\/\/dar\.example\/\)/);
    assert.match(llms, /\[AR\]\(https:\/\/dar\.example\/ar\/\)/);
    assert.match(llms, /\[FR\]\(https:\/\/dar\.example\/fr\/\)/);
    assert.ok(existsSync(join(dist, '404.html')));
    assert.ok(existsSync(join(dist, '_headers')));
    assert.ok(existsSync(join(dist, 'og-image.jpg')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('without SITE_URL: build succeeds outside CI and leaves out the domain tags; stops with CI set', () => {
  const dir = copy();
  try {
    viteBuild(dir);
    build(dir, {});
    const html = readFileSync(join(dir, 'dist', 'index.html'), 'utf8');
    assert.doesNotMatch(html, /rel="canonical"/);
    assert.doesNotMatch(html, /hreflang="x-default"/);
    assert.ok(!existsSync(join(dir, 'dist', 'sitemap.xml')));
    assert.doesNotMatch(readFileSync(join(dir, 'dist', 'robots.txt'), 'utf8'), /Sitemap:/);
    assert.throws(() => execFileSync(process.execPath, ['tools/build-locales.mjs'], { cwd: dir, env: { ...process.env, CI: '1' }, stdio: 'pipe' }), /Set SITE_URL/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
