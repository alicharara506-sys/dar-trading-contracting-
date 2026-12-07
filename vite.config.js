import { defineConfig } from 'vite';
import { renderProjectsHead, renderProjectsPage } from './src/page.js';
import { localeFromPath } from './src/data.js';

// The page is rendered to HTML at build time (and on each request in dev) for search engines,
// AI assistants and visitors without WebGL; the gallery then runs on top of it.
export const renderHtml = (html, locale, origin = '') => html
  .replace('<html lang="en">', `<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">`)
  .replace(/<!-- DAR HEAD -->[\s\S]*?(<!-- \/DAR HEAD -->|(?=\s*<\/head>))/, () => '<!-- DAR HEAD -->' + renderProjectsHead(locale, origin) + '<!-- /DAR HEAD -->')
  .replace(/<!-- DAR PAGE -->[\s\S]*?(<!-- \/DAR PAGE -->|(?=\s*(?:<script|<\/body>)))/, () => '<!-- DAR PAGE -->' + renderProjectsPage(locale) + '<!-- /DAR PAGE -->');

export default defineConfig({
  server: { port: 3290, strictPort: true, host: '127.0.0.1' },
  // three.js is the big chunk; it loads after the page, only where WebGL runs
  build: { chunkSizeWarningLimit: 600 },
  plugins: [{
    name: 'dar-render',
    // dev: /fr/ and /ar/ serve the same index.html, rendered in their language
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/(ar|fr)\/?(\?|$)/.test(req.url ?? '')) req.url = '/index.html';
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre', // before Vite adds its script and stylesheet tags
      handler: (html, context) => renderHtml(html, localeFromPath(context.originalUrl ?? '/')),
    },
  }],
});
