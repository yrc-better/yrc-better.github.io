import { protagonist, commuter, type Commuter } from "./figures.client.ts";
import { cycle, step, stride, turn } from "./gait.ts";

type Ink = CanvasRenderingContext2D;
type Casting = Commuter & {
  start: number;
  mobile?: number;
  scale: number;
  direction: 1 | -1;
  period: number;
  follow?: boolean;
};

const cast: Casting[] = [
  { start: 0.43, scale: 0.226, direction: 1, period: 1.55, coat: "trench", shade: "#162b4c", umbrella: "#12254b", trim: "#9594ff" },
  {
    start: 0.635,
    mobile: 0.44,
    scale: 0.247,
    direction: -1,
    period: 1.3,
    coat: "jacket",
    shade: "#121e39",
    umbrella: "#294b70",
    trim: "#71faff",
  },
  {
    start: 0.915,
    mobile: 0.95,
    scale: 0.275,
    direction: 1,
    period: 1.41,
    coat: "trench",
    shade: "#402342",
    umbrella: "#c9346b",
    trim: "#ff9ca9",
  },
  { start: 0.865, scale: 0.302, direction: 1, period: 1.4, coat: "jacket", shade: "#0a2033", umbrella: "#0f1936", trim: "#45fff8" },
  {
    start: 0.26,
    mobile: -0.15,
    scale: 0.318,
    direction: -1,
    period: 1.28,
    coat: "skirt",
    shade: "#20204a",
    umbrella: "#43357a",
    trim: "#fd75ed",
  },
  {
    start: 0.503,
    mobile: 0.145,
    scale: 0.354,
    direction: 1,
    period: cycle,
    follow: true,
    coat: "trench",
    shade: "#211c38",
    umbrella: "#d42355",
    trim: "#ff859b",
  },
  { start: 0.32, scale: 0.387, direction: -1, period: 1.5, coat: "jacket", shade: "#11203e", umbrella: "#0d2744", trim: "#40faff" },
];

const speed = stride / cycle;
const groundDepth = (y: number) => (y - 375) / 74;
const wrap = (value: number, width: number) => ((value % width) + width) % width;
const random = (n: number) => wrap(Math.sin(n * 47.11) * 43758.5453, 1);

function esplanade(c: Ink, w: number, t: number): void {
  const tint = c.createLinearGradient(0, 320, 0, 500);
  tint.addColorStop(0, "#04143000");
  tint.addColorStop(0.67, "#020a1d35");
  tint.addColorStop(1, "#030914b0");
  c.fillStyle = tint;
  c.fillRect(0, 320, w, 180);
  for (let i = 0; i < w * 0.09; i++) {
    const x = random(i) * w;
    const y = 349 + random(i + 164) * 35;
    c.fillStyle = i % 3 ? "#93faff" : "#ff89cd";
    c.globalAlpha = 0.24 + Math.cos(4 * t + i) * 0.235;
    c.fillRect(x + Math.sin(t + i) * 4, y, 3 + random(i + 100) * 18, 0.95);
  }
  c.globalAlpha = 1;
  c.fillStyle = "#070c21";
  c.fillRect(0, 343, w, 5);
  c.fillRect(0, 361, w, 2);
  c.fillRect(0, 375, w, 1.5);
  c.fillStyle = "#77dff0";
  c.fillRect(0, 343, w, 0.85);
  c.fillStyle = "#27182c";
  c.fillRect(0, 387, w, 4);
  for (let x = ((speed * groundDepth(389) * t) % 112) - 112; x < w; x += 112) {
    c.fillStyle = "#050e21";
    c.fillRect(x, 342, 7, 48);
    c.fillRect(x - 3, 384, 13, 6);
    c.fillRect(x - 1.5, 341, 10, 7);
    c.fillStyle = "#5281a3";
    c.fillRect(x + 1, 348, 1.2, 34);
    c.fillStyle = "#f466a7";
    c.fillRect(x + 6, 348, 0.9, 34);
    c.fillStyle = "#a1fcff";
    c.fillRect(x, 341, 7, 1.2);
    c.fillRect(x + 12, 345, 24, 0.85);
  }
  const center = w * 0.5;
  const drift = (speed * t) % 154;
  const toX = (position: number, y: number) => center + (position + drift) * groundDepth(y);
  for (let y = 391; y < 500;) {
    const base = y + (y - 369) ** 2 * 0.0062;
    c.fillStyle = "#00031668";
    c.fillRect(0, base - 0.9, w, 1.1);
    c.fillStyle = "#a1eaff38";
    c.fillRect(0, base, w, 0.6);
    c.beginPath();
    const visible = center / groundDepth(y) + 154;
    for (let i = -Math.ceil(visible / 154); i * 154 < visible; i++) {
      c.moveTo(toX(i * 154, y), y);
      c.lineTo(toX(i * 154, base), base);
    }
    c.strokeStyle = "#02091a91";
    c.lineWidth = (y - 369) * 0.016;
    c.stroke();
    y = base;
  }
  for (let i = 0; i < w * 0.14; i++) {
    const y = 393 + random(i + 72) * 107;
    const x = wrap(random(i + 8) * w + t * speed * groundDepth(y), w + 38) - 38;
    c.fillStyle = i % 2 ? "#82f5ff5e" : "#01081791";
    c.fillRect(x, y, 1.5 + random(i + 21) * 23, 0.4 + groundDepth(y) * 0.7);
  }
}

function project(c: Ink, layer: HTMLCanvasElement, x: number, y: number, scale: number, t: number, lead: boolean): void {
  const w = lead ? 412 : 400;
  const h = lead ? 516 : 500;
  const left = lead ? -215 : -200;
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  c.fillStyle = "#02051786";
  c.beginPath();
  c.ellipse(0, 1, 100, 6, 0, 0, turn);
  c.fill();
  c.drawImage(layer, left, -h + 3, w, h);
  c.scale(1, -1);
  const grain = lead ? 2 : 10;
  const extent = lead ? 66 : 440;
  const ratio = layer.height / h;
  for (let k = 0; k < extent; k += grain) {
    const shift = grain * (Math.sin(k * 17.4 + t * 4) + 0.76 * Math.cos(k * 6 + t * 3));
    c.globalAlpha = (lead ? 0.47 : 0.32) * (1 - k / extent);
    c.drawImage(layer, 0, (h - 3 - k - grain) * ratio, layer.width, grain * ratio, left + shift, -k - grain - 2, w, grain + 0.6);
  }
  c.restore();
}

function spray(c: Ink, x: number, y: number, phase: number): void {
  for (const leg of [step(phase), step(phase + 0.5)]) {
    const land = leg.p < 0.19;
    const age = (leg.p - (land ? 0 : 0.55)) / (land ? 0.19 : 0.15);
    if (age < 0 || age >= 1) continue;
    const at = x + (land ? -52 : 40) + stride * (leg.p - (land ? 0 : 0.55));
    c.globalAlpha = (1 - age) * 0.87;
    c.beginPath();
    c.ellipse(at, y + 1.5, 8 + age * 44, 0.7 + age * 4.5, 0, 0, turn);
    c.strokeStyle = "#affaff";
    c.lineWidth = 1.1;
    c.stroke();
    c.fillStyle = "#d4ffff";
    for (let j = 0; j < 21; j++) {
      const a = age * (0.95 + random(j) * 0.55);
      if (a > 1) continue;
      const dx = (j % 2 ? -1 : 1) * (3 + a * (12 + 46 * random(j + 59)));
      const dy = (15 + random(j + 126) * 36) * a * (1 - a);
      c.fillRect(at + dx, y - dy, 1 + random(j + 10) * 2, 1.4);
    }
    c.globalAlpha = 1;
  }
}

const drops = Array.from({ length: 720 }, (_, i) => ({
  x: random(i),
  y: random(i + 998),
  rate: 0.65 + random(i + 1035),
  depth: random(i + 37),
  near: i % 5 === 0,
}));

function weather(c: Ink, w: number, t: number, front: boolean): void {
  c.lineWidth = front ? 1.18 : 0.68;
  c.strokeStyle = front ? "#cefaff69" : "#a8eeff63";
  c.beginPath();
  const count = Math.min(drops.length, Math.ceil(w * 0.45));
  for (let i = 0; i < count; i++) {
    const d = drops[i];
    if (!d || d.near !== front) continue;
    const end = 390 + d.depth * 110;
    const fall = (d.y + t * d.rate * (front ? 1.7 : 1.15)) % 1;
    const y = (end + 100) * fall - 55;
    const dx = Math.min(y, end);
    const x = wrap(d.x * (w + 40) - dx * 0.255, w + 40) - 20;
    const length = (front ? 31 : 13) * d.rate;
    if (y < end) {
      const size = Math.min(length, end - y);
      c.moveTo(x, y);
      c.lineTo(x - size * 0.255, y + size);
    } else {
      const r = 1 + (y - end) * (front ? 0.38 : 0.22);
      c.moveTo(x + r, end);
      c.ellipse(x, end, r, r * 0.146, 0, 0, turn);
    }
  }
  c.stroke();
}

export function promenade(
  c: Ink,
  lead: Ink,
  crowd: Ink,
  jacket: CanvasImageSource,
  width: number,
  mobile: boolean,
  time: number,
): void {
  c.clearRect(0, 0, width, 500);
  esplanade(c, width, time);
  weather(c, width, time, false);
  for (let i = 0; i < cast.length; i++) {
    const person = cast[i];
    if (!person) continue;
    const start = mobile ? person.mobile : person.start;
    if (start === undefined) continue;
    const { scale, direction, period } = person;
    const margin = 204 * scale;
    const pace = person.follow ? time - 0.31 * (1 - Math.cos(time * 0.31)) : time;
    const travel = scale * (speed * time - (direction * stride * pace) / period);
    const x = wrap(width * start + travel + margin, width + 2 * margin) - margin;
    const y = 375 + 74 * scale;
    crowd.clearRect(-200, -497, 400, 500);
    commuter(crowd, person, (pace / period + i * 0.274) % 1);
    project(c, crowd.canvas, x, y, direction * scale, time, false);
  }
  const x = width * (mobile ? 0.668 : 0.739) + 4 * Math.sin(time * 0.79);
  const scale = 0.85;
  const phase = (time / (cycle * scale) + 0.005) % 1;
  lead.clearRect(-215, -513, 412, 516);
  protagonist(lead, jacket, phase, time);
  project(c, lead.canvas, x, 449, scale, time, true);
  c.save();
  c.translate(x, 449);
  c.scale(scale, scale);
  spray(c, 0, 0, phase);
  c.restore();
  weather(c, width, time, true);
}
