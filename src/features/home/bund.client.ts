import { frameLoop, type Cancel } from "../../primitives/motion/schedule.client.ts";
import { promenade } from "./promenade.client.ts";

function layer(width: number, height: number, center: number, density: number) {
  const surface = document.createElement("canvas");
  surface.width = width * density;
  surface.height = height * density;
  const c = surface.getContext("2d");
  c?.setTransform(density, 0, 0, density, center * density, (height - 3) * density);
  return c;
}

export function mountBund(hero: HTMLElement): void {
  const canvas = hero.querySelector<HTMLCanvasElement>("[data-promenade]");
  const jacket = hero.querySelector<HTMLImageElement>("[data-walker]");
  const c = canvas?.getContext("2d");
  if (!canvas || !jacket || !c) return;
  const compact = window.matchMedia("(max-width: 690px)");
  const lead = layer(316, 420, 126, window.devicePixelRatio > 1.5 && !compact.matches ? 3 : 2);
  const crowd = layer(400, 500, 200, 1);
  if (!lead || !crowd) return;

  const root = document.documentElement;
  let visible = true;
  let elapsed = 0;
  let width = 0;
  let stop: Cancel | undefined;

  const draw = (delta: number) => {
    elapsed += delta;
    promenade(c, lead, crowd, jacket, width, compact.matches, elapsed);
  };
  const sync = () => {
    stop?.();
    stop = undefined;
    if (!jacket.complete || !jacket.naturalWidth || !width) return;
    const active = root.dataset["motion"] === "on";
    if (!active) elapsed = 0;
    draw(0);
    if (active && visible && !document.hidden && !document.querySelector("dialog[open]")) {
      stop = frameLoop(draw, 30);
    }
  };
  const resize = () => {
    const { width: w, height: h } = canvas.getBoundingClientRect();
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, 2900 / w);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    width = (500 * canvas.width) / canvas.height;
    const unit = canvas.height / 500;
    c.setTransform(unit, 0, 0, unit, 0, 0);
    sync();
  };

  jacket.addEventListener("load", sync, { once: true });
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  const dialogObserver = new MutationObserver(sync);
  document.querySelectorAll("dialog").forEach((d) => dialogObserver.observe(d, { attributes: true, attributeFilter: ["open"] }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    }).observe(hero);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
}
