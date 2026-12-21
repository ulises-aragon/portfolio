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
- **Clips, screenshots and GIFs:** list them under `media:` (see the template). They live in the R2 bucket `portfolio-media`, served at `https://media.ulisesaragon.dev` (set in `src/data/site.ts`), so a `src` like `my-project/clip.mp4` needs no full link. With no `videoFile` or YouTube video, the first item fills the top of the page and the rest go in a gallery under the text. `loop: true` makes a short silent clip play like a GIF (turn GIFs into MP4s: they are a fraction of the size). To prepare and upload a clip (Fedora's ffmpeg has `libopenh264`, not `libx264`):
  ```bash
  ffmpeg -i input.mp4 -vf "scale=-2:720" -c:v libopenh264 -b:v 2500k -c:a aac -b:a 96k -movflags +faststart clip.mp4
  ffmpeg -ss 2 -i clip.mp4 -frames:v 1 -c:v libwebp -quality 80 clip.webp   # poster
  npx wrangler r2 object put portfolio-media/my-project/clip.mp4 --file clip.mp4 --content-type video/mp4 --cache-control "public, max-age=604800" --remote
  ```
  Files are cached for a week, so give a changed clip a new name rather than overwriting it.
- **Link a card straight to GitHub:** instead of a project page: give it `repo:` and `external: true`.
- **Tabs:** add, rename or reorder them in `src/content/tabs.json`; a project picks its tab with `tab: <id>`. Tabs with no projects are hidden.
- **The hero's centre planet:** set `heroPlanet.image` in `src/data/site.ts` to an image path.
- **Skills:** the `skills` list in `src/data/site.ts` feeds the carousel, `orbit: true` also puts a skill in orbit around the hero's plane. Icons live in `public/media/icons/`.
- **Contacts:** `src/data/site.ts`.

## Languages

English is at `/`, Spanish at `/es/`. Every interface word is in `src/i18n/ui.ts`, in both languages.

- **A project in Spanish:** add `src/content/projects-es/<same file name>.md` with `title`, `summary`, `coverAlt`, `tags` and the `alt`/`caption` of each `media` item (same order), then the Spanish text below. Anything left out, or a missing file, shows the English.
- **Tab names:** `labelEs` in `src/content/tabs.json`.
- The nav has a language switch to the same page in the other language, and every page lists both in its `hreflang` links.

## Search engines

The build writes `sitemap-index.xml` (with `@astrojs/sitemap`), listing every page and its twin in the other language, and `public/robots.txt` points to it. Submit `https://ulisesaragon.dev/sitemap-index.xml` once in Google Search Console; it updates itself on every build.

## Not found

`src/pages/404.astro` becomes `dist/404.html`, which Cloudflare serves for any unknown address (`not_found_handling` in `wrangler.jsonc`).

Astro is pinned to 7.4.1: later 7.x releases need Node 22.23.4 or newer.
