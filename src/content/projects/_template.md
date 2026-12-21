---
# Copy this file, rename it (the file name becomes the page address: my-project.md -> /work/my-project)
# and fill in what you have. Files starting with "_" are never shown.
title: My project
tab: software            # an id from src/content/tabs.json
kind: project            # project or showcase
summary: One line on what it is and what it does.
cover: /media/work/my-project.webp   # optional: put the image in public/media/work/
coverAlt: What the image shows
tags: [Java, Spring]
video: https://youtu.be/VIDEO_ID       # optional: YouTube link (button, or the player when there is no videoFile)
videoFile: /media/video/my-project.mp4 # optional: your own video in public/media/video/ (25 MiB max) or a full R2 link
videoCaptions: /media/video/my-project.vtt  # optional subtitles for videoFile
media:                   # optional clips, screenshots and GIFs; paths without a leading / are in the R2 bucket
  - src: my-project/gameplay.mp4        # -> https://media.ulisesaragon.dev/my-project/gameplay.mp4
    alt: What the clip shows
    caption: Gameplay                   # optional
    poster: my-project/gameplay.webp    # optional still shown before it plays
    width: 1280                         # optional, keeps the space before it loads
    height: 720
  - src: my-project/shot.webp
    alt: What the screenshot shows
  - src: my-project/loop.mp4
    alt: What the loop shows
    loop: true                          # silent, plays like a GIF while on screen
repo: https://github.com/ulises-aragon/my-project   # optional
live: https://example.com              # optional
download: https://github.com/you/repo/releases/latest   # optional: a Download button
external: false          # true: the card opens `repo`/`live` directly, with no project page
order: 10                # lower comes first in its tab
hue: 300                 # optional colour of the drawn planet when there is no cover
draft: true              # remove (or set false) to publish
---

Write about the project here in Markdown.

## Code

Code blocks are highlighted automatically:

```lua
local function greet(name: string)
	print(`Hello, {name}`)
end
```
