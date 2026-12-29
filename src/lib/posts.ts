import fs from "node:fs";
import path from "node:path";
import MarkdownIt from "markdown-it";

/**
 * One post = one folder in /posts:
 *
 *   posts/<address-of-the-post>/index.md   the text (any .md name works)
 *   posts/<address-of-the-post>/*.png      its pictures
 *
 * The README has the details.
 */
export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  severity?: string;
  tags: string[];
  cover?: string;
  coverAlt: string;
  coverCaption?: string;
  medium?: string;
  minutes: number;
  html: string;
  files: string[];
};

const POSTS = path.resolve("posts");
const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i;
const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
const esc = md.utils.escapeHtml;

function imageSize(file: string): string {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return ` width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
  if (b.readUInt16BE(0) === 0xffd8) {
    for (let i = 2; i + 9 < b.length; ) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
        return ` width="${b.readUInt16BE(i + 7)}" height="${b.readUInt16BE(i + 5)}"`;
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return "";
}

function readPost(slug: string): Post | null {
  const dir = path.join(POSTS, slug);
  const files = fs.readdirSync(dir);
  const mdFile = files.includes("index.md") ? "index.md" : files.find((f) => f.endsWith(".md"));
  const stop = (why: string): never => { throw new Error(`posts/${slug}: ${why}`); };
  if (!mdFile) return stop("there is no .md file in this folder");
  if (!/^[a-z0-9-]+$/.test(slug)) stop("use only small letters, digits and hyphens in the folder name");

  let body = fs.readFileSync(path.join(dir, mdFile), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const meta: Record<string, string> = {};
  const front = body.match(/^---\n([\s\S]*?)\n---\n/);
  if (front) {
    body = body.slice(front[0].length);
    for (const line of front[1].split("\n")) {
      const m = line.match(/^([a-z_]+):\s*(.*)$/i);
      if (m) meta[m[1].toLowerCase()] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
    }
  }
  if (meta.draft === "true") return null;

  // A draft in the Medium layout works too: "# Title", then an *italic subtitle*.
  body = body.trimStart().replace(/^# (.+)\n+/, (_, t) => { meta.title ||= t.trim(); return ""; });
  if (!meta.description)
    body = body.replace(/^\*([^*\n]+)\*\n+/, (_, t) => { meta.description = t.trim(); return ""; });

  // Pictures: ![alt](file.png) or **[Picture: file.png]**, with an optional *caption* on the next line.
  const figures: { file: string; alt: string; caption: string }[] = [];
  const lines = body.split("\n");
  const out: string[] = [];
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) fence = !fence;
    const m = !fence && (lines[i].match(/^!\[(.*)\]\(([^)\s]+)\)\s*$/) || lines[i].match(/^\*\*\[\w[\w ]*:\s*()([^\]|]+?)\s*\]\*\*\s*$/));
    if (!m) { out.push(lines[i]); continue; }
    const cap = lines[i + 1]?.match(/^\*([^*].*)\*\s*$/)?.[1] ?? "";
    if (cap) i++;
    const file = m[2].replace(/^\.\//, "");
    if (!files.includes(file)) stop(`the text shows "${file}", but that picture is not in the folder`);
    const alt = m[1] || cap.replace(/\s*AI image\.?\s*$/i, "");
    // The first picture becomes the cover, unless the settings name another one.
    if (!meta.cover && figures.length === 0 && !out.some((l) => l.startsWith("## "))) {
      meta.cover = file; meta.cover_alt ||= alt; meta.cover_caption ||= cap;
      continue;
    }
    figures.push({ file, alt, caption: cap });
    out.push("", `@@FIGURE${figures.length - 1}@@`, "");
  }

  if (!meta.title) stop("the post has no title");
  if (!meta.description) stop("the post has no description");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? "")) stop('add a line like "date: 2026-12-30" to the settings at the top');
  if (meta.cover && !files.includes(meta.cover)) stop(`the cover "${meta.cover}" is not in the folder`);
  if (meta.medium && !meta.medium.startsWith("https://")) stop("the medium address must start with https://");

  const text = out.join("\n");
  const html = md.render(text)
    .replace(/<p>@@FIGURE(\d+)@@<\/p>/g, (_, n) => {
      const f = figures[+n];
      return `<figure><img src="/blog/${slug}/${encodeURI(f.file)}" alt="${esc(f.alt)}"${imageSize(path.join(dir, f.file))} loading="lazy" decoding="async">` +
        (f.caption ? `<figcaption>${md.renderInline(f.caption)}</figcaption>` : "") + `</figure>`;
    })
    .replace(/<p><em>([^<]*)<\/em><\/p>/g, '<p class="thought">$1</p>')
    .replace(/<pre>/g, '<pre tabindex="0">')
    .replace(/<a href="http/g, '<a rel="noopener" href="http');

  return {
    slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    severity: meta.severity || undefined,
    tags: (meta.tags ?? "").replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean),
    cover: meta.cover || undefined,
    coverAlt: meta.cover_alt ?? "",
    coverCaption: meta.cover_caption || undefined,
    medium: meta.medium || undefined,
    minutes: Math.max(1, Math.round(text.split(/\s+/).length / 220)),
    html,
    files: files.filter((f) => IMAGE.test(f)),
  };
}

export function readPosts(): Post[] {
  if (!fs.existsSync(POSTS)) return [];
  return fs.readdirSync(POSTS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => readPost(d.name))
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}

export const longDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
