# DAR Trading & Contracting — Final UI/UX and Code Review

**Branch:** `fix/dar-audit-remediation` (HEAD `0b091cc`, nothing committed, pushed, merged or deployed)
**Reviewer pass:** independent verification of `DAR_REMEDIATION_REPORT.md` plus a fresh defect hunt.
**Scope note:** this pass confirmed the previous remediation (all 22 tests pass, 7 browser tests with Playwright), then found and fixed 6 additional issues that the previous report missed or left open. It also produced the missing final report (this file): Lighthouse measurements, an axe-core scan, and the acceptance-criteria checklist.

---

## 1. Executive summary

The previous remediation holds up. I re-ran every automated test with Playwright enabled (**25 pass, 0 fail, 0 skipped**), re-checked the code by hand, and probed the running site in Chromium. Everything the earlier report claimed about keyboard access, image budgeting, reduced motion, the navigation race, the Arabic counter and the localized 404 checked out.

That pass missed, however, several things that only show up when you look at the accessibility tree, at real keyboard use, or under a slow network:

1. **The gallery canvas was invisible to assistive technology.** `.pj-stage` carried `aria-hidden="true"`, so the `role="img"` canvas and its keyboard label were pruned from the accessibility tree. The WebGL canvas added in the previous pass was therefore a keyboard route, not an equivalent screen-reader route.
2. **Arrow keys in the gallery cycled between two cards.** The cursor tool used a polar formula on integer grid cells and bounced back and forth; from the centre screen, Right and Down kept landing on the same two cells instead of moving to a neighbour.
3. **Three footer `<nav>` landmarks shared one accessible name** with the header (`Language` / `Langue` / `اللغة`), an axe-core `landmark-unique` violation on every view. The 404 page also had no `<h1>`.
4. **A full-size image could download on first load.** `main.js` removed the static-list image sources only after the 543 KB gallery chunk had arrived; under CPU throttle that is late enough for the hidden list to start fetching full-size images (seen once in the first load test: "no full-size image in the first load" failed). Since the previous pass ships `-sm` images to keep the first load near 2 MB, this was a real regression risk. The stripping now happens in `main.js` before the chunk is requested, and the sources are restored if the chunk fails to load, aborts or throws.
5. **Promise-card text in the static (no-WebGL) list failed contrast** (white on brand orange = 4.12:1, axe-core serious). Now ink on orange, matching the brand's button style.
6. **Smaller items:** the canvas had focusable-but-not-announced semantics (no live region; the label changes silently), the `pj-detail` dialog used `<article role="dialog">` (axe flags `aria-allowed-role`), the list behind the modal dialog was not `inert` (Tab needed a manual trap; now the background is inert like a native dialog), placeholder cards allocated a 640×800 canvas per failed photo, there was no WebGL context-loss recovery, and `keydown` ignored modifier keys.

All six are fixed and covered by tests where practical. No dependency changed (`npm audit` 0), no new HTML sinks or URLs, no design or copy change beyond the one contrast correction in the static list (not visible while the WebGL gallery is running).

---

## 2. Overall assessment

| Dimension | Previous report | This pass |
|---|---|---|
| Automated tests | 22 pass, 0 fail | **25 pass, 0 fail, 0 skipped** (3 new browser tests + 1 new content test, 1 rewritten) |
| Lint / audit / build | clean | clean / 0 / ok |
| Visual identity | unchanged | unchanged (screenshots EN/FR/AR desktop + mobile + 404 re-captured; only static-list promise body colour changed) |
| Accessibility | axe not run | axe-core: **0 violations** in gallery, about, stage, detail, mobile and 404; remaining findings are the `?debug` overlay only (a test-only element, §11) |
| Responsive | 33 viewport × language combos | re-verified at 1440×900, 1280×800, 390×844 (touch) plus the existing matrix |
| Performance | no Lighthouse | **Lighthouse 12.2.1 measured** (§11) — scores are modest under software rendering; the real transfer target is met |

---

## 3. Portfolio effectiveness

The site answers the first-time visitor's questions: what DAR does (intro + six stages), how it works (the "you check, then you pay" detail page), proof of work (22 cards, by visuals and by stage), company identity (About us ring) and how to start a project (WhatsApp CTA on the closing screen, detail page, static list and footer). No invented statistics, clients or certifications were added. No content change was made in this pass.

Observations for the owner (not implemented, §23): the project photography is AI-generated illustration (`src/data.js` comment) while the copy describes DAR's own method — real dated site photos remain the single largest credibility upgrade. The phone number discrepancy (site `+961 79 004 108` vs brand guide `+961 81 630 387`) is still open (§24).

---

## 4. Professional UI evaluation (subjective)

The design language is coherent: black intro, beige gallery, orange only as accent, display typography, the turning mark as a progress motif. This pass did not change the look. The one visual change is in the no-WebGL static list (promise body text `#111` instead of `#fff` on orange) — required for 4.5:1 contrast; it matches the existing `.pj-btn` treatment, so it reads as part of the system rather than a new style.

Small nits noticed and deliberately left (design is intentional or owner-owned):
- The About-us ring's background cards are blurred by design; the foreground slide text sits over beige, legible.
- In Arabic desktop About the ring's centre sits left of the viewport midpoint (`cx = vw * .2 * -1`), so it balances the right-aligned slide text. Confirmed correct in the `ar-about.png` capture.

---

## 5. User experience evaluation

- Keyboard path: Tab → canvas, arrow keys move a card to the centre and announce it, Enter/Space opens it, Esc closes and returns focus, Tab cycles inside the open dialog/closing screen. **Verified** in the new browser test; arrows now move to a *different* card in every direction and the card named in the label is the one that opens.
- The Enter button hides itself on entry; a keyboard visitor who pressed it now lands in the gallery (focus moves to the canvas) instead of on `<body>`.
- Pointer/touch path unchanged: drag, momentum, hover, click-to-open, dial, Keep exploring.
- Modifier keys (Ctrl/Meta/Alt + arrow) are no longer swallowed by the gallery.

---

## 6. Mobile responsiveness

Re-verified 390×844 (touch, DPR 2): no horizontal overflow, Close button 44 px, first load still only `-sm` images. The full matrix from the previous report (320×568 → 1920×1080, 844×390 landscape, EN/FR/AR) was not re-run this pass and remains as reported there — **NOT RE-TESTED** this pass.

---

## 7. Desktop evaluation

Re-verified 1440×900 and 1280×800 in Chromium: intro, By visuals, About us, By stage, keyboard selection, detail, closing screen, no-WebGL static list, 404. No console errors, no failed requests. See screenshots in `C:/tmp/pw-review/final/` (EN/FR/AR).

---

## 8. Arabic and multilingual

- EN/FR/AR pages built with correct `lang`/`dir`; language-nav labels are now distinct between header and footer (`Language` vs `Site languages`, `Langue` vs `Langues du site`, `اللغة` vs `لغات الموقع`) — new keys `foot.languages` in all three languages.
- Arabic About counter still `01 / 07` (fresh capture `ar-about.png`).
- The 404 page now has one `<h1>` per language.
- Arabic copy review by a native speaker remains open (§24).

---

## 9. Interactive gallery

- First load budget holds: 22 `-sm` requests, 0 full-size, under 2.3 MB (asserted by test, measured on a fresh build).
- Slow chunk: with the gallery chunk delayed 2.5 s, **0 project requests** are made during the wait; after enter, 22 `-sm`, 0 full-size (`chunkfail.mjs` probe).
- Blocked chunk: `pj-gl` is not applied, list links stay focusable, all 22 static-list images get their `src`/`srcset` restored, **0 page errors**.
- WebGL context loss: `webglcontextlost` is prevented and the canvas recovers after `restoreContext` without a page error; views still switch (new test).
- A failed photo no longer allocates a new 640×800 canvas per card — one shared placeholder texture is used.
- Promise-card and label canvases wait for the required font before drawing.
- Detail view now drops the previous full-size texture before starting a new load, and detail/list/end overlays make the clipped list `inert` while open.

---

## 10. Accessibility

Automated: **axe-core 4.x** run on Chromium against the production preview — intro, gallery, about, stage, detail, mobile, AR, FR, no-WebGL static, 404.

| Surface | Result |
|---|---|
| Gallery, About, By stage (EN/FR/AR, mobile) | **0 violations** |
| Project detail dialog (EN/FR/AR, mobile) | **0 violations** (was `landmark-unique`) |
| No-WebGL static list | **0 violations** (was `color-contrast`, 6 nodes) |
| 404 (EN) | **0 violations** (was `page-has-heading-one`) |
| Intro with `?debug` | 1 finding: the debug `<pre>` is outside landmarks — test-only overlay, not present on the public page |

Verified by test: the canvas is in the accessibility tree with its localized name, the live region mirrors the label on every arrow key, the list is inert while a dialog is open and not inert after closing, the clipped list's project and contact text stays in the accessibility tree.

**Not done:** no screen reader (NVDA/JAWS/VoiceOver/TalkBack) was actually run; the above is automated inspection plus accessibility-tree queries. **NOT TESTED.**

---

## 11. Performance measurements

Lighthouse 12.2.1 (npx, local `vite preview`), Chromium headless on **software WebGL (SwiftShader)** in a shared desktop session. Absolute scores are depressed by the environment (context/traffic noise across runs) — treat the numbers as directional, not as field data.

| Run | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | Bytes |
|---|---|---|---|---|---|---|---|---|---|
| Mobile before this pass | 69 | 100 | 100 | 100 | 1.6 s | 3.5 s | 0.05 | 820 ms | 3,070 KiB |
| Mobile after (run 1) | 54 | 100 | 100 | 100 | 2.3 s | 3.5 s | 0 | 2,070 ms | 2,340 KiB |
| Mobile after (run 2) | 57 | 100 | 100 | 100 | 2.0 s | 3.2 s | 0 | 2,020 ms | 2,340 KiB |
| Mobile after (run 3) | 55 | 100 | 100 | 100 | 2.1 s | 3.3 s | 0 | 2,200 ms | 2,340 KiB |
| Desktop before | 70 | 100 | 100 | 100 | 0.4 s | 0.8 s | 0.031 | 1,030 ms | 2,339 KiB |
| Desktop after | 67 | 100 | 100 | 100 | 0.5 s | 0.5 s | 0.031 | 1,630 ms | 2,340 KiB |

Notes:
- Transfer dropped **3,070 → 2,340 KiB** on mobile (the `-sm`-only first load).
- The performance score did **not** improve and TBT rose; runs are noisy (the same build scored 54/57/55) and the main-thread cost is the 543 KB three.js gallery chunk (`bootup-time`: gallery chunk 8.6 s CPU under Lighthouse's 4× mobile throttle on SwiftShader, `scriptEvaluation` 6.4 s total). This is software-rendered lab data; on a real GPU the chunk initialisation is far cheaper. LCP 3.2–3.5 s and TBT >200 ms therefore **miss the stated targets in this lab environment**. No claim is made about real-device INP/LCP.
- Bundle sizes unchanged in kind: gallery 544.7 KB (143.85 KB gzip), entry 2.86 KB, CSS 20.75 KB; HTML ~48 KB. `npm audit`: 0 vulnerabilities. No dependency changes.

---

## 12. Technical code review (this pass's changes)

| # | Problem | Root cause | Fix | Files | Test |
|---|---|---|---|---|---|
| R-01 | Keyboard accessibility route invisible to screen readers | `.pj-stage` had `aria-hidden="true"` from before the canvas became focusable | Removed `aria-hidden`; stage is an empty div when WebGL does not run | `src/page.js` | content test + browser test checks AX tree |
| R-02 | Arrow keys bounced between two cards | Cursor was a grid-cell index advanced by a polar step; rounding left it alternating | Cursor is now the actual card item; `kbMove` picks the nearest card in the arrow's direction (screen/wrapped-distance aware) and centres it | `src/gallery.js` | browser test: 4 arrows → 4 distinct cards, each at centre, label names the opened card |
| R-03 | Footer language navs shared the header's accessible name; 3× `landmark-unique` | One label string for header and 3 footers | `langNav()` takes a label; footers use `foot.languages`, header keeps `Language`/`Langue`/`اللغة` | `src/page.js`, `src/data.js` | content test asserts 4 navs, 2 distinct labels, header unique |
| R-04 | 404 page had no `<h1>` | The previous 404 rewrite used `<strong>` | Each language block has `<h1>` + `<p>` | `public/404.html` | axe scan on 404 = 0 violations; content test still passes |
| R-05 | Full-size image could start loading on first load | List images stripped only inside the lazily-imported gallery chunk | Strip in `main.js` before `import()`; restore sources if the chunk fails/aborts or `mountProjects` returns false | `src/main.js`, `src/gallery.js` | existing 2.3 MB test + slow-chunk probe (0 requests during delay) + blocked-chunk probe (22 restored) |
| R-06 | Static-list promise body white on orange 4.12:1 (axe serious) | Colour choice | `color: var(--pj-ink)` on `.pj-promises p` | `src/projects.css` | axe scan = 0 violations; visual check of static list |
| R-07 | Canvas label changes not announced; keyboard Enter left focus on hidden button | No live region; no focus move on enter | Visually hidden `aria-live="polite"` paragraph mirrors the label; `enter()` focuses the canvas when activated via keyboard (`:focus-visible`) | `src/gallery.js` | browser test asserts live text equals label |
| R-08 | Dialog host was `<article role="dialog">`; background list not inert; Tab relied on a manual trap alone | Semantic choice; `inert` was only set for tabIndex | Host is `<div role="dialog">`; `.pj-list` gets `inert` while detail or closing screen is open, removed on close; trap retained | `src/page.js`, `src/gallery.js` | navigation test: inert true while open, 12 Tabs stay in dialog, inert false after close |
| R-09 | No WebGL context-loss handling | Not implemented | `webglcontextlost` prevented; on restore material flags re-applied | `src/gallery.js` | new browser test: lose + restore, view still switches, no page errors |
| R-10 | Failed photo allocated a texture per card; fonts not awaited for canvas cards | `placeholderCanvas()` called per failure; `fonts.ready` not per-face | One shared placeholder texture; `document.fonts.load` for the face each canvas uses | `src/gallery.js` | build + manual checks; no regression in existing tests |
| R-11 | Modifier+arrow swallowed | Key handler ignored modifiers | Early return on ctrl/meta/alt | `src/gallery.js` | lint + manual check |
| R-12 | `renderProjectsPage` returned `<article>` detail; tests updated accordingly | — | Tests updated to new markup and stronger assertions | `tests/content.test.mjs`, `tests/browser.test.mjs` | all pass |

`grep -n "\bc\.x"` false-positive guard: the test that scans copy keys caught a local variable `c` shadowing the copy object (`src/gallery.js` `kbMove`) during development and it was renamed; final tests pass.

---

## 13. Previously fixed issues independently verified

| ID | Verification this pass |
|---|---|
| BUG-01 inert list / no hidden tab stops | Browser test passes; additionally `inert` while a dialog is open, removed on close. |
| BUG-02 `-sm` first load | Test passes on fresh build; slow-chunk probe shows 0 project requests before the chunk; detail still fetches exactly 1 full image. |
| BUG-03 reduced motion | Browser test passes (static intro, idle dial, instant view switch, manual end screen). |
| BUG-04 keyboard gallery | Test passes; now also in the AX tree, live-announced, arrows land on distinct neighbours. |
| BUG-05 Arabic counter | Build + content test pass; `ar-about.png` shows `01 / 07`. |
| BUG-06 navigation race | Test passes; list inert state checked alongside. |
| BUG-07 44 px Close | Test passes on 390×844 touch. |
| BUG-08 localeFromPath | Content test passes. |
| BUG-09 localized JSON-LD slogan | Build test passes. |
| BUG-10 no-WebGL gate | Test passes; blocked-chunk probe restores static list. |
| BUG-11 focus restore | Test passes. |
| BUG-12 docs/config | Unchanged from previous pass. |
| BUG-13 multilingual 404 | Local file + axe pass; live Cloudflare behavior still pending deploy. |

---

## 14. Newly discovered bugs (this pass)

Listed as R-01 … R-12 in §12. No critical bug found; the most consequential were R-01 (screen-reader route silently removed), R-02 (keyboard navigation practically broken beyond one step), R-04 (404 heading), R-05 (full-size download regression risk), R-06 (contrast).

---

## 15. UI improvements implemented

- Static-list promise body colour → ink (contrast; matches buttons).
- 404: proper `<h1>` per language.

No other visual changes; design preserved.

## 16. UX improvements implemented

- Keyboard gallery: cursor now moves to true neighbours and centres them; arrow keys feel predictable in every direction.
- Canvas announces the card under the cursor via a polite live region.
- Enter via keyboard lands focus in the gallery.
- Browser shortcuts (Ctrl/Cmd/Alt + arrow) work again.
- Modals make the background list inert, like a native dialog.

## 17. Code improvements implemented

- Entry script owns image-suspension/restore around the lazy gallery chunk; `mountProjects` returns `true`/`false`.
- Shared placeholder texture; font-aware canvas drawing; texture dropped before a new detail load.
- WebGL context loss handlers and material restyle on restore.
- `langNav` accepts a label; `foot.languages` copy key (EN/FR/AR).

---

## 18. Before-and-after visual comparisons

Captured in `C:/tmp/pw-review/final/` (this pass) and `C:/tmp/pw-review/{baseline,after}/` (previous pass):

- EN desktop: intro, visuals, about, stage, keyboard-right, detail, end.
- EN mobile 390×844: intro, visuals, about, stage, detail (`#kitchen`).
- AR desktop: about (`01 / 07`, ring left of text), detail (`#hillside-villa`).
- FR desktop visuals; no-WebGL static top.
- 404: re-checked by axe (no heading/landmark violations).

Visual differences versus the previous pass: (a) static-list promise body text black instead of white (only visible without WebGL or with the chunk blocked); (b) no other intentional difference. `kb-right.png` shows a different card centred after one arrow press (was alternating between two cards).

---

## 19. Complete list of modified files

Modified in this pass:
- `src/gallery.js` (R-02, R-05 return value, R-07, R-08, R-09, R-10, R-11)
- `src/main.js` (R-05)
- `src/page.js` (R-01, R-03, R-08)
- `src/data.js` (R-03: `foot.languages` ×3)
- `src/projects.css` (R-06)
- `public/404.html` (R-04)
- `tests/content.test.mjs` (updated dialog assertion, new a11y/language-label test)
- `tests/browser.test.mjs` (two new tests, stronger assertions in two existing tests)
- `DAR_FINAL_UI_UX_AND_CODE_REVIEW.md` (this report)

Still modified from the previous remediation (untouched by this pass except where above):
`.gitignore` (owner's change), `README.md`, `docs/LAUNCH.md`, `src/content.js`, `wrangler.jsonc`, plus untracked `DAR_REMEDIATION_REPORT.md`, `tests/build.test.mjs`.

`git diff --stat` (total working tree vs `0b091cc`): 11 files changed, 344 insertions(+), 95 deletions(-).
No commits, pushes, merges or deploys. `.claude/` untouched.

---

## 20. Automated test results

```
PW_PATH=…/playwright-core npm test   →  tests 25, pass 25, fail 0, skipped 0
npm run lint                         →  clean
npm run build                        →  ok (gallery 544.70 kB / 143.85 kB gzip)
npm audit                            →  0 vulnerabilities
git diff --check                     →  clean
```

The 3 original `tests/page.test.mjs` tests, the 12 content tests, the 2 build tests and the 9 browser tests all pass with Playwright enabled via `PW_PATH`. Without Playwright, the 9 browser tests skip cleanly (16 pass, 9 skip) — counted as skipped, not passed.

---

## 21. Browser compatibility results

- **Chromium** (headless Chrome stable, Playwright-Core 1.62.1): all tests and probes pass.
- **Firefox / WebKit**: **NOT TESTED** — no Firefox binary installed and only the `chromium` Playwright build is available locally. No actual iPhone/Safari or Android tested.

---

## 22. Remaining limitations

- Lab Lighthouse used SwiftShader (software WebGL) — performance numbers are not representative of real devices; TBT/LCP targets were missed in this environment and remain **unverified on real hardware**.
- Real screen-reader testing (NVDA/VoiceOver/TalkBack) **NOT TESTED**.
- Live Cloudflare `_headers`, 404 routing and trailing-slash redirects **NOT TESTED** (local preview does not apply `_headers` or the Workers 404 handler).
- `?debug` overlay appears outside landmarks (test-only; not public).
- Firefox/WebKit **NOT TESTED**.
- The 110 s auto-closing screen remains intentional per previous decision.

---

## 23. Optional future recommendations

1. Replace the AI-illustration card photos with real dated site photos (owner content decision).
2. Preload only the 3 fonts actually used above the fold or subset the Cairo file further; minor.
3. Consider `Content-Security-Policy-Report-Only` first on staging (previous report's recommendation stands; not applied).
4. Add a Playwright WebKit + Firefox job in CI if those browsers become available.
5. If TBT matters on low-end Android, consider lowering initial texture work (e.g. defer `photoCanvas` for off-screen cards or cap `renderer.setPixelRatio` to 1.5 on low-DPR cheap phones); requires device measurements first.

---

## 24. Pending business-owner decisions (unchanged)

- Phone number: site `+961 79 004 108` vs brand guide `+961 81 630 387`.
- Wording confirmations listed in `docs/LAUNCH.md` §3.
- Native Arabic review.
- Whether "Keep exploring" should suppress a later closing screen.
- Image cache lifetime (`S-04`).

---

## 25. Final deployment-readiness assessment

**Codebase: ready for a staging deploy, not yet verified on production.** All automated tests pass, lint/build/audit clean, axe 0 violations on public views, no new console errors, transfer at ~2.3 MB. Remaining before calling it done: Firefox/WebKit smoke, real-device performance + screen-reader checks, and the Cloudflare post-deploy list in `docs/LAUNCH.md` / previous report §18. No blocker in code. Nothing was committed or deployed.

---

## Scores (out of 10)

Subjective dimensions are marked (S); measured or automated dimensions (M).

| Dimension | Score | Reasoning |
|---|---|---|
| Visual consistency | 9 (S) | Coherent brand system; only one contrast fix in the static list; screenshots unchanged elsewhere. |
| User experience | 8.5 (S) | Clear paths to projects and contact; keyboard path now works properly; minor: intro is the only way in for first-time mouse users and hint discoverability is visual only. |
| Portfolio presentation | 8 (S) | Strong narrative (stages, promises) and 22 well-written entries; placeholder AI photography limits real-world credibility. |
| Mobile responsiveness | 8.5 (M/S) | 390×844 and the earlier 33-combination matrix pass; not re-tested on physical devices this pass. |
| Accessibility | 8.5 (M) | axe 0 violations on public surfaces, full keyboard route, live announcements, inert modal background; screen-reader hardware testing not done. |
| Performance | 6.5 (M) | 2.34 MB first load met; lab Lighthouse 54–57 mobile / 67 desktop under SwiftShader, TBT > 2 s; real-device data missing. |
| Code quality | 8.5 (M) | Lint clean, no dead code found, defensive handling of chunk failure/context loss; gallery remains a single dense module (intentional). |
| Maintainability | 8.5 (M/S) | Tests cover behaviour and content; single-source WhatsApp/company data; docs updated; large gallery file is the main maintenance cost. |

---

## Plain-language summary

The last pass's fixes were real and still pass. This pass fixed what it missed: the gallery you reach with the keyboard was hidden from screen readers; arrow keys in the gallery jumped back and forth between two cards instead of moving to neighbours; three footer language links had the same name as the header's; the 404 page had no real heading; on a slow connection the hidden list could download full-size photos before the gallery loaded (now prevented, and restored if the gallery fails to load); the orange promise cards in the no-WebGL list had text below the contrast minimum; and a few smaller things (live announcements, dialog semantics, inert background, WebGL context-loss recovery, shared placeholder card, font-ready canvas labels, browser shortcuts).

**Tests:** 25 pass, 0 fail with Playwright; lint, audit and build clean. **axe-core:** 0 violations on every public view tested. **Lighthouse (lab, software WebGL):** accessibility/best-practices/SEO 100; performance 54–57 mobile, 67 desktop — first load is 2.34 MB, down from 3.07 MB, but TBT/LCP targets are not met in the lab and need real-device confirmation. **Not tested:** Firefox, WebKit, a real iPhone/Android, real screen readers, and live Cloudflare headers/404 behaviour.
