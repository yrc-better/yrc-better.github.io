import { frameLoop, type Cancel } from "../../primitives/motion/schedule.client.ts";

type Ink = CanvasRenderingContext2D;
const width = 2001;
const height = 786;
const axis = 1195;
const shore = 546;
const half = 105;
const palette = [
  [255, 25, 120],
  [150, 86, 255],
  [15, 234, 255],
  [56, 135, 255],
  [255, 166, 59],
] as const;

function towerRadius(y: number) {
  if (y < 165) return 22;
  if (y < 244) return 49;
  if (y < 388) return 29;
  if (y < 469) return 55;
  if (y < 528) return 75;
  if (y < shore) return 0;
  return y < 612 ? 92 : 78;
}

function towerLights(plate: HTMLImageElement) {
  const swatch = document.createElement("canvas");
  swatch.width = half * 2;
  swatch.height = height;
  const src = swatch.getContext("2d");
  if (!src) return [];
  src.drawImage(plate, half - axis, 0);
  const original = src.getImageData(0, 0, half * 2, height);
  return palette.map(([red, green, blue]) => {
    const panel = document.createElement("canvas");
    panel.width = swatch.width;
    panel.height = height;
    const layer = panel.getContext("2d");
    if (!layer) return swatch;
    const frame = layer.createImageData(panel.width, height);
    frame.data.set(original.data);
    const data = frame.data;
    for (let y = 0; y < height; y++) {
      const radius = towerRadius(y);
      for (let x = -radius; x < radius; x++) {
        const i = (y * panel.width + half + x) * 4;
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        const light = (r - g) / 255;
        if (light <= 0.035 || r < b * 0.86) continue;
        const weight = Math.min(1, (radius - Math.abs(x)) / (y >= shore ? 27 : 6), light * 5);
        data[i] = r + weight * (g + red * light - r);
        data[i + 1] = g + weight * green * light;
        data[i + 2] = b + weight * (g + blue * light - b);
      }
    }
    layer.putImageData(frame, 0, 0);
    return panel;
  });
}

function lightShow(c: Ink, panels: HTMLCanvasElement[], t: number) {
  const position = t / 3.25;
  const index = Math.floor(position);
  const from = panels[index % panels.length];
  const to = panels[(index + 1) % panels.length];
  const a = palette[index % palette.length];
  const b = palette[(index + 1) % palette.length];
  if (!from || !to || !a || !b) return;
  const phase = position - index;
  const mix = phase * phase * (3 - 2 * phase);
  const color = a.map((channel, i) => Math.round(channel + ((b[i] ?? channel) - channel) * mix)).join(",");
  c.drawImage(from, axis - half, 0);
  c.globalAlpha = mix;
  c.drawImage(to, axis - half, 0);
  c.globalAlpha = 1;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const [x, y, size] of [
    [1192, 13, 23],
    [1193, 117, 27],
    [1194, 206, 82],
    [1196, 432, 96],
  ] as const) {
    const pulse = y === 13 ? Math.pow(0.5 + 0.5 * Math.sin(t * 3.2), 5) : 0.72 + 0.28 * Math.sin(t * 2.1 - y * 0.01);
    const bloom = c.createRadialGradient(x, y, 0, x, y, size);
    bloom.addColorStop(0, `rgba(${color},${0.37 * pulse})`);
    bloom.addColorStop(0.55, `rgba(${color},${0.16 * pulse})`);
    bloom.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = bloom;
    c.fillRect(x - size, y - size, size * 2, size * 2);
  }
  for (let i = 0; i < 76; i++) {
    const y = shore + random(i + 14) * 62;
    const x = axis + 104 * (random(i + 333) - 0.5) + Math.sin(t * 1.6 + i) * 13;
    const glow = 0.5 + 0.48 * Math.sin(i * 3.7 + t * (1.5 + random(i) * 2));
    c.globalAlpha = glow * 0.46;
    c.fillStyle = i % 4 ? `rgb(${color})` : "#f7fbff";
    c.fillRect(x - 9, y, 3 + random(i + 99) * 29, 1 + random(i + 449));
  }
  c.restore();
}

const random = (index: number) => {
  const n = Math.sin(index * 71.317 + 1.21) * 37843.175;
  return n - Math.floor(n);
};

const layers = [
  { count: 385, thickness: 0.85, length: 16, speed: 730, color: "#a3def34d" },
  { count: 216, thickness: 1.2, length: 29, speed: 972, color: "#a3e8ff63" },
  { count: 79, thickness: 1.68, length: 51, speed: 1270, color: "#e3faff78" },
].map(({ count, thickness, length, speed, color }, layer) => ({
  thickness,
  color,
  drops: Array.from({ length: count }, (_, i) => {
    const k = 1000 * layer + i;
    const bottom = shore + random(k + 462) * (height - shore);
    const velocity = speed * (0.84 + random(k + 258) * 0.32);
    return {
      seed: random(k + 635),
      phase: random(k + 139),
      length: length * (0.65 + random(k + 977) * 0.67),
      tilt: 0.245 + random(k + 331) * 0.07,
      bottom,
      velocity,
      period: (bottom + 90) / velocity + 0.32,
    };
  }),
}));

function landingX(seed: number, tick: number) {
  return random(seed + Math.floor(tick)) * (width + 290) - 238;
}

function downpour(c: Ink, t: number) {
  for (const layer of layers) {
    c.strokeStyle = layer.color;
    c.lineWidth = layer.thickness;
    c.beginPath();
    for (const d of layer.drops) {
      const tick = t / d.period + d.phase;
      const age = (tick - Math.floor(tick)) * d.period;
      const y = age * d.velocity - 90;
      const end = Math.min(y, d.bottom);
      const length = end - y + d.length;
      if (length <= 0 || y < 0) continue;
      const x = landingX(d.seed, tick) + (d.bottom - end) * d.tilt;
      c.moveTo(x, end);
      c.lineTo(x + length * d.tilt, end - length);
    }
    c.stroke();
  }
  for (const d of layers[1]?.drops ?? []) {
    const tick = t / d.period + d.phase;
    const age = 1 - ((1 - (tick - Math.floor(tick))) * d.period) / 0.32;
    if (age <= 0) continue;
    const x = landingX(d.seed, tick);
    const depth = (d.bottom - shore) / (height - shore);
    const radius = (2 + age * 16) * (0.45 + depth);
    c.globalAlpha = (1 - age) * 0.78;
    c.strokeStyle = "#bbf4ff";
    c.lineWidth = 0.8 + 0.55 * depth;
    c.beginPath();
    c.ellipse(x, d.bottom, radius, 0.16 * radius, 0, 0, 2 * Math.PI);
    c.stroke();
    if (age < 0.54) {
      c.fillStyle = "#d6fbff";
      const spray = age * (0.54 - age) * 75 * depth;
      c.fillRect(x - radius * 0.7, d.bottom - spray, 1.7, 1.4);
      c.fillRect(x + radius * 0.9, d.bottom - spray * 1.4, 1.5, 1.6);
    }
  }
  c.globalAlpha = 1;
}

export function nightScene(c: Ink, plate: HTMLImageElement) {
  const lights = towerLights(plate);
  return (time: number) => {
    c.clearRect(0, 0, width, height);
    lightShow(c, lights, time);
    downpour(c, time);
  };
}

export function mountSkyline(scene: HTMLElement) {
  const plate = scene.querySelector("img");
  const ink = scene.querySelector("canvas")?.getContext("2d");
  if (!plate || !ink) return;
  const root = document.documentElement;
  let stop: Cancel | undefined;
  let draw: ReturnType<typeof nightScene> | undefined;
  let visible = true;
  let time = 0;
  const update = () => {
    const enabled = root.dataset["motion"] === "on";
    const playing = enabled && visible && !document.hidden && !document.querySelector("dialog[open]");
    if (!playing) {
      stop?.();
      stop = undefined;
      if (!enabled) ink.clearRect(0, 0, width, height);
      return;
    }
    if (stop || !plate.complete || !plate.naturalWidth) return;
    draw ??= nightScene(ink, plate);
    draw(time);
    stop = frameLoop((dt) => {
      time += dt;
      draw?.(time);
    }, 40);
  };
  plate.addEventListener("load", update, { once: true });
  document.addEventListener("visibilitychange", update);
  new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  const dialogs = new MutationObserver(update);
  document.querySelectorAll("dialog").forEach((node) => dialogs.observe(node, { attributes: true, attributeFilter: ["open"] }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    }).observe(scene);
  }
  update();
}
