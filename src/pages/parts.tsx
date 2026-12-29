import type { ReactNode } from "react";
import { site } from "../data/profile";
import type { Mock } from "../data/walkthroughs";
import { memes } from "../data/memes";
import { longDate, type Post } from "../lib/posts";
import { Signature } from "./signature";
import ids from "../assets/ridge-ids.png";
import ridges from "../assets/ridges.jpg";

export const ext = { target: "_blank", rel: "noopener noreferrer" };

function Header({ now, write }: { now?: string; write?: boolean }) {
  const links = [["Blog", "/blog/"], ["Profile", "/profile/"], ["Contact", "#contact"]];
  return (
    <header className="top">
      <a className={write ? "mark write" : "mark"} href="/" aria-label="Bharadwaj Kasturi, home"><Signature /></a>
      <nav aria-label="Main">
        {links.map(([t, h]) => <a key={t} href={h} aria-current={now === t ? "page" : undefined}>{t}</a>)}
      </nav>
    </header>
  );
}

const Reach = () => (
  <>
    <h2 data-decrypt="">Found something worth reporting?</h2>
    <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
    <ul className="links">
      <li><a href={site.linkedin} {...ext}>LinkedIn</a></li>
      <li><a href={site.github} {...ext}>GitHub</a></li>
      <li><a href={site.medium} {...ext}>Medium</a></li>
      <li><a href={site.resume}>Résumé</a></li>
    </ul>
  </>
);

export type Slide = {
  id: string;
  /** What the slide is about. Read aloud by screen readers and shown nowhere else. */
  label: string;
  /** The drawing behind it: a name from src/client/scenes.ts, "print" or "lines". */
  scene: string;
  tone?: "night" | "paper" | "red";
  /** How it uncovers itself: scan, slats, blocks, open or rows. */
  effect: "scan" | "slats" | "blocks" | "open" | "rows";
  kind?: string;
  body: ReactNode;
};

export const meme = (name: keyof typeof memes, effect: Slide["effect"]): Slide => {
  const m: { id: string; scene: string; text: string; small?: string; label: string } = memes[name];
  return { id: m.id, label: m.label, scene: m.scene, tone: "paper", effect, kind: "meme", body: <><p className="joke" data-decrypt="">{m.text}</p>{m.small && <p className="after">{m.small}</p>}</> };
};

export const contact: Slide = { id: "contact", label: "Contact", scene: "radar", tone: "red", effect: "open", kind: "contact", body: <Reach /> };

/** A page made of slides, one full screen each. */
export function Deck({ now, home, slides, still }: { now?: string; home?: boolean; slides: Slide[]; still?: string }) {
  return (
    <>
      <canvas className="stage" aria-hidden="true" data-ridges={home ? ridges : undefined} data-ids={home ? ids : undefined} />
      <Header now={now} write={home} />
      <main className="slides">
        {slides.map((s, i) => (
          <section key={s.id} id={s.id} className={s.kind} aria-label={s.label} data-scene={s.scene} data-tone={s.tone ?? "night"} data-effect={s.effect}>
            {i === 0 && still && <noscript><img className="still" src={still} alt="" width={816} height={1152} /></noscript>}
            <div className="in">{s.body}</div>
          </section>
        ))}
      </main>
      <nav className="steps" aria-label="Slides">
        <button className="prev" type="button" aria-label="Previous slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 5l-7 7 7 7" /></svg></button>
        <ol>{slides.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-label={s.label} /></li>)}</ol>
        <span className="count" aria-hidden="true">1 / {slides.length}</span>
        <button className="next" type="button" aria-label="Next slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 5l7 7-7 7" /></svg></button>
      </nav>
      <p className="said" role="status" />
    </>
  );
}

/** An ordinary page that scrolls, used by the blog. */
export function Page({ now, children }: { now?: string; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to the page</a>
      <Header now={now} />
      <main id="main">{children}</main>
      <footer className="contact" id="contact" data-tone="red"><Reach /></footer>
    </>
  );
}

export const Facts = ({ post }: { post: Post }) => (
  <small className="facts">{post.severity && <b>{post.severity}</b>}<time dateTime={post.date}>{longDate(post.date)}</time><span>{post.minutes} min read</span></small>
);

export function PostCard({ post, big }: { post: Post; big?: boolean }) {
  return (
    <article className={big ? "post big" : "post"}>
      <a href={`/blog/${post.slug}/`}>
        {post.cover && <img src={`/blog/${post.slug}/${post.cover}`} alt="" loading="lazy" decoding="async" width={1600} height={840} />}
        <h2>{post.title}</h2>
        <Facts post={post} />
      </a>
    </article>
  );
}

function Hit({ text }: { text: string }) {
  return <>{text.split(/(\[\[.*?\]\])/g).map((s, i) => (s.startsWith("[[") ? <mark key={i}>{s.slice(2, -2)}</mark> : s))}</>;
}

export function MockView({ mock }: { mock: Mock }) {
  return (
    <figure className="mock">
      {mock.kind === "browser" && <div className="url"><Hit text={mock.url} /></div>}
      {mock.kind === "code" ? (
        <pre tabIndex={0}>
          {mock.lines.map((l, i) => {
            const t = l.trimStart();
            const cls = t.startsWith("#") ? "note" : t.startsWith(">") ? "ok" : undefined;
            return <div key={i} className={cls}><Hit text={cls === "ok" ? l.replace(/>\s?/, "") : l || " "} /></div>;
          })}
        </pre>
      ) : (
        <dl>{mock.rows.map((r) => <div key={r.k} className={r.hit ? "hit" : undefined}><dt>{r.k}</dt><dd>{r.v}</dd></div>)}</dl>
      )}
      <figcaption>Demo app, invented data</figcaption>
    </figure>
  );
}

export const More = ({ title, children }: { title: string; children: ReactNode }) => (
  <details className="more"><summary>{title}</summary><div>{children}</div></details>
);
