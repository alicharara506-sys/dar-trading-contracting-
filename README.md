# DAR Trading & Contracting: projects website

The projects gallery for **DAR Trading & Contracting** (Beirut, Lebanon), in English, French and Arabic.

Visitors drag through photo cards of the work DAR does (design, structure, plumbing, electrical, finishing, delivered). Each card opens a project page that shows the stages, each checked before it is paid ("Results First. Payment Follows."). As the visitor explores, the DAR mark turns from 0° to 180°; at 180° a closing screen and the footer appear.

| Language | URL path |
|---|---|
| English | `/` |
| French | `/fr/` |
| Arabic (right to left) | `/ar/` |

## Stack

- **Vite 8**: build and dev server. There is no framework.
- **three.js**: the WebGL gallery. The entry script checks for WebGL first and imports the gallery chunk only where it works; without WebGL the server-rendered page stays as-is.
- **Server-rendered HTML**: every page is complete HTML at build time, including all 22 projects as real text. Search engines, AI assistants, screen readers and browsers without WebGL see the full content. The gallery then runs on top of it.
- **Fonts**: Inter (Latin) and Cairo (Arabic), self-hosted from `@fontsource-variable`.
- **Hosting**: static files only. There is no server code and no database.

## Run it

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev        # http://127.0.0.1:3290  (also /fr/ and /ar/)
npm test           # content and rendering checks
npm run lint
npm run build      # writes dist/
npm run preview    # serves dist/ at http://localhost:3291
```

### Build with the live domain

Set `SITE_URL` when building for production. It adds the canonical links, the `hreflang` alternates, `sitemap.xml` and absolute links in `llms.txt`:

```bash
SITE_URL=https://www.example.com npm run build
```

Without `SITE_URL` the site still works locally, but the domain-specific SEO tags are left out. On Cloudflare (or any CI) the build stops if `SITE_URL` is missing.

See **[docs/LAUNCH.md](docs/LAUNCH.md)** for the open items before going live.

## Deploy on Cloudflare

The output in `dist/` is plain static files. Either way below works.

**Option A: Workers static assets** (uses `wrangler.jsonc` in this repo)

```bash
npm run build
npx wrangler deploy
```

**Option B: Pages, connected to this Git repo** (Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git)

- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables: `NODE_VERSION=22`, `SITE_URL=https://<the live domain>`

`public/_headers` sets the security headers and long cache times for hashed assets and images. `public/404.html` is the not-found page, in English, French and Arabic (picked from the URL path).

## Files

```
index.html               page template; the HTML is filled in at build time
vite.config.js           renders each language into the template
tools/build-locales.mjs  after the build: /fr/ and /ar/ pages, robots.txt, llms.txt, sitemap.xml
src/
  main.js                entry: styles, checks WebGL, then loads the gallery
  gallery.js             the WebGL gallery (views, drag, keyboard, dial, project pages, closing screen)
  page.js                server-rendered HTML for the page, the footer and the JSON-LD (localized per language)
  data.js                the 22 projects, the stages and all page copy (EN / FR / AR)
  content.js             company details and `waLink()` (also used for llms.txt and the gallery)
  icons.js               stage icons (from the DAR Visual Identity) and contact icons
  base.css               fonts, brand tokens, reset
  projects.css           everything visible on the page
public/
  projects/              card images: 1024×1280 WebP plus a 640×800 "-sm" copy (the gallery loads the -sm copy; the full image loads when a card is opened). hillside-villa.webp is 1120×1400
  brand/                 DAR logos
tests/                   content, rendering, build-output and locale tests (node --test)
```

## Editing content

- **Add a project**: add an entry to `projects` in `src/data.js` (slug, kind, EN/FR/AR name, line and alt text). Put `work-<slug>.webp` (1024×1280) and `work-<slug>-sm.webp` (640×800) in `public/projects/`, then update the count in `tests/page.test.mjs`.
- **Change text**: all copy is in `src/data.js` (`copy`, `stages`) and `src/content.js`.
- **Phone, email, WhatsApp**: `company` in `src/content.js` (single source of truth; `waLink()` builds every `wa.me` link from `company.whatsapp`).

## Brand rules

- **Colours**: orange `#D94F1E`, black `#111`, white, charcoal `#2B2B2B`, off-white `#F2EFE9`, greys `#555` / `#888` / `#AAA`.
- **No gradients**, and no orange text on white.
- **The DAR mark** is a ring to the left of a tall line, and the ring stays on the left in Arabic too. It is drawn in `src/page.js` to the Visual Identity proportions.
- **Type**: Arial Black (Inter 900 on Android) for headings, Inter for text, Cairo for Arabic.

## Notes

- The Arabic copy is a draft and needs a native review.
- The site respects `prefers-reduced-motion`: the intro and view changes are static, nothing moves or advances the dial on a timer, and the closing screen opens only from the dial button.
