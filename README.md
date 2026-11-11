# Portfolio

Ulises Aragon's portfolio, built with [Astro](https://astro.build) as a static site and served by Cloudflare (`wrangler.jsonc` serves `./dist`).

```bash
npm install
npm run dev      # local server
npm run build    # static build into ./dist
npm run deploy   # build, then wrangler deploy
```

## Adding work

- **Add:** copy `src/content/projects/_template.md`, rename it (`my-project.md` becomes `/work/my-project/`), fill in the front matter and write the description below it. Code blocks in the description are highlighted. Images go in `public/media/work/` (also save a `-800.webp` copy next to each one; cards use it).
- **Hide:** set `draft: true`.
- **Videos:** `videoFile:` plays your own video on the project page, with the cover as its thumbnail and nothing downloaded until play is pressed. Short clips go in `public/media/video/` (Cloudflare serves files up to 25 MiB); longer ones go in an R2 bucket, using its full link. A `video:` YouTube link then stays as a "Watch on YouTube" button. To fit a clip under 25 MiB:
  `ffmpeg -i input.mov -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow -movflags +faststart output.mp4`
- **Link a card straight to GitHub:** instead of a project page: give it `repo:` and `external: true`.
- **Tabs:** add, rename or reorder them in `src/content/tabs.json`; a project picks its tab with `tab: <id>`. Tabs with no projects are hidden.
- **The hero's centre planet:** set `heroPlanet.image` in `src/data/site.ts` to an image path.
- **Skills:** the `skills` list in `src/data/site.ts` feeds the carousel, `orbit: true` also puts a skill in orbit around the hero's plane. Icons live in `public/media/icons/`.
- **Contacts:** `src/data/site.ts`.

## Languages

Every interface word is in `src/i18n/ui.ts`, in English and Spanish, and `astro.config.mjs` already declares both locales (English at `/`, Spanish at `/es/`). Spanish is not published yet. To publish it:

1. Add `src/pages/es/index.astro` and `src/pages/es/work/[slug].astro` that render the same components (they read the language from `Astro.currentLocale`).
2. Give projects a Spanish text, e.g. a `lang` field or a `projects/es/` folder, and pick the right one per page.
3. Add a language switch to `Nav.astro` and `hreflang` links to `Base.astro`.

Astro is pinned to 7.4.1: later 7.x releases need Node 22.23.4 or newer.
