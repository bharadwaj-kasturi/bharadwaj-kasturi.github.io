/**
 * Slides. Works with click, wheel, swipe, arrow keys, the line at the bottom and the Back button.
 * Without this script the slides are simply sections, one under the other.
 */
import { calm, decrypt } from "./effects";
import type { Effect, Stage, Tone, View } from "./stage";

export const view = (s: HTMLElement): View => ({ scene: s.dataset.scene ?? "lines", tone: (s.dataset.tone ?? "night") as Tone, beside: s.querySelector<HTMLElement>(".in") });

export function deck(root: HTMLElement, stage: Stage | null) {
  const slides = [...root.querySelectorAll<HTMLElement>(":scope > section")];
  const steps = [...document.querySelectorAll<HTMLAnchorElement>(".steps a")];
  const said = document.querySelector<HTMLElement>(".said");
  const count = document.querySelector<HTMLElement>(".count");
  const back = document.querySelector<HTMLButtonElement>(".prev"), forward = document.querySelector<HTMLButtonElement>(".next");
  const page = document.documentElement;
  let at = -1, busyUntil = 0, timer = 0;

  // A slide that is taller than the screen scrolls first, and only then goes on.
  const atEnd = (s: HTMLElement, way: number) => !way || (way > 0 ? s.scrollTop + s.clientHeight >= s.scrollHeight - 3 : s.scrollTop <= 3);
  const find = () => slides.findIndex((s) => s.id && `#${s.id}` === location.hash);

  function show(n: number, how: "first" | "link" | "back") {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === at) return;
    const was = slides[at], now = slides[n], animate = how !== "first" && !calm.matches;
    at = n;
    busyUntil = performance.now() + (animate ? 820 : 120);
    clearTimeout(timer);
    slides.forEach((s) => { s.classList.remove("leave"); s.inert = s !== now; });
    was?.classList.add("leave");
    was?.classList.remove("now");
    const arrive = () => {
      was?.classList.remove("leave");
      slides.forEach((s) => s.classList.toggle("now", s === now));
      now.scrollTop = 0;
      page.dataset.tone = now.dataset.tone;
      if (animate) now.querySelectorAll<HTMLElement>("[data-decrypt]").forEach((e) => decrypt(e));
    };
    stage?.show(view(now), animate ? (now.dataset.effect ?? "scan") as Effect : null);
    if (animate) timer = window.setTimeout(arrive, 300); else arrive();
    steps.forEach((a, i) => { if (i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (count) count.textContent = `${n + 1} / ${slides.length}`;
    if (said && how !== "first") said.textContent = `Slide ${n + 1} of ${slides.length}: ${now.getAttribute("aria-label") ?? ""}`;
    if (back) back.disabled = n === 0;
    if (forward) forward.disabled = n === slides.length - 1;
    // Each slide has its own address, so Back and a shared link work.
    if (how === "link") try { history.pushState(null, "", n === 0 ? location.pathname + location.search : `#${now.id}`); } catch { /* a preview frame may refuse */ }
    const ready = slides[n + 1]?.dataset.scene;
    if (ready) setTimeout(() => stage?.prepare(ready), 1200);
  }
  const go = (by: number) => { if (performance.now() >= busyUntil) show(at + by, "link"); };

  page.classList.add("deck");
  const start = find();
  show(start < 0 ? 0 : start, "first");

  addEventListener("popstate", () => { const n = find(); show(n < 0 ? 0 : n, "back"); });
  addEventListener("hashchange", () => { const n = find(); if (n >= 0) show(n, "back"); });
  back?.addEventListener("click", () => go(-1));
  forward?.addEventListener("click", () => go(1));
  steps.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); show(i, "link"); }));

  // A click on a free spot goes on. Links, buttons and marked text keep their own meaning.
  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (e.defaultPrevented || e.button || t.closest("a, button, summary, details, pre, input") || String(getSelection() ?? "")) return;
    go(1);
  });

  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement;
    if (t.closest?.("input, textarea, pre")) return;
    const s = slides[at], room = s.scrollHeight - s.clientHeight > 4;
    const next = e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.shiftKey && !t.closest?.("a, button, summary")) || (e.key === "ArrowDown" && !(room && !atEnd(s, 1)));
    const prev = e.key === "ArrowLeft" || e.key === "PageUp" || (e.key === " " && e.shiftKey && !t.closest?.("a, button, summary")) || (e.key === "ArrowUp" && !(room && !atEnd(s, -1)));
    if (next) { e.preventDefault(); go(1); }
    else if (prev) { e.preventDefault(); go(-1); }
    else if (e.key === "Home") { e.preventDefault(); show(0, "link"); }
    else if (e.key === "End") { e.preventDefault(); show(slides.length - 1, "link"); }
  });

  let sum = 0, lastWheel = 0, wait = 0;
  root.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return;
    const across = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = across ? e.deltaX : e.deltaY;
    if (!d || (across && (e.target as HTMLElement).closest("pre"))) return;
    if (!atEnd(slides[at], Math.sign(e.deltaY))) { sum = 0; return; }
    e.preventDefault();
    const t = performance.now(), pause = t - lastWheel > 160;
    lastWheel = t;
    // A touchpad keeps sending small moves after the fingers have left: wait for a pause, or a second.
    if (t < wait && !pause) return;
    if (t < busyUntil) return;
    if (pause) sum = 0;
    sum += d * (e.deltaMode === 1 ? 30 : 1);
    if (Math.abs(sum) > 36) { const way = Math.sign(sum); sum = 0; wait = t + 1300; go(way); }
  }, { passive: false });

  let sx = 0, sy = 0, one = false, free = [false, false];
  root.addEventListener("touchstart", (e) => {
    one = e.touches.length === 1 && !(e.target as HTMLElement).closest("pre");
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    free = [atEnd(slides[at], -1), atEnd(slides[at], 1)];
  }, { passive: true });
  root.addEventListener("touchmove", (e) => {
    if (!one || !e.cancelable || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (Math.abs(dx) > Math.abs(dy) || free[dy < 0 ? 1 : 0]) e.preventDefault();
  }, { passive: false });
  root.addEventListener("touchend", (e) => {
    if (!one) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) > 56 && free[dy < 0 ? 1 : 0]) go(dy < 0 ? 1 : -1);
  }, { passive: true });
}
