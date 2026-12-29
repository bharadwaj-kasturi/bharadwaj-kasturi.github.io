import fs from "node:fs";
import path from "node:path";
import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite";

type Site = { files: Record<string, string>; images: { from: string; to: string }[] };
type Assets = { js: string; css: string[]; fonts: string[]; csp: boolean };

const load = async (server: ViteDevServer, assets: Assets): Promise<Site> =>
  (await server.ssrLoadModule("/src/render.tsx")).build(assets);

/** Turns the pages in src/pages and the folders in posts/ into plain HTML files. */
function pages(): Plugin {
  // Pictures that the pages import, mapped to the names the build gave them.
  const pictures = new Map<string, string>();
  return {
    name: "pages",
    configureServer(server) {
      server.watcher.add(path.resolve("posts"));
      server.watcher.on("all", (_, f) => { if (f.includes(`${path.sep}posts${path.sep}`)) server.ws.send({ type: "full-reload" }); });
      return () => {
        server.middlewares.use(async (req, res, next) => {
          try {
            const url = decodeURIComponent((req.originalUrl ?? "/").split("?")[0]).slice(1);
            const site = await load(server, { js: "/src/client/main.ts", css: ["/src/styles.css"], fonts: [], csp: false });
            const image = site.images.find((i) => i.to === url);
            if (image) return res.end(fs.readFileSync(image.from));
            const page = site.files[url] ?? site.files[path.posix.join(url, "index.html")];
            res.statusCode = page ? 200 : 404;
            res.setHeader("Content-Type", /\.xml$/.test(url) ? "application/xml" : "text/html");
            res.end(/\.xml$/.test(url) ? page : await server.transformIndexHtml(req.originalUrl ?? "/", page ?? site.files["404.html"]));
          } catch (e) { next(e); }
        });
      };
    },
    generateBundle(_, bundle) {
      for (const f of Object.values(bundle))
        if (f.type === "asset") for (const o of f.originalFileNames) pictures.set("/" + o, "/" + f.fileName);
    },
    async writeBundle(options, bundle) {
      const dir = options.dir!;
      const all = Object.values(bundle);
      const js = all.find((f) => f.type === "chunk" && f.isEntry)!.fileName;
      const names = all.map((f) => f.fileName);
      const server = await createServer({ configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
      try {
        const site = await load(server, {
          js: "/" + js,
          css: names.filter((n) => n.endsWith(".css")).map((n) => "/" + n),
          fonts: names.filter((n) => /archivo-latin-wdth.*woff2$/.test(n)).map((n) => "/" + n),
          csp: true,
        });
        for (const [name, text] of Object.entries(site.files)) {
          const file = path.join(dir, name);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, text.replace(/\/src\/assets\/[\w.-]+/g, (p) => pictures.get(p) ?? this.error(`${p} is not in the build`)));
        }
        for (const i of site.images) {
          fs.mkdirSync(path.dirname(path.join(dir, i.to)), { recursive: true });
          fs.copyFileSync(i.from, path.join(dir, i.to));
        }
      } finally { await server.close(); }
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [pages()],
  build: { rolldownOptions: { input: "src/client/main.ts" }, assetsInlineLimit: 0, modulePreload: false },
});
