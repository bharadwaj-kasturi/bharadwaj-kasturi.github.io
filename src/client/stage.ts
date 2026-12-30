/**
 * Everything behind the slides, drawn on one canvas with nothing but lines.
 *
 * A scene is either "print" (the fingerprint), "lines" (only the thin lines) or an object from scenes.ts.
 * Objects are drawn in two steps: first small and shaded, then as horizontal lines whose thickness follows
 * the light. Going to another scene draws both for a moment and uncovers the new one with an effect.
 */
import { scenes, sculpt } from "./scenes";

export type Tone = "night" | "paper" | "red";
export type Effect = "scan" | "slats" | "blocks" | "open" | "rows";
const effects: Effect[] = ["scan", "slats", "blocks", "open", "rows"];
const colors = {
  night: { ground: [0.043, 0.047, 0.047], dim: [0.17, 0.175, 0.17], ink: [0.925, 0.92, 0.9], hot: [1, 0.263, 0.188] },
  paper: { ground: [0.925, 0.92, 0.898], dim: [0.8, 0.795, 0.765], ink: [0.05, 0.055, 0.055], hot: [1, 0.263, 0.188] },
  red: { ground: [1, 0.263, 0.188], dim: [0.86, 0.2, 0.14], ink: [0.043, 0.047, 0.047], hot: [0.925, 0.92, 0.9] },
};

const vertex = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const head = `
precision highp float;
uniform vec2 size,mouse;uniform vec4 box;uniform vec3 ground,dim,ink,hot;
uniform float pitch,shown,effect,near,away,soft;
float rnd(float n){return fract(sin(n*91.17)*4375.5);}
float rnd2(vec2 n){return fract(sin(dot(n,vec2(12.98,78.23)))*4375.5);}
// 0: still the old scene, 1: the new scene, 2: the bright edge between them
float uncover(vec2 p){
  if(shown>=1.) return 1.;
  if(effect<.5){float y=shown*1.06*size.y;return abs(p.y-y)<pitch*.45?2.:step(p.y,y);}
  if(effect<1.5){float r=floor(p.y/(pitch*5.)),s=clamp(shown*1.8-rnd(r)*.8,0.,1.),x=p.x/size.x;x=mod(r,2.)<1.?x:1.-x;return x<s?1.:(x<s+.012&&s>0.?2.:0.);}
  if(effect<2.5){float r=rnd2(floor(p/(pitch*9.)));return r<shown*1.1-.1?1.:(r<shown*1.1?2.:0.);}
  if(effect<3.5){float a=clamp(shown/.32,0.,1.),o=clamp((shown-.32)/.68,0.,1.);o=o*o*(3.-2.*o);float d=abs(p.y-size.y*.5);
    if(d<o*size.y*.52) return 1.;return d<o*size.y*.52+pitch*.6&&abs(p.x/size.x-.5)<a*.5?2.:0.;}
  return rnd(floor(p.y/pitch))<shown?1.:0.;
}
`;
const relief = `${head}
uniform sampler2D art;uniform float row,flip,fade;
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  float u=uncover(p);if(u<.5) discard;
  if(u>1.5){gl_FragColor=vec4(1.,.263,.188,1.);return;}
  float r=floor(p.y/pitch),mid=(r+.5)*pitch;
  float isRow=1.-step(.5,abs(r-row));
  vec2 uv=(vec2(p.x+(rnd(r)-.5)*away*size.x*.5,mid)-box.xy)/box.zw;uv.x+=isRow*.03;
  vec4 s=vec4(0.);
  if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) s=texture2D(art,vec2(uv.x,1.-uv.y));
  float cut=1.-smoothstep(fade,size.y,mid)*.8*step(fade,size.y-1.);
  float m=smoothstep(.2,.8,s.g)*cut,l=s.r*cut;
  float t=.075+mix(.80*l,m*(.10+.74*(1.-clamp(s.r*1.12,0.,1.))),flip);
  vec3 c=mix(dim,ink,mix(smoothstep(.02,.34,l),smoothstep(.3,.7,m),flip));
  float red=step(.5,s.b/max(s.g,.01))*step(.5,m);
  t=mix(t,.30+.56*s.r,red);c=mix(c,hot,red);
  if(isRow>.5){c=hot;t=max(t,.20);}
  float on=1.-smoothstep(t-soft,t+soft,abs(p.y-mid)/pitch*2.);
  gl_FragColor=vec4(mix(ground,c,on),1.);
}`;
const print = `${head}
uniform sampler2D ridges,ids;uniform float red,old,sweep,intro,ridge;uniform vec2 fade;
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  float u=uncover(p);if(u<.5) discard;
  if(u>1.5){gl_FragColor=vec4(1.,.263,.188,1.);return;}
  vec2 d=p-mouse;float r=ridge*8.;
  p-=d*.26*exp(-dot(d,d)/(2.*r*r))*near;
  vec2 uv=(p-box.xy)/box.zw,q=vec2((uv.x-.5)*1.7,(uv.y-.5)*2.4);
  float edge=q.x*q.x/.2209+(q.y+.02)*(q.y+.02)/.4356,press=sin(q.x*9.+q.y*5.)*sin(q.y*8.-q.x*4.+1.);
  float l=(1.-smoothstep(.72,1.12,edge+.09*press))*(.88+.12*press);
  l*=clamp((intro*1.5-uv.y*1.05)*3.5,0.,1.)*(1.-smoothstep(fade.x,fade.y,p.y)*.9);
  // Above and below the print the outer lines repeat, so a small print still fills a tall screen.
  // Red stays on the print: outside it, a red line could pass for the underline of a link.
  float own=step(uv.y,1.)*step(0.,uv.y);own*=1.-smoothstep(.95,1.45,edge);if(uv.y>1.||uv.y<0.) uv.y=uv.y>1.?.86+abs(mod(uv.y-1.,.28)-.14):.14-abs(mod(-uv.y,.28)-.14);
  float mid=texture2D(ridges,uv).r,id=floor(texture2D(ids,uv).r*255.+.5),now=step(p.x/size.x,sweep);
  float isRed=now*(1.-step(.5,abs(id-red)))+(1.-now)*(1.-step(.5,abs(id-old)));
  float t=.11+.45*l;vec3 c=mix(dim,ink,smoothstep(.02,.5,l));
  own*=isRed;t=mix(t,max(t*1.06,.24),own);c=mix(c,hot,own);
  float s=1.3/ridge,on=1.-smoothstep(t-s,t+s,mid);
  gl_FragColor=vec4(mix(ground,c,on),1.);
}`;

/** Wide drawings are made a little smaller on a wide screen, to stay clear of the text and the menu. */
const fit: Record<string, number> = { radar: 0.86, mat: 0.94, helix: 0.84, chip: 0.93 };

const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});

type Program = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };
type Model = { program: Program | null; texture: WebGLTexture; buffer: WebGLFramebuffer; size: number; drawn: number };
/** One drawing on the stage. `beside` is the text it shares the screen with: on a phone the drawing keeps to the room above it. */
export type View = { scene: string; tone: Tone; beside?: HTMLElement | null };
export type Stage = { prepare: (scene: string) => void; show: (view: View, effect: Effect | null) => void };

export function stage(canvas: HTMLCanvasElement, first: View, files: { ridges?: string; ids?: string }): Stage | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const build = (source: string): Program | null => {
    const p = gl.createProgram()!;
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, source]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const found = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => { if (!found.has(n)) found.set(n, gl.getUniformLocation(p, n)); return found.get(n)!; } };
  };
  const texture = (filter: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
    return t;
  };

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const reliefs = build(relief);
  if (!reliefs) return null;
  let prints: Program | null = null, ridges: WebGLTexture, ids: WebGLTexture;
  const none = texture(gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

  const models = new Map<string, Model>();
  const model = (name: string) => {
    let m = models.get(name);
    if (!m && scenes[name]) {
      m = { program: build(sculpt(scenes[name])), texture: texture(gl.LINEAR), buffer: gl.createFramebuffer()!, size: 0, drawn: -1e9 };
      models.set(name, m);
    }
    return m;
  };

  let W = 0, H = 0, dpr = 1, wide = true, pitch = 6, unit = 1, detail = 320;
  let mx = 0, my = 0, tx = 0, ty = 0, near = 0, wantNear = 0, leanX = 0, leanY = 0, lastPointer = -1e9;
  let row = 0, red = 0, old = 0, sweep = 1, turned = 0, step = 0;
  let long: number[] = [], idAt = (_u: number, _v: number) => 0;
  let now = 0, last = 0, began = 0, busy = 0, seen = true, slow = 0, frames = 0;
  let current: View = { ...first }, next: View | null = null, effect: Effect = "scan", changed = 0;

  /** Where the big name ends, so that the print can stay clear of it. */
  let nameEnd = 0;
  const measure = () => {
    const name = first.beside?.querySelector("h1");
    if (!name || first.scene !== "print") return;
    const letters = document.createRange();
    letters.selectNodeContents(name);
    nameEnd = Math.max(0, ...[...letters.getClientRects()].map((b) => b.right));
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    W = canvas.width = Math.max(1, Math.round(w * dpr));
    H = canvas.height = Math.max(1, Math.round(h * dpr));
    wide = w > 760 && w > h;
    pitch = Math.round((wide ? Math.max(6, h / 145) : 4.5) * dpr);
    detail = Math.min(detail, wide ? 320 : 256);
    unit = h * 0.63;
    measure();
    models.forEach((m) => { m.drawn = -1e9; });
    wake();
  };

  const roomOf = (v: View) => {
    const h = H / dpr;
    return v.beside ? Math.max(h * 0.24, Math.min(h * 0.72, v.beside.offsetTop - 8)) : h * 0.6;
  };
  const place = (scene: string, room = 0) => {
    const w = W / dpr, h = H / dpr;
    if (scene === "print") {
      // On a phone the print shrinks until only its faded edge touches the name.
      // On a wide screen it stays to the right of the name, and gets smaller if there is too little room.
      const left = nameEnd + w * 0.028, right = w * 0.988;
      const u = wide ? Math.min(unit, right - left) : Math.min(w * 0.94, h * 0.56, Math.max(110, (room - 40) / 1.32));
      const cx = wide ? Math.max(w - unit * 0.66, left + u * 0.5) : w * 0.5, cy = wide ? h * 0.545 : 60 + u * 0.68;
      return [cx - u * 0.85, cy - u * 1.2, u * 1.7, u * 2.4].map((v) => v * dpr);
    }
    if (wide) {
      const k = fit[scene] ?? 1, s = Math.min(h * 0.98, w * 0.6), cx = w - s * (k < 1 ? 0.47 : 0.485);
      return [cx - (s * k) / 2, h * 0.505 - (s * k) / 2, s * k, s * k].map((v) => v * dpr);
    }
    const high = room - 64, s = Math.max(h * 0.24, Math.min(w * 1.04, h * 0.56, high * 1.06)), cx = w * 0.5, cy = 64 + Math.max(high, s * 0.9) / 2;
    return [(cx - s / 2) * dpr, (cy - s / 2) * dpr, s * dpr, s * dpr];
  };

  const sculptNow = (m: Model) => {
    if (!m.program) return;
    // Every other frame is enough for something that turns slowly.
    if (m.size === detail && now - m.drawn < (calm.matches ? 1e9 : 30)) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, m.texture);
    if (m.size !== detail) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, detail, detail, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      m.size = detail;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, m.buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m.texture, 0);
    gl.viewport(0, 0, detail, detail);
    gl.bindTexture(gl.TEXTURE_2D, none);
    gl.useProgram(m.program.p);
    gl.uniform2f(m.program.u("res"), detail, detail);
    gl.uniform2f(m.program.u("tilt"), leanX, leanY);
    gl.uniform1f(m.program.u("time"), calm.matches ? 2 : (now - began) / 1000 + 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    m.drawn = now;
  };

  const draw = (s: View, shown: number, away: number) => {
    const isPrint = s.scene === "print" && prints;
    const m = isPrint ? undefined : model(s.scene);
    if (m) sculptNow(m);
    const { p, u } = isPrint ? prints! : reliefs;
    const c = colors[s.tone], room = wide ? 0 : roomOf(s), b = place(s.scene, room);
    gl.viewport(0, 0, W, H);
    gl.useProgram(p);
    for (const k of ["ground", "dim", "ink", "hot"] as const) gl.uniform3fv(u(k), c[k]);
    gl.uniform2f(u("size"), W, H);
    gl.uniform2f(u("mouse"), mx, my);
    gl.uniform4f(u("box"), b[0], b[1], b[2], b[3]);
    gl.uniform1f(u("pitch"), pitch);
    gl.uniform1f(u("shown"), shown);
    gl.uniform1f(u("effect"), effects.indexOf(effect));
    gl.uniform1f(u("near"), calm.matches ? 0 : near);
    gl.uniform1f(u("away"), away);
    gl.uniform1f(u("soft"), 1.2 / pitch);
    gl.activeTexture(gl.TEXTURE0);
    if (isPrint) {
      gl.bindTexture(gl.TEXTURE_2D, ridges);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, ids);
      gl.uniform1i(u("ridges"), 0);
      gl.uniform1i(u("ids"), 1);
      gl.uniform1f(u("ridge"), b[2] / 51);
      gl.uniform1f(u("red"), red);
      gl.uniform1f(u("old"), old);
      gl.uniform1f(u("sweep"), sweep);
      gl.uniform1f(u("intro"), calm.matches ? 1 : 1 - Math.pow(1 - Math.min(1, (now - began) / 1900), 3));
      gl.uniform2f(u("fade"), wide ? H * 0.9 : (room - 70) * dpr, wide ? H * 1.2 : (room + 14) * dpr);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, m ? m.texture : none);
      gl.uniform1i(u("art"), 0);
      gl.uniform1f(u("row"), s.scene === "print" ? -9 : row);
      gl.uniform1f(u("flip"), s.tone === "night" ? 0 : 1);
      gl.uniform1f(u("fade"), wide ? H * 2 : (room - 8) * dpr);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = (t: number) => {
    busy = 0;
    if (!seen) return;
    const passed = Math.min(60, t - last);
    // A slow computer gets a smaller picture first, and a still one if that is not enough.
    if (last && frames++ > 20 && !calm.matches) slow = slow * 0.95 + (t - last) * 0.05;
    last = now = t;
    began ||= t;
    if (slow > 42 && detail > 130) { detail = Math.round(detail * 0.62); slow = 0; frames = 0; }
    mx += (tx - mx) * 0.14; my += (ty - my) * 0.14; near += (wantNear - near) * 0.08;
    const free = t - lastPointer > 2600;
    leanX += ((free ? 0 : tx / W - 0.5) - leanX) * 0.06;
    leanY += ((free ? 0 : 0.5 - ty / H) - leanY) * 0.06;
    sweep = Math.min(1, sweep + passed / (free ? 1100 : 260));
    const turn = (id: number) => { if (id && id !== red && sweep >= 1) { old = red; red = id; sweep = 0; turned = t; } };
    if (prints && !calm.matches && current.scene === "print") {
      const b = place("print", wide ? 0 : roomOf(current));
      if (!free) turn(idAt((tx - b[0]) / b[2], (ty - b[1]) / b[3]));
      else if (t - Math.max(turned, began) > 2800) turn(long[++step % long.length]);
    }
    const goal = calm.matches ? Math.round((H * 0.34) / pitch) : free ? Math.round((H / pitch) * (0.4 + 0.24 * Math.sin((t - began) / 2300))) : Math.floor(ty / pitch);
    row += Math.sign(goal - row) * Math.min(Math.abs(goal - row), calm.matches ? 1e4 : free ? 1 : 7);

    const part = next ? Math.max(0, Math.min(1, (t - changed) / 760)) : 0;
    const eased = part * part * (3 - 2 * part);
    draw(current, 1, next ? Math.min(1, part * 1.4) ** 2 : 0);
    if (next) {
      draw(next, eased, (1 - Math.min(1, part * 1.15)) ** 2);
      if (part >= 1) { current = next; next = null; }
    }
    if (!calm.matches || next) wake();
  };
  const wake = () => { busy ||= requestAnimationFrame(frame); };

  model(first.scene);
  resize();
  document.fonts?.ready.then(resize);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas);
  calm.addEventListener("change", wake);
  document.documentElement.classList.add("drawn");
  canvas.addEventListener("webglcontextlost", () => { seen = false; document.documentElement.classList.remove("drawn"); });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const r = canvas.getBoundingClientRect();
    tx = (e.clientX - r.left) * dpr; ty = (e.clientY - r.top) * dpr;
    if (near < 0.02) { mx = tx; my = ty; }
    wantNear = 1; lastPointer = performance.now();
  }, { passive: true });
  document.addEventListener("pointerleave", () => { wantNear = 0; lastPointer = -1e9; });

  if (files.ridges && files.ids) Promise.all([image(files.ridges), image(files.ids)]).then(([a, b]) => {
    // The page needs the ids too, to know which ridge the pointer is on.
    const map = document.createElement("canvas"), mw = (map.width = b.naturalWidth), mh = (map.height = b.naturalHeight);
    const pen = map.getContext("2d", { willReadFrequently: true })!;
    pen.drawImage(b, 0, 0);
    const rgba = pen.getImageData(0, 0, mw, mh).data, sizes = new Map<number, number>();
    idAt = (u, v) => rgba[(Math.min(mh - 1, Math.max(0, Math.floor(v * mh))) * mw + Math.min(mw - 1, Math.max(0, Math.floor(u * mw)))) * 4];
    for (let y = 0; y < mh; y += 3) for (let x = 0; x < mw; x += 3) {
      const i = (x / mw - 0.5) * 1.7, j = (y / mh - 0.5) * 2.4 + 0.02;
      if ((i * i) / 0.2209 + (j * j) / 0.4356 < 0.8) { const k = rgba[(y * mw + x) * 4]; sizes.set(k, (sizes.get(k) ?? 0) + 1); }
    }
    long = [...sizes].sort((x, y) => y[1] - x[1]).slice(0, 14).map((e) => e[0]);
    red = old = long[0];
    const load = (i: HTMLImageElement, filter: number) => {
      gl.activeTexture(gl.TEXTURE0);
      const t = texture(filter);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, i);
      return t;
    };
    ridges = load(a, gl.LINEAR);
    ids = load(b, gl.NEAREST);
    prints = build(print);
    began = 0;
    wake();
  }).catch(() => {});

  return {
    prepare: (scene) => { model(scene); },
    show(view, with_) {
      if (next) { current = next; next = null; }
      model(view.scene);
      if (!with_ || calm.matches) { current = view; wake(); return; }
      next = view; effect = with_; changed = performance.now(); last = 0;
      wake();
    },
  };
}
