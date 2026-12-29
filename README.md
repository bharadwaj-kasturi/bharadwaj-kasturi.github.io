# bharadwaj-kasturi.github.io

My portfolio and blog. Every page is plain HTML, made at build time from React components.

```
npm install
npm run dev        # work on it at http://localhost:5173
npm run build      # writes the finished site to dist/
npm run preview    # look at the finished site at http://localhost:4173
```

A push to `main` builds and publishes the site (`.github/workflows/deploy.yml`).

## Add a blog post

Make one folder in `posts/`. Its name becomes the address, so use small letters, digits and hyphens.

```
posts/my-new-post/
  index.md
  0-header.png
  1-recon.png
```

`index.md` starts with a few settings, then the text:

```
---
title: The title of the post
description: One sentence. It shows under the title and in shared links.
date: 2026-12-30
severity: Critical
cover: 0-header.png
cover_alt: What the cover picture shows, for people who can't see it
cover_caption: The line under the cover picture
medium: https://bharadwajkasturi.medium.com/the-address-of-the-same-post
---

The text, in Markdown.

![What the picture shows](1-recon.png)
*The line under the picture.*
```

- `title`, `description` and `date` are required. The build stops and says what is missing.
- `medium` tells search engines that the Medium copy is the original. Leave the line out if the post is only here.
- `draft: true` keeps a post off the site.
- A draft in the Medium layout works too: a `# Title` line, an `*italic subtitle*`, and pictures written as `**[Picture: 1-recon.png]**`. Add `date` and `medium` at the top.
- A line that is all in *italics* is shown large, as a thought.

The home page, the blog page, the feed and the sitemap update by themselves.

## Where things are

| What | Where |
| --- | --- |
| Facts about me: jobs, certificates, links | `src/data/profile.ts` |
| The five demo walkthroughs | `src/data/walkthroughs.ts` |
| The jokes between the slides | `src/data/memes.ts` |
| Pages, and which slides they have | `src/pages/pages.tsx` |
| Look of the site | `src/styles.css` |
| The drawings behind the slides (all made by code; the fingerprint is nobody's real print) | `src/client/scenes.ts` |
| How drawings turn into lines and change with an effect | `src/client/stage.ts` |
| Moving between slides: click, wheel, swipe, keys, Back button | `src/client/deck.ts` |
| Text and click effects | `src/client/effects.ts` |

A slide is one entry in a page's list: an address, a label, a drawing, a colour (night, paper or red), an effect (scan, slats, blocks, open or rows) and what it says. Keep it to a few words.
People who turned motion off in their system get the same slides without effects. Without JavaScript the slides are ordinary sections under each other.

Never put a client's name, address or data in this repository. It is public.

Fonts: Archivo and Fira Code. The signature in the header is a drawing made from the font Mr De Haviland. All three are under the SIL Open Font License.
