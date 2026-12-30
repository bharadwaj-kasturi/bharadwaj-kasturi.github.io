import { certs, classes, education, roles, site, surfaces, wins } from "../data/profile";
import { walks, type Walk } from "../data/walkthroughs";
import type { Post } from "../lib/posts";
import photo from "../assets/bharadwaj-black-hat.jpg";
import still from "../assets/print-still.jpg";
import { contact, Deck, ext, Facts, meme, MockView, More, Page, PostCard, type Slide } from "./parts";

export function Home({ posts }: { posts: Post[] }) {
  const latest = posts[0];
  const slides: (Slide | false)[] = [
    { id: "start", label: "Bharadwaj Kasturi", scene: "print", effect: "rows", kind: "hero", body: <><h1>Bharadwaj Kasturi</h1><p className="role">{site.role} {site.tagline}</p><p className="bio">{site.bio}</p><p className="reach"><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.linkedin} {...ext}>LinkedIn</a></p></> },
    { id: "what-i-do", label: "What I do", scene: "key", effect: "rows", body: <h2 data-decrypt="">I break in with permission. Then I help close the hole.</h2> },
    latest && {
      id: "latest-post", label: "Latest blog post", scene: "terminal", effect: "scan", kind: "latest",
      body: <><h2 data-decrypt=""><a href={`/blog/${latest.slug}/`}>{latest.title}</a></h2><Facts post={latest} /><a className="go" href="/blog/">All posts</a></>,
    },
    meme("note", "slats"),
    {
      id: "what-i-test", label: "What I test", scene: "globe", effect: "blocks", kind: "list",
      body: <>
        <h2 data-decrypt="">What I test</h2>
        <div className="rows">
          {surfaces.map((s) => <details key={s.name} name="work"><summary>{s.short}</summary><div><p>{s.note}</p><small>{s.tools}</small></div></details>)}
        </div>
      </>,
    },
    meme("mat", "slats"),
    {
      id: "walkthroughs", label: "Five bugs, step by step", scene: "bug", effect: "scan", kind: "list",
      body: <>
        <h2 data-decrypt="">Five bugs, step by step</h2>
        <ul className="rows">{walks.map((w) => <li key={w.slug}><a href={`/walkthroughs/${w.slug}/`}>{w.short}</a></li>)}</ul>
        <small>On a demo app I built. Client work stays under NDA.</small>
      </>,
    },
    meme("hourglass", "blocks"),
    {
      id: "certifications", label: "Certifications and awards", scene: "vault", effect: "rows", kind: "proof",
      body: <>
        <ul className="certs">{certs.map((c) => <li key={c.code}><a href={c.href} {...ext} aria-label={`${c.code}, ${c.name}. Verify at ${c.issuer}`}><strong>{c.code}</strong><span>{c.name}</span></a></li>)}</ul>
        <p>{wins.map((w) => w.title).join(". ")}.</p>
      </>,
    },
    contact,
  ];
  return <Deck home still={still} slides={slides.filter((s) => !!s)} />;
}

export function Blog({ posts }: { posts: Post[] }) {
  return (
    <Page now="Blog">
      <section className="screen" data-scene="terminal" data-tone="night">
        <canvas className="stage" aria-hidden="true" />
        <div className="in"><h1 data-decrypt="">Blog</h1><p>Critical bugs. How I found them, and how to fix them.</p></div>
      </section>
      <section className="posts" data-tone="paper">
        {posts[0] ? <PostCard post={posts[0]} big /> : <p>No posts yet.</p>}
        {posts.length > 1 && <div className="grid">{posts.slice(1).map((p) => <PostCard key={p.slug} post={p} />)}</div>}
      </section>
    </Page>
  );
}

export function PostPage({ post, next }: { post: Post; next?: Post }) {
  return (
    <Page now="Blog">
      <i className="progress" aria-hidden="true" />
      <article className="read" data-tone="paper">
        <header>
          <h1 data-decrypt="">{post.title}</h1>
          <p className="lead">{post.description}</p>
          <Facts post={post} />
        </header>
        {post.cover && (
          <figure className="cover">
            <img src={`/blog/${post.slug}/${post.cover}`} alt={post.coverAlt} width={1600} height={840} />
            {post.coverCaption && <figcaption>{post.coverCaption}</figcaption>}
          </figure>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        <footer>
          {post.medium && <a className="go" href={post.medium} {...ext}>Read or comment on Medium</a>}
          <a className="go" href={next ? `/blog/${next.slug}/` : "/blog/"}>{next ? `Next: ${next.title}` : "All posts"}</a>
        </footer>
      </article>
    </Page>
  );
}

export function WalkPage({ w, next }: { w: Walk; next: Walk }) {
  const effects = ["scan", "blocks", "slats"] as const;
  const slides: Slide[] = [
    {
      id: "start", label: w.short, scene: w.model, effect: "rows", kind: "title",
      body: <><h1 data-decrypt="">{w.short}</h1><p className="lead">{w.line}</p><small className="facts"><b>{w.sev}</b><span>{w.name}</span></small><More title="How it works"><p>{w.scene}</p></More></>,
    },
    ...w.steps.map((s, i): Slide => ({
      id: `step-${i + 1}`, label: `Step ${i + 1}: ${s.h4}`, scene: w.views[i], effect: effects[i % 3], kind: "step",
      body: <><h2 data-decrypt="">{s.h4}</h2><MockView mock={s.mock} /><More title="Why"><p>{s.p}</p></More></>,
    })),
    {
      id: "fix", label: "The fix", scene: "vault", effect: "open", kind: "title",
      body: <>
        <h2 data-decrypt="">The fix</h2>
        <p className="lead">{w.fix[0].toUpperCase() + w.fix.slice(1)}</p>
        <a className="go" href={`/walkthroughs/${next.slug}/`}>Next bug: {next.short}</a>
        <More title="Is this from a real client?"><p>I have found issues like this one in real client work. Those findings are under NDA, so I rebuilt the technique on a demo app. The technique is real, the target is not.</p></More>
      </>,
    },
    contact,
  ];
  return <Deck slides={slides} />;
}

export function Profile() {
  const slides: Slide[] = [
    {
      id: "start", label: "Profile", scene: "lines", effect: "rows", kind: "who",
      body: <>
        <div><h1 data-decrypt="">Profile</h1><p className="lead">Security engineer in Bengaluru. I test web, mobile and cloud, and run red team work.</p><a className="go" href={site.resume}>Open my résumé</a></div>
        <img src={photo} alt="Bharadwaj Kasturi at Black Hat India 2026" width={1000} height={974} />
      </>,
    },
    {
      id: "experience", label: "Experience", scene: "chip", effect: "scan", kind: "jobs",
      body: <><h2 data-decrypt="">Experience</h2>{roles.map((r) => <div className="job" key={r.org}><h3>{r.org}</h3><p>{r.title}</p><small>{r.when}, {r.where}</small></div>)}</>,
    },
    {
      id: "education", label: "Education", scene: "helix", effect: "slats", kind: "jobs",
      body: <><h2 data-decrypt="">Education</h2>{education.map((e) => <div className="job" key={e.degree}><h3>{e.degree}</h3><p>{e.inst}</p><small>{e.year}, {e.score}</small></div>)}</>,
    },
    {
      id: "found", label: "What I have found", scene: "lens", effect: "blocks", kind: "list",
      body: <>
        <h2 data-decrypt="">What I have found</h2>
        <div className="rows">{classes.map((c) => <details key={c.title} name="found"><summary>{c.title}</summary><div><p>{c.items.join(", ")}.</p></div></details>)}</div>
        <small>Client names and findings stay under NDA.</small>
      </>,
    },
    contact,
  ];
  return <Deck now="Profile" slides={slides} />;
}

export const Missing = () => (
  <Page>
    <section className="screen" data-scene="mat" data-tone="night">
      <canvas className="stage" aria-hidden="true" />
      <div className="in"><h1 data-decrypt="">404</h1><p>Nothing under this mat.</p><a className="go" href="/">Go to the home page</a></div>
    </section>
  </Page>
);
