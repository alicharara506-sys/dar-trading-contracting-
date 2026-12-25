# Launch checklist

Before the site goes live:

1. **Domain.** Choose the domain and set `SITE_URL=https://<domain>` in the Cloudflare build settings. A build on Cloudflare without it stops with an error, on purpose: without it the canonical links, hreflang and sitemap are missing.
2. **Phone number.** Confirm the number. The site and the WhatsApp links use +961 79 004 108, but the brand guide lists +961 81 630 387. To change it, edit `company` in `src/content.js` (`phone`, `tel`, `whatsapp`); every `wa.me` link is built from `company.whatsapp` via `waLink()`. **Still open:** the brand guide lists a different number, so this needs owner confirmation before launch.
3. **Wording.** DAR to confirm these phrases: "No advance payment before progress is checked.", "on time, on budget" and "The Most Trusted Name in Construction." (`src/data.js`, `src/content.js`).
4. **Arabic.** Have a native speaker review the Arabic copy.
5. **After deploy:**
   - Check that `https://<domain>/sitemap.xml` and `/robots.txt` load.
   - Check that a missing page shows the 404 page.
   - Add the site to Google Search Console and Bing Webmaster Tools, and submit the sitemap.
6. **Listings.** Create a Google Business Profile (service area: Beirut / Lebanon, address hidden, category "General contractor"), with the same name and phone as the site. When the profiles exist, add their URLs as `sameAs` in the JSON-LD (`src/page.js`, `business`).

Recommended next: a short FAQ section (6–8 questions, EN/FR/AR), real dated site photos, a domain email address instead of Gmail.
