/** Small effects on text and clicks. None of them runs for people who turned motion off. */
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
const signs = "01<>/\\{}[]#$%&*+=?;:_x";
const running = new WeakMap<Element, () => void>();

/** Text arrives as noise and turns into words. The real text stays in the page the whole time. */
export function decrypt(el: HTMLElement, length = 620) {
  if (calm.matches) return;
  running.get(el)?.();
  const nodes: Text[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (walk.currentNode.nodeValue?.trim()) nodes.push(walk.currentNode as Text);
  const back: [HTMLElement, Text][] = [], cells: HTMLElement[] = [];
  for (const node of nodes) {
    const box = document.createElement("span");
    for (const c of node.nodeValue!) {
      if (/\s/.test(c)) { box.append(c); continue; }
      const s = document.createElement("span");
      s.className = "cell";
      s.textContent = c;
      box.append(s);
      cells.push(s);
    }
    node.replaceWith(box);
    back.push([box, node]);
  }
  let id = 0, start = 0, last = -1e9;
  const stop = () => { cancelAnimationFrame(id); back.forEach(([box, node]) => box.replaceWith(node)); running.delete(el); };
  const tick = (t: number) => {
    start ||= t;
    const part = (t - start) / length;
    if (part >= 1) return stop();
    if (t - last > 45) {
      last = t;
      cells.forEach((c, i) => {
        const open = part * 1.35 - 0.35 * Math.abs(Math.sin(i * 7.3)) > (i / cells.length) * 0.65;
        if (open) c.removeAttribute("data-c"); else c.dataset.c = signs[Math.floor(Math.random() * signs.length)];
      });
    }
    id = requestAnimationFrame(tick);
  };
  running.set(el, stop);
  id = requestAnimationFrame(tick);
}

/** A target closes on the spot that was clicked and says where it is. */
export function lock(x: number, y: number, tone = "night") {
  if (calm.matches) return;
  const mark = document.createElement("i");
  mark.className = tone === "red" ? "lock dark" : "lock";
  mark.setAttribute("aria-hidden", "true");
  mark.dataset.at = `${Math.round(x)}, ${Math.round(y)}`;
  mark.style.left = `${x}px`;
  mark.style.top = `${y}px`;
  document.body.append(mark);
  setTimeout(() => mark.remove(), 620);
}
