// Projects gallery (WebGL). Photo cards of the work DAR does float on the page:
//  - intro: a slow swirl of small cards on black, then "Enter"
//  - By visuals: an endless grid you drag in any direction; cards bend with the speed
//  - About us: the cards turn on a 3D ring around the DAR mark while DAR's profile scrolls beside it
//  - By stage: rows of cards between big stage numbers, sliding in opposite directions
//  - every change of view passes through the swirl
//  - a card opens into a detail page (stages checked before they are paid)
//  - the DAR mark at the bottom turns 0° → 180° as the visitor explores; at 180° the closing screen
// The full list is also in the HTML (.pj-list) for search engines, screen readers and fallbacks.
import {
  CanvasTexture, Color, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene,
  ShaderMaterial, Vector2, WebGLRenderer,
} from 'three';
import { copy, kinds, projects as projectList, promises } from './data.js';
import { waLink } from './content.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mod = (a, n) => ((a % n) + n) % n;

const COPIES = 3, COLS = 6;
const KEYS = ['x', 'y', 'z', 'rz', 'ry', 's', 'a'];

const vertex = `
  uniform float uBendX; uniform float uBendY;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += p.x * p.x * uBendX + p.y * p.y * uBendY;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const fragment = `
  uniform sampler2D uMap; uniform float uAlpha; uniform float uReady;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    vec3 paper = vec3(0.949, 0.937, 0.914);
    vec3 col = mix(paper, t.rgb, uReady);
    gl_FragColor = vec4(col, t.a * uAlpha);
  }`;

function labelCanvas(text, unit) {
  const canvas = document.createElement('canvas');
  canvas.width = 720; canvas.height = 300;
  const g = canvas.getContext('2d');
  g.fillStyle = '#111111';
  g.textBaseline = 'alphabetic';
  g.font = '900 210px "Arial Black", "Inter Variable", Arial, sans-serif';
  const w = g.measureText(text).width;
  const uw = (g.font = '600 46px "Courier New", monospace', g.measureText(unit).width);
  const x = (canvas.width - w - uw - 18) / 2;
  g.font = '900 210px "Arial Black", "Inter Variable", Arial, sans-serif';
  g.fillText(text, x, 230);
  g.font = '600 46px "Courier New", monospace';
  g.fillStyle = '#555555';
  g.fillText(unit, x + w + 18, 100);
  return canvas;
}

// Every card in the gallery: the work cards with a promise after every two or three of them.
// Promises have kind 'promise', a title as name and their text as line.
/** @type {any[]} */
const projects = [];
{
  const after = [1, 3, 6, 8, 11, 13]; // a promise follows card 2, 4, 7, 9, 12 and 14
  projectList.forEach((pr, i) => {
    projects.push({ ...pr, n: i + 1 });
    const k = after.indexOf(i);
    if (k >= 0 && promises[k]) projects.push({ slug: promises[k].slug, kind: 'promise', name: promises[k].title, line: promises[k].body, n: k + 1 });
  });
  promises.slice(projects.filter(e => e.kind === 'promise').length).forEach((pr, k, rest) => projects.push({ slug: pr.slug, kind: 'promise', name: pr.title, line: pr.body, n: promises.length - rest.length + k + 1 }));
}

/** A promise card: brand orange, the mark in white and black, the promise in big white type. */
function promiseCanvas(text, n, label, rtl) {
  const canvas = document.createElement('canvas');
  canvas.width = 800; canvas.height = 1000;
  const g = canvas.getContext('2d');
  g.fillStyle = '#d94f1e'; g.fillRect(0, 0, 800, 1000);
  g.strokeStyle = 'rgba(255, 255, 255, .35)'; g.lineWidth = 2; g.strokeRect(24, 24, 752, 952);
  // the DAR mark, white on orange, at the Visual Identity's own size: line 7×130, ring Ø32 with a 4 stroke,
  // 12 gap, ring top 6 below the line top. The circle always stays left of the line, also in Arabic.
  const mx = rtl ? 720 - 51 : 80, my = 70;
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(mx + 16, my + 22, 14, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(mx + 44, my, 7, 130);
  // the promise, wrapped and as large as fits
  const font = size => `900 ${size}px ${rtl ? '"Cairo Variable", Arial, sans-serif' : '"Arial Black", "Inter Variable", Arial, sans-serif'}`;
  g.direction = rtl ? 'rtl' : 'ltr';
  g.textAlign = rtl ? 'right' : 'left';
  g.fillStyle = '#ffffff';
  const x = rtl ? 720 : 80, maxW = 640;
  let size = 92, lines = [];
  for (; size > 40; size -= 4) {
    g.font = font(size);
    lines = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const test = cur ? cur + ' ' + word : word;
      if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = word; } else cur = test;
    }
    lines.push(cur);
    if (lines.length * size * 1.12 < 560 && lines.every(l => g.measureText(l).width <= maxW)) break;
  }
  const lh = size * (rtl ? 1.45 : 1.08);
  let y = 300 + size;
  for (const l of lines) { g.fillText(l, x, y); y += lh; }
  // footer: label and number
  g.fillStyle = '#111111';
  g.font = rtl ? '600 34px "Cairo Variable", Arial, sans-serif' : '700 28px "Courier New", monospace';
  g.fillText(rtl ? label + ' ' + n : (label + ' ' + String(n).padStart(2, '0')).toUpperCase(), x, 920);
  return canvas;
}

/** A plain paper card used when a photo fails to load, so the grid keeps its shape. */
function placeholderCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 800;
  const g = canvas.getContext('2d');
  g.fillStyle = '#e6e2da'; g.fillRect(0, 0, 640, 800);
  g.strokeStyle = '#d9d5cd'; g.lineWidth = 4; g.strokeRect(24, 24, 592, 752);
  return canvas;
}

/** A photo card: the image cropped to the card (4:5). */
function photoCanvas(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = Math.round(img.naturalWidth * 1.25);
      const g = canvas.getContext('2d');
      const sh = Math.min(img.naturalHeight, canvas.height);
      g.drawImage(img, 0, (img.naturalHeight - sh) / 2, img.naturalWidth, sh, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/** @param {HTMLElement} root */
export function mountProjects(root) {
  const html = document.documentElement;
  const locale = /** @type {'en'|'fr'|'ar'} */ (root.dataset.locale || 'en');
  const c = copy[locale];
  const rtl = locale === 'ar';
  let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { calm = e.matches; });
  const debug = new URLSearchParams(location.search).has('debug');
  const report = (why) => {
    if (!debug) return;
    const box = document.createElement('pre');
    box.className = 'pj-debug';
    box.textContent = [why, 'reduced motion: ' + calm, 'screen: ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, navigator.userAgent].join('\n');
    document.body.append(box);
  };

  const $ = s => /** @type {HTMLElement} */ (root.querySelector(s));
  const stage = $('.pj-stage');
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (error) {
    report('WebGL failed: ' + (error && error.message));
    return false; // no WebGL: the static list stays
  }
  report('gallery running' + (calm ? ' (calm motion)' : ''));
  // test hook (only with ?debug): positions of the visible cards, for smoothness checks
  if (debug) /** @type {any} */ (window).__pjCards = () => items.filter(it => it.mesh.visible && it.cur.a > .5).map(it => ({ id: it.p + ':' + it.copy, x: +it.cur.x.toFixed(2), y: +it.cur.y.toFixed(2) }));
  const canvas = renderer.domElement;
  // WebGL context lost (GPU reset, phone switching apps, too many contexts): hold the frame, then rebuild.
  // three.js re-creates its textures on restore; the ShaderMaterial flags are applied again because they live on the material.
  const styleMaterial = material => { material.transparent = true; material.depthWrite = false; material.depthTest = false; material.needsUpdate = true; };
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { for (const it of [...items, ...labels]) styleMaterial(it.mesh.material); });
  const coarse = matchMedia('(pointer: coarse)').matches;
  html.classList.add('pj-gl');
  // the clipped static list stays readable by screen readers (projects, stages, contact) but must not take
  // keyboard focus while the gallery runs: no `inert` (it would hide the list from assistive technology too)
  for (const el of root.querySelectorAll('.pj-list a[href], .pj-list button, .pj-list [tabindex]')) el.tabIndex = -1;
  // (main.js already removed the clipped list's image sources before fetching this chunk; remove again in case
  //  the module is mounted some other way)
  for (const img of root.querySelectorAll('.pj-list img')) { img.removeAttribute('srcset'); img.removeAttribute('src'); }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); // phones are ~2.6x: 2x keeps photos sharp without overloading the GPU
  stage.append(renderer.domElement);

  const scene = new Scene();
  const bg = new Color('#111111');
  const BEIGE = new Color('#f2efe9'), BLACK = new Color('#111111'); // DAR palette: black intro, beige gallery
  scene.background = bg;
  const camera = new PerspectiveCamera(40, 1, 10, 8000);
  const geometry = new PlaneGeometry(1, 1.25, 14, 16);
  const labelGeometry = new PlaneGeometry(1, 300 / 720, 1, 1);

  // ---------- view state ----------
  let vw = innerWidth, vh = innerHeight, phone = vw < 760;
  let cardW = 200, cardH = 250, cellW = 300, cellH = 330;
  let view = 'intro', prevView = 'visuals';
  // Input moves the target (tx, ty, t); the drawn value glides to it at a steady rate each frame,
  // the way smooth-scroll libraries do. Speed (vx, vy, v) is measured from the drawn value.
  const grid = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  const list = { s: 0, t: 0, v: 0, target: null };
  const rows = { x: 0, tx: 0, v: 0 };
  let lastInput = 0;
  const GLIDE = .085; // share of the remaining distance covered per 60 fps frame
  let time = 0, last = performance.now();
  let entered = false;
  let detail = null; // { p, item }
  let detailScroll = 0;

  // ---------- items ----------
  const rand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  /** @type {any[]} */
  const items = [];
  const rowsCount = Math.ceil((projects.length * COPIES) / COLS);
  const seen = new Map();
  for (let r = 0; r < rowsCount; r++) {
    for (let col = 0; col < COLS; col++) {
      const p = (r * COLS + ((col + Math.floor(r / 2) * 2) % COLS)) % projects.length;
      const copyN = seen.get(p) || 0; seen.set(p, copyN + 1);
      const material = new ShaderMaterial({
        uniforms: { uMap: { value: null }, uAlpha: { value: 0 }, uBendX: { value: 0 }, uBendY: { value: 0 }, uReady: { value: 0 } },
        vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false,
      });
      const mesh = new Mesh(geometry, material);
      scene.add(mesh);
      items.push(makeItem(mesh, { p, copy: copyN, col, row: r }));
    }
  }
  const labels = [];
  for (let r = 0; r < COPIES; r++) {
    kinds.forEach((kind, b) => {
      const tex = new CanvasTexture(labelCanvas(String(b + 1).padStart(2, '0'), c.kinds[kind]));
      tex.minFilter = LinearFilter;
      const material = new ShaderMaterial({
        uniforms: { uMap: { value: tex }, uAlpha: { value: 0 }, uBendX: { value: 0 }, uBendY: { value: 0 }, uReady: { value: 1 } },
        vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false,
      });
      const mesh = new Mesh(labelGeometry, material);
      scene.add(mesh);
      labels.push(makeItem(mesh, { label: b, copy: r }));
    });
  }
  function makeItem(mesh, extra) {
    const ang = rand() * Math.PI * 2;
    return {
      mesh, ...extra,
      rz: (rand() - .5) * .07,
      cloud: { ang, rad: .35 + rand() * .55, z: -500 + rand() * 650, rz: (rand() - .5) * 1.4, spin: .5 + rand() },
      cur: { x: 0, y: 0, z: 0, rz: 0, ry: 0, s: 1, a: 0 }, tilt: 0,
      from: null, t0: 0, delay: rand() * .28, dur: 1.55, direct: false,
      hover: 0,
    };
  }
  // stage sequence: label, cards of that stage, next label...
  const seq = [];
  kinds.forEach((kind, i) => {
    const inside = projects.map((p, k) => k).filter(k => projects[k].kind === kind);
    if (!inside.length) return;
    seq.push({ label: i });
    inside.forEach(p => seq.push({ p }));
  });
  let seqX = [], seqL = 1;

  // ---------- textures: photos and promise cards ----------
  const texByP = new Map(); // the 640×800 texture each card uses, restored when a detail closes
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  /** A plain paper card: loaded once, never disposed, used for every photo that fails to load. */
  let placeholderTex = null;
  function placeholder() {
    if (!placeholderTex) {
      placeholderTex = new CanvasTexture(placeholderCanvas());
      placeholderTex.minFilter = LinearFilter;
    }
    return placeholderTex;
  }
  // The font a canvas label needs must be loaded before drawing, or the text is drawn in the fallback face.
  const fontLoaded = async (spec, sample) => {
    if (!document.fonts || !document.fonts.load) return;
    try {
      await document.fonts.load(spec, sample);
      if (document.fonts.ready) await document.fonts.ready;
    } catch { /* keep the fallback face */ }
  };
  const place = (p, tex) => {
    texByP.set(p, tex);
    for (const it of items) if (it.p === p) { it.mesh.material.uniforms.uMap.value = tex; it.texReady = true; }
  };
  const photoTexture = canvas => {
    const tex = new CanvasTexture(canvas);
    // mipmaps: smooth, sharp downscaling in the small grid cards (WebGL2 handles any size)
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  };
  const ready = Promise.all(projects.map((e, p) => {
    if (e.kind === 'promise') return fontLoaded(rtl ? '900 92px "Cairo Variable"' : '900 92px "Arial Black", "Inter Variable"', e.name[locale]).then(() => {
      const tex = new CanvasTexture(promiseCanvas(e.name[locale], e.n, c.promise, rtl));
      tex.generateMipmaps = true;
      tex.minFilter = LinearMipmapLinearFilter;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      place(p, tex);
    });
    return photoCanvas(e.image.sm).then(canvas => place(p, canvas ? photoTexture(canvas) : placeholder())); // 640×800: sharp in the grid and in the detail card; the full card loads from it when opened
  }));

  /** When a card is opened, load its full-size image for the one card on show. Other copies keep the
   *  640×800 texture; the full-size one is freed when the detail closes or moves to another card.
   *  Cancelled if the visitor closes before the image arrives, so a slow load never replaces what is open. */
  let detailLoad = null, detailTex = null, detailP = -1;
  function dropDetailTexture() {
    if (detailTex) { detailTex.dispose(); detailTex = null; }
    if (detailP >= 0) {
      const tex = texByP.get(detailP);
      if (tex) for (const it of items) if (it.p === detailP) it.mesh.material.uniforms.uMap.value = tex;
    }
    detailP = -1;
  }
  function loadDetailImage(p) {
    if (detailLoad) { detailLoad.stale = true; detailLoad = null; }
    if (detailTex) dropDetailTexture();
    const e = projects[p];
    if (!e || e.kind === 'promise' || e.image.src === e.image.sm) return;
    const job = { stale: false, p }; detailLoad = job;
    photoCanvas(e.image.src).then(canvas => {
      if (job.stale || !detail || detail.p !== p) return;
      detailLoad = null;
      if (!canvas) return;
      const tex = photoTexture(canvas);
      dropDetailTexture();
      for (const it of items) if (it.p === p) it.mesh.material.uniforms.uMap.value = tex;
      detailTex = tex; detailP = p;
    });
  }

  // ---------- layout ----------
  function resize() {
    vw = innerWidth; vh = innerHeight; phone = vw < 760;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.position.z = (vh / 2) / Math.tan((camera.fov * Math.PI / 180) / 2);
    camera.updateProjectionMatrix();
    cardW = phone ? vw * .44 : clamp(vw * .15, 170, 290);
    cardH = cardW * 1.25;
    cellW = Math.max(cardW * (phone ? 1.2 : 1.5), (vw + cardW * 1.6) / COLS);
    cellH = Math.max(cardH * (phone ? 1.22 : 1.32), (vh + cardH * 1.6) / rowsCount);
    // size rows
    const cs = phone ? .58 : .78;
    const gap = cardW * (phone ? .14 : .18);
    let x = 0; seqX = [];
    for (const e of seq) {
      const w = e.label != null ? cardW * (phone ? .95 : 1.25) : cardW * cs;
      seqX.push(x + w / 2); x += w + gap;
    }
    seqL = Math.max(x, vw + cardW * 2);
    if (detail) placeSpacer();
  }

  /** target for an item in the current view; returns {x,y,z,rz,s,a} */
  function target(it, v = view) {
    const t = { x: 0, y: 0, z: 0, rz: it.rz, ry: 0, s: cardW, a: 1 };
    const cloud = () => {
      const R = Math.max(vw, vh) * .62 * it.cloud.rad;
      const t2 = calm ? 0 : time;
      const ang = it.cloud.ang + t2 * .05 * it.cloud.spin;
      t.x = Math.cos(ang) * R * (vw / Math.max(vw, vh) + .3);
      t.y = Math.sin(ang) * R;
      t.z = it.cloud.z; t.rz = it.cloud.rz + t2 * .04 * it.cloud.spin;
    };
    if (v === 'detail') {
      if (detail && it === detail.item) {
        const s = phone ? Math.min(vw * .8, vh * .42 / 1.25) : Math.min(vw * .34, vh * .56 / 1.25, 460);
        return { x: 0, y: vh / 2 - vh * (phone ? .36 : .44) + detailScroll, z: 0, rz: 0, ry: 0, s, a: 1 };
      }
      const t2 = target(it, prevView);
      t2.a = 0; t2.s *= .9;
      return t2;
    }
    if (it.label != null) {
      if (v !== 'size' || it.copy >= (phone ? 3 : 2)) { cloud(); t.s = cardW * .4; t.a = 0; return t; }
      const k = seq.findIndex(e => e.label === it.label);
      return sizePos(t, k, it.copy, phone ? cardW * .95 : cardW * 1.25);
    }
    if (v === 'intro') { cloud(); t.s = cardW * (phone ? .24 : .22); t.a = .42; return t; }
    if (v === 'visuals') {
      const x0 = it.col * cellW + grid.x;
      const y0 = -it.row * cellH + grid.y + (it.col % 2 ? cellH * .32 : 0);
      const W = COLS * cellW, H = rowsCount * cellH;
      t.x = mod(x0 + W / 2, W) - W / 2 - cellW * .0;
      t.y = mod(y0 + H / 2, H) - H / 2;
      t.s = cardW * (1 + it.hover * .04);
      return t;
    }
    if (v === 'about') {
      // a ring of cards around the DAR mark; it turns half a circle (0° → 180°) across the profile
      if (it.copy !== 0) { cloud(); t.s = cardW * .25; t.a = 0; return t; }
      const n = projects.length;
      const ang = (it.p / n) * Math.PI * 2 + (list.s / Math.max(1, slideCount - 1)) * Math.PI + (calm ? 0 : time * .035);
      const { R, cx, cy } = ring();
      const front = (Math.cos(ang) + 1) / 2;
      t.x = cx + Math.sin(ang) * R * 1.25;
      t.y = cy - Math.cos(ang) * R * .42;
      t.z = (Math.cos(ang) - 1) * R * 1.3;
      t.ry = Math.sin(ang) * .85;
      t.rz = 0;
      t.s = cardW * (phone ? .42 : vh < 500 ? .38 : .5) * (1 + it.hover * .05);
      t.a = calm ? .2 + front * .8 : .12 + front * .88;
      return t;
    }
    if (v === 'size') {
      const R = phone ? 3 : 2;
      const k = seq.findIndex(e => e.p === it.p); // promise cards are not part of a stage row
      if (it.copy >= R || k < 0) { cloud(); t.s = cardW * .25; t.a = 0; return t; }
      return sizePos(t, k, it.copy, cardW * (phone ? .58 : .78) * (1 + it.hover * .05));
    }
    return t;
  }
  /** The About us ring: radius and centre (scene units = px at depth 0). */
  function ring() {
    const R = phone ? Math.min(vw * .38, vh * .2) : Math.min(vw * .19, vh * .33);
    return { R, cx: (phone ? 0 : vw * .2) * (rtl ? -1 : 1), cy: phone ? vh / 2 - vh * .29 : -vh * .02 };
  }
  function sizePos(t, k, r, s) {
    const R = phone ? 3 : 2;
    const dir = r % 2 ? -1 : 1;
    const off = r * seqL / R + rows.x * dir;
    const x = mod(seqX[k] + off + seqL / 2, seqL) - seqL / 2;
    t.x = x * (rtl ? -1 : 1);
    const gapY = phone ? cardH * .74 : cardH * 1.12;
    t.y = ((R - 1) / 2 - r) * gapY - (phone ? vh * .02 : 0);
    t.s = s; t.rz = 0; t.ry = 0; t.a = 1; t.z = 0;
    return t;
  }

  // ---------- switching ----------
  function setView(next, { direct = false } = {}) {
    if (next === view) return;
    if (view !== 'detail') prevView = view;
    if (next !== 'detail' && view !== 'detail') prevView = next;
    view = next;
    const now = time;
    for (const it of [...items, ...labels]) {
      it.from = { ...it.cur };
      it.t0 = now; it.direct = direct || calm;
      it.dur = direct || calm ? 0 : 1.55;
    }
    root.dataset.view = next === 'detail' ? prevView : next;
    root.querySelectorAll('.pj-views button').forEach(b => b.setAttribute('aria-pressed', String(/** @type {HTMLElement} */(b).dataset.view === root.dataset.view)));
    hint();
  }

  function step(it, dt) {
    const tg = target(it);
    const cur = it.cur;
    if (it.from) {
      const k = clamp((time - it.t0 - (it.direct ? 0 : it.delay)) / it.dur);
      if (it.direct) {
        const e = ease(k);
        for (const key of KEYS) cur[key] = mix(it.from[key], tg[key], e);
      } else {
        // through the swirl: out to the cloud, then in to the new place
        const R = Math.max(vw, vh) * .62 * it.cloud.rad;
        const ang = it.cloud.ang + time * .05 * it.cloud.spin + k * 2.2;
        const cl = { x: Math.cos(ang) * R * (vw / Math.max(vw, vh) + .3), y: Math.sin(ang) * R, z: it.cloud.z, rz: it.cloud.rz + k * 2, ry: 0, s: cardW * .34, a: Math.max(.35, Math.min(it.from.a, tg.a) * .6 + .2) };
        if (it.from.a < .05 && tg.a < .05) cl.a = 0;
        if (k < .5) {
          const e = ease(k * 2);
          for (const key of KEYS) cur[key] = mix(it.from[key], cl[key], e);
        } else {
          const e = ease((k - .5) * 2);
          for (const key of KEYS) cur[key] = mix(cl[key], tg[key], e);
        }
      }
      if (k >= 1) it.from = null;
    } else {
      // Position comes straight from the smoothed scroll: a card that wraps from one edge to the
      // other jumps while off screen instead of sliding across it. Size and fade ease gently.
      const f = 1 - Math.pow(1 - .18, dt * 60);
      cur.x = tg.x; cur.y = tg.y; cur.z = tg.z; cur.rz = tg.rz; cur.ry = tg.ry;
      cur.s = mix(cur.s, tg.s, f); cur.a = mix(cur.a, tg.a, f);
    }
    const m = it.mesh;
    m.position.set(cur.x, cur.y, cur.z);
    m.rotation.z = cur.rz;
    m.rotation.y = cur.ry + it.tilt;
    m.scale.set(cur.s, cur.s, cur.s);
    m.renderOrder = detail && it === detail.item ? 10 : 0;
    m.material.uniforms.uAlpha.value = cur.a;
    m.visible = cur.a > .004;
    if (it.texReady) m.material.uniforms.uReady.value = Math.min(1, m.material.uniforms.uReady.value + dt * 2);
  }

  // ---------- About us panel ----------
  const about = $('.pj-about');
  const slides = /** @type {HTMLElement[]} */ ([...about.querySelectorAll('.pj-about__s')]);
  const slideCount = slides.length;
  const aboutNum = /** @type {HTMLElement} */ (about.querySelector('.pj-about__n span'));
  const aboutMark = /** @type {HTMLElement} */ (about.querySelector('.pj-about__mark'));
  const aboutBar = /** @type {SVGElement} */ (about.querySelector('.pj-mark__bar'));
  about.hidden = true;
  function placeAbout() {
    if (view !== 'about') return;
    slides.forEach((el, i) => {
      const d = i - list.s, ad = Math.abs(d);
      el.style.opacity = String(clamp(1 - ad * 1.6));
      el.style.transform = `translate3d(0, ${(d * (phone ? 40 : 70)).toFixed(1)}px, 0)`;
      el.style.visibility = ad < .9 ? 'visible' : 'hidden';
      el.setAttribute('aria-hidden', String(ad > .5));
    });
    // the mark sits at the ring's centre as seen through the camera (the ring's middle depth)
    const { R, cx, cy } = ring();
    const f = camera.position.z / (camera.position.z + R * 1.3);
    aboutMark.style.left = (vw / 2 + cx * f).toFixed(1) + 'px';
    aboutMark.style.top = (vh / 2 - cy * f).toFixed(1) + 'px';
    aboutNum.textContent = String(clamp(Math.round(list.s), 0, slideCount - 1) + 1).padStart(2, '0');
    // the mark's line turns 0° → 180° from the first slide to the last
    aboutBar.setAttribute('transform', `rotate(${((list.s / Math.max(1, slideCount - 1)) * 180 * (rtl ? -1 : 1)).toFixed(1)} 32 32)`);
  }
  function showAbout(on) {
    about.hidden = !on;
    if (on) requestAnimationFrame(placeAbout);
  }

  // ---------- input ----------
  const drag = { on: false, id: -1, x: 0, y: 0, moved: 0, t: 0 };
  const pointer = new Vector2(), raycaster = new Raycaster();
  let hovered = null;
  function pick(x, y) {
    pointer.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const pool = items.filter(it => it.mesh.visible && it.cur.a > .5);
    const hits = raycaster.intersectObjects(pool.map(it => it.mesh), false);
    return hits.length ? pool.find(it => it.mesh === hits[0].object) : null;
  }
  const browsing = () => entered && ['visuals', 'about', 'size'].includes(view) && !endOpen;
  let kbItem = null; // the card the keyboard cursor points at (visuals view)
  // Screen-reader announcement of the card the keyboard cursor lands on (the canvas label changes silently).
  const live = document.createElement('p');
  live.className = 'pj-sr'; live.setAttribute('aria-live', 'polite');
  root.append(live);
  /** Where a grid card sits right now for a given scroll (defaults to the drawn scroll). */
  function gridPos(it, gx = grid.x, gy = grid.y) {
    const W = COLS * cellW, H = rowsCount * cellH;
    return {
      x: mod(it.col * cellW + gx + W / 2, W) - W / 2,
      y: mod(-it.row * cellH + gy + (it.col % 2 ? cellH * .32 : 0) + H / 2, H) - H / 2,
    };
  }
  /** The card the keyboard cursor points at (still on screen), or null. */
  function kbCard() {
    if (view !== 'visuals' || !kbItem) return null;
    const p = gridPos(kbItem, grid.tx, grid.ty);
    return Math.abs(p.x) < vw / 2 && Math.abs(p.y) < vh / 2 ? kbItem : null;
  }
  /** Put the keyboard cursor on the card nearest the middle of the screen. */
  function kbReset() {
    let best = null, bd = Infinity;
    for (const it of items) {
      const p = gridPos(it, grid.tx, grid.ty);
      if (Math.abs(p.x) > vw / 2 || Math.abs(p.y) > vh / 2) continue;
      const d = Math.hypot(p.x, p.y);
      if (d < bd) { bd = d; best = it; }
    }
    kbItem = best;
    updateKbLabel();
  }
  const KB_DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  /** Move the keyboard cursor to the nearest card in the arrow's direction and bring it to the centre. */
  function kbMove(key) {
    if (!kbCard()) kbReset();
    if (!kbCard()) return;
    const here = gridPos(kbItem, grid.tx, grid.ty), [dx, dy] = KB_DIRS[key];
    let best = null, bs = Infinity;
    for (const it of items) {
      if (it === kbItem) continue;
      const p = gridPos(it, grid.tx, grid.ty);
      const rx = p.x - here.x, ry = p.y - here.y;
      if (Math.abs(rx) > vw || Math.abs(ry) > vh) continue; // wrapped around to the other edge
      const along = rx * dx + ry * dy, perp = Math.abs(ry * dx - rx * dy);
      if (along < Math.min(cellW, cellH) * .35) continue;
      const s = along + perp * 2.2;
      if (s < bs) { bs = s; best = it; }
    }
    if (!best) return;
    kbItem = best;
    const p = gridPos(best, grid.tx, grid.ty);
    grid.tx -= p.x; grid.ty -= p.y; // the chosen card glides to the middle of the screen
    updateKbLabel();
  }
  function updateKbLabel() {
    const it = kbCard();
    let label = c.gallery;
    if (it) {
      const pr = it.label != null ? null : projects[it.p];
      if (pr) label = `${c.gallery} ${pr.name[locale]}. ${pr.line[locale]}`;
      else if (it.label != null) label = `${c.gallery} ${String(it.label + 1).padStart(2, '0')} ${c.kinds[kinds[it.label]]}`;
    }
    canvas.setAttribute('aria-label', label);
    if (live.textContent !== label) live.textContent = label;
  }
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', c.gallery);
  canvas.addEventListener('pointerdown', () => { kbItem = null; });
  canvas.addEventListener('focus', () => { if (view === 'visuals') kbReset(); else updateKbLabel(); });
  canvas.addEventListener('blur', () => updateKbLabel());
  canvas.addEventListener('pointerdown', e => {
    if (!browsing()) return;
    drag.on = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.t = performance.now();
    drag.sx = 0; drag.sy = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* optional */ }
    // catch the glide where it is, like putting a finger on a moving sheet
    grid.tx = grid.x; grid.ty = grid.y; rows.tx = rows.x; list.t = list.s;
    list.target = null;
  });
  canvas.addEventListener('pointermove', e => {
    if (drag.on && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const now = performance.now(), dtm = Math.max(1, now - drag.t);
      drag.sx = mix(drag.sx, dx / dtm, .35); drag.sy = mix(drag.sy, dy / dtm, .35); // px per ms
      drag.t = now;
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      move(dx, dy, true);
      setHover(null);
      return;
    }
    if (!browsing() || e.pointerType !== 'mouse') return;
    setHover(pick(e.clientX, e.clientY));
  });
  const end = e => {
    if (!drag.on || e.pointerId !== drag.id) return;
    drag.on = false;
    // momentum: carry on in the direction of the throw, then glide to a stop
    if (performance.now() - drag.t < 90 && drag.moved >= 8) move(drag.sx * 260, drag.sy * 260, true);
    if (drag.moved < 8) {
      const it = pick(e.clientX, e.clientY);
      if (it) {
        openDetail(it.p, it);
      }
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => setHover(null));
  addEventListener('wheel', e => {
    if (!browsing()) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 32 : 1;
    move(-e.deltaX * k * .9, -e.deltaY * k * .9, false);
  }, { passive: false });
  function move(dx, dy, finger) {
    lastInput = performance.now();
    list.target = null;
    if (view === 'visuals') {
      grid.tx += dx; grid.ty -= dy;
    } else if (view === 'about') {
      const sideways = phone && finger && Math.abs(dx) > Math.abs(dy);
      const unit = sideways ? vw * .5 * (rtl ? -1 : 1) : (phone ? 90 : 160);
      list.t = clamp(list.t - (sideways ? dx : dy) / unit, -.3, slideCount - .7);
    } else if (view === 'size') {
      rows.tx += Math.abs(dx) > Math.abs(dy) ? dx * (rtl ? -1 : 1) : dy;
    }
  }
  function setHover(it) {
    if (hovered !== it) { if (hovered) hovered.hover = 0; hovered = it; if (it) it.hover = 1; }
    canvas.style.cursor = it ? 'pointer' : drag.on ? 'grabbing' : 'grab';
  }
  /** Keep Tab / Shift+Tab inside an open overlay (the detail panel or the closing screen). */
  function trapTab(e, box) {
    const f = [...box.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el => el.getClientRects().length);
    if (!f.length) return;
    const i = f.indexOf(/** @type {HTMLElement} */ (e.target));
    e.preventDefault();
    (e.shiftKey ? f[(i <= 0 ? f.length : i) - 1] : f[(i + 1) % f.length]).focus();
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (endOpen) closeEnd(); else if (view === 'detail') closeDetail(); return; }
    if (e.key === 'Tab') {
      if (view === 'detail' && !panel.hidden) return trapTab(e, panel);
      if (endOpen && !endEl.hidden) return trapTab(e, endEl);
    }
    if (!browsing() || (e.target instanceof HTMLElement && e.target.closest('input, textarea'))) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts alone
    const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (k) {
      e.preventDefault();
      // the canvas has focus: arrows move a cursor from card to card and bring it to the centre
      if (view === 'visuals' && e.target === canvas) kbMove(e.key);
      else move(k[0], k[1], false);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target === canvas && view === 'visuals') {
      const it = kbCard();
      if (it && it.p != null) { e.preventDefault(); openDetail(it.p, it); }
    }
  });

  // ---------- views buttons ----------
  root.querySelectorAll('.pj-views button').forEach(b => b.addEventListener('click', () => {
    const v = /** @type {HTMLElement} */ (b).dataset.view;
    if (v === 'about') list.s = list.t = clamp(Math.round(list.s), 0, slideCount - 1);
    setView(v);
    showAbout(v === 'about');
  }));
  // footer links to the three views: close whatever is open, then switch
  root.querySelectorAll('[data-view-link]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const v = /** @type {HTMLElement} */ (a).dataset.viewLink;
    if (endOpen) closeEnd();
    if (view === 'detail') closeDetail();
    if (!entered) enter();
    setTimeout(() => /** @type {HTMLElement} */ (root.querySelector(`.pj-views button[data-view="${v}"]`))?.click(), 450);
  }));
  function hint() {
    const el = $('[data-hint]');
    el.textContent = coarse || view === 'visuals' ? c.hintDrag : c.hintScroll;
  }

  // ---------- detail ----------
  const panel = $('.pj-detail');
  const spacer = $('.pj-detail__spacer');
  function placeSpacer() {
    const s = phone ? Math.min(vw * .8, vh * .42 / 1.25) : Math.min(vw * .34, vh * .56 / 1.25, 460);
    spacer.style.height = Math.round(vh * (phone ? .36 : .44) + s * .625 + 28) + 'px';
  }
  let pushed = false, panelTimer = null, focusTimer = null, detailReturn = null;
  const listEl = $('.pj-list');
  const hideList = () => listEl.setAttribute('inert', '');
  function openDetail(p, item = null) {
    if (view === 'detail') return;
    clearTimeout(panelTimer); clearTimeout(focusTimer); // a close that is still fading must not hide this panel
    panelTimer = focusTimer = null;
    const active = document.activeElement;
    if (active && active !== document.body && !panel.contains(active)) detailReturn = active; // where focus goes when this detail closes
    hideList(); // a modal dialog makes the page behind it inert, so Tab stays in the dialog
    const pick2 = item || items.find(it => it.p === p && it.copy === 0);
    detail = { p, item: pick2 };
    loadDetailImage(p);
    const pr = projects[p];
    const promise = pr.kind === 'promise';
    $('.pj-detail__meta').textContent = promise ? `${c.promise} ${String(pr.n).padStart(2, '0')}` : `${c.kinds[pr.kind]}`;
    $('.pj-detail__stages').hidden = promise;
    panel.classList.toggle('pj-detail--promise', promise);
    $('.pj-detail__name').textContent = pr.name[locale];
    $('.pj-detail__line').textContent = pr.line[locale];
    /** @type {HTMLAnchorElement} */ ($('.pj-wa')).href = waLink(promise ? c.whatsappGeneral : c.whatsapp.replace('{name}', pr.name[locale]));
    placeSpacer();
    detailScroll = 0; panel.scrollTop = 0;
    setView('detail', { direct: true });
    showAbout(false);
    setHover(null);
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('on'));
    html.classList.add('pj-detailing');
    pushed = location.hash !== '#' + pr.slug;
    if (pushed) history.pushState({ pj: pr.slug }, '', '#' + pr.slug);
    addDegrees(24);
    focusTimer = setTimeout(() => { focusTimer = null; if (view === 'detail') /** @type {HTMLElement} */ (panel.querySelector('.pj-close')).focus({ preventScroll: true }); }, 400);
  }
  function closeDetail(fromHistory = false) {
    if (view !== 'detail') return;
    if (detailLoad) { detailLoad.stale = true; detailLoad = null; }
    dropDetailTexture();
    clearTimeout(focusTimer); focusTimer = null;
    panel.classList.remove('on');
    html.classList.remove('pj-detailing');
    listEl.removeAttribute('inert');
    detailScroll = 0;
    panelTimer = setTimeout(() => { panelTimer = null; if (view !== 'detail') { panel.hidden = true; panel.scrollTop = 0; } }, 350);
    setView(prevView, { direct: true });
    showAbout(prevView === 'about');
    const slug = detail && projects[detail.p].slug;
    detail = null;
    // focus returns to whatever opened the detail (the gallery canvas, the dial), or to the dial when that element is gone
    const back = detailReturn; detailReturn = null;
    if (back && back.isConnected && back.getClientRects().length) /** @type {HTMLElement} */ (back).focus({ preventScroll: true });
    else dial.focus({ preventScroll: true });
    if (!fromHistory && slug && location.hash === '#' + slug) {
      // opened from a shared link: drop the hash instead of leaving the site
      if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search);
    }
  }
  panel.addEventListener('scroll', () => { detailScroll = panel.scrollTop; }, { passive: true });
  panel.querySelector('.pj-close').addEventListener('click', () => closeDetail());
  panel.querySelector('.pj-close2').addEventListener('click', () => closeDetail());
  addEventListener('popstate', () => {
    const p = projects.findIndex(pr => '#' + pr.slug === location.hash);
    if (p < 0) closeDetail(true);
    else if (entered && view !== 'detail') openDetail(p);
  });

  // ---------- dial: the mark turns 0° → 180° while exploring ----------
  let degrees = 0, endShown = false, endOpen = false;
  const dial = $('.pj-dial'), degText = $('.pj-dial__deg');
  const bar = /** @type {SVGElement} */ (dial.querySelector('.pj-mark__bar'));
  function addDegrees(d) { degrees = Math.min(180, degrees + d); }
  function drawDial() {
    bar.setAttribute('transform', `rotate(${(degrees * (rtl ? -1 : 1)).toFixed(1)} 32 32)`);
    degText.textContent = Math.round(degrees) + '°';
    if (degrees >= 180 && !endShown && view !== 'detail') openEnd();
  }
  const endEl = $('.pj-end');
  let endTimer = null, endFocusTimer = null;
  function openEnd() {
    clearTimeout(endTimer); endTimer = null; // a close that is still fading must not hide the screen just opened
    endShown = true; endOpen = true;
    hideList();
    endEl.hidden = false;
    requestAnimationFrame(() => endEl.classList.add('on'));
    setHover(null);
    clearTimeout(endFocusTimer);
    endFocusTimer = setTimeout(() => { if (endOpen) /** @type {HTMLElement} */ (endEl.querySelector('.pj-btn')).focus({ preventScroll: true }); }, 600);
  }
  function closeEnd() {
    endOpen = false;
    listEl.removeAttribute('inert');
    clearTimeout(endFocusTimer); endFocusTimer = null;
    clearTimeout(endTimer);
    endEl.classList.remove('on');
    endTimer = setTimeout(() => { endTimer = null; if (!endOpen) endEl.hidden = true; }, 500);
    dial.focus({ preventScroll: true });
  }
  dial.addEventListener('click', openEnd);
  endEl.querySelector('.pj-keep').addEventListener('click', closeEnd);

  // ---------- intro → enter ----------
  const enterBtn = $('.pj-enter');
  function enter() {
    if (entered) return;
    entered = true;
    html.classList.add('pj-in');
    for (const sel of ['.pj-views', '.pj-hint', '.pj-hud']) $(sel).hidden = false;
    setView('visuals');
    // the Enter button hides itself: a keyboard visitor carries on in the gallery straight away
    if (enterBtn.matches(':focus-visible')) requestAnimationFrame(() => canvas.focus({ preventScroll: true }));
    const p = projects.findIndex(pr => '#' + pr.slug === location.hash);
    if (p >= 0) setTimeout(() => openDetail(p), 1500);
  }
  enterBtn.addEventListener('click', enter);
  // the intro copy and Enter appear as soon as the fonts are ready (each card photo fades in as it arrives),
  // so a slow connection never leaves the visitor waiting on an invisible intro before they can enter
  fonts.then(() => {
    html.classList.add('pj-ready');
    enterBtn.hidden = false;
    if (projects.some(pr => '#' + pr.slug === location.hash)) ready.then(enter);
  });

  // ---------- loop ----------
  addEventListener('resize', resize);
  resize();
  hint();
  for (const it of [...items, ...labels]) Object.assign(it.cur, target(it), { a: 0 });
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now; // keeps normal speed down to 10 fps
    time += dt;
    if (!document.hidden) {
      // glide: the drawn scroll covers a steady share of the distance to its target each frame
      const g = 1 - Math.pow(1 - GLIDE, dt * 60), per = 1 / Math.max(dt * 60, .001);
      const px = grid.x, py = grid.y, pr = rows.x, ps = list.s;
      if (calm) { grid.x = grid.tx; grid.y = grid.ty; rows.x = rows.tx; } // reduced motion: no glide
      else { grid.x = mix(grid.x, grid.tx, g); grid.y = mix(grid.y, grid.ty, g); rows.x = mix(rows.x, rows.tx, g); }
      if (list.target != null) list.t = list.target; // a name or card was chosen
      else if (!drag.on && performance.now() - lastInput > 160) list.t = clamp(Math.round(list.t), 0, slideCount - 1); // rest on a slide
      list.s = calm ? list.t : mix(list.s, list.t, g);
      if (list.target != null && Math.abs(list.s - list.target) < .002) list.target = null;
      // speed per 60 fps frame, smoothed, for the bend and tilt
      grid.vx = mix(grid.vx, (grid.x - px) * per, .25); grid.vy = mix(grid.vy, (grid.y - py) * per, .25);
      rows.v = mix(rows.v, (rows.x - pr) * per, .25); list.v = mix(list.v, (list.s - ps) * per, .25);
      placeAbout();
      // background: black intro, then DAR beige
      if (calm) bg.copy(entered ? BEIGE : BLACK);
      else bg.lerp(entered ? BEIGE : BLACK, 1 - Math.pow(1 - .06, dt * 60));
      // speed bends the cards
      const vx = view === 'visuals' ? grid.vx : view === 'size' ? rows.v : 0;
      const vy = view === 'visuals' ? grid.vy : 0;
      const bend = calm ? 0 : .0016;
      const bx = clamp(-vx * bend, -.22, .22), by = clamp(vy * bend, -.22, .22);
      for (const it of items) {
        step(it, dt);
        const u = it.mesh.material.uniforms;
        u.uBendX.value = mix(u.uBendX.value, view === 'detail' ? 0 : Math.abs(bx) + Math.abs(by) * .3, .15);
        u.uBendY.value = mix(u.uBendY.value, view === 'detail' ? 0 : Math.abs(by) + Math.abs(bx) * .3, .15);
        it.tilt = mix(it.tilt, view === 'detail' || calm ? 0 : clamp(vx * .004, -.35, .35), .12);
        it.mesh.rotation.x = mix(it.mesh.rotation.x, view === 'detail' || calm ? 0 : clamp(-vy * .004, -.35, .35), .12);
      }
      for (const it of labels) step(it, dt);
      // the dial turns with the visitor's exploration; with reduced motion it only moves on explicit actions, never on a timer
      if (entered && !endOpen && !calm) addDegrees(dt * (180 / 110));
      drawDial();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return true;
}
