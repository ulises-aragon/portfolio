// @ts-check
import { defineConfig } from 'astro/config';

// Static site: built to ./dist and served by Cloudflare (wrangler.jsonc).
export default defineConfig({
  site: 'https://ulisesaragon.dev',
  // English is live at the root. Spanish (/es/) is prepared in src/i18n/ui.ts; add pages under src/pages/es/ to publish it.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    // code blocks in project pages
    shikiConfig: { theme: 'tokyo-night' },
  },
});
