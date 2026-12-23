export const turn = 2 * Math.PI;
export const stride = 256;
export const cycle = 1.28;
export const hipHeight = (phase: number) => 216.5 - 4.5 * Math.cos(turn * 2 * (phase - 0.106));

function ease(start: number, end: number, time: number): number {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function step(phase: number) {
  const p = phase % 1;
  const swing = Math.max(0, (p - 0.575) / 0.425);
  const returnArc = swing ** 3 * (10 - 15 * swing + 6 * swing ** 2);
  const roll = 0.215 * (1 - ease(0, 0.12, p) + ease(0.88, 0.99, p)) - 0.82 * (ease(0.395, 0.675, p) - ease(0.69, 0.896, p));
  const lift = 13 * (ease(0.595, 0.754, p) - ease(0.754, 1, p)) + 5 * (ease(0.85, 0.922, p) - ease(0.922, 1, p));
  const pivot = roll < 0 ? -39 : 11;
  const x = stride * (p - returnArc - 0.25) + pivot * (1 - Math.cos(roll)) + 17 * Math.sin(roll);
  const toe = -46 * Math.sin(roll) + 13 * Math.cos(roll);
  const sole = pivot * Math.sin(roll) + 17 * Math.cos(roll);
  const y = -lift - Math.max(toe, sole);
  const hipX = -4.8 * Math.cos(turn * (p - 0.04));
  const hipY = -hipHeight(p);
  const dx = x - hipX;
  const dy = y - hipY;
  const length = Math.hypot(dx, dy);
  const thigh = 104.6;
  const shin = 102.6;
  const along = (thigh * thigh - shin * shin + length * length) / (2 * length);
  const bend = Math.sqrt(Math.max(0, thigh * thigh - along * along));
  const kneeX = hipX + (along * dx - bend * dy) / length;
  const kneeY = hipY + (along * dy + bend * dx) / length;
  return { p, hipX, hipY, kneeX, kneeY, x, y, roll };
}

export type Pose = ReturnType<typeof step>;
