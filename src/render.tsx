import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { site } from "./data/profile";
import { walks } from "./data/walkthroughs";
import { readPosts } from "./lib/posts";
import { Blog, Home, Missing, PostPage, Profile, WalkPage } from "./pages/pages";

export type Assets = { js: string; css: string[]; fonts: string[]; csp: boolean };
type Doc = { path: string; title: string; description: string; body: ReactElement; image?: string; imageAlt?: string; canonical?: string; type?: string; date?: string; index?: boolean; tone?: "paper" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";

function html(d: Doc, a: Assets) {
  const url = site.url + d.path;
  const image = site.url + (d.image ?? "/preview.png");
  return `<!doctype html>
<html lang="en" data-tone="${d.tone ?? "night"}">
<head>
<meta charset="utf-8">
${a.csp ? `<meta http-equiv="Content-Security-Policy" content="${csp}">\n` : ""}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.description)}">
<meta name="author" content="${site.name}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0b0c0c">
${d.index === false ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${esc(d.canonical ?? url)}">`}
<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="${d.type ?? "website"}">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${esc(d.imageAlt ?? "Bharadwaj Kasturi. Breaking systems to make them safer.")}">
${d.date ? `<meta property="article:published_time" content="${d.date}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="alternate" type="application/rss+xml" title="${site.name}, blog" href="/feed.xml">
${a.fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${f}" crossorigin>`).join("\n")}
${a.css.map((c) => `<link rel="stylesheet" href="${c}">`).join("\n")}
<script type="module" src="${a.js}"></script>
</head>
<body>${renderToStaticMarkup(d.body)}</body>
</html>
`;
}

/** Every file of the site that is made from data: pages, feed, sitemap. */
export function build(a: Assets) {
  const posts = readPosts();
  const docs: Doc[] = [
    { path: "/", title: `${site.name}, offensive security`, description: site.description, body: <Home posts={posts} /> },
    { path: "/blog/", title: `Blog, ${site.name}`, description: "Critical bugs: how I found them, and how to fix them.", body: <Blog posts={posts} /> },
    { path: "/profile/", title: `Profile, ${site.name}`, description: "Experience, education, certifications and the kinds of bugs Bharadwaj Kasturi has found.", body: <Profile /> },
    ...posts.map((p, i): Doc => ({
      path: `/blog/${p.slug}/`, title: p.title, description: p.description, type: "article", tone: "paper", date: p.date,
      image: p.cover && `/blog/${p.slug}/${p.cover}`, imageAlt: p.coverAlt || undefined,
      canonical: p.medium, // the Medium copy is the original, so search engines list that one
      body: <PostPage post={p} next={posts[i + 1]} />,
    })),
    ...walks.map((w, i): Doc => ({
      path: `/walkthroughs/${w.slug}/`, title: `${w.short}: ${w.name.toLowerCase()}`, description: `${w.short}, step by step on a demo app, with the fix.`,
      body: <WalkPage w={w} next={walks[(i + 1) % walks.length]} />,
    })),
  ];
  const files: Record<string, string> = {};
  for (const d of docs) files[`${d.path.slice(1)}index.html`] = html(d, a);
  files["404.html"] = html({ path: "/404.html", title: `Page not found, ${site.name}`, description: "There is nothing at this address.", body: <Missing />, index: false }, a);
  files["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${docs.filter((d) => !d.canonical).map((d) => `<url><loc>${site.url}${d.path}</loc></url>`).join("\n")}
</urlset>
`;
  files["feed.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${site.name}</title><link>${site.url}/blog/</link><description>Critical bugs: how I found them, and how to fix them.</description>
<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${site.url}/blog/${p.slug}/</link><guid>${site.url}/blog/${p.slug}/</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join("\n")}
</channel></rss>
`;
  const images = posts.flatMap((p) => p.files.map((f) => ({ from: `posts/${p.slug}/${f}`, to: `blog/${p.slug}/${f}` })));
  return { files, images };
}
