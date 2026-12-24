/** Geometry helpers for building illustrated characters out of SVG paths. */

export type Pt = {x: number; y: number};

/** Tapered capsule between two points (limbs, fingers, robot links). */
export const capsule = (x1: number, y1: number, x2: number, y2: number, r1: number, r2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(0.001, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const a = {x: x1 + nx * r1, y: y1 + ny * r1};
  const b = {x: x2 + nx * r2, y: y2 + ny * r2};
  const c = {x: x2 - nx * r2, y: y2 - ny * r2};
  const d = {x: x1 - nx * r1, y: y1 - ny * r1};
  return `M ${a.x} ${a.y} L ${b.x} ${b.y} A ${r2} ${r2} 0 0 0 ${c.x} ${c.y} L ${d.x} ${d.y} A ${r1} ${r1} 0 0 0 ${a.x} ${a.y} Z`;
};

/** Point at angle (radians, 0 = straight down, + = towards +x) and length from origin. */
export const limb = (o: Pt, angle: number, len: number): Pt => ({
  x: o.x + Math.sin(angle) * len,
  y: o.y + Math.cos(angle) * len,
});

/** Polar point (0 rad = +x axis). */
export const polar = (cx: number, cy: number, r: number, a: number): Pt => ({
  x: cx + Math.cos(a) * r,
  y: cy + Math.sin(a) * r,
});

export const pts = (list: Pt[]) => list.map((p) => `${p.x},${p.y}`).join(' ');

/** Smooth closed path through points (Catmull-Rom -> cubic Bezier). */
export const smoothPath = (p: Pt[], closed = true, tension = 0.5) => {
  const n = p.length;
  if (n < 2) return '';
  const get = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${p[0].x} ${p[0].y}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const c1 = {x: p1.x + ((p2.x - p0.x) / 6) * tension * 2, y: p1.y + ((p2.y - p0.y) / 6) * tension * 2};
    const c2 = {x: p2.x - ((p3.x - p1.x) / 6) * tension * 2, y: p2.y - ((p3.y - p1.y) / 6) * tension * 2};
    d += ` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return closed ? d + ' Z' : d;
};

/** Perspective projection helper for corridor-style 3D. */
export const project = (X: number, Y: number, Z: number, vpX: number, vpY: number, f: number) => ({
  x: vpX + (X / Z) * f,
  y: vpY + (Y / Z) * f,
  s: f / Z,
});

/** Rotate a 3D point around the Y then X axis. */
export const rot3 = (x: number, y: number, z: number, ry: number, rx: number) => {
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return {x: x1, y: y2, z: z2};
};
