import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tabs = defineCollection({
  loader: file('src/content/tabs.json'),
  schema: z.object({
    label: z.string(),
    order: z.number().default(0),
  }),
});

// One Markdown file per project or showcase in src/content/projects/.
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
    repo: z.url().optional(),
    live: z.url().optional(),
    // true: the card links straight to `repo` (or `live`) instead of a project page
    external: z.boolean().default(false),
    // lower numbers come first inside their tab
    order: z.number().default(100),
    // a hue (0-360) for the drawn planet when there is no cover
    hue: z.number().min(0).max(360).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { tabs, projects };
