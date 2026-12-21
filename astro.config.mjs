// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static site: built to ./dist and served by Cloudflare (wrangler.jsonc).
export default defineConfig({
  site: 'https://ulisesaragon.dev',
  // English at the root, Spanish under /es/ (src/pages/es). Project text in Spanish: src/content/projects-es.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
  // sitemap-index.xml at build, listing every page with its English and Spanish twins (the 404 page left out)
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } },
    }),
  ],
  markdown: {
    // code blocks in project pages
    shikiConfig: { theme: 'tokyo-night' },
  },
});
