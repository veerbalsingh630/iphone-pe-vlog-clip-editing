/**
 * One camera model drives both layers: the WebGL background and the SVG character
 * layer. Characters are placed by projecting their 3D feet position through the very
 * same THREE.PerspectiveCamera, so they stick to the floor while the camera moves.
 */
import * as THREE from 'three';

export type V3 = [number, number, number];
export type Cam = {pos: V3; target: V3; fov: number; roll?: number};

export const W = 1920;
export const H = 1080;
/** world height of one rig unit (a character is ~0.965 units ≈ 1.69 m) */
export const UNIT_M = 1.75;

export const applyCam = (cam: THREE.PerspectiveCamera, c: Cam) => {
  cam.position.set(...c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.target);
  if (c.roll) cam.rotateZ(c.roll);
  cam.fov = c.fov;
  cam.aspect = W / H;
  cam.near = 0.05;
  cam.far = 300;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};

const scratch = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();

export const projector = (c: Cam) => {
  const cam = scratch;
  applyCam(cam, c);
  const project = (p: V3): [number, number, number] => {
    v.set(...p).project(cam);
    return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z];
  };
  const camPos = cam.position.clone();
  return {project, camPos, cam};
};

export type Placement = {
  x: number;
  y: number;
  scale: number; // px per rig unit
  rotate: number; // deg
  facing: 1 | -1;
  turn: number; // 0 front … 0.85 profile
  back: boolean;
  faceVis: number; // 0 … 1 (fades features out when turning away)
  depth: number; // distance to camera (for sorting)
};

/**
 * Where (and how) to draw a character whose feet are at `feet`, facing `yaw`
 * (radians; 0 = facing +z / toward the gallery, PI = toward the map at -z).
 */
export const place = (c: Cam, feet: V3, yaw: number, prefer: 1 | -1 = 1): Placement => {
  const {project, camPos} = projector(c);
  const a = project(feet);
  const top = project([feet[0], feet[1] + UNIT_M, feet[2]]);
  const fwd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
  const ahead = project([feet[0] + fwd[0] * 0.6, feet[1] + 0.9, feet[2] + fwd[2] * 0.6]);
  const mid = project([feet[0], feet[1] + 0.9, feet[2]]);
  const dx = ahead[0] - mid[0];
  const scale = Math.hypot(top[0] - a[0], top[1] - a[1]);
  const rotate = (Math.atan2(top[0] - a[0], -(top[1] - a[1])) * 180) / Math.PI;
  const to = new THREE.Vector3(camPos.x - feet[0], 0, camPos.z - feet[2]).normalize();
  const cdot = fwd[0] * to.x + fwd[2] * to.z; // 1 = facing the camera, -1 = facing away
  const facing: 1 | -1 = Math.abs(dx) < scale * 0.02 ? prefer : dx > 0 ? 1 : -1;
  const turn = Math.min(0.85, (1 - Math.abs(cdot)) * 0.95 + 0.08);
  const faceVis = Math.max(0, Math.min(1, (cdot + 0.42) / 0.22));
  return {
    x: a[0],
    y: a[1],
    scale,
    rotate,
    facing,
    turn,
    back: faceVis < 0.02,
    faceVis,
    depth: camPos.distanceTo(new THREE.Vector3(...feet)),
  };
};

/** screen polygon (convex hull) of a set of 3D points — used for holdout mattes */
export const hull2d = (c: Cam, points: V3[]) => {
  const {project} = projector(c);
  const p = points.map((q) => project(q)).filter((q) => q[2] < 1);
  const pts = p.map((q) => [q[0], q[1]] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return '';
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: number[][] = [];
  for (const q of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: number[][] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const q = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  const h = lower.slice(0, -1).concat(upper.slice(0, -1));
  return h.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
};

/** the camera-facing vertical faces of an axis-aligned box (no top): a "front" holdout */
export const boxFrontFaces = (c: Cam, min: V3, max: V3) => {
  const {camPos} = projector(c);
  const faces: V3[][] = [];
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  if (camPos.z > z1) faces.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
  if (camPos.z < z0) faces.push([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]);
  if (camPos.x > x1) faces.push([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]);
  if (camPos.x < x0) faces.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
  return faces.map((f) => hull2d(c, f)).filter(Boolean);
};

// ---------------------------------------------------------------------------
// small math
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** smooth value noise for handheld drift */
export const drift = (t: number, seed: number) => {
  const s = (x: number) => Math.sin(x * 1.7 + seed * 12.9) * 0.5 + Math.sin(x * 0.63 + seed * 3.1) * 0.35 + Math.sin(x * 2.9 + seed * 7.7) * 0.15;
  return s(t);
};
