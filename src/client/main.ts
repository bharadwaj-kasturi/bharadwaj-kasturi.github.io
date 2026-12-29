import "../styles.css";
import { deck, view } from "./deck";
import { calm, decrypt, lock } from "./effects";
import { stage } from "./stage";

// Makes the build keep the pictures that the pages use.
import.meta.glob("../assets/*.{jpg,png}", { eager: true, query: "?url" });

const canvas = document.querySelector<HTMLCanvasElement>("canvas.stage");
const slides = document.querySelector<HTMLElement>("main.slides");
const from = (slides && [...slides.children].find((s) => s.id && `#${s.id}` === location.hash) as HTMLElement) || document.querySelector<HTMLElement>("[data-scene]");
const drawing = canvas && from ? stage(canvas, view(from), canvas.dataset) : null;

if (slides) deck(slides, drawing);
else if (!calm.matches) document.querySelectorAll<HTMLElement>("[data-decrypt]").forEach((e) => decrypt(e, 800));

// Every click closes a target on its spot. Inside a post only links and buttons do, so reading stays calm.
addEventListener("click", (e) => {
  if (!e.clientX && !e.clientY) return;
  const on = e.target as HTMLElement;
  if (slides || on.closest("a, button, summary")) lock(e.clientX, e.clientY, on.closest<HTMLElement>("[data-tone]")?.dataset.tone);
});
// What opens on a tap arrives as noise too.
document.addEventListener("toggle", (e) => {
  const d = e.target as HTMLDetailsElement;
  if (d.open) d.querySelectorAll<HTMLElement>("p").forEach((p) => decrypt(p, 480));
}, true);
