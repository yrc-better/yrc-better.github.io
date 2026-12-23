import { hipHeight, step, turn, type Pose } from "./gait.ts";

type Ink = CanvasRenderingContext2D;
const edge = "#060918";
const gold = "#fcf019";
const rim = "#7ff9ff";
const rose = "#ff4172";
const plates = new Map<string, Path2D>();

function paint(c: Ink, color: string, path: string, border?: string, width = 1.5): void {
  let shape = plates.get(path);
  if (!shape) {
    shape = new Path2D(path);
    plates.set(path, shape);
  }
  c.fillStyle = color;
  c.fill(shape);
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

function sneaker(c: Ink, foot: Pose, near: boolean): void {
  c.save();
  c.translate(foot.x, foot.y);
  c.rotate(foot.roll);
  paint(c, "#121a2d", "M-13 -16L12 -15 14 -1 18 4 16 15 11 17H-10L-14 15 -18 17H-39L-46 13Q-49 4 -41 2L-28 -1 -17 -9Z", edge, 2);
  paint(c, near ? "#b5e9ec" : "#507996", "M-46 9Q-33 13 -23 11L-7 10 0 8 17 8 15 14 9 15H-9L-15 13 -20 15H-38L-45 12Z");
  paint(
    c,
    near ? gold : "#9b9441",
    "M-42 3L-31 1 -25 1 -22 4 -14 4 -5 -3 14 -5 15 -2 2 0 -7 7 -20 8 -32 5 -44 7ZM0 5L10 2 15 4 15 6 10 7Z",
  );
  paint(c, "#42607a", "M-39 2L-27 -2 -15 -11 -4 -9 -17 2 -21 3 -27 0Z");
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
  const blue = near ? "#233349" : "#121d32";
  const shade = near ? "#101625" : "#0a0d1d";
  const light = near ? "#4a647a" : "#243852";
  const piping = near ? "#ff4776" : "#7b2357";
  c.save();
  c.translate(leg.hipX, leg.hipY);
  c.rotate(Math.atan2(leg.hipX - leg.kneeX, leg.kneeY - leg.hipY));
  paint(
    c,
    shade,
    "M-23 -8L21 -10 28 12 27 29 30 36 26 70 21 77 19 99 13 109 -3 117 -18 109 -23 91 -20 86 -25 75 -27 44 -30 33 -28 7Z",
    edge,
    2.4,
  );
  paint(c, blue, "M-27 -1L-8 3 4 15 -20 11 -6 29 9 23 -1 54 -12 76 -17 67 -14 90 -21 77 -23 43 -29 31Z");
  paint(c, light, "M-28 4L-19 10 -26 14 -17 40 -22 36 -19 62 -23 49 -24 39 -29 34ZM-20 87L-7 81 -12 90 -21 94Z");
  paint(c, "#11192a", "M-8 28L26 25 27 65 20 73 -6 73 -11 63Z", edge, 1.8);
  paint(c, blue, "M-8 30L23 28 20 41 -2 44 -6 39ZM-7 47L-1 47 -3 59 9 69 -4 66Z");
  paint(c, light, "M-6 31L17 29 6 31 -3 33 -6 36ZM-6 45L12 42 5 45Z");
  paint(c, near ? gold : "#b78d38", "M-4 36L7 35 5 38 -4 39ZM12 34H15L13 37H10ZM17 34H20L18 37H15Z");
  paint(c, edge, "M-14 70L5 75 19 73 0 81ZM-18 87L14 82 2 88 21 91 8 97 -9 93ZM-27 18L-9 24 -26 21Z");
  paint(c, near ? "#73e6f5" : "#3c95b8", "M-27 0L-26 29 -28 22ZM-24 44L-22 62 -19 75 -23 62ZM-21 89L-16 85 -20 94Z");
  paint(c, piping, "M26 8L27 25 24 20ZM27 35L26 66 22 77 24 68ZM23 54L22 63 19 61Z");
  c.restore();
  sneaker(c, leg, near);
  c.save();
  c.translate(leg.kneeX, leg.kneeY);
  c.rotate(Math.atan2(leg.kneeX - leg.x, leg.y - leg.kneeY));
  paint(
    c,
    shade,
    "M-17 -10L4 -7 15 -10 19 -4 17 6 20 18 17 28 21 37 16 61 12 69 15 76 11 84 13 91 10 98 -11 98 -14 92 -12 87 -17 81 -14 74 -18 64 -17 46 -21 23 -18 12 -22 5Z",
    edge,
    1.65,
  );
  paint(c, blue, "M-19 -1L-10 -9 2 -6 -10 1 -12 14 6 9 -5 16 -11 20 -6 43 -8 68 0 78 -9 76 -14 58 -15 39 -20 23 -17 12Z");
  paint(c, light, "M-20 0L-13 -6 -18 3 -17 11ZM-18 19L-4 15 -15 22 -11 32 -14 40ZM-14 74L4 80 -12 78Z");
  paint(
    c,
    edge,
    "M-17 4L3 1 9 3 -11 9ZM-14 52L-1 63 13 55 4 67 12 70 -6 69ZM-16 77L4 84 12 82 -4 88 -13 83ZM-11 90L10 91 9 96 -8 96Z",
  );
  paint(c, near ? gold : "#968333", "M-12 85L-3 87 -3 90 -10 89ZM-20 11L-12 10 -14 13 -20 14Z");
  paint(c, near ? rim : "#3da6cb", "M-20 2L-16 -6 -19 5 -17 11ZM-20 19L-16 39 -18 37ZM-16 49L-13 60 -14 66ZM-14 80L-11 84 -14 83Z");
  paint(c, piping, "M16 10L19 19 17 28 15 22ZM20 36L15 61 16 50ZM14 73L10 91 10 80Z");
  c.restore();
}

function ribbon(c: Ink, x: number, y: number, length: number, time: number, scale: number): void {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const curl = (s: number) => Math.sin(7 * s - time * 5) * s * 14 + 5 * Math.sin(s * 13 - 8 * time) * s + 12 * s;
  for (let i = 0; i < 20; i++) {
    const a = i / 20;
    const b = a + 0.05;
    const wave = Math.cos(7 * a - time * 5);
    const thick = 5.8 + 2.1 * wave;
    c.beginPath();
    c.moveTo(a * length, curl(a));
    c.lineTo(b * length + 0.7, curl(b));
    c.lineTo(b * length + 0.7, curl(b) + thick);
    c.lineTo(a * length, curl(a) + thick);
    c.closePath();
    c.fillStyle = wave < -0.4 ? "#9e1d41" : i === 16 || i === 18 ? edge : "#ff504e";
    c.fill();
  }
  c.restore();
}

export function protagonist(c: Ink, jacket: CanvasImageSource, phase: number, time: number): void {
  const hip = hipHeight(phase);
  trouser(c, step(phase + 0.5), false);
  c.save();
  c.translate(0, -hip);
  paint(c, edge, "M-25 -22H24L32 11 24 31 0 33 -24 25 -30 6Z");
  c.restore();
  trouser(c, step(phase), true);
  c.save();
  c.translate(1.8 * Math.sin(turn * phase), -hip);
  c.rotate(-0.056 + 0.017 * Math.sin(turn * phase) - 0.009 * Math.sin(turn * 2 * phase));
  ribbon(c, 43, -94, 135, time, 0.93);
  ribbon(c, 41, -90, 92, time + 0.38, 0.73);
  ribbon(c, 22, -15, 69, time + 0.85, 0.76);
  c.drawImage(jacket, -50, -181, 128, 192);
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
