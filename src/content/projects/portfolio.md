---
title: This portfolio
tab: software
kind: project
summary: The site you're on, a static Astro site in English and Spanish, with typed project content, video hosted on Cloudflare R2 and a solar system made with CSS.
cover: /media/work/portfolio.webp
coverAlt: "The portfolio's hero: the heading and a typing terminal line beside a planet with the rat in it, orbited by skill icons"
tags: [Astro, TypeScript, CSS, Cloudflare]
repo: https://github.com/ulises-aragon/portfolio
order: 2
hue: 300
---

The site you're on. It's a static site built with Astro: every page is plain HTML at build time, with a few small scripts for the parts that move. It's served by Cloudflare, and its videos and screenshots live in an R2 bucket on their own subdomain.

## Projects are typed content

Each project is a Markdown file with front matter checked against a schema, so a missing summary or a mistyped field fails the build instead of showing up broken on the page. The gallery is part of that schema: clips, screenshots and GIFs, each with its alt text.

```ts
media: z
  .array(
    z.object({
      src: z.string(),
      alt: z.string(),
      caption: z.string().optional(),
      poster: z.string().optional(),
      // a short silent clip that plays on a loop like a GIF while it is on screen
      loop: z.boolean().default(false),
      width: z.number().optional(),
      height: z.number().optional(),
    }),
  )
  .default([]),
```

## Media on R2

Videos are too heavy for the site's own files, so they live in a Cloudflare R2 bucket served at `media.ulisesaragon.dev`. A project only names the path, and one helper turns it into a full link:

```ts
export function mediaUrl(src?: string) {
  if (!src) return src;
  return /^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `${site.media}/${src}`;
}
```

Before uploading, every clip is compressed to 720p H.264 with its index moved to the front, so it starts playing before it has finished downloading, and GIFs become looping MP4s a fraction of their size. A three-minute gameplay video went from 137 MB to 2.5 MB.

## The solar system is CSS

The planets in the hero aren't WebGL. The orbit is a flat plane tilted back in 3D. Each planet sits on an arm that turns around the centre, while the planet turns the opposite way, so its icon always faces you:

```css
.orbit__arm { transform: rotateZ(var(--a)); animation: orbit-arm var(--dur) linear infinite; }

@keyframes orbit-face {
  from { transform: translateX(calc(var(--size) * var(--r))) rotateZ(calc(-1 * var(--a))) rotateX(calc(-1 * var(--tilt-x))) rotateZ(calc(-1 * var(--tilt-z))); }
  to { transform: translateX(calc(var(--size) * var(--r))) rotateZ(calc(-1 * var(--a) - 360deg)) rotateX(calc(-1 * var(--tilt-x))) rotateZ(calc(-1 * var(--tilt-z))); }
}
```

## Motion you can stop

Everything that moves can be paused: one button stops the orbit, the rat and the typing line. With reduced motion turned on in the system settings, nothing starts at all, looping clips get normal video controls instead, and Subaru in the footer is a still picture.
