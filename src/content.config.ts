import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tabs = defineCollection({
  loader: file('src/content/tabs.json'),
  schema: z.object({
    label: z.string(),
    labelEs: z.string().optional(),
    order: z.number().default(0),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tab: reference('tabs'),
    kind: z.enum(['project', 'showcase']).default('project'),
    // one line, shown on the project's own page and in link previews (never on the cards)
    summary: z.string(),
    // a path under /public (e.g. /media/work/my-shot.webp); without one the card draws a planet instead
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    // a YouTube link: shown as a "Watch on YouTube" button, and played on the page when there is no videoFile
    video: z.url().optional(),
    // your own video, played on the project page: a path under /public (/media/video/clip.mp4, 25 MiB at most
    // per file on Cloudflare) or a full link (an R2 bucket's URL for longer videos). MP4 (H.264) plays everywhere.
    videoFile: z.string().optional(),
    // optional subtitles for videoFile, as a WebVTT (.vtt) file, path or link
    videoCaptions: z.string().optional(),
    // more clips, screenshots and GIFs, shown on the project page. A src without a leading / or http is a path
    // in the R2 media bucket (see `media` in src/data/site.ts). Videos: MP4 (H.264) or WebM; anything else is an image.
    // When there is no videoFile or YouTube video, the first item takes the big spot at the top of the page.
    media: z
      .array(
        z.object({
          src: z.string(),
          // what it shows: the image's alt text, and the video's label for screen readers
          alt: z.string(),
          caption: z.string().optional(),
          // a still shown before a video plays (path or link, like src)
          poster: z.string().optional(),
          // true: a short silent clip that plays on a loop like a GIF while it is on screen (not with reduced motion)
          loop: z.boolean().default(false),
          // the size in pixels, so the page keeps the space before it loads
          width: z.number().optional(),
          height: z.number().optional(),
        }),
      )
      .default([]),
    repo: z.url().optional(),
    live: z.url().optional(),
    // a page of builds to download, usually the repo's latest GitHub release
    download: z.url().optional(),
    // true: the card links straight to `repo` (or `live`) instead of a project page
    external: z.boolean().default(false),
    // lower numbers come first inside their tab
    order: z.number().default(100),
    // a hue (0-360) for the drawn planet when there is no cover
    hue: z.number().min(0).max(360).optional(),
    draft: z.boolean().default(false),
  }),
});

// The Spanish text of a project: src/content/projects-es/<same file name>.md. It holds only what is read, the rest
// (links, covers, media files, order) comes from the English file. Missing fields, or a missing file, fall back to English.
const projectsEs = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/projects-es' }),
  schema: z.object({
    title: z.string().optional(),
    summary: z.string().optional(),
    coverAlt: z.string().optional(),
    tags: z.array(z.string()).optional(),
    // alt text and captions for the English file's media, in the same order
    media: z.array(z.object({ alt: z.string().optional(), caption: z.string().optional() })).optional(),
  }),
});

export const collections = { tabs, projects, projectsEs };
