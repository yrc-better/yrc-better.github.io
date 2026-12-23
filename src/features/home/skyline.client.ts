import { frameLoop, type Cancel } from "../../primitives/motion/schedule.client.ts";

type Ink = CanvasRenderingContext2D;
const width = 2001;
const height = 786;
const axis = 1212;
const shore = 544;
const handrail = 660;
const curb = 742;
const pavement = 753;
const half = 78;
const palette = [
  [255, 58, 14],
  [255, 40, 115],
  [111, 106, 255],
  [9, 241, 225],
  [250, 236, 17],
] as const;

const random = (index: number) => {
  const n = Math.sin(index * 71.317 + 1.21) * 37843.175;
  return n - Math.floor(n);
};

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
    const data = frame.data;
    data.set(original.data);
    for (let y = 50; y < height; y++) {
      if (y >= 519 && y < pavement) continue;
      const radius = y >= 446 ? half : y >= 379 ? 46 : y >= 264 ? 23 : y >= 196 ? 41 : 14;
      for (let x = -radius; x < radius; x++) {
        const i = (y * panel.width + half + x) * 4;
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        if (r < 35 || g >= r || b >= r) continue;
        const tint = Math.min(1, (r - g) / (0.62 * r)) * (r - b) / 255;
        data[i] = r + (red - 255) * tint;
        data[i + 1] = g + (green - 58) * tint;
        data[i + 2] = b + (blue - 14) * tint;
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
  if (!from || !to || !a || !b) return "#ff3a0e";
  const phase = (position - index) * 1.65;
  const mixAt = (y: number) => {
    const p = Math.max(0, Math.min(1, phase - 0.65 * Math.min(1, y / shore)));
    return p * p * (3 - 2 * p);
  };
  c.drawImage(from, axis - half, 0);
  for (let y = 0; y < height;) {
    const rows = y < shore ? Math.min(12, shore - y) : height - y;
    c.globalAlpha = mixAt(y + rows / 2);
    c.drawImage(to, 0, y, to.width, rows, axis - half, y, to.width, rows);
    y += rows;
  }
  c.globalAlpha = Math.pow(0.5 + 0.5 * Math.sin(t * 3.2), 5);
  c.fillStyle = "#fffbad";
  c.fillRect(axis - 4, 64, 7, 2);
  c.fillRect(axis - 1, 61, 2, 8);
  c.globalAlpha = 1;
  return `rgb(${a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * mixAt(shore))).join(",")})`;
}

function waterMask() {
  const mask = new Path2D();
  mask.rect(0, shore, width, handrail - shore);
  for (const [left, right] of [[0, 120], [155, 400], [435, 681], [715, 981], [1013, 1288], [1322, 1610], [1644, 1931], [1964, width]] as const) {
    mask.rect(left, 679, right - left, 33);
    mask.rect(left, 723, right - left, curb - 723);
  }
  return mask;
}

function crest(c: Ink, x: number, y: number, w: number, h: number) {
  c.moveTo(x - w, y);
  c.lineTo(x - 0.26 * w, y - h * 0.36);
  c.lineTo(x - 0.38 * w, y - h * 0.76);
  c.lineTo(x + 0.46 * w, y - h * 0.66);
  c.lineTo(x + 0.31 * w, y - h * 0.17);
  c.lineTo(x + w, y + h * 0.08);
  c.lineTo(x - 0.48 * w, y + h * 0.48);
  c.closePath();
}

const currents = [
  { color: "#042038", speed: 33, count: 290 },
  { color: "#04364d", speed: 46, count: 160 },
  { color: "#08646f", speed: 59, count: 60 },
].map(({ color, speed, count }) => ({
  color,
  waves: Array.from({ length: count }, (_, i) => {
    const seed = i + speed * 100;
    const depth = random(seed);
    const scale = 0.48 + depth;
    return {
      x: random(seed + 320) * (width + 200),
      y: shore + depth * (curb - shore),
      size: scale * (20 + random(seed + 720) * 47),
      speed: scale * speed,
      phase: seed * 5.7,
    };
  }),
}));

const reflections = [
  [118, 17, "#076670"], [200, 8, "#ff4925"], [316, 15, "#d5452b"], [540, 11, "#da4324"],
  [695, 17, "#fbe220"], [751, 16, "#09dace"], [820, 10, "#fa3014"], [881, 36, "#ff3d1b"],
  [975, 12, "#fedf15"], [1068, 28, "#0bdeca"], [axis, 52, null], [1343, 23, "#ffe91c"],
  [1427, 10, "#e5dc28"], [1520, 34, "#efe616"], [1596, 14, "#ffe319"], [1714, 38, "#05dfc9"],
  [1836, 12, "#ff5427"], [1918, 34, "#ff6a13"], [1966, 10, "#f63815"],
] as const;

function river(c: Ink, mask: Path2D, t: number, tower: string) {
  c.save();
  c.clip(mask);
  c.fillStyle = "#020c1b";
  c.fillRect(0, shore, width, curb - shore);
  for (const current of currents) {
    c.fillStyle = current.color;
    c.beginPath();
    for (const wave of current.waves) {
      const x = width + 100 - (wave.x + wave.speed * t) % (width + 200);
      const swell = Math.sin(wave.phase + t * 2.3);
      const size = wave.size * (0.72 + 0.28 * swell);
      crest(c, x, wave.y + swell * 1.5, size, 0.08 * size);
    }
    c.fill();
  }
  for (const [x, radius, color] of reflections) {
    c.fillStyle = color ?? tower;
    const length = Math.min(1.35, radius / 24);
    for (let y = shore + 1, row = 0; y < Math.min(curb, shore + (curb - shore) * length); row++) {
      const depth = (y - shore) / (curb - shore);
      const pitch = 2.4 + 4.4 * depth;
      const seed = row + x * 5;
      const swell = Math.sin(y * 0.25 - t * 2.2 + x * 0.04);
      const phase = (t * (0.24 + 0.14 * random(seed)) + random(seed + 67)) % 1;
      const peak = 4 * phase * (1 - phase);
      const reach = radius * (0.61 + depth * 0.6);
      const center = x + (0.5 - phase) * (reach * 2.6 + 16) + 8 * swell;
      const size = reach * peak * (0.7 + 0.92 * random(seed + 168));
      const light = Math.min(1, (length - depth) * 2.6);
      c.globalAlpha = light * peak * (0.89 + 0.11 * swell);
      c.beginPath();
      crest(c, center, y + swell, size, pitch * (0.94 + 0.43 * swell));
      crest(c, center + reach * swell, y + pitch * 0.5, size * 0.76, pitch * 0.37);
      c.fill();
      y += pitch * (0.77 + 0.52 * random(seed + 500));
    }
  }
  c.restore();
}

function sail(c: Ink, t: number, x: number, y: number, scale: number) {
  const visibility = Math.min(1, (x - 425) / 360);
  if (visibility <= 0) return;
  const near = scale > 0;
  const accent = near ? "#ffe74c" : "#ff562e";
  c.save();
  c.translate(x, y + Math.sin(t * 1.9) * 0.9);
  c.scale(scale, Math.abs(scale));
  c.globalAlpha = visibility;
  c.fillStyle = "#010914";
  c.beginPath();
  crest(c, 4, 1, 105, 11);
  c.fill();
  for (let i = 0; i < 17; i++) {
    const depth = i / 17;
    const wave = Math.sin(i * 4.03 + t * 3);
    c.fillStyle = i % 4 ? accent : "#09dfce";
    c.globalAlpha = visibility * (1 - depth) * (0.76 + 0.2 * wave);
    c.beginPath();
    crest(c, wave * (18 + 16 * depth), 4 + depth * 43, 30 + 20 * Math.sin(i + t * 1.7), 3.1);
    c.fill();
  }
  for (let i = 0; i < 62; i++) {
    const age = (i * 0.618 + t * 0.24) % 1;
    const spread = (i % 2 ? 1 : -1) * (2 + age * 13);
    c.globalAlpha = visibility * (1 - age) ** 2;
    c.fillStyle = i % 3 ? "#0cceca" : "#bafffa";
    c.beginPath();
    crest(c, 58 + age * 173, spread + 2 * Math.sin(i * 8 + t * 2), 5 + age * 16, 2);
    c.fill();
  }
  c.globalAlpha = visibility;
  c.rotate(Math.sin(t * 1.25) * 0.007);
  c.fillStyle = "#010812";
  c.fill(new Path2D("M-78 -18L-47 -15H40L74 -17L67 -1H-56Z"));
  c.fillStyle = "#086173";
  c.fill(new Path2D("M-69 -14L-39 -11H27L18 -7H-59ZM35 -11L69 -13L66 -9H55L49 -6H27Z"));
  c.fillStyle = "#36eee3";
  c.fill(new Path2D("M-78 -19L-44 -16H75L73 -14H-48L-75 -17Z"));
  c.fillStyle = "#001422";
  if (near) {
    c.fill(new Path2D("M-56 -16L-40 -31H-27L-32 -40H-9V-53H-6V-40H4V-35H19L25 -30H47L55 -16Z"));
    c.fillStyle = "#177781";
    c.fill(new Path2D("M-54 -17L-42 -28H48L52 -17H41L37 -22H-46ZM-20 -37H1V-32H-20Z"));
    c.fillStyle = "#05101e";
    c.fillRect(-43, -27, 88, 9);
    c.fillStyle = accent;
    c.fill(new Path2D("M-53 -18L-41 -28H-37L-41 -19ZM-42 -31H51L45 -29H-44ZM-32 -40H6V-38H-33Z"));
    for (let i = -34; i < 43; i += 9) {
      if (i !== 11) c.fillRect(i, -26, i % 2 ? 6 : 5, 6);
    }
    c.fillStyle = "#affffa";
    c.fill(new Path2D("M-28 -37H-19V-32H-26ZM-17 -37H-5V-32H-17ZM-66 -13H-49L-45 -11H-61Z"));
    c.fillRect(-16, -46, 17, 1.5);
    c.fillStyle = "#ff4519";
    c.fillRect(-10, -54, 5, 3);
    c.fillRect(58, -20, 5, 5);
  } else {
    c.fill(new Path2D("M-56 -16V-23H18V-31H34V-39H31V-43H55V-39H52V-16Z"));
    c.fillStyle = accent;
    c.fillRect(33, -41, 20, 5);
    c.fillRect(-58, -24, 76, 2);
    c.fillStyle = "#9bf3eb";
    c.fillRect(30, -44, 26, 2);
    c.fillRect(22, -32, 17, 2);
    c.fillStyle = "#086173";
    for (let x = -52; x < 15; x += 17) c.fillRect(x, -21, 15, 5);
  }
  c.fillStyle = "#75ffe4";
  c.beginPath();
  crest(c, -48, -1, 26 + 6 * Math.sin(t * 5), 4);
  c.fill();
  c.restore();
}

const layers = [
  { count: 220, thickness: 0.85, length: 15, speed: 710, color: "#50ded839", from: shore, to: handrail },
  { count: 104, thickness: 1.15, length: 24, speed: 980, color: "#67f1eb60", from: 582, to: handrail - 2 },
  { count: 42, thickness: 1.7, length: 42, speed: 1300, color: "#c1ffef74", from: pavement + 3, to: height },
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
      tilt: 0.25 + random(k + 331) * 0.06,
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
    c.strokeStyle = "#72faff";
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
  const mask = waterMask();
  const west = 350;
  const east = width + 90;
  const course = width + 180 - west;
  return (time: number) => {
    c.clearRect(0, 0, width, height);
    const tower = lightShow(c, lights, time);
    river(c, mask, time, tower);
    const distance = time * 24;
    sail(c, time + 1, west + distance % course, 577, -0.62);
    sail(c, time, east - (east - 1516 + distance) % course, 607, 1);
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
