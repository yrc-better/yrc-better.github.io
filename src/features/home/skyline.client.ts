import { frameLoop, type Cancel } from "../../primitives/motion/schedule.client.ts";

type Ink = CanvasRenderingContext2D;
const width = 2001;
const height = 786;
const axis = 1203;
const shore = 529;
const ferryLeft = 1440;
const waterline = 574;
const handrail = 620;
const pavement = 742;
const half = 90;
const palette = [
  [255, 25, 120],
  [52, 104, 255],
  [15, 234, 255],
  [153, 65, 255],
  [255, 166, 59],
] as const;

function lightMask(x: number, y: number) {
  const distance = Math.abs(x);
  if (y >= shore) return (half - distance) / 32;
  if (y >= 501) return 0;
  if (y >= 435) {
    const leg = 14 + (y - 435) * (x < 0 ? 0.57 : 0.49);
    return Math.max(15 - distance, 8 - Math.abs(distance - leg)) / 3;
  }
  if (y >= 380) return (35 - Math.hypot(x, y - 408)) / 3;
  if (y >= 258) return (20 - distance) / 4;
  if (y >= 203) return (38 - distance) / 5;
  return (18 - distance) / 5;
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
      for (let x = -half; x < half; x++) {
        const i = (y * panel.width + half + x) * 4;
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        const light = (r - g - 2 * Math.max(0, g - b)) / 255;
        if (light <= 0.035 || r < b * 0.86) continue;
        const weight = Math.min(1, lightMask(x, y), light * 5);
        if (weight <= 0) continue;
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
  const position = t / 2.8;
  const index = Math.floor(position);
  const from = panels[index % panels.length];
  const to = panels[(index + 1) % panels.length];
  const a = palette[index % palette.length];
  const b = palette[(index + 1) % palette.length];
  if (!from || !to || !a || !b) return;
  const phase = (position - index) * 1.65;
  const mixAt = (y: number) => {
    const p = Math.max(0, Math.min(1, phase - 0.65 * Math.min(1, y / shore)));
    return p * p * (3 - 2 * p);
  };
  const colorAt = (mix: number) => a.map((channel, i) => Math.round(channel + ((b[i] ?? channel) - channel) * mix)).join(",");
  c.save();
  c.drawImage(from, axis - half, 0);
  for (let y = 0; y < height;) {
    const rows = y < shore ? Math.min(12, shore - y) : height - y;
    c.globalAlpha = mixAt(y + rows / 2);
    c.drawImage(to, 0, y, to.width, rows, axis - half, y, to.width, rows);
    y += rows;
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "lighter";
  for (const [x, y, size] of [
    [1200, 60, 17],
    [1201, 155, 23],
    [1202, 230, 60],
    [axis, 408, 62],
  ] as const) {
    const mix = mixAt(y);
    const color = colorAt(mix);
    const pulse = y === 60 ? Math.pow(0.5 + 0.5 * Math.sin(t * 3.2), 5) : 0.52 + 0.44 * Math.sin(mix * Math.PI);
    const bloom = c.createRadialGradient(x, y, 0, x, y, size);
    bloom.addColorStop(0, `rgba(${color},${0.37 * pulse})`);
    bloom.addColorStop(0.55, `rgba(${color},${0.16 * pulse})`);
    bloom.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = bloom;
    c.fillRect(x - size, y - size, size * 2, size * 2);
  }
  for (const reflection of reflections) {
    c.fillStyle = reflection.color ?? `rgb(${colorAt(mixAt(shore))})`;
    for (const wave of reflection.waves) {
      const phase = wave.phase + t * wave.speed;
      c.globalAlpha = 0.28 * Math.pow(0.5 + 0.5 * Math.sin(phase), 2);
      c.fillRect(wave.x + 7 * Math.sin(phase * 0.6), wave.y, wave.length, wave.thickness);
    }
  }
  c.restore();
}

const random = (index: number) => {
  const n = Math.sin(index * 71.317 + 1.21) * 37843.175;
  return n - Math.floor(n);
};

const reflections = [
  { x: 898, color: "#ff597a" },
  { x: axis, color: null },
  { x: 1315, color: "#96deff" },
  { x: 1880, color: "#ffab96" },
].map(({ x, color }) => ({
  color,
  waves: Array.from({ length: 54 }, (_, index) => {
    const k = index + x;
    const y = shore + random(k + 14) * (handrail - shore - 2);
    const depth = (y - shore) / (handrail - shore);
    return {
      x: x + (random(k + 333) - 0.5) * (54 + 42 * depth) - 6,
      y,
      length: 3 + random(k + 99) * (7 + 12 * depth),
      thickness: 0.7 + depth,
      phase: k * 3.7,
      speed: 1.4 + random(k) * 2,
    };
  }),
}));

function waterPatch(plate: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const patch = document.createElement("canvas");
  patch.width = w;
  patch.height = h;
  const c = patch.getContext("2d");
  if (!c) return patch;
  c.drawImage(plate, x, y, w, h, 0, 0, w, h);
  c.globalCompositeOperation = "destination-in";
  for (const fade of [c.createLinearGradient(0, 0, w, 0), c.createLinearGradient(0, 0, 0, h)]) {
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.1, "black");
    fade.addColorStop(0.9, "black");
    fade.addColorStop(1, "transparent");
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
  }
  return patch;
}

function ferryHull(plate: HTMLImageElement) {
  const boat = document.createElement("canvas");
  boat.width = 152;
  boat.height = 44;
  const c = boat.getContext("2d");
  if (!c) return boat;
  c.clip(new Path2D(
    "M3 31 L7 27 L9 30 H23 L26 23 L28 19 L30 21 L43 19 V11 L60 9 L64 2 L68 8 L97 11 L104 6 V12 L117 12 L116 17 L136 22 L140 20 V30 L149 29 L146 40 Q86 45 13 43 Z",
  ));
  c.drawImage(plate, ferryLeft, waterline - boat.height, boat.width, boat.height, 0, 0, boat.width, boat.height);
  return boat;
}

const foam = Array.from({ length: 96 }, (_, i) => ({
  delay: random(i),
  side: random(i + 200) - 0.5,
  length: 3 + 11 * random(i + 400),
}));

function sail(c: Ink, boat: HTMLCanvasElement, glow: HTMLCanvasElement, t: number, x: number, y: number, scale: number) {
  const visibility = Math.min(1, (x - 425) / 360);
  if (visibility <= 0) return;
  c.save();
  c.translate(x, y + Math.sin(t * 1.8) * 0.65);
  c.scale(scale, Math.abs(scale));
  for (let row = 0; row < glow.height; row += 2) {
    const shift = (2 + row * 0.28) * Math.sin(row * 2.3 - t * 2.2);
    c.globalAlpha = visibility * (0.96 - row / 80) * (0.86 + 0.14 * Math.sin(t * 3 + row));
    c.drawImage(glow, 0, row, glow.width, 2, shift - glow.width / 2, row, glow.width, 2);
  }
  c.globalCompositeOperation = "lighter";
  c.fillStyle = "#c4ebff";
  for (const fleck of foam) {
    const age = (fleck.delay + t * 0.16) % 1;
    const spread = fleck.side * (3 + 20 * age);
    c.globalAlpha = visibility * 0.32 * (1 - age) ** 2;
    c.fillRect(61 + age * 182, spread - 2 + Math.sin(t * 3 + fleck.delay * 30), fleck.length, 1.2);
  }
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = visibility;
  c.rotate(Math.sin(t * 1.25) * 0.006);
  c.drawImage(boat, -boat.width / 2, -boat.height);
  c.restore();
}

const layers = [
  { count: 360, thickness: 0.75, length: 12, speed: 650, color: "#a3def337", from: shore, to: handrail },
  { count: 185, thickness: 1.1, length: 23, speed: 920, color: "#a3e8ff4f", from: waterline + 4, to: handrail - 2 },
  { count: 65, thickness: 1.55, length: 38, speed: 1180, color: "#e3faff60", from: pavement + 3, to: height },
].map(({ count, thickness, length, speed, color, from, to }, layer) => ({
  thickness,
  color,
  drops: Array.from({ length: count }, (_, i) => {
    const k = 1000 * layer + i;
    const bottom = from + random(k + 462) * (to - from);
    const velocity = speed * (0.84 + random(k + 258) * 0.32);
    return {
      seed: random(k + 635),
      phase: random(k + 139),
      length: length * (0.65 + random(k + 977) * 0.67),
      tilt: 0.16 + random(k + 331) * 0.06,
      bottom,
      velocity,
      period: (bottom + 90) / velocity + 0.32,
    };
  }),
}));

const splashes = layers.slice(1).flatMap((layer) => layer.drops);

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
  for (const d of splashes) {
    const tick = t / d.period + d.phase;
    const age = 1 - ((1 - (tick - Math.floor(tick))) * d.period) / 0.32;
    if (age <= 0) continue;
    const x = landingX(d.seed, tick);
    const depth = d.bottom >= pavement ? 1 : 0.34;
    const radius = (2 + age * 16) * depth;
    c.globalAlpha = (1 - age) * 0.65 * depth;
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
  const boat = ferryHull(plate);
  const glow = waterPatch(plate, ferryLeft, waterline, boat.width, handrail - waterline - 2);
  const channel = waterPatch(plate, 955, shore, 198, handrail - shore);
  const cityLights = waterPatch(plate, 1777, shore, 198, handrail - shore);
  const wake = waterPatch(plate, 1560, 582, 290, 26);
  const west = 350;
  const east = width + 90;
  const course = width + 180 - west;
  const initialDistance = east - (ferryLeft + boat.width / 2);
  return (time: number) => {
    c.clearRect(0, 0, width, height);
    c.drawImage(wake, 1560, 553);
    c.drawImage(channel, 1418, shore);
    c.globalAlpha = 0.44;
    c.drawImage(cityLights, 1418, shore);
    c.globalAlpha = 1;
    lightShow(c, lights, time);
    const distance = time * 24;
    sail(c, boat, glow, time + 1, west + distance % course, 559, -0.64);
    sail(c, boat, glow, time, east - (initialDistance + distance) % course, waterline, 1);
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
