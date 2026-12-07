// About us as a book: DAR's company profile, page by page.
// English and French pages lift and turn to the left; Arabic pages turn to the right.
// Laptop: two pages side by side. Phone: one page at a time.
// The text is from DAR's company profile (Desktop/DAR PROJECT/DAR COMPANY PROFILE). Headlines the
// profile gives only in English are translated here: the French and Arabic headlines are drafts.

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// French typography: curly apostrophe, narrow no-break space before : ; ? ! » and after «
const frType = s => s.replace(/'/g, '’').replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');

const contact = { phone: '+961 79 004 108', email: 'darcontracting2026@gmail.com' };

/** @typedef {{ kind: string, chapter?: string, [k: string]: any }} Page */
/** @type {Record<'en'|'fr'|'ar', { ui: Record<string, string>, pages: Page[] }>} */
export const book = {
  en: {
    ui: { prev: 'Previous page', next: 'Next page', page: 'Page', of: 'of', title: 'Company profile' },
    pages: [
      { kind: 'cover', name: 'Trading & Contracting', claim: ['Results First.', 'Payment Follows.'], line: 'We deliver first. You pay for what is done — not for what is promised.', foot: 'Building · Finishing · Delivering' },
      { kind: 'contents', title: 'Contents', items: [['Who we are', 3], ['Mission · Vision · Values', 5], ['Services', 8], ['Why DAR', 11], ['Let’s build', 14]] },
      { kind: 'text', chapter: 'Our story', title: 'A Declaration. Not Just a Company.', body: ['For years, project owners have incurred financial losses due to delays, noncompliance, and demands for advance payments prior to project completion. DAR was established to redefine this dynamic.', 'At DAR, clients do not pay for promises; they pay for verified results. We believe that trust is earned rather than demanded, and that true security exists only when the client’s interests are protected at every stage of the project.'] },
      { kind: 'home', chapter: 'Our story', word: 'دار', quote: 'DAR means home in Arabic — and home means security.', body: 'Security for your investment, your vision, and your trust.' },
      { kind: 'text', chapter: 'Mission', title: 'Deliver With Integrity. Every Time.', body: ['To deliver complete construction and finishing with the precision, transparency, and professionalism that our clients deserve.'] },
      { kind: 'text', chapter: 'Vision', title: 'The Most Trusted Name in Construction.', body: ['To be among the most trusted long-term companies in the construction industry — the name every client recommends without hesitation.'] },
      { kind: 'values', chapter: 'Values', items: ['Trust', 'Loyalty', 'Integrity', 'Commitment', 'Excellence'], promiseK: 'Brand promise', promise: 'Your project, delivered exactly as agreed — on time, on budget, to the last detail.' },
      { kind: 'groups', chapter: 'Services', title: 'Full-Service Delivery.', lead: 'Interior & Exterior Finishing', groups: [['Flooring', ['Epoxy flooring', 'Tiles', 'Natural stone', 'Artificial stone', 'Interlocking pavers', 'Textured concrete finishes']], ['Painting', ['Interior painting', 'Exterior painting']], ['Ceilings', ['Gypsum board ceilings', 'PVC ceilings', 'Metallic ceiling systems']]] },
      { kind: 'services', chapter: 'Services', items: [['Plumbing', 'Complete plumbing systems — drainage and water supply — installed to code and fully tested before handover.'], ['Electrical', 'Full electrical installations — cabling, distribution boards, and lighting. Safe, certified, and built to last.'], ['Design & Project Management', 'Architecture, planning, and end-to-end oversight — from the first drawing to the moment we hand you the keys.']] },
      { kind: 'trades', chapter: 'Trades & craftsmanship', title: 'Every Trade. Every Craft.', items: ['Interior painting', 'Exterior painting', 'Gypsum board ceilings', 'PVC ceilings', 'Metallic ceiling systems', 'Epoxy flooring', 'Tiles', 'Marble', 'Granite', 'Interlocking pavers', 'Textured concrete', 'Electrical panels', 'PVC plumbing', 'Electrical wiring', 'Plumbing system'] },
      { kind: 'principles', chapter: 'Why DAR', title: 'What We Stand By. What We Refuse.', items: ['Integrity First', 'Client Success', 'Continuous Improvement', 'Respect', 'Responsibility', 'Long-Term Commitment'] },
      { kind: 'checks', chapter: 'Why DAR', title: 'We believe in', mark: 'yes', items: ['Long-term partnerships', 'Honest communication, including difficult news early', 'Full accountability — we own our outcomes', 'Reliable delivery — on budget, on schedule', 'Reasonable, competitive pricing'] },
      { kind: 'checks', chapter: 'Why DAR', title: 'We refuse to', mark: 'no', items: ['Promise timelines we cannot keep', 'Demand advance payments without verified progress', 'Accept substandard work from our team', 'Treat a client’s project as just another job', 'Disappear after handover'] },
      { kind: 'back', title: 'Let’s build something that lasts.', line: 'Your long-term business partner.', rows: [['Phone', contact.phone], ['Email', contact.email], ['Location', 'Beirut, Lebanon']] },
    ],
  },
  fr: {
    ui: { prev: 'Page précédente', next: 'Page suivante', page: 'Page', of: 'sur', title: 'Profil de l’entreprise' },
    pages: [
      { kind: 'cover', name: 'Trading & Contracting', claim: ['Les résultats d’abord.', 'Le paiement ensuite.'], line: 'Nous livrons d’abord. Vous payez pour ce qui est accompli — non pour ce qui est promis.', foot: 'Construire · Finir · Livrer' },
      { kind: 'contents', title: 'Sommaire', items: [['Qui sommes-nous', 3], ['Mission · Vision · Valeurs', 5], ['Nos services', 8], ['Pourquoi DAR', 11], ['Construisons ensemble', 14]] },
      { kind: 'text', chapter: 'Notre histoire', title: 'Une déclaration. Pas seulement une entreprise.', body: ['Pendant des années, les maîtres d’ouvrage ont subi des pertes financières dues aux retards, au non-respect des engagements et aux demandes d’acomptes avant l’achèvement des travaux. DAR a été fondée pour redéfinir cette réalité.', 'Chez DAR, les clients ne paient pas pour des promesses, mais pour un travail accompli. Nous croyons que la confiance se mérite et ne s’exige pas, et que la véritable sécurité commence lorsque les droits du client sont préservés à chaque étape du projet.'] },
      { kind: 'home', chapter: 'Notre histoire', word: 'دار', quote: 'DAR signifie foyer, c’est-à-dire sécurité.', body: 'C’est ce que nous protégeons : votre investissement, votre vision, votre confiance.' },
      { kind: 'text', chapter: 'Mission', title: 'Livrer avec intégrité. À chaque fois.', body: ['Livrer des travaux de construction et de finition complets avec la précision, la transparence et le professionnalisme que nos clients méritent.'] },
      { kind: 'text', chapter: 'Vision', title: 'Le nom le plus fiable de la construction.', body: ['Faire partie des entreprises les plus fiables sur le long terme dans le secteur de la construction — le nom que chaque client recommande sans hésitation.'] },
      { kind: 'values', chapter: 'Valeurs', items: ['Confiance', 'Loyauté', 'Intégrité', 'Engagement', 'Excellence'], promiseK: 'Promesse de marque', promise: 'Votre projet, livré exactement comme convenu — dans les délais, dans le budget, jusqu’au dernier détail.' },
      { kind: 'groups', chapter: 'Nos services', title: 'Une prestation complète.', lead: 'Travaux de finition intérieure et extérieure', groups: [['Revêtements de sol', ['Sols en époxy', 'Carrelage', 'Pierre naturelle', 'Pierre artificielle', 'Pavés autobloquants', 'Béton décoratif']], ['Peinture', ['Peinture intérieure', 'Peinture extérieure']], ['Plafonds', ['Plafonds en plaques de plâtre', 'Plafonds PVC', 'Systèmes de plafonds métalliques']]] },
      { kind: 'services', chapter: 'Nos services', items: [['Plomberie', 'Systèmes de plomberie complets — évacuation et alimentation en eau — conformes aux normes et entièrement testés.'], ['Électricité', 'Installations électriques complètes — câblage, tableaux électriques et éclairage. Sûres, certifiées et durables.'], ['Conception et gestion de projet', 'Architecture, planification et supervision complète — du premier croquis jusqu’à la remise des clés.']] },
      { kind: 'trades', chapter: 'Métiers et savoir-faire', title: 'Chaque métier. Chaque savoir-faire.', items: ['Peinture intérieure', 'Peinture extérieure', 'Plafonds en plaques de plâtre', 'Plafonds PVC', 'Systèmes de plafonds métalliques', 'Époxy', 'Carrelage', 'Marbre', 'Granit', 'Pavés autobloquants', 'Béton décoratif', 'Tableaux électriques', 'Plomberie PVC', 'Câblage électrique', 'Système de plomberie'] },
      { kind: 'principles', chapter: 'Pourquoi DAR', title: 'Nos principes.', items: ['L’intégrité avant tout', 'La réussite du client', 'Amélioration continue', 'Respect', 'Responsabilité', 'Engagement à long terme'] },
      { kind: 'checks', chapter: 'Pourquoi DAR', title: 'Nous croyons en', mark: 'yes', items: ['Partenariats durables', 'Communication honnête, y compris les mauvaises nouvelles', 'Responsabilité totale', 'Livraison fiable et ponctuelle', 'Tarification raisonnable et compétitive'] },
      { kind: 'checks', chapter: 'Pourquoi DAR', title: 'Nous refusons de', mark: 'no', items: ['Promettre des délais irréalistes', 'Exiger des acomptes sans avancement justifié', 'Accepter un travail de qualité insuffisante', 'Traiter votre projet comme un chantier ordinaire', 'Disparaître après la livraison'] },
      { kind: 'back', title: 'Construisons ensemble.', line: 'Votre partenaire commercial à long terme.', rows: [['Tél.', contact.phone], ['E-mail', contact.email], ['Lieu', 'Beyrouth, Liban']] },
    ],
  },
  ar: {
    ui: { prev: 'الصفحة السابقة', next: 'الصفحة التالية', page: 'صفحة', of: 'من', title: 'ملف الشركة' },
    pages: [
      { kind: 'cover', name: 'للتجارة والمقاولات', claim: ['النتيجة أولاً،', 'والدفع لاحقاً.'], line: 'ننجز أولاً، وتدفع مقابل ما أُنجز — لا مقابل ما وُعدت به.', foot: 'بناء · تشطيب · تسليم' },
      { kind: 'contents', title: 'المحتويات', items: [['من نحن', 3], ['الرسالة · الرؤية · القيم', 5], ['الخدمات', 8], ['لماذا دار', 11], ['لنبنِ معاً', 14]] },
      { kind: 'text', chapter: 'قصتنا', title: 'إعلان، لا مجرد شركة.', body: ['لسنوات، خسر أصحاب المشاريع أموالهم بسبب التأخير، وعدم الالتزام، وطلب الدفعات قبل إنجاز العمل. جاءت «دار» لتغيّر هذه المعادلة.', 'في «دار»، لا يدفع العميل مقابل الوعود، بل مقابل العمل المنجز. لأننا نؤمن أن الثقة لا تُطلب، بل تُكتسب، وأن الأمان يبدأ عندما يكون حق العميل محفوظاً في كل مرحلة من مراحل المشروع.'] },
      { kind: 'home', chapter: 'قصتنا', word: 'دار', quote: '«دار» تعني المنزل، أي الأمان.', body: 'الأمان لاستثمارك، لرؤيتك ولثقتك.' },
      { kind: 'text', chapter: 'رسالتنا', title: 'ننجز بنزاهة. في كل مرة.', body: ['تقديم أعمال البناء والتشطيب الكاملة بالدقة والشفافية والاحترافية التي يستحقها عملاؤنا.'] },
      { kind: 'text', chapter: 'رؤيتنا', title: 'الاسم الأكثر ثقة في البناء.', body: ['أن نكون من أكثر الشركات ثقةً على المدى البعيد في قطاع البناء — الاسم الذي يوصي به كل عميل دون تردد.'] },
      { kind: 'values', chapter: 'قيمنا', items: ['الثقة', 'الولاء', 'النزاهة', 'الالتزام', 'التميّز'], promiseK: 'وعد العلامة', promise: 'مشروعك، منجز تماماً كما اتفقنا — في الموعد المحدد، ضمن الميزانية، حتى آخر تفصيل.' },
      { kind: 'groups', chapter: 'الخدمات', title: 'خدمة متكاملة.', lead: 'التشطيب الداخلي والخارجي', groups: [['الأرضيات', ['أرضيات إيبوكسي', 'بلاط', 'حجر طبيعي', 'حجر اصطناعي', 'بلاط إنترلوك', 'خرسانة مصقّلة ومزخرفة']], ['أعمال الطلاء', ['طلاء داخلي', 'طلاء خارجي']], ['أعمال الأسقف', ['أسقف جبس بورد', 'أسقف PVC', 'أسقف معدنية معلّقة']]] },
      { kind: 'services', chapter: 'الخدمات', items: [['السباكة', 'أنظمة السباكة الكاملة — صرف وإمداد المياه — منفّذة وفق المعايير ومختبرة بشكل كامل قبل التسليم.'], ['الكهرباء', 'تمديدات كهربائية كاملة — كابلات، لوحات توزيع، وإضاءة. آمنة، معتمدة، ومصممة للدوام.'], ['الإدارة والتصميم', 'التصميم المعماري والتخطيط والإشراف الكامل — من أولى الرسومات حتى لحظة تسليم المفاتيح.']] },
      { kind: 'trades', chapter: 'المهن والحرفية', title: 'كل مهنة. كل حرفة.', items: ['طلاء داخلي', 'طلاء خارجي', 'أسقف جبس بورد', 'أسقف PVC', 'أسقف معدنية معلّقة', 'أرضيات إيبوكسي', 'بلاط', 'رخام', 'غرانيت', 'بلاط إنترلوك', 'خرسانة مصقّلة ومزخرفة', 'لوحات كهربائية', 'سباكة PVC', 'تمديدات كهربائية', 'أنظمة سباكة'] },
      { kind: 'principles', chapter: 'لماذا دار', title: 'مبادئنا.', items: ['النزاهة أولاً', 'نجاح العميل', 'التطوير المستمر', 'الاحترام', 'المسؤولية', 'الالتزام طويل الأمد'] },
      { kind: 'checks', chapter: 'لماذا دار', title: 'نؤمن بـ', mark: 'yes', items: ['شراكات طويلة الأمد', 'التواصل الصادق، بما في ذلك الأخبار الصعبة في وقتها', 'المساءلة الكاملة', 'التسليم الموثوق', 'أسعار مدروسة وتنافسية'] },
      { kind: 'checks', chapter: 'لماذا دار', title: 'نرفض أن', mark: 'no', items: ['نعد بمواعيد لا نستطيع الوفاء بها', 'نطالب بدفعات مسبقة دون إنجاز موثّق', 'نقبل أعمالاً دون المعايير المطلوبة', 'نعامل مشروع العميل كمجرد عمل عادي', 'نختفي بعد التسليم'] },
      { kind: 'back', title: 'لنبنِ معاً شيئاً يدوم.', line: 'شريكك التجاري على المدى الطويل.', rows: [['هاتف', contact.phone], ['بريد', contact.email], ['موقع', 'بيروت، لبنان']] },
    ],
  },
};

// The DAR mark (Visual Identity "Logo Symbol Only"): a ring left of a tall square-ended line.
const markSvg = cls => `<svg class="${cls}" viewBox="0 0 51 130" aria-hidden="true"><circle cx="16" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="4"/><rect x="44" width="7" height="130" fill="currentColor"/></svg>`;

/** One page of the book as HTML. */
function renderPage(pg, i, count, locale, ui) {
  const t = locale === 'fr' ? s => esc(frType(String(s))) : esc;
  const num = `<p class="pj-bp__no" dir="ltr">${String(i + 1).padStart(2, '0')}</p>`;
  const run = pg.chapter ? `<p class="pj-bp__run"><span class="pj-bp__dot" aria-hidden="true"></span>${t(pg.chapter)}</p>` : '';
  const list = (items, cls = '') => `<ul class="pj-bp__list${cls}">${items.map(x => `<li>${t(x)}</li>`).join('')}</ul>`;
  let body = '';
  switch (pg.kind) {
    case 'cover':
      body = `${markSvg('pj-bp__mark')}<p class="pj-bp__brand">DAR</p><p class="pj-bp__name">${t(pg.name)}</p>
        <h3 class="pj-bp__claim">${pg.claim.map(t).join('<br>')}</h3><p class="pj-bp__line">${t(pg.line)}</p><p class="pj-bp__foot">${t(pg.foot)}</p>`;
      break;
    case 'contents':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3><ol class="pj-bp__toc">${pg.items.map(([name, n], k) => `<li><span class="pj-bp__k" dir="ltr">0${k + 1}</span><span>${t(name)}</span><span class="pj-bp__pg" dir="ltr">${String(n).padStart(2, '0')}</span></li>`).join('')}</ol><p class="pj-bp__sub">${t(ui.title)}</p>`;
      break;
    case 'text':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3>${pg.body.map(p => `<p>${t(p)}</p>`).join('')}`;
      break;
    case 'home':
      body = `<p class="pj-bp__word" lang="ar" dir="rtl">${esc(pg.word)}</p><h3 class="pj-bp__title">${t(pg.quote)}</h3><p>${t(pg.body)}</p>`;
      break;
    case 'values':
      body = `<ul class="pj-bp__values">${pg.items.map(v => `<li><span class="pj-bp__ring" aria-hidden="true"></span>${t(v)}</li>`).join('')}</ul>
        <blockquote class="pj-bp__promise"><p class="pj-bp__k">${t(pg.promiseK)}</p><p>${t(pg.promise)}</p></blockquote>`;
      break;
    case 'groups':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3><p class="pj-bp__lead">${t(pg.lead)}</p>${pg.groups.map(([h, items]) => `<h4>${t(h)}</h4>${list(items, ' pj-bp__list--dots')}`).join('')}`;
      break;
    case 'services':
      body = pg.items.map(([h, p]) => `<div class="pj-bp__svc"><h4>${t(h)}</h4><p>${t(p)}</p></div>`).join('');
      break;
    case 'trades':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3><ol class="pj-bp__trades">${pg.items.map((x, k) => `<li><span class="pj-bp__k" dir="ltr">${String(k + 1).padStart(2, '0')}</span>${t(x)}</li>`).join('')}</ol>`;
      break;
    case 'principles':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3><ol class="pj-bp__princ">${pg.items.map((x, k) => `<li><span class="pj-bp__k" dir="ltr">0${k + 1}</span>${t(x)}</li>`).join('')}</ol>`;
      break;
    case 'checks':
      body = `<h3 class="pj-bp__title">${t(pg.title)}</h3><ul class="pj-bp__checks pj-bp__checks--${pg.mark}">${pg.items.map(x => `<li><span class="pj-bp__tick" aria-hidden="true"></span>${t(x)}</li>`).join('')}</ul>`;
      break;
    case 'back':
      body = `${markSvg('pj-bp__mark')}<h3 class="pj-bp__claim">${t(pg.title)}</h3><p class="pj-bp__line">${t(pg.line)}</p><dl class="pj-bp__contact">${pg.rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd dir="ltr">${esc(v)}</dd></div>`).join('')}</dl>`;
      break;
  }
  return `<article class="pj-bp pj-bp--${pg.kind}" data-i="${i}" aria-label="${t(ui.page)} ${i + 1} ${t(ui.of)} ${count}"><div class="pj-bp__in">${run}${body}${pg.kind === 'cover' || pg.kind === 'back' ? '' : num}</div></article>`;
}

/** The whole book: every page in reading order, plus the page controls. */
export function renderBook(locale) {
  const { ui, pages } = book[locale];
  const t = locale === 'fr' ? s => esc(frType(s)) : esc;
  const ring = (dir) => `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" stroke-width="2"/><path d="${dir === 'next' ? 'M15 22h14m-5-5 5 5-5 5' : 'M29 22H15m5-5-5 5 5 5'}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  return `<div class="pj-book" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
        <div class="pj-book__pages">${pages.map((pg, i) => renderPage(pg, i, pages.length, locale, ui)).join('')}</div>
      </div>
      <div class="pj-book__nav">
        <button type="button" class="pj-book__btn" data-go="prev" aria-label="${t(ui.prev)}">${ring(locale === 'ar' ? 'next' : 'prev')}</button>
        <p class="pj-book__n" dir="ltr"><span>01</span> / ${String(pages.length).padStart(2, '0')}</p>
        <button type="button" class="pj-book__btn" data-go="next" aria-label="${t(ui.next)}">${ring(locale === 'ar' ? 'prev' : 'next')}</button>
      </div>`;
}

/**
 * Turns the server-rendered pages into leaves and runs the page turns.
 * Spread (laptop): leaf k carries page 2k on its front and page 2k+1 on its back; the cover stands
 * alone on the right (on the left in Arabic) and the back cover alone on the other side.
 * Single (phone): one page per leaf; a turned page lifts off and leaves the frame.
 * @param {HTMLElement} root  the .pj-about element
 * @param {{ rtl: boolean, calm: boolean, onTurn?: (progress: number) => void }} opts
 */
export function mountBook(root, { rtl, calm, onTurn }) {
  const el = /** @type {HTMLElement} */ (root.querySelector('.pj-book'));
  const pages = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('.pj-bp')]);
  const counter = /** @type {HTMLElement} */ (root.querySelector('.pj-book__n span'));
  const holder = /** @type {HTMLElement} */ (el.querySelector('.pj-book__pages'));
  let mode = '', leaves = /** @type {HTMLElement[]} */ ([]), turned = 0, busy = 0;

  function build(next) {
    mode = next;
    holder.textContent = '';
    leaves = [];
    const per = mode === 'spread' ? 2 : 1;
    for (let k = 0; k < Math.ceil(pages.length / per); k++) {
      const leaf = document.createElement('div');
      leaf.className = 'pj-leaf';
      const front = document.createElement('div'); front.className = 'pj-leaf__face pj-leaf__front';
      const back = document.createElement('div'); back.className = 'pj-leaf__face pj-leaf__back';
      front.append(pages[k * per]);
      if (per === 2 && pages[k * per + 1]) back.append(pages[k * per + 1]);
      for (const f of [front, back]) { const sh = document.createElement('i'); sh.className = 'pj-leaf__shade'; f.append(sh); }
      leaf.append(front, back);
      holder.append(leaf);
      leaves.push(leaf);
    }
    el.dataset.mode = mode;
    turned = Math.min(turned, leaves.length);
    paint(true);
  }

  // the page number on show: the first visible page
  const pageNow = () => mode === 'spread' ? Math.max(0, turned * 2 - 1) : turned;
  function paint(instant = false) {
    leaves.forEach((leaf, k) => {
      const done = k < turned;
      leaf.classList.toggle('is-turned', done);
      if (instant) leaf.style.zIndex = String(done ? k + 1 : leaves.length - k);
      // only the leaves in view (and their neighbours) stay reachable for screen readers and tab
      const visible = mode === 'spread' ? (k === turned || k === turned - 1) : k === turned;
      leaf.toggleAttribute('inert', !visible);
    });
    el.classList.toggle('is-closed', mode === 'spread' && turned === 0);
    el.classList.toggle('is-end', mode === 'spread' && turned === leaves.length);
    counter.textContent = String(Math.min(pages.length, pageNow() + 1)).padStart(2, '0');
    onTurn?.(leaves.length ? turned / leaves.length : 0);
  }

  function go(dir) {
    const target = turned + dir;
    if (target < 0 || target > leaves.length || (mode === 'single' && target > leaves.length - 1)) return false;
    const leaf = leaves[dir > 0 ? turned : turned - 1];
    // the turning leaf rides above the others until it lands
    leaf.style.zIndex = String(leaves.length + 2);
    leaf.classList.add('is-moving');
    turned = target;
    paint();
    clearTimeout(busy);
    busy = setTimeout(() => {
      leaf.classList.remove('is-moving');
      leaves.forEach((l, k) => { l.style.zIndex = String(k < turned ? k + 1 : leaves.length - k); });
    }, calm ? 350 : 950);
    return true;
  }

  function layout(vw, vh) {
    const want = vw >= 900 && vh >= 560 ? 'spread' : 'single';
    if (want !== mode) {
      // keep the reader on the same page when the layout changes
      const p = mode ? pageNow() : 0;
      turned = want === 'spread' ? Math.ceil(p / 2) : p;
      build(want);
    }
    // page size: an A4-like page that fits between the top bar and the controls
    const top = vw < 760 ? 112 : vh < 560 ? 62 : 96, bottom = vw < 760 ? 118 : vh < 560 ? 60 : 92;
    const availH = Math.max(240, vh - top - bottom);
    let pw, ph;
    if (mode === 'spread') { pw = Math.min((vw * .84) / 2, availH * .72); ph = pw / .72; }
    else { pw = Math.min(vw - 32, 520); ph = Math.min(availH, pw * 1.5); if (vw >= 760) pw = Math.min(vw - 200, ph * 2.4); }
    el.style.setProperty('--pw', pw.toFixed(1) + 'px');
    el.style.setProperty('--ph', ph.toFixed(1) + 'px');
    el.style.top = (top + (availH - ph) / 2 + ph / 2).toFixed(1) + 'px';
  }

  // input: buttons, tapping a page side, keys, swipe, wheel
  root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(/** @type {HTMLElement} */ (b).dataset.go === 'next' ? 1 : -1)));
  // a swipe on the page turns it: towards the reading direction's start goes forward
  let sx = 0, sy = 0, swiped = false;
  el.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; swiped = false; });
  el.addEventListener('pointerup', e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1)); }
  });
  el.addEventListener('click', e => {
    if (swiped || /** @type {HTMLElement} */ (e.target).closest('a, button')) return;
    const r = el.getBoundingClientRect();
    const right = e.clientX > r.left + r.width / 2;
    go((right ? 1 : -1) * (rtl ? -1 : 1));
  });
  let acc = 0, accT = 0;
  /** Drag or wheel distance from the gallery: enough of it turns one page. */
  function nudge(d) {
    const now = performance.now();
    if (now - accT > 400) acc = 0;
    accT = now; acc += d;
    if (Math.abs(acc) > 90) { go(acc > 0 ? 1 : -1); acc = 0; accT = now + 500; }
  }
  return {
    layout, go, nudge,
    key(e) {
      const fwd = rtl ? 'ArrowLeft' : 'ArrowRight', bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd || e.key === 'PageDown') return go(1), true;
      if (e.key === bwd || e.key === 'PageUp') return go(-1), true;
      return false;
    },
  };
}
