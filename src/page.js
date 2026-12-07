// Server-rendered HTML for /projects/: the full project list as real text (for search engines,
// AI answer engines, screen readers and visitors without WebGL), plus the empty shells the
// WebGL gallery fills in the browser.
import { company, content, locales } from './content.js';
import { copy, kinds, projects, projectsPath, promises, stages } from './data.js';
import { contactIcons, stageIcons, svgIcon } from './icons.js';

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// The DAR mark, to the proportions of the Visual Identity ("Logo Symbol Only"): a thin ring left of a tall
// square-ended line. Ring outer Ø = 32/130 of the line, ring stroke 4/130, line width 7/130, gap 12/130,
// ring top 6/130 below the line top. The ring's centre sits at (32, 32), the pivot the line turns around.
// The line is drawn turned 180°: rotate(180 32 32) gives the official mark (the dial's end state).
const mark = '<svg class="pj-mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="3.92" fill="none" stroke="currentColor" stroke-width="1.12"/><rect class="pj-mark__bar" x="22.2" y="1.76" width="1.96" height="36.4" fill="currentColor"/></svg>';

// Arrows and the colon depend on the language: Arabic reads right to left, French puts a narrow space before ':'.
const arrows = locale => locale === 'ar' ? { out: '↖', next: '←' } : { out: '↗', next: '→' };
const colon = locale => locale === 'fr' ? '\u202f: ' : ': ';
const langLabel = { en: 'Language', fr: 'Langue', ar: 'اللغة' };
const langNav = (locale, cls = '') => `<nav${cls} aria-label="${langLabel[locale]}">${locales.map(code => `<a href="${projectsPath(code)}" lang="${code}" hreflang="${code}"${code === locale ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`).join('')}</nav>`;

export function renderProjectsHead(locale, siteOrigin = '') {
  const c = copy[locale];
  const absolute = path => siteOrigin + path;
  const ogLocale = { en: 'en_US', ar: 'ar_LB', fr: 'fr_FR' };
  const url = siteOrigin ? absolute(projectsPath(locale)) : undefined;
  const id = siteOrigin ? absolute('/#dar') : '#dar';
  // One business entity for the whole site, linked from the page by @id. Only facts DAR has
  // published: no street address (service-area business), no reviews.
  const business = {
    '@type': 'GeneralContractor',
    '@id': id,
    name: company.name,
    ...(siteOrigin ? { url: absolute('/'), logo: absolute('/brand/dar-logo.png'), image: absolute('/og-image.jpg') } : {}),
    slogan: copy.en.endBody,
    telephone: company.tel.replace('tel:', ''),
    email: company.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Beirut', addressCountry: 'LB' },
    areaServed: { '@type': 'Country', name: 'Lebanon' },
    knowsLanguage: ['en', 'fr', 'ar'],
  };
  const list = {
    '@context': 'https://schema.org',
    '@graph': [business, {
      '@type': 'CollectionPage',
      ...(url ? { '@id': url, url } : {}),
      name: c.title,
      description: c.description,
      inLanguage: locale,
      about: { '@id': id },
      publisher: { '@id': id },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name[locale], description: p.line[locale], ...(siteOrigin ? { image: absolute(p.image.src) } : {}) })),
      },
    }],
  };
  return `
    <title>${esc(c.title)}</title>
    <meta name="description" content="${esc(c.description)}">
    <meta name="theme-color" content="#111111">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${esc(company.name)}">
    <meta property="og:title" content="${esc(c.title)}">
    <meta property="og:description" content="${esc(c.description)}">
    <meta property="og:locale" content="${ogLocale[locale]}">
    <meta name="twitter:card" content="summary_large_image">
    ${siteOrigin ? `<link rel="canonical" href="${esc(absolute(projectsPath(locale)))}">
    <meta property="og:url" content="${esc(absolute(projectsPath(locale)))}">
    <meta property="og:image" content="${esc(absolute('/og-image.jpg'))}">
    <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(c.ogAlt)}">
    <meta name="twitter:image" content="${esc(absolute('/og-image.jpg'))}">
    ${locales.map(code => `<link rel="alternate" hreflang="${code}" href="${esc(absolute(projectsPath(code)))}">`).join('')}
    <link rel="alternate" hreflang="x-default" href="${esc(absolute(projectsPath('en')))}">` : ''}
    <link rel="icon" href="/dar-icon.svg" type="image/svg+xml">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <script type="application/ld+json">${JSON.stringify(list).replace(/</g, '\\u003c')}</script>`;
}

/** About us, from DAR's company profile: slides the gallery turns through, and plain text without WebGL. */
function aboutSlides(locale) {
  const c = copy[locale], t = content[locale];
  const [storyK, storyT, storySub, storyBody] = t.story;
  return [
    { k: storyK, h: storyT, p: storySub },
    { k: storyK, h: promises[0].title[locale], p: storyBody },
    { k: t.purpose[0][0], h: t.purpose[0][1], p: t.purpose[0][2] },
    { k: t.purpose[1][0], h: t.purpose[1][1], p: t.purpose[1][2] },
    { k: c.valuesTitle, h: t.values.join(' · '), big: true },
    { k: t.why[0], h: t.why[1], list: t.why[2] },
    { k: c.servicesTitle, h: t.services[1] + ' ' + t.services[2], list: t.trades.map(tr => tr[0]) },
    { k: t.partners[0], h: t.partners[1], list: t.partnerCopy.map((pc, i) => (i ? 'HEK.HOUSE' : 'DCP') + colon(locale) + pc[2]) },
  ];
}
function renderAbout(locale) {
  const c = copy[locale];
  const slides = aboutSlides(locale);
  return `<section class="pj-about" aria-labelledby="pj-about-title">
      <h2 class="pj-sr" id="pj-about-title">${esc(c.views.about)}</h2>
      <div class="pj-about__mark" aria-hidden="true">${mark}</div>
      <ol class="pj-about__slides">${slides.map((sl, i) => `
        <li class="pj-about__s${sl.big ? ' pj-about__s--big' : ''}" data-i="${i}">
          <p class="pj-about__k"><span dir="ltr">${String(i + 1).padStart(2, '0')}</span> ${esc(sl.k)}</p>
          <h3>${esc(sl.h)}</h3>
          ${sl.p ? `<p>${esc(sl.p)}</p>` : ''}${sl.list ? `<ul>${sl.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        </li>`).join('')}
      </ol>
      <p class="pj-about__n" aria-hidden="true"><span>01</span> / ${String(slides.length).padStart(2, '0')}</p>
    </section>`;
}

/** Footer: the circles of the DAR mark beside every line. The work carries the six stage icons
 *  inside the ring with the line beside it (the mark), contact carries its icon inside the ring. */
function renderFooter(locale) {
  const c = copy[locale], f = c.foot;
  const ring = (icon, mod = '') => `<span class="pj-ring${mod}" aria-hidden="true">${icon ? svgIcon(icon) : ''}</span>`;
  const wa = 'https://wa.me/96179004108?text=' + encodeURIComponent(c.whatsappGeneral);
  return `<footer class="pj-foot">
      <div class="pj-foot__brand">
        <img src="/brand/dar-primary-black.webp" width="128" height="56" alt="${esc(company.name)}" loading="lazy">
        <p>${esc(c.endBody)}</p>
      </div>
      <div class="pj-foot__col"><p class="pj-foot__h">${esc(f.work)}</p>
        <ul class="pj-foot__work">${kinds.map(k => `<li>${ring(stageIcons[k], ' pj-ring--mark')}${esc(c.kinds[k])}</li>`).join('')}</ul></div>
      <div class="pj-foot__col"><p class="pj-foot__h">${esc(f.dar)}</p>
        <ul>${Object.entries(c.views).map(([k, label]) => `<li><a href="#pj-list-title" data-view-link="${k}">${ring('', ' pj-ring--dot')}${esc(label)}</a></li>`).join('')}</ul></div>
      <div class="pj-foot__col"><p class="pj-foot__h">${esc(f.contact)}</p>
        <ul>
          <li><a href="${wa}" target="_blank" rel="noopener">${ring(contactIcons.whatsapp)}WhatsApp</a></li>
          <li><a href="${company.tel}">${ring(contactIcons.phone)}<span class="pj-sr">${esc(f.phone + colon(locale))}</span><span dir="ltr">${esc(company.phone)}</span></a></li>
          <li><a href="mailto:${company.email}">${ring(contactIcons.email)}<span class="pj-sr">${esc(f.email + colon(locale))}</span>${esc(company.email)}</a></li>
          <li>${ring(contactIcons.location)}${esc(f.city)}</li>
        </ul></div>
      <div class="pj-foot__base">
        <p>© 2026 ${esc(company.name)}. ${esc(f.rights)}</p>
        ${langNav(locale)}
      </div>
    </footer>`;
}

export function renderProjectsPage(locale) {
  const c = copy[locale];
  const st = stages[locale];
  const card = (p, i) => `
        <li class="pj-item" id="${p.slug}" data-index="${i}">
          <figure class="pj-item__art"><img class="pj-item__photo" src="${p.image.sm}" srcset="${p.image.sm} 640w, ${p.image.src} 1024w" sizes="(max-width: 760px) 92vw, 300px" width="1024" height="1280" alt="${esc(p.alt[locale])}" loading="lazy" decoding="async"></figure>
          <div class="pj-item__text">
            <p class="pj-item__meta"><span>${esc(c.visual)}</span> · ${esc(c.kind1[p.kind])}</p>
            <h3>${esc(p.name[locale])}</h3>
            <p>${esc(p.line[locale])}</p>
          </div>
        </li>`;
  return `
  <a class="skip" href="#main">${esc(c.listTitle)}</a>
  <main id="main" tabindex="-1" class="pj" data-locale="${locale}">
    <header class="pj-top">
      <a class="pj-logo" href="${projectsPath(locale)}" aria-label="${esc(company.name)}"><img class="pj-logo--dark" alt="" src="/brand/dar-primary-black.webp" width="128" height="56"><img class="pj-logo--light" alt="" src="/brand/dar-secondary-white.webp" width="128" height="56"></a>
      <div class="pj-views" role="tablist" aria-label="${esc(c.nav)}" hidden>
        ${Object.entries(c.views).map(([k, label], i) => `<button type="button" role="tab" data-view="${k}" aria-selected="${i === 0}">${esc(label)}</button>`).join('')}
      </div>
      ${langNav(locale, ' class="pj-lang"')}
    </header>

    <section class="pj-intro" aria-labelledby="pj-title">
      ${mark}
      <h1 id="pj-title">${c.introTitle.map(esc).join('<br>')}</h1>
      <p>${esc(c.introBody)}</p>
      <button type="button" class="pj-enter" hidden>${esc(c.enter)}</button>
      <p class="pj-intro__by">${esc(company.name)}</p>
    </section>

    <div class="pj-stage" aria-hidden="true"></div>
    ${renderAbout(locale)}

    <div class="pj-hint" hidden><p class="pj-hint__k" data-hint></p><p>${esc(c.promiseHint)}</p></div>
    <div class="pj-hud" hidden>
      <button type="button" class="pj-dial"><span class="pj-sr">${esc(c.dial)} </span>${mark}<span class="pj-dial__deg" dir="ltr">0°</span></button>
      <button type="button" class="pj-info" aria-expanded="false" aria-controls="pj-note">i</button>
      <p class="pj-note" id="pj-note" hidden>${esc(c.conceptNote)}</p>
    </div>
    <p class="pj-tip" aria-hidden="true" hidden></p>

    <article class="pj-detail" aria-live="polite" hidden>
      <button type="button" class="pj-close">${esc(c.close)}</button>
      <div class="pj-detail__spacer"></div>
      <header class="pj-detail__head">
        <p class="pj-detail__meta"></p>
        <h2 class="pj-detail__name"></h2>
        <p class="pj-detail__line"></p>
      </header>
      <section class="pj-detail__stages">
        <h3>${esc(c.stagesTitle)}</h3>
        <ol>${st.map(([h, p], i) => `<li><span class="pj-n" dir="ltr">0${i + 1}</span><div><h4>${esc(h)}</h4><p>${esc(p)}</p><p class="pj-pay"><span>${esc(c.check)}</span><i aria-hidden="true"></i><span>${esc(c.pay)}</span></p></div></li>`).join('')}</ol>
      </section>
      <section class="pj-detail__end">
        <p class="pj-big">${c.endTitle.map(esc).join('<br>')}</p>
        <p>${esc(c.endBody)}</p>
        <div class="pj-actions"><a class="pj-btn pj-wa" href="https://wa.me/96179004108" target="_blank" rel="noopener">${esc(c.start)} ${arrows(locale).out}</a><button type="button" class="pj-btn pj-btn--ghost pj-close2">${esc(c.back)}</button></div>
        <p class="pj-note2">${esc(c.conceptNote)}</p>
      </section>
      ${renderFooter(locale)}
    </article>

    <section class="pj-end" hidden aria-labelledby="pj-end-title">
      <div class="pj-end__main">
        ${mark}
        <h2 id="pj-end-title">${c.endTitle.map(esc).join('<br>')}</h2>
        <p class="pj-end__k">${esc(c.endBody)}</p>
        <div class="pj-actions"><a class="pj-btn" href="https://wa.me/96179004108?text=${encodeURIComponent(c.whatsappGeneral)}" target="_blank" rel="noopener">${esc(c.start)} ${arrows(locale).out}</a><button type="button" class="pj-btn pj-btn--ghost pj-keep">${esc(c.keep)}</button></div>
        <p class="pj-end__p">${esc(c.partners)}</p>
        <div class="pj-partners"><img src="/brand/dcp.webp" width="51" height="64" alt="DCP" loading="lazy"><img src="/brand/hek-house.webp" width="64" height="51" alt="HEK.HOUSE" loading="lazy"></div>
      </div>
      ${renderFooter(locale)}
    </section>

    <section class="pj-list" aria-labelledby="pj-list-title">
      <h2 id="pj-list-title">${esc(c.listTitle)}</h2>
      <p class="pj-list__note">${esc(c.conceptNote)}</p>
      ${kinds.map(k => `
      <h3 class="pj-list__kind">${esc(c.kinds[k])}</h3>
      <ol class="pj-grid">${projects.map((p, i) => p.kind === k ? card(p, i) : '').join('')}</ol>`).join('')}
      <h3 class="pj-list__kind">${esc(c.promisesKind)}</h3>
      <ol class="pj-promises">${promises.map(pr => `<li id="${pr.slug}"><h4>${esc(pr.title[locale])}</h4><p>${esc(pr.body[locale])}</p></li>`).join('')}</ol>
      <h3 class="pj-list__kind">${esc(c.stagesTitle)}</h3>
      <ol class="pj-steps">${st.map(([h, p]) => `<li><strong>${esc(h)}</strong> ${esc(p)} ${esc(c.check)} ${arrows(locale).next} ${esc(c.pay)}.</li>`).join('')}</ol>
      <p><a class="pj-btn" href="https://wa.me/96179004108?text=${encodeURIComponent(c.whatsappGeneral)}" target="_blank" rel="noopener">${esc(c.start)} ${arrows(locale).out}</a></p>
      ${renderFooter(locale)}
    </section>
  </main>`;
}
