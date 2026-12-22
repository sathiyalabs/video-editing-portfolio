# Video editing portfolio

An animated portfolio site that works like an editing timeline: scrolling moves a playhead through the projects.
Live at [sathiya-edits.vercel.app](https://sathiya-edits.vercel.app/).

Plain HTML, CSS and JavaScript with no libraries. The moving background is a WebGL shader.

- `index.html`: page content
- `style.css`: layout, colours and phone design
- `site.js`: background, scroll motion, video controls and timeline
- `me.js`: name, story, numbers and links

The first project (`#gym`) plays its story while you scroll: each year is crossed out until the last one stays. Its "Jump to a moment" buttons read their start times from `data-at` in `index.html`.

Videos and pictures are not in this repo. The page needs them in this same folder to show the work.

The live page is uploaded from the folder that holds the videos with `vercel deploy --prod`. Only the files listed in `.vercelignore` go online, and pushing here does not change the live page.
