// After `vite build`: writes the French and Arabic pages, and (when SITE_URL is set) the
// canonical links, sitemap.xml and the absolute links in llms.txt.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderHtml } from '../vite.config.js';
import { company, content, locales } from '../src/content.js';
import { copy, projects, projectsPath, stages } from '../src/data.js';

const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
// A production build (Cloudflare sets CI) must know its domain, or the canonical, hreflang and sitemap are missing.
if (!origin && process.env.CI) throw new Error('Set SITE_URL (for example https://www.example.com) in the build environment.');
const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', dist), 'utf8');

for (const locale of locales) {
  const target = new URL('.' + projectsPath(locale), dist);
  await mkdir(target, { recursive: true });
  await writeFile(new URL('index.html', target), renderHtml(template.replace(/<html lang="[a-z]+" dir="[a-z]+">/, '<html lang="en">'), locale, origin));
}

if (origin) {
  const urls = locales.map(l => `<url><loc>${origin}${projectsPath(l)}</loc>${locales.map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${origin}${projectsPath(a)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${origin}/"/></url>`);
  await writeFile(new URL('sitemap.xml', dist), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + urls.join('') + '</urlset>\n');
}

// robots.txt: search and AI crawlers are named so that the permission is explicit.
const crawlers = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
await writeFile(new URL('robots.txt', dist),
  crawlers.map(name => `User-agent: ${name}\nAllow: /\n`).join('\n') + '\nUser-agent: *\nAllow: /\n' + (origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''));

// llms.txt: a plain-language summary for AI assistants, built from the page copy.
const c = copy.en;
await writeFile(new URL('llms.txt', dist), [
  `# ${company.name}`, '', `> ${c.description}`, '',
  `Principle: ${c.endBody}`, '',
  '## About', `${content.en.story[1]} ${content.en.story[2]}`, '',
  '## Services', ...content.en.trades.map(t => `- ${t[0]}`), '',
  '## Partners', ...content.en.partnerCopy.map((pc, i) => `- ${i ? 'HEK.HOUSE' : 'DCP'}: ${pc[2]}`), '',
  '## How a project is built and paid', ...stages.en.map(([h, p], i) => `${i + 1}. ${h}: ${p} ${c.check}, ${c.pay}.`), '',
  '## The work shown', ...projects.map(p => `- ${p.name.en}: ${p.line.en}`), '',
  `Note: ${c.conceptNote}`, '',
  '## Contact', `- Phone and WhatsApp: ${company.phone}`, `- Email: ${company.email}`, '- Location: Beirut, Lebanon', '',
  '## Languages', ...locales.map(l => `- [${l.toUpperCase()}](${origin}${projectsPath(l)})`), '',
].join('\n'));
console.log('pages:', locales.join(', '), origin ? 'with ' + origin : '(no SITE_URL: canonical links and sitemap skipped)');
