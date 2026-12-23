import { hipHeight, step, turn, type Pose } from "./gait.ts";

type Ink = CanvasRenderingContext2D;
const edge = "#060918";
const lime = "#c3ff27";
const rim = "#7ff9ff";
const rose = "#ff4172";
const plates = new Map<string, Path2D>();

function paint(c: Ink, color: string, path: string, border?: string, width = 1.5): void {
  const shape = plate(path);
  c.fillStyle = color;
  c.fill(shape);
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

function plate(path: string): Path2D {
  let shape = plates.get(path);
  if (!shape) {
    shape = new Path2D(path);
    plates.set(path, shape);
  }
  return shape;
}

function sneaker(c: Ink, foot: Pose, near: boolean): void {
  c.save();
  c.translate(foot.x, foot.y);
  c.rotate(foot.roll);
  paint(c, "#171635", "M-13 -16L12 -15 14 -1 18 4 16 15 11 17H-10L-14 15 -18 17H-39L-46 13Q-49 4 -41 2L-28 -1 -17 -9Z", edge, 2);
  paint(c, near ? "#c5c3ff" : "#507996", "M-46 9Q-33 13 -23 11L-7 10 0 8 17 8 15 14 9 15H-9L-15 13 -20 15H-38L-45 12Z");
  paint(
    c,
    near ? lime : "#35bebd",
    "M-42 3L-31 1 -25 1 -22 4 -14 4 -5 -3 14 -5 15 -2 2 0 -7 7 -20 8 -32 5 -44 7ZM0 5L10 2 15 4 15 6 10 7Z",
  );
  paint(c, "#464593", "M-39 2L-27 -2 -15 -11 -4 -9 -17 2 -21 3 -27 0Z");
  paint(
    c,
    edge,
    "M-26 -3L-21 -5 -16 -3 -19 -1ZM-21 -7L-18 -9 -11 -6 -14 -4ZM-9 12H-1V16H-6ZM1 12H5L4 15H2ZM-33 13H-30L-31 16H-33Z",
  );
  paint(c, near ? rose : "#983a61", "M12 -13L16 -15 15 -6 12 -4ZM13 7L17 6 16 12 12 13Z");
  paint(c, near ? rim : "#369ebb", "M-45 4L-39 1 -29 -2 -17 -10 -19 -6 -28 0 -41 3 -45 8Z");
  c.restore();
}

function trouser(c: Ink, leg: Pose, near: boolean): void {
  const ice = near ? "#dfedff" : "#85a0da";
  const shade = near ? "#858dcf" : "#4b4e92";
  const light = near ? "#fcfcff" : "#abcffb";
  const seam = near ? "#383b77" : "#212354";
  c.save();
  c.translate(leg.hipX, leg.hipY);
  c.rotate(Math.atan2(leg.hipX - leg.kneeX, leg.kneeY - leg.hipY));
  paint(
    c,
    shade,
    "M-19 -6Q3 -15 19 -7C25 9 22 47 17 66L12 91 13 100Q12 114 0 116Q-11 116 -13 108L-14 89Q-25 43 -19 -6Z",
    edge,
    2.1,
  );
  paint(c, ice, "M-18 16L12 25 5 41 13 35Q13 50 7 73L4 88 8 94 -4 90 -12 98 -13 85Q-19 63 -19 43Z");
  paint(c, light, "M-17 38L-10 42 -10 66 -13 70ZM-12 74L-6 80 -9 92 -12 94Z");
  paint(c, seam, "M17 26L18 43 12 74 12 61 15 46ZM11 84L10 94 -1 88 7 89ZM-12 88L-9 95 -13 98Z");
  if (near) {
    paint(c, "#ff437d", "M-20 42L-12 43 -9 47 -6 44 8 45 3 52 9 58 -2 57 -6 53 -10 56 -19 55ZM11 45L21 44 19 56 12 58 6 52Z");
    paint(c, "#ffabce", "M-19 42L-12 43 -9 47 -13 45 -19 44ZM-5 45L7 46 6 47 -4 47ZM10 46L7 51 10 55 5 51Z");
  }
  paint(c, near ? rim : "#5ebbe9", "M-20 31L-18 36 -18 61 -15 80 -19 61Z");
  paint(c, near ? "#fc87cc" : "#b9519f", "M21 27L19 55 13 83 14 71 18 49Z");
  c.restore();

  c.save();
  c.translate(leg.kneeX, leg.kneeY);
  c.rotate(Math.atan2(leg.kneeX - leg.x, leg.y - leg.kneeY));
  paint(c, shade, "M-12 -3Q-10 -10 4 -8L11 -3 14 10Q19 28 14 47L9 73 8 99 -8 100 -9 72 -11 46 -13 15 -14 6Z", edge, 1.85);
  paint(c, ice, "M-12 -3Q-10 -14 2 -11L8 -6 1 0 6 4 1 9 8 17 3 35 0 51 3 45 -4 78 -8 83 -11 30 -13 7Z");
  paint(c, light, "M-11 -5L-3 -9 -8 1 -12 6ZM-11 10L-6 14 -7 37 -9 27ZM-7 45L-5 57 -7 73Z");
  paint(c, seam, "M-12 6L-2 0 -3 3ZM-12 10L-3 6 -10 12ZM4 -10L12 -2 10 6 7 1 9 -2ZM9 20L14 26 10 48 9 38ZM-8 77L3 71 0 74Z");
  paint(c, near ? rim : "#43b6e9", "M-13 0L-11 -4 -12 14 -10 41 -13 20ZM-9 50L-7 67 -8 75Z");
  paint(c, near ? "#ff90d0" : "#c55f9e", "M12 9Q19 28 13 47L9 63 13 34Z");
  paint(c, "#161637", "M-11 78L12 76 11 97 -11 97Z", edge);
  paint(c, near ? lime : "#47afae", "M-11 79L11 78 10 81 -10 82Z");
  c.restore();
  sneaker(c, leg, near);
}

function rainshield(c: Ink, phase: number, time: number): void {
  c.save();
  const lift = Math.sin(turn * phase + 0.4);
  c.translate(-65, -89 + 1.7 * lift);
  c.rotate(0.205 - 0.013 * lift + 0.009 * Math.cos(4.4 * time));
  paint(c, edge, "M-2 -183H2V21Q3 27 8 26L11 23 15 25Q13 34 4 31Q-2 30 -2 24Z", "#070c1b", 1);
  paint(c, "#7ac4d9", "M-1 -183H1V-14H-1Z M-1 20L1 22Q2 32 12 28Q0 36 -1 20Z");
  paint(c, "#defbff", "M-2 -181H-1V-21H-2Z");
  paint(c, "#324459", "M-3 -31H3V-20H-3ZM-3 10H3V18H-3Z");
  paint(c, lime, "M-2 -24H3V-22H-2ZM-2 12H3V14H-2Z");
  c.translate(0, -181);
  const arc = "M-131 65C-118 23 -63 -5 -2 -5Q94 -6 132 64Q103 48 72 57Q39 44 0 52Q-37 44 -76 57Q-105 50 -131 65Z";
  const glow = c.createLinearGradient(-115, 0, 86, 84);
  glow.addColorStop(0, "#10adc8da");
  glow.addColorStop(0.35, "#065973ca");
  glow.addColorStop(0.65, "#092b53de");
  glow.addColorStop(1, "#98255eeb");
  paint(c, "#061328d7", "M-131 65Q-8 -7 132 64Q17 87 -131 65Z", edge, 1.2);
  c.beginPath();
  for (const x of [-128, -76, 0, 72, 130]) {
    c.moveTo(0, 5);
    c.lineTo(x, 52 + Math.abs(x) / 11);
    c.lineTo(0, 74);
  }
  c.strokeStyle = "#031425";
  c.lineWidth = 1.8;
  c.stroke();
  c.save();
  const cover = plate(arc);
  c.fillStyle = glow;
  c.fill(cover);
  c.clip(cover);
  paint(c, "#04132e75", "M-76 57Q-51 -3 -2 -5Q-115 8 -131 66ZM0 -5Q66 2 72 57Q32 43 0 53Z");
  paint(c, "#b9fffe56", "M-120 43Q-81 -1 -9 -4Q-70 5 -107 41ZM-71 43Q-44 1 -9 -3Q-41 3 -60 41Z");
  paint(c, "#3af6fdcb", "M-130 63Q-106 4 -7 -6Q-97 4 -121 53ZM-77 59Q-54 2 -1 -5Q-51 6 -75 58Z");
  paint(c, "#f55292", "M0 -5Q54 1 74 58Q57 6 0 -5M15 -4Q104 5 131 65Q98 9 15 -4Z");
  c.fillStyle = "#b1fcffcf";
  c.strokeStyle = "#82f6ff8f";
  c.lineWidth = 0.65;
  c.beginPath();
  for (let i = 1; i < 141; i++) {
    const side = i % 2 ? -1 : 1;
    const u = (i * 0.618 + time * (0.45 + (i % 9) * 0.042)) % 1;
    const x = side * u * ((i * 24.399) % 165);
    const y = u * u * 69 - 5;
    c.moveTo(x, y);
    c.lineTo(x - side * 1.7, y - 3 * u);
    if (i % 3 === 0) c.fillRect(x, y, i % 5 ? 1 : 1.7, 1.25);
  }
  c.stroke();
  c.restore();
  c.strokeStyle = "#07142b";
  c.lineWidth = 2;
  c.stroke(cover);
  const rimPath = "M-131 65Q-105 50 -76 57Q-37 44 0 52Q39 44 72 57Q103 48 132 64";
  c.strokeStyle = "#ff3b91";
  c.lineWidth = 2.5;
  c.stroke(plate(rimPath));
  c.strokeStyle = "#fff9fe";
  c.lineWidth = 0.72;
  c.stroke(plate(rimPath));
  paint(c, edge, "M-6 -4L-2 -9 -2 -16 1 -16 2 -9 6 -4Z M-2 -3H1V52L-1 54Z");
  paint(c, rim, "M-3 -10L-1 -14V-5H-5ZM0 -2H1V49H0Z");
  for (const [x, y] of [
    [-131, 65],
    [-76, 57],
    [0, 52],
    [72, 57],
    [132, 64],
  ] as const) {
    c.fillStyle = "#030817";
    c.fillRect(x - 1.5, y - 1, 3, 6);
    c.fillStyle = "#98fbff";
    c.fillRect(x - 1.5, y, 1.1, 4);
    const fall = (time * 2.43 + (x + 151) * 0.181) % 1;
    c.save();
    c.translate(x, y + 4);
    c.rotate(-0.17);
    c.globalAlpha = 1 - fall;
    c.beginPath();
    c.ellipse(0, fall * fall * 98, 1.1, 1.65 + fall * 4, 0, 0, turn);
    c.fill();
    c.restore();
  }
  c.restore();
  c.save();
  c.translate(-65, -89 + 1.7 * lift);
  paint(c, "#191933", "M-7 -12L2 -13 10 -9 12 4 9 13 -2 13 -10 4 -11 -5Z", edge, 1.6);
  paint(c, "#6981aa", "M-8 -11L2 -11 5 -5 -1 0 -8 -1ZM6 -5L10 3 6 10 0 7Z");
  paint(c, "#d4faff", "M-9 -9L-1 -10 1 -7 -9 -6ZM-9 -4L-1 -5 1 -2 -9 -1ZM-8 1L0 0 1 3 -6 4Z");
  paint(c, "#fc5b93", "M2 -6L8 -6 11 3 8 2 6 -3 0 -2Z");
  paint(c, "#27255a", "M-3 12L10 5 22 13 8 25Z", edge);
  paint(c, lime, "M0 15L13 6 15 8 2 17Z");
  paint(c, "#32346c", "M2 22L18 8 24 9 35 13 42 6 54 4 63 -22 78 0 63 53 42 58 27 56 18 49 9 38Z", edge, 2.4);
  paint(c, "#10122e", "M2 23L18 16 13 22 25 42 25 34 35 47 54 42 72 7 64 51 44 58 27 55 17 48 9 37Z");
  paint(c, "#4f5795", "M20 10L38 18 61 9 49 21 28 31 31 24 12 28Z");
  paint(c, "#151534", "M5 20L18 11 30 16 20 14ZM12 26L29 22 18 30ZM25 40L28 32 35 49Z");
  paint(c, rim, "M3 22L11 15 6 22 12 36 8 32ZM1 13L10 7 6 12Z");
  paint(c, rose, "M16 9L22 8 30 12 21 11Z");
  c.restore();
}

function flyaways(c: Ink, phase: number, time: number): void {
  const air = 5 * Math.sin(5.1 * time) + 4 * Math.sin(2 * turn * phase - 1.2);
  c.save();
  c.translate(39, -138);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(31, 26, 52, -35 + air, 77, -2 + air);
  c.bezierCurveTo(48, -30 + air, 36, 30, 0, 7);
  c.fillStyle = "#86efdf";
  c.fill();
  c.beginPath();
  c.moveTo(1, 11);
  c.bezierCurveTo(24, 80, 82, 2 - air, 72, 41 - air);
  c.bezierCurveTo(72, 9 - air, 19, 85, 1, 14);
  c.fillStyle = "#37cfce";
  c.fill();
  c.restore();
}

export function protagonist(c: Ink, jacket: CanvasImageSource, phase: number, time: number): void {
  const hip = hipHeight(phase);
  trouser(c, step(phase + 0.5), false);
  c.save();
  c.translate(0, -hip);
  paint(c, edge, "M-24 -17H26L27 11 21 32 0 34 -20 30 -25 11Z");
  c.restore();
  trouser(c, step(phase), true);
  c.save();
  c.translate(1.8 * Math.sin(turn * phase), -hip);
  c.rotate(-0.056 + 0.017 * Math.sin(turn * phase) - 0.009 * Math.sin(turn * 2 * phase));
  rainshield(c, phase, time);
  flyaways(c, phase, time);
  c.drawImage(jacket, -94, -175, 216, 216);
  c.restore();
}

export type Commuter = {
  coat: "jacket" | "trench" | "skirt";
  trim: string;
  shade: string;
  umbrella: string;
};

function umbrella(c: Ink, outfit: Commuter, sway: number): void {
  c.save();
  c.translate(-49, -83);
  c.rotate(-0.105 + sway);
  paint(c, "#15142e", "M-2 -160H2V7Q6 19 15 9L16 15Q3 25 -2 11Z");
  paint(c, outfit.trim, "M-3 -161L-1 -160 -1 -8 -3 -10Z");
  c.translate(0, -160);
  paint(c, outfit.shade, "M-134 58Q-107 -2 -3 -10L0 -24 3 -10Q104 -7 137 58Q24 79 -134 58Z", edge, 3);
  paint(c, outfit.umbrella, "M-134 58Q-111 -3 0 -10Q104 -7 137 58Q111 47 83 52Q28 41 -16 48Q-53 40 -86 50Q-112 46 -134 58Z");
  paint(c, "#0311255c", "M-86 50Q-74 2 0 -10Q-24 14 -16 48Q-49 42 -86 50ZM0 -10Q63 5 83 52Q110 46 137 58Q102 -2 0 -10Z");
  paint(
    c,
    outfit.trim,
    "M-135 59Q-110 -4 0 -11Q83 -8 118 31Q78 -1 1 -6Q-68 6 -86 51Q-77 15 -32 -2Q-99 8 -135 59ZM-9 -2L-19 19 -15 44 -22 21ZM83 51Q68 5 3 -7Q62 7 83 51Z",
  );
  paint(c, "#dcffffb0", "M-124 43Q-95 3 -28 -1Q-89 9 -115 42ZM-91 42L-76 22 -86 41Z");
  c.restore();
}

function passingLeg(c: Ink, leg: Pose, tone: string, slim: boolean): void {
  c.beginPath();
  c.moveTo(leg.hipX, leg.hipY - 6);
  c.lineTo(leg.kneeX, leg.kneeY);
  c.lineTo(leg.x, leg.y);
  c.lineJoin = "round";
  c.strokeStyle = tone;
  c.lineWidth = slim ? 18 : 24;
  c.stroke();
  c.save();
  c.translate(leg.x, leg.y);
  c.rotate(leg.roll);
  paint(c, edge, "M-10 -14H11L14 16H-40Q-48 7 -33 4L-12 -6Z");
  paint(c, "#477595", "M-41 11H12V15H-40Z");
  c.restore();
}

export function commuter(c: Ink, outfit: Commuter, phase: number): void {
  const slim = outfit.coat === "skirt";
  const away = step(phase + 0.5);
  const near = step(phase);
  passingLeg(c, away, edge, slim);
  passingLeg(c, near, slim ? "#2f2942" : "#17253f", slim);
  c.save();
  c.translate(0, -hipHeight(phase));
  const breeze = 0.028 * Math.sin(phase * turn);
  umbrella(c, outfit, breeze);
  c.rotate(-0.08 + breeze);
  paint(c, "#31233a", "M-25 -151L14 -161 13 -131 24 -117 -10 -101 -15 -130 -27 -131 -28 -141 -33 -142Z");
  paint(c, edge, "M-31 -145Q-40 -181 -10 -185Q15 -194 23 -166L26 -121 3 -126 -4 -151 -12 -146 -13 -158 -22 -151 -26 -156Z");
  if (slim) {
    paint(c, edge, "M12 -172Q28 -179 36 -151L50 -111 23 -132ZM-23 -38L26 -24 49 51 7 61 -47 50Z");
    paint(c, outfit.shade, "M-23 -27L17 -22 -2 49 -23 55 -12 10 -35 51 -44 48Z");
  }
  paint(c, outfit.shade, "M-30 -114Q-8 -137 23 -115L36 -84 31 -26 39 14 -33 13 -28 -37 -37 -82Z", edge, 3);
  if (outfit.coat === "trench") {
    paint(c, outfit.shade, "M-23 -68L30 -66 59 59 68 77 4 89 -44 78Z");
    paint(c, "#070f22", "M-15 -32L-4 80 -22 84 -30 78ZM26 -13L49 38 70 78 55 75Z");
  }
  if (outfit.coat === "jacket") {
    paint(c, edge, "M10 -109Q42 -120 46 -93L52 -29 20 -16 9 -51Z");
    paint(c, outfit.umbrella, "M44 -95L51 -43 47 -38 39 -91ZM30 -63L40 -64 40 -59 31 -57Z");
  }
  paint(c, edge, "M-9 -116L10 -104 9 -62 -16 -33 -48 -37 -57 -83 -42 -86 -32 -63Z");
  paint(c, outfit.shade, "M-21 -105L-3 -103 -2 -65 -29 -40 -45 -42 -54 -76 -43 -77 -36 -61Z");
  paint(
    c,
    outfit.trim,
    "M-35 -166Q-26 -190 -4 -184L-23 -177ZM-28 -111L-19 -124 -6 -123 -26 -108 -34 -84ZM-58 -83L-52 -87 -48 -65 -40 -44 -54 -60ZM-28 -36L-31 9 -35 11ZM19 -113L30 -95 32 -71Z",
  );
  c.restore();
}
