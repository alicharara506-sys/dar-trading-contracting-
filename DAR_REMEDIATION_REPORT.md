# DAR Trading & Contracting — Remediation Report

**Branch:** `fix/dar-audit-remediation` (from `main` @ `0b091cc`)
**Scope:** fix the confirmed issues from the read-only audit, add regression tests, verify in a real browser.
**Not done:** nothing was committed, pushed, merged or deployed. The live Cloudflare site was not touched.

---

## 1. Executive summary

All 13 confirmed bugs are fixed and verified. Duplications DUP-1 (WhatsApp number/links) and DUP-2 (`kind1` copy object) were consolidated; the remaining DUP items were reviewed and kept. Suspected issues S-01 to S-06 were reproduced, judged, and either fixed (S-02, S-03) or kept as intentional with evidence (S-01 auto-closing screen, S-04 caching, S-06 blank card on failed image). A Content Security Policy was **not** added (reason in §10).

Highlights:
- First load on a phone: **5,621 KB → 2,177 KB** total, **5,540 KB → 2,097 KB** project images, **22 full-size → 0** full-size images downloaded up front, and **30 → 23** project requests on desktop.
- Keyboard: 10 invisible tab stops removed; the gallery canvas is now reachable, arrow keys move a labelled cursor, Enter/Space open a project, Esc closes and focus returns to the opener.
- `prefers-reduced-motion`: intro stays still, the dial no longer advances on a timer, view changes are instant, the closing screen opens only on demand.
- Arabic About counter shows `01 / 07` (was `07 / 01`).
- Browsers without WebGL never download the 543 KB gallery chunk and log no console error.

## 2. Initial project condition

- `git status`: clean except `.gitignore` (already modified by the owner before this work).
- `npm test` 3/3, `npm run lint` clean, `npm run build` ok, `npm audit` 0 vulnerabilities.
- Baseline browser measurements (headless Chrome 1.66.1 / Playwright-Core, 1440×900 and 390×844):
  - desktop total 6,358 KB, project images 6,276 KB, 30 project requests, 22 full + 8 `-sm`,
  - mobile total 5,622 KB, 22 full-size images, canvas buffer 5 MB,
  - 10 invisible tab stops, Enter on canvas did nothing, no focus after closing a detail,
  - reduced-motion: intro still moved, dial 2°→5° in 2 s, view change still animated,
  - no-WebGL: `gallery-*.js` requested, `THREE.WebGLRenderer: Error creating WebGL context.` in console,
  - close + Forward race: panel hidden, hash still `#plans-on-site`, view `visuals`,
  - Arabic About counter visually `07 / 01`.

## 3. Issue resolution table

| ID | Severity | Root cause | Implementation | Files | Verification | Result | Status |
|---|---|---|---|---|---|---|---|
| BUG-04 | Medium | Gallery opened cards only on `pointerup`; canvas not focusable; keys only handled Escape and free panning | Canvas `tabIndex=0`, `role="img"`, localized `aria-label` (`copy.gallery`) that announces the card under a keyboard cursor; in "By visuals" arrows move the cursor cell by cell (Shift = 2 cells) and re-centre the grid; Enter/Space open a work card; pointer/free-pan behaviour unchanged | `src/gallery.js`, `src/data.js` | Playwright: Tab → canvas; ArrowRight changes label; Enter opens `#stone-mansion`; Space opens; Esc closes; drag still moves cards; no console errors | Open, close, labels, drag all verified | FIXED AND VERIFIED |
| BUG-01 | High | Clipped `.pj-list` kept its links in the tab order under `html.pj-gl` | `.pj-list.inert = true` once the gallery mounts; its `<img>` `src`/`srcset` removed so the hidden list also stops downloading duplicate `-sm` photos | `src/gallery.js` | Playwright: 10 invisible stops → 0; first Tab = `A.skip`; static list untouched without WebGL | 0 hidden stops, skip link works | FIXED AND VERIFIED |
| BUG-02 | Medium | Every card loaded the 1024×1280 WebP as a canvas texture; the clipped list downloaded 22 `-sm` copies again | Gallery textures built from `image.sm`; when a detail opens, its full image is fetched, a `CanvasTexture` replaces the old one on every copy and the old texture is disposed; the job is cancelled if the detail closes; list images lose `src`/`srcset` while the gallery runs | `src/gallery.js` | Measured with Playwright response `content-length`: mobile 2,177 KB total (2,097 KB project, 22 `-sm`, 0 full); desktop 2,177 KB after enter; opening a card adds exactly one full image (2,407 KB); screenshots of grid and detail look the same | Target ≤ 2.3 MB met (~2.1 MB) | FIXED AND VERIFIED |
| BUG-03 | Medium | `calm` only disabled the bend; cloud drift, 0.95 s tweens, glide and the 110 s dial timer ignored it | `calm` is reactive (`matchMedia` change); cloud drift frozen; `dur = 0` and `direct` when calm; no glide; background snaps; dial advances only on explicit actions; no auto-advance in calm | `src/gallery.js` | Playwright reduced-motion: intro identical after the one-off reveal; dial 0°→0° over 2.5 s; About/By stage instant; dial button opens end; Esc closes. Normal motion: intro animates, dial 1°→5°, transitions run | Both modes verified | FIXED AND VERIFIED |
| BUG-05 | Low | No `dir="ltr"` on the counter, so bidi reordered `01 / 07` in RTL | `<p class="pj-about__n" dir="ltr" …>` | `src/page.js` | Screenshots EN/FR/AR at 1440×900; DOM text `01 / 07` | Arabic now reads `01 / 07` | FIXED AND VERIFIED |
| BUG-06 | Low | `closeDetail`'s 350 ms hide timer and 500 ms end-hide timer were not cancelled by a quick reopen; focus timer could fire after close | `panelTimer`/`focusTimer`/`endTimer`/`endFocusTimer` ids cleared on open/close, callbacks guard on current view/state | `src/gallery.js` | Playwright: close + Forward at 80 ms → panel open, `on`, `#plans-on-site`; back → hidden; forward → open; keep + dial at 80 ms → end visible with `.on` | Race closed | FIXED AND VERIFIED |
| BUG-07 | Low | `.pj-close` `min-height: 40px` not covered by the `(pointer: coarse)` 44 px block | `.pj-close { min-height: 44px }` added to the coarse-pointer block | `src/projects.css` | Playwright touch contexts: 75×44 at 390×844, 320×568, 768×1024; no overflow; screenshot unchanged visually | 44 px met | FIXED AND VERIFIED |
| BUG-11 | Low | `closeDetail` never restored focus; option was left inside the hidden panel and fell to `<body>` | `openDetail` remembers the pre-open element; close refocuses it if connected and visible, else the dial | `src/gallery.js` | Playwright: Esc after keyboard open → `CANVAS`; dial-opened end → `pj-dial`; direct link → `pj-dial`; never `BODY` | Focus restored | FIXED AND VERIFIED |
| BUG-08 | Low | `localeFromPath` matched `(\/|$)` on the raw URL including `?query` | Regex `^\/(ar\|fr)([/?#]\|$)`; added `tests/content.test.mjs` cases | `src/data.js`, `tests/content.test.mjs` | Node table `/ar?debug` etc. → correct; dev server `curl /ar?debug` → `<html lang="ar" dir="rtl">`; `/area/`, `/arabc`, `/AR/` → `en` | All routes correct | FIXED AND VERIFIED |
| BUG-09 | Low | `slogan: copy.en.endBody` hard-coded | `slogan: c.endBody` | `src/page.js` | Built JSON-LD per language: EN/FR/AR slogans localized; `inLanguage` correct; `JSON.parse` valid | Localized in build | FIXED AND VERIFIED |
| BUG-10 | Low | `import('./gallery.js')` ran unconditionally; three.js logged an error after failing to get a context | `hasWebGL()` probe in `main.js` (webgl2/webgl, releases the probe context) gates the import; `.catch(() => {})` leaves the static page | `src/main.js` | Playwright no-WebGL: no `gallery-*.js` request, 22 cards, 0 console errors; WebGL path mounts; blocked gallery chunk → list intact, 0 page errors | Verified | FIXED AND VERIFIED |
| BUG-12 | Low | Docs/asset/config drift | README updated (WebGL loading, `-sm` usage, `hillside-villa.webp` 1120×1400, tests, `waLink`, reduced motion, 404); LAUNCH.md updated; `wrangler` `$schema` removed (wrangler not a dependency) | `README.md`, `docs/LAUNCH.md`, `wrangler.jsonc` | Read-through, build still ok | Docs match code | FIXED AND VERIFIED |
| BUG-13 | Low | 404 page was English-only with one link | Same design; three language blocks toggled by `body[lang]`; tiny inline script picks EN/FR/AR from `location.pathname` and sets `lang`/`dir`/title; 44 px language links; `noindex` kept | `public/404.html` | Playwright routes serving `dist/404.html` at `/nope`, `/fr/nope`, `/ar/missing/page`: correct language text, title, `dir=rtl`, links to `/`, `/fr/`, `/ar/`, no horizontal overflow | Verified locally; **live Cloudflare behavior must be checked after deploy** | FIXED AND VERIFIED (local) / PENDING DEPLOYMENT VERIFICATION |

### Duplication

| ID | Decision | Files |
|---|---|---|
| DUP-1 | Centralized: `company.whatsapp` + `waLink(text)` in `content.js`; all five hard-coded `wa.me/96179004108` usages use it; number unchanged | `src/content.js`, `src/page.js`, `src/gallery.js`, `README.md`, `docs/LAUNCH.md` |
| DUP-2 | Removed `copy.kind1`; `page.js`/`gallery.js` use `copy.kinds` (values were identical in all languages) | `src/data.js`, `src/page.js`, `src/gallery.js` |
| DUP-3 | Hard-coded brand colours kept where canvas/CSS/404 need literals; tokens unchanged in CSS; no behaviour change | — |
| DUP-4 | Three footer instances kept (intentional: closing screen, detail, static list; test asserts 3) | — |
| DUP-5 | JS `phone = vw < 760` and CSS `@media (max-width: 759px)` already agree; `max-height: 500px` landscape rules intentional; no change | — |
| DUP-6 | `company` in `content.js` already the single source for phone/email/tel; verified by new test | `tests/content.test.mjs` |
| DUP-7 | Static HTML and WebGL rendering both kept; duplicate image download removed via BUG-01/BUG-02 | `src/gallery.js` |

### Suspected issues

| ID | Reproduction / evidence | Decision | Status |
|---|---|---|---|
| S-01 | Waited the full 110 s cycle: closing screen opened at ~108 s after Enter; after "Keep exploring" it does not reopen; if a detail is open at 180° the closing screen opens when the detail closes | Intentional product behavior (README: "at 180° a closing screen and the footer appear"); works as designed, focus lands on the start button, footer is scrollable | INTENTIONAL BEHAVIOR |
| S-02 | Detail had `aria-live` but no dialog semantics or focus trap | Implemented `role="dialog" aria-modal="true" aria-labelledby="pj-detail-name"` on the detail; Tab/Shift+Tab trapped in the detail and in the closing screen; Esc still closes | FIXED AND VERIFIED |
| S-03 | `role="tablist"`/`role="tab"` without `aria-controls`/tabpanel, arrows panned the gallery | Replaced with ARIA toggle-button group (`role="group"`, `aria-pressed`); visual selected style keyed off `aria-pressed`, live updates on view change; tests assert no `role="tab"` | FIXED AND VERIFIED |
| S-04 | `_headers` caches `/projects/*` and `/brand/*` for 30 days on non-versioned URLs | Kept: assets are content-frozen per filename; replacing an image should use a new filename or bump the TTL. Not verified live | REQUIRES CONFIRMATION |
| S-05 | Query-string locale routing | Fixed under BUG-08 | FIXED AND VERIFIED |
| S-06 | Aborted two `-sm` image requests: gallery still mounts 84 cards, no errors; the failed card renders in paper colour until opened | Acceptable fallback; no change | INTENTIONAL BEHAVIOR |

## 4. Modified and created files

Modified:
- `src/gallery.js` — keyboard gallery, inert list, `-sm` textures + on-open full image, reduced-motion, timer guards, focus restore, dialog trap, `aria-pressed`, `waLink`, removed `-sm` duplicate fetches.
- `src/main.js` — WebGL probe before importing the gallery; graceful catch.
- `src/page.js` — `dir="ltr"` on About counter, localized `slogan`, `waLink`, `kinds` instead of `kind1`, `role="group"` + `aria-pressed`, dialog attributes.
- `src/data.js` — `localeFromPath` fix, `gallery` copy (EN/FR/AR), removed `kind1` and five unused keys (`hintBody`, `concept`, `open`, `floors`, `area`).
- `src/content.js` — `company.whatsapp` and `waLink()`.
- `src/projects.css` — `aria-pressed` selectors; `.pj-close` 44 px on coarse pointers.
- `public/404.html` — EN/FR/AR with path-based language switch.
- `README.md`, `docs/LAUNCH.md`, `wrangler.jsonc` — documentation/consistency.
- `.gitignore` — owner's earlier change (`.claude/`), untouched by this work.

Created:
- `tests/content.test.mjs` — content, copy parity, asset existence, WhatsApp, locale, JSON-LD, counter, ARIA, asset paths, 404.
- `tests/build.test.mjs` — production build in a temp copy: three pages, robots, llms, sitemap, canonical/alternates, CI guard.
- `tests/browser.test.mjs` — optional Playwright tests (keyboard, focus order, image transfer, reduced motion, no-WebGL, navigation race, mobile target); skip cleanly when Playwright/Chrome are absent.
- `DAR_REMEDIATION_REPORT.md` — this report.

No dependencies were added or changed (`package.json`, `package-lock.json` untouched).

## 5. Before/after performance

| Metric (Playwright, 390×844 mobile) | Before | After |
|---|---|---|
| Total transfer on first load | 5,621 KB | **2,177 KB** |
| Project image transfer | 5,540 KB | **2,097 KB** |
| Project image requests | 22 full-size | 22 `-sm` (640×800) |
| Full-size images requested up front | 22 | **0** |
| After opening one project | (already loaded) | +229 KB, 1 request (that project's full image) |
| Desktop total transfer after Enter | 6,358 KB, 30 project requests | **2,177 KB, 22 requests** |
| Decoded image memory (22 canvases) | ~110 MB (1024×1280×4) | ~45 MB (640×800×4) |
| Gallery WebGL chunk | 540.6 KB (142.2 KB gzip) | 542.8 KB (143.2 KB gzip) |
| No-WebGL load | includes gallery chunk + console error | no gallery chunk, no console error |

Rendering quality: grid cards and detail cards were screenshotted before and after; the 640×800 source is at or above the on-screen size of both (phone detail ≤ 312 CSS px wide at DPR 2). Detail views fetch the 1024×1280 original.

## 6. Accessibility improvements

- Keyboard can reach the gallery (Tab), move a cursor (arrows, Shift = 2 cells, in RTL the cursor still maps to the visual grid), open a project (Enter/Space) and close it (Esc). The canvas `aria-label` names the card under the cursor in the current language.
- Clipped static list is `inert`: no invisible focus stops; skip link remains first.
- Focus returns to the opener (canvas, dial) when a detail closes; closing screen returns focus to the dial.
- Detail panel and closing screen are labelled dialogs/modal surfaces with a Tab trap.
- View switcher is an ARIA toggle-button group that no longer claims incomplete tab semantics.
- Mobile Close target is 44 px.
- Reduced-motion: no continuous motion, no glide, instant views, no timer-driven dial; the closing screen stays reachable from the dial button.

## 7. Mobile and responsive improvements

- 33 viewport × language combinations (11 sizes from 320×568 to 1920×1080 plus 844×390 landscape; EN/FR/AR) loaded, entered, switched all three views: no horizontal overflow, no clipped top bar, no console errors, no failed requests. 320×568 FR/AR About text fits.
- Touch targets on coarse pointers: Close 75×44; view buttons 44 px; language links 44 px; footer links 44 px.

## 8. Functional correctness improvements

- Detail/close/Forward race fixed; end-screen keep/dial race fixed; focus timers cancelled.
- `popstate` back/forward keeps URL, panel, and view consistent (tested).
- Image load for a closed detail is discarded; navigation to another project never shows a stale image.
- Reduced-motion preference changes during a session are picked up.

## 9. SEO and localization improvements

- JSON-LD `slogan` localized per language; `inLanguage`, `name`, `url`, `CollectionPage`, `ItemList` verified.
- Canonical, hreflang alternates and x-default verified in the build test for all three languages.
- `localeFromPath` handles `?query` and `#fragment`; no false positives for `/area/`, `/arabc`, `/AR/`.
- 404 page serves EN/FR/AR with correct `lang`/`dir` and links, keeping `noindex`.
- Arabic About counter is `dir="ltr"` so numbers read correctly in RTL.
- Language nav links and `aria-current` verified in all languages.

## 10. Defensive security review

- No new `innerHTML`, attribute interpolation or URL construction from data. `waLink()` URL-encodes the message and the number is a constant digit string.
- JSON-LD still serialized with `JSON.stringify(...).replace(/</g, '\\u003c')`.
- Project hashes still compared against known slugs only.
- 404 page has no external resources and no user input beyond `location.pathname` (only tested against `^/fr` / `^/ar`).
- No secrets added; `npm audit` 0; no dependency changes; existing security headers untouched.
- CSP: **not added.** A strict CSP would need auditing Cloudflare's injection and inline styles set by `gallery.js`; doing it without a staging check risks breaking the gallery. Recommended later with `Content-Security-Policy-Report-Only` first. HSTS `includeSubDomains`/`preload` deliberately not enabled without owner confirmation.
- No backend/auth/database exists; not applicable.

## 11. Architecture and code-quality improvements

- Gallery remains one module; changes are localized and follow existing patterns (`makeItem`, `step`, `setView`).
- Timer handles and load jobs are tracked and cancelled instead of relying on ordering.
- `hasWebGL()` is a small pure function in the entry point.
- `waLink` in `content.js` gives one source of truth shared by build-time HTML and the browser.
- No large refactor; no new dependency; no framework change.

## 12. Duplication resolution

See the duplication table in §3. DUP-1 and DUP-2 consolidated and tested; DUP-3/4/5/7 intentionally kept; DUP-6 verified by test.

## 13. Automated tests added

- `tests/content.test.mjs` (10 tests): slugs uniqueness, image files, all used copy keys exist in all languages, copy/stage/content key parity, locale routing, WhatsApp source + encoding, localized JSON-LD/canonical/alternates/aria-current, About counter, ARIA roles, asset paths, 404.
- `tests/build.test.mjs` (2 tests): full production build in a temp copy (3 pages, sitemap, robots, llms, 404, headers, localized JSON-LD, alternates), no-`SITE_URL` behavior and CI guard.
- `tests/browser.test.mjs` (7 tests, require Playwright-Core + Chrome; skip otherwise): keyboard open/close/focus, invisible focus stops, image transfer budget, reduced motion, no-WebGL, navigation race, mobile touch target/overflow.
- Existing `tests/page.test.mjs` unchanged (3 tests still pass).
- Final run: **22 pass, 0 fail** (with Playwright available via `PW_PATH`); without Playwright, 15 pass, 7 skip.

## 14. Browser compatibility results

- **Chromium** (headless Chrome via Playwright-Core, SwiftShader WebGL): all desktop, mobile, touch, reduced-motion, no-WebGL, keyboard, image-loading, landscape, failed-image and 110 s cycle tests passed.
- **Firefox / WebKit:** not tested — Playwright browsers for those engines are not installed in this environment. Recommended before release.

## 15. Visual regression results

- Baseline and after screenshots for desktop intro/gallery/About/By stage/detail/end, mobile gallery/About/detail, Arabic About, no-WebGL, 404 (EN/FR/AR), 320 px About (FR/AR), landscape.
- Changes are confined to: 44 px Close button on coarse pointers; Arabic counter now `01 / 07`; About/By stage views no longer animate under reduced motion; 404 shows the right language.
- No layout shift, overflow or colour/typography change observed; gallery cards and detail images look unchanged.

## 16. Remaining risks and limitations

- Firefox and WebKit were not exercised.
- Live Cloudflare `_headers`, 404 handling and redirect behavior cannot be verified locally (`vite preview` serves the SPA fallback for unknown paths and ignores `_headers`).
- The keyboard cursor is a grid-cell selector, not a spatial neighbour search; on shuffled grids it moves cell-to-cell predictably but can land on a stage label or promise card (which announces itself and does nothing on Enter).
- The 110 s auto-closing screen is intentional; if product wants it to stop after "Keep exploring", that is a small follow-up.
- `setView` uses a 0 ms tween for direct/calm transitions; verified visually to be instant.
- No commit was made; all changes are uncommitted on `fix/dar-audit-remediation`.

## 17. Items requiring business-owner confirmation

- **Phone number:** site uses `+961 79 004 108` / WhatsApp `96179004108`; brand guide lists `+961 81 630 387` (LAUNCH.md). Unchanged; needs owner decision.
- Wording in `src/data.js` / `src/content.js` flagged in LAUNCH.md ("No advance payment…", "on time, on budget", "The Most Trusted Name in Construction.") and Arabic native review remain open.
- Whether "Keep exploring" should prevent the closing screen from reopening at 180° (S-01).
- Image cache duration for `/projects/*` and `/brand/*` (S-04).

## 18. Items requiring Cloudflare deployment verification

- `public/_headers` actually applied (security headers + cache rules).
- `/ar` and `/fr` trailing-slash redirects, unknown path → `dist/404.html` with correct status 404.
- The multilingual 404 page on the live domain (script + CSS working behind Cloudflare).
- `sitemap.xml`, `robots.txt`, `llms.txt` reachable at the live domain.
- Optional: CSP in report-only mode.

## 19. Final Git working-tree summary

- Branch: `fix/dar-audit-remediation`; HEAD unchanged at `0b091cc`.
- `git diff --check`: clean.
- Modified: `.gitignore` (owner's pre-existing change), `README.md`, `docs/LAUNCH.md`, `public/404.html`, `src/content.js`, `src/data.js`, `src/gallery.js`, `src/main.js`, `src/page.js`, `src/projects.css`, `wrangler.jsonc`.
- New: `DAR_REMEDIATION_REPORT.md`, `tests/content.test.mjs`, `tests/build.test.mjs`, `tests/browser.test.mjs`.
- Not committed, not pushed, not deployed. `.claude/settings.local.json` untouched.

## 20. Production-readiness assessment

Functionally and accessibly ready for release, pending: Firefox/WebKit smoke test, the open owner confirmations in §17, and a Cloudflare staging check of headers/404/redirects (§18). No blockers remain in the codebase itself.

---

## Plain-language summary

**Fixed:** keyboard users can now browse and open projects; the hidden list no longer traps focus; the gallery pulls small images first (~2.1 MB instead of ~5.5–6.3 MB) and loads the big one only when a card opens; reduced-motion really stops motion and the timer; the Arabic counter reads `01 / 07`; closing and reopening a project quickly no longer leaves a hidden panel; the mobile Close button is 44 px; focus comes back where it was; `/ar?debug`-style URLs get Arabic in dev; structured data and the 404 page speak all three languages; WhatsApp links come from one place; docs match the code.

**Preserved:** the design, colours, fonts, gallery look and animations (normal motion), all EN/FR/AR copy, all 22 projects and slugs, the phone/WhatsApp number (still the same one), the three render paths (static HTML, WebGL, 404), and the architecture (Vite + three.js + Node test runner).

**Outstanding:** Firefox/WebKit test, live Cloudflare checks, and three business decisions (phone number vs brand guide, "Keep exploring" vs auto-closing screen, image cache lifetime).
