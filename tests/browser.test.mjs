// Optional browser regression checks. They run only when Playwright (playwright-core) and Chrome are available:
//   npm i -D playwright-core   (or set PW_PATH to an installed playwright-core) and CHROME_PATH if Chrome is not in the default place.
// The tests start the built preview on a free port; a missing build or tool makes them skip, never fail.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, cpSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
let chromium = null;
for (const id of ['playwright-core', process.env.PW_PATH].filter(Boolean)) {
  try { chromium = require(id).chromium; break; } catch { /* not installed */ }
}
const chromePath = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => existsSync(p));
const skip = !chromium || !chromePath;
const PORT = 3299, BASE = `http://localhost:${PORT}`;

let dir = null, server = null, browser = null;

before(async () => {
  if (skip) return;
  dir = mkdtempSync(join(tmpdir(), 'dar-browser-'));
  for (const f of ['index.html', 'package.json', 'vite.config.js']) cpSync(join(root, f), join(dir, f));
  for (const d of ['src', 'public', 'tools']) cpSync(join(root, d), join(dir, d), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction');
  execFileSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: dir, stdio: 'pipe' });
  execFileSync(process.execPath, ['tools/build-locales.mjs'], { cwd: dir, env: { ...process.env, CI: '' }, stdio: 'pipe' });
  server = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'], { cwd: dir, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(BASE + '/', { method: 'HEAD' })).ok) break; } catch { /* starting */ }
    await new Promise(r => setTimeout(r, 200));
  }
  browser = await chromium.launch({ executablePath: chromePath, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
});
after(async () => {
  await browser?.close();
  server?.kill();
  if (dir) {
    await new Promise(r => setTimeout(r, 800)); // let Windows release the preview process's file handles
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* a leftover temp folder is harmless */ }
  }
});

const open = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return { ctx, page, errors };
};
const enter = async page => {
  await page.goto(BASE + '/?debug', { waitUntil: 'load' });
  await page.waitForSelector('.pj-enter:not([hidden])', { timeout: 30000 });
  await page.evaluate(() => { const d = document.querySelector('.pj-debug'); if (d) d.style.display = 'none'; });
  await page.click('.pj-enter');
  await page.waitForTimeout(1800);
};

test('gallery: keyboard reaches the canvas, arrows move the cursor, Enter/Space open, Esc closes and restores focus', { skip }, async () => {
  const { ctx, page, errors } = await open();
  try {
    await enter(page);
    await page.evaluate(() => { document.activeElement?.blur(); });
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'CANVAS');
    const before = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1300);
    const after = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    assert.notEqual(before, after, 'arrow changes the announced card');
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false);
    assert.match(await page.evaluate(() => location.hash), /^#[a-z-]+$/);
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), true);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'CANVAS', 'focus returns to the gallery');
    await page.keyboard.press('Space'); await page.waitForTimeout(800);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false, 'Space opens');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('gallery: the clipped static list takes no keyboard focus but stays readable by screen readers', { skip }, async () => {
  const { ctx, page } = await open();
  try {
    await enter(page);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-list').inert), false);
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('.pj-list a[href], .pj-list button')].every(el => el.tabIndex === -1)), true);
    await page.evaluate(() => { document.activeElement?.blur(); });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement.closest('.pj-list')), false, 'stop ' + i + ' in hidden list');
    }
    const cdp = await ctx.newCDPSession(page);
    const tree = await cdp.send('Accessibility.getFullAXTree');
    const names = tree.nodes.filter(n => !n.ignored && n.name?.value).map(n => n.name.value);
    assert.ok(names.some(t => t.includes('Plans checked on site')), 'project text stays in the accessibility tree');
    assert.ok(names.some(t => t.includes('+961 79 004 108')), 'contact stays in the accessibility tree');
  } finally { await ctx.close(); }
});

test('gallery: first load fetches -sm images only and under 2.3 MB; opening a card adds one full image', { skip }, async () => {
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  try {
    const n = { total: 0, full: 0, sm: 0, reqs: 0 }; const seen = [];
    page.on('response', r => { const len = Number(r.headers()['content-length'] || 0); n.total += len; const u = r.url(); if (u.includes('/projects/')) { seen.push(u.split('/').pop()); n.reqs++; if (u.endsWith('-sm.webp')) n.sm += len; else n.full += len; } });
    await page.goto(BASE + '/?debug', { waitUntil: 'load' });
    await page.waitForSelector('.pj-enter:not([hidden])', { timeout: 30000 });
    await page.evaluate(() => { const d = document.querySelector('.pj-debug'); if (d) d.style.display = 'none'; });
    await page.click('.pj-enter'); await page.waitForTimeout(2000);
    assert.equal(n.full, 0, 'no full-size image in the first load');
    assert.equal(seen.length, 22, 'one image request per project');
    assert.ok(seen.every(f => f.endsWith('-sm.webp')), 'only -sm images: ' + JSON.stringify(seen));
    assert.ok(n.total / 1024 < 2350, `first load ${Math.round(n.total / 1024)} KB`); // measured ~2,177 KB total, 2,097 KB of it project images
    const before = n.reqs;
    await page.evaluate(() => { document.querySelector('.pj-stage canvas').focus(); });
    await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
    assert.equal(n.reqs, before + 1, 'opening a card fetches exactly its full image');
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false);
  } finally { await ctx.close(); }
});

test('reduced motion: static intro, idle dial, instant view switches, manual end screen', { skip }, async () => {
  const { ctx, page, errors } = await open({ reducedMotion: 'reduce' });
  try {
    await page.goto(BASE + '/?debug', { waitUntil: 'load' });
    await page.waitForSelector('.pj-enter:not([hidden])', { timeout: 30000 });
    await page.evaluate(() => { const d = document.querySelector('.pj-debug'); if (d) d.style.display = 'none'; });
    await page.waitForTimeout(2600); // let the one-off intro reveal finish; after it nothing may move
    const a = await page.screenshot(); await page.waitForTimeout(1200); const b = await page.screenshot();
    assert.equal(Buffer.compare(a, b), 0, 'intro does not move');
    await page.click('.pj-enter'); await page.waitForTimeout(700);
    const d1 = await page.textContent('.pj-dial__deg'); await page.waitForTimeout(1800);
    assert.equal(await page.textContent('.pj-dial__deg'), d1, 'dial does not advance on a timer');
    await page.click('.pj-views button[data-view="about"]'); await page.waitForTimeout(100);
    const c1 = await page.evaluate(() => window.__pjCards()); await page.waitForTimeout(500);
    assert.equal(JSON.stringify(c1), JSON.stringify(await page.evaluate(() => window.__pjCards())), 'view change is instant');
    await page.click('.pj-dial'); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-end').hidden), false, 'dial opens the closing screen');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('no WebGL: static list stays, the gallery chunk is never loaded and there are no console errors', { skip }, async () => {
  const { ctx, page, errors } = await open();
  try {
    const assets = [];
    page.on('request', r => { if (r.url().includes('/assets/')) assets.push(r.url().split('/').pop()); });
    await page.addInitScript(() => { const orig = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/i.test(String(t)) ? null : orig.call(this, t, ...a); }; });
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    assert.equal(assets.some(a => a.startsWith('gallery-')), false, 'gallery chunk not requested');
    assert.equal(await page.evaluate(() => document.querySelectorAll('.pj-item').length), 22);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-list').inert), false);
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('.pj-list a[href], .pj-list button')].every(el => el.tabIndex >= 0)), true, 'list links stay focusable without the gallery');
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('navigation: keyboard-open, close, Forward and rapid back/forward keep URL, panel and view in sync', { skip }, async () => {
  const { ctx, page, errors } = await open();
  try {
    await enter(page);
    await page.evaluate(() => { document.querySelector('.pj-stage canvas').focus(); });
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    const hash = await page.evaluate(() => location.hash);
    assert.ok(hash.length > 1);
    await page.click('.pj-close'); await page.waitForTimeout(80);
    await page.goForward(); await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false, 'panel stays open after close + Forward');
    assert.equal(await page.evaluate(() => location.hash), hash);
    await page.goBack(); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), true);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-list').inert), false, 'list is no longer inert after closing');
    await page.goForward(); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false);
    // while the modal dialog is open the page behind it is inert and Tab stays inside the dialog
    assert.equal(await page.evaluate(() => document.querySelector('.pj-list').inert), true, 'list inert while the dialog is open');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement.closest('.pj-detail')), true, 'Tab stays in the dialog');
    }
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});

test('mobile: close button is at least 44px tall and nothing overflows sideways', { skip }, async () => {
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  try {
    await page.goto(BASE + '/#kitchen', { waitUntil: 'load' });
    await page.waitForSelector('.pj-detail.on', { timeout: 30000 });
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => { const b = document.querySelector('.pj-close').getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), document.documentElement.scrollWidth, innerWidth]; });
    assert.ok(r[1] >= 44, 'close height ' + r[1]);
    assert.ok(r[2] <= r[3], 'no horizontal overflow');
  } finally { await ctx.close(); }
});

test('gallery: the canvas is in the accessibility tree, cards are announced, arrow keys land on the card under the cursor', { skip }, async () => {
  const { ctx, page } = await open();
  try {
    await enter(page);
    const cdp = await ctx.newCDPSession(page);
    const tree = await cdp.send('Accessibility.getFullAXTree');
    assert.ok(tree.nodes.some(n => !n.ignored && n.role?.value === 'image' && (n.name?.value || '').includes('Projects gallery')), 'canvas is exposed to assistive technology');
    // the stage is no longer aria-hidden, so the canvas can be reached by assistive technology and keyboard
    assert.equal(await page.evaluate(() => document.querySelector('.pj-stage').getAttribute('aria-hidden')), null);
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'CANVAS');
    const seen = [];
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
      await page.keyboard.press(key); await page.waitForTimeout(1300);
      const s = await page.evaluate(() => {
        const label = document.activeElement.getAttribute('aria-label');
        const cards = window.__pjCards();
        return { label, cards, live: document.querySelector('.pj-sr[aria-live]')?.textContent || '' };
      });
      seen.push(s.label);
      // the label names a card and the live region carries the same announcement for screen readers
      assert.match(s.label, /Projects gallery\. /);
      assert.equal(s.live, s.label);
      const near = s.cards.filter(c => Math.abs(c.x) < 60 && Math.abs(c.y) < 60);
      assert.ok(near.length >= 1, key + ': a card is at the centre of the screen; ' + JSON.stringify(s.cards.slice(0, 3)));
    }
    assert.equal(new Set(seen).size, seen.length, 'each arrow moves to a different card: ' + JSON.stringify(seen));
    // the card named in the label is the card that opens
    const label = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    const opened = await page.evaluate(() => ({ name: document.querySelector('.pj-detail__name').textContent, line: document.querySelector('.pj-detail__line').textContent }));
    assert.ok(label.includes(opened.name), 'label names the opened card: ' + opened.name + ' in ' + label);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-detail').hidden), false);
  } finally { await ctx.close(); }
});

test('gallery: a lost WebGL context is held and the canvas recovers after restore', { skip }, async () => {
  const { ctx, page, errors } = await open();
  try {
    await enter(page);
    assert.equal(await page.evaluate(() => document.querySelector('.pj-stage canvas').width > 0), true);
    await page.evaluate(() => {
      const canvas = document.querySelector('.pj-stage canvas');
      const ext = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context') || canvas.getContext('webgl')?.getExtension('WEBGL_lose_context');
      window.__lose = ext;
      ext?.loseContext();
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.__lose?.restoreContext());
    await page.waitForTimeout(1200);
    // the gallery keeps running: a view change still works and there is no page error
    await page.click('.pj-views button[data-view="about"]'); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('.pj').dataset.view), 'about');
    assert.equal(await page.evaluate(() => document.querySelector('.pj-stage canvas').isConnected), true);
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
});
