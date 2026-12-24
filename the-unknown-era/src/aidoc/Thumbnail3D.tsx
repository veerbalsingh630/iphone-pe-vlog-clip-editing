/**
 * 3D glossy YouTube thumbnail (1280×720) for "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy".
 * Trump in the middle, facing the camera; Musk (left) and Huang (right) turned toward him with their faces
 * hidden in shadow behind a glowing "?". Vinyl-toy style busts built from primitives in three.js: clear-coated
 * skin, hair and clothes reflect a studio environment so faces and outfits read as shiny 3D.
 * Stylised caricatures recognisable by hair and wardrobe only; no logos, no likeness tracing.
 */
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Grain, Vignette} from '../ww3doc/components/FX';
import {CameraRig} from '../ww3/CameraRig';

const W = 1920;
const H = 1080;
const GOLD = '#ffc24a';
const BLUE = '#3a8dff';
const GREEN = '#7ad62a';

const CAM = {position: [0, -1.3, 13.5] as [number, number, number], target: [0, -0.5, 0] as [number, number, number], fov: 25.5};
const HEAD_Y = 0.12;
const ZK = 0.66; // torso depth flattening

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ torso */

const PROFILE: [number, number][] = [
  [0.4, -0.86],
  [0.62, -0.95],
  [0.95, -1.07],
  [1.25, -1.24],
  [1.47, -1.48],
  [1.57, -1.85],
  [1.58, -2.4],
  [1.55, -3.4],
  [1.5, -5.6],
];
const NP = 220;
const SPACED = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(NP);

const offsetProfile = (off: number) =>
  SPACED.map((p, i) => {
    const a = SPACED[Math.max(0, i - 1)];
    const b = SPACED[Math.min(NP, i + 1)];
    const t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    return new THREE.Vector2(p.x - t.y * off, p.y + t.x * off);
  });

const latheCache: Record<string, THREE.LatheGeometry> = {};
const torsoGeo = (off: number) => {
  const k = off.toFixed(3);
  if (!latheCache[k]) latheCache[k] = new THREE.LatheGeometry(offsetProfile(off).reverse(), 160, Math.PI, Math.PI * 2);
  return latheCache[k];
};

/** canvas size for clothing layers; u wraps around the body (front centre = 0.5); canvas top = waist, bottom = neck */
const CW = 2048;
const CH = 1024;
const vAtY = (y: number) => {
  for (let j = 0; j < NP; j++) {
    const a = SPACED[j];
    const b = SPACED[j + 1];
    if (y <= a.y && y >= b.y) {
      const f = (a.y - y) / (a.y - b.y || 1);
      return {v: (j + f) / NP, r: a.x + (b.x - a.x) * f};
    }
  }
  return y > SPACED[0].y ? {v: 0, r: SPACED[0].x} : {v: 1, r: SPACED[NP].x};
};
/** front-view world point (x, y) on the torso → canvas pixel */
const C = (x: number, y: number): [number, number] => {
  const {v, r} = vAtY(y);
  const du = Math.asin(Math.max(-1, Math.min(1, x / r))) / (Math.PI * 2);
  return [(0.5 + du) * CW, (1 - v) * CH];
};
type Pt = [number, number];
const poly = (ctx: CanvasRenderingContext2D, pts: Pt[], close = true) => {
  ctx.beginPath();
  const n = close ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    for (let s = 0; s <= 20; s++) {
      const q = C(a[0] + (b[0] - a[0]) * (s / 20), a[1] + (b[1] - a[1]) * (s / 20));
      if (i === 0 && s === 0) ctx.moveTo(q[0], q[1]);
      else ctx.lineTo(q[0], q[1]);
    }
  }
  if (close) ctx.closePath();
};
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);
const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, fill: string) => {
  const [cx, cy] = C(x, y);
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

const makeTex = (draw: (ctx: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas');
  cv.width = CW;
  cv.height = CH;
  const ctx = cv.getContext('2d')!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

type MatProps = Partial<THREE.MeshPhysicalMaterialParameters>;
const ClothLayer: React.FC<{off: number; draw: (ctx: CanvasRenderingContext2D) => void; mat: MatProps}> = ({off, draw, mat}) => {
  const tex = useMemo(() => makeTex(draw), [draw]);
  return (
    <mesh geometry={torsoGeo(off)} scale={[1, 1, ZK]}>
      <meshPhysicalMaterial map={tex} alphaTest={0.5} {...mat} />
    </mesh>
  );
};

/* ---------------------------------------------------------------- outfits */

type Outfit = {
  base: MatProps;
  layers: {off: number; draw: (ctx: CanvasRenderingContext2D) => void; mat: MatProps}[];
  collar: 'shirt' | 'crew';
  collarColor: string;
};

const SUIT_LAPEL: Pt[] = [
  [-0.38, -0.86],
  [-0.2, -2.45],
  [-0.3, -2.5],
  [-0.86, -1.62],
  [-0.74, -1.42],
  [-0.9, -1.3],
  [-0.66, -0.92],
];

const trumpShirt = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = '#f7f6f2';
  poly(ctx, [
    [-0.4, -0.84],
    [0.4, -0.84],
    [0.24, -2.4],
    [0.23, -6],
    [-0.23, -6],
    [-0.24, -2.4],
  ]);
  ctx.fill();
  // placket shading line
  ctx.strokeStyle = 'rgba(150,160,180,0.5)';
  ctx.lineWidth = 3;
  poly(ctx, [
    [0.02, -1.3],
    [0.02, -6],
  ], false);
  ctx.stroke();
};
const trumpTie = (ctx: CanvasRenderingContext2D) => {
  const grad = ctx.createLinearGradient(...C(-0.18, -1), ...C(0.18, -1));
  grad.addColorStop(0, '#9e1218');
  grad.addColorStop(0.5, '#d82a2e');
  grad.addColorStop(1, '#9e1218');
  ctx.fillStyle = grad;
  poly(ctx, [
    [-0.17, -0.98],
    [0.17, -0.98],
    [0.1, -1.3],
    [-0.1, -1.3],
  ]);
  ctx.fill();
  poly(ctx, [
    [-0.1, -1.3],
    [0.1, -1.3],
    [0.2, -4.2],
    [0, -4.45],
    [-0.2, -4.2],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80,0,0,0.6)';
  ctx.lineWidth = 3;
  poly(ctx, [
    [-0.1, -1.3],
    [0.1, -1.3],
  ], false);
  ctx.stroke();
  // shirt collar points over the knot
  ctx.fillStyle = '#ffffff';
  for (const side of [1, -1]) {
    const pts: Pt[] = [
      [-0.42, -0.84],
      [-0.12, -0.92],
      [-0.2, -1.36],
    ];
    poly(ctx, side === 1 ? pts : mirror(pts));
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,130,150,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
};
const suitLapels =
  (fill: string, edge: string, pin: boolean) =>
  (ctx: CanvasRenderingContext2D) => {
    for (const side of [1, -1]) {
      const pts = side === 1 ? SUIT_LAPEL : mirror(SUIT_LAPEL);
      ctx.fillStyle = fill;
      poly(ctx, pts);
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    // jacket front edges continue below the lapels
    ctx.fillStyle = fill;
    for (const side of [1, -1]) {
      const pts: Pt[] = [
        [-0.2, -2.45],
        [-0.22, -6],
        [-0.4, -6],
        [-0.3, -2.5],
      ];
      poly(ctx, side === 1 ? pts : mirror(pts));
      ctx.fill();
    }
    if (pin) {
      // small flag lapel pin
      const [x0, y0] = C(-0.66, -1.78);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : '#c8262a';
        ctx.fillRect(x0, y0 + i * 5, 34, 5);
      }
      ctx.fillStyle = '#2a3f8a';
      ctx.fillRect(x0, y0, 15, 14);
    }
  };

const TRUMP_FIT: Outfit = {
  base: {color: '#121c3e', roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.14, sheen: 0.35, sheenColor: new THREE.Color('#5a78c8'), sheenRoughness: 0.4},
  layers: [
    {off: 0.012, draw: trumpShirt, mat: {roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2}},
    {off: 0.03, draw: trumpTie, mat: {roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05}},
    {off: 0.055, draw: suitLapels('#17234a', '#070c1e', true), mat: {roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color('#7a96e0')}},
  ],
  collar: 'shirt',
  collarColor: '#f7f6f2',
};

const MOTO_LAPEL: Pt[] = [
  [-0.46, -0.86],
  [-0.4, -2.3],
  [-0.5, -2.36],
  [-1.08, -1.5],
  [-0.98, -1.02],
  [-0.72, -0.88],
];
const teeFront = (fill: string) => (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = fill;
  poly(ctx, [
    [-0.5, -0.84],
    [0.5, -0.84],
    [0.44, -6],
    [-0.44, -6],
  ]);
  ctx.fill();
  // ribbed crew neck band
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    poly(ctx, [
      [-0.48, -0.9 - i * 0.03],
      [0.48, -0.9 - i * 0.03],
    ], false);
    ctx.stroke();
  }
};
const huangLapels = (ctx: CanvasRenderingContext2D) => {
  for (const side of [1, -1]) {
    const pts = side === 1 ? MOTO_LAPEL : mirror(MOTO_LAPEL);
    ctx.fillStyle = '#17171b';
    poly(ctx, pts);
    ctx.fill();
    ctx.strokeStyle = '#050506';
    ctx.lineWidth = 6;
    ctx.stroke();
    // stitching
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = 'rgba(150,150,160,0.55)';
    ctx.lineWidth = 2.5;
    const inset: Pt[] = pts.map(([x, y]) => [x * 0.93 + (side === 1 ? -0.03 : 0.03), y - 0.02]);
    poly(ctx, inset);
    ctx.stroke();
    ctx.setLineDash([]);
    // silver snap on the lapel tip
    const tip = pts[3];
    dot(ctx, tip[0] * 0.9, tip[1] + 0.12, 10, '#d8dce2');
    dot(ctx, tip[0] * 0.9, tip[1] + 0.12, 5, '#8a9098');
  }
  // open front edges with a zip on the left
  ctx.fillStyle = '#17171b';
  for (const side of [1, -1]) {
    const pts: Pt[] = [
      [-0.4, -2.3],
      [-0.42, -6],
      [-0.6, -6],
      [-0.5, -2.36],
    ];
    poly(ctx, side === 1 ? pts : mirror(pts));
    ctx.fill();
  }
  for (let y = -2.4; y > -5.8; y -= 0.07) {
    const [a, b] = C(-0.44, y);
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(a - 7, b, 14, 6);
  }
};
const HUANG_FIT: Outfit = {
  base: {color: '#131316', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: new THREE.Color('#9aa0b0')},
  layers: [
    {off: 0.012, draw: teeFront('#222328'), mat: {roughness: 0.85, clearcoat: 0}},
    {off: 0.06, draw: huangLapels, mat: {roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04}},
  ],
  collar: 'crew',
  collarColor: '#1c1d22',
};

const MUSK_FIT: Outfit = {
  base: {color: '#16191f', roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.14, sheen: 0.3, sheenColor: new THREE.Color('#6f86bb'), sheenRoughness: 0.4},
  layers: [
    {off: 0.012, draw: teeFront('#121317'), mat: {roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.3}},
    {off: 0.055, draw: suitLapels('#1c2028', '#07080b', false), mat: {roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.35, sheenColor: new THREE.Color('#8aa0d0')}},
  ],
  collar: 'crew',
  collarColor: '#121317',
};

/* ------------------------------------------------------------------- hair */

type HairSpec = {
  front: number;
  tilt: number;
  side: number;
  back: number;
  base: number;
  puffs: [number, number, number, number, number][];
  fwd: number;
  groove: [number, number, number, number, number]; // dir xyz, frequency, amplitude
  /** a raised, tapered wave following a path over the head (the swoop) */
  ridge?: {pts: [number, number, number][]; amp: number; sigma: number};
  /** top colour → side colour (vertex colours) */
  colors?: [string, string];
};
const distToPath = (v: THREE.Vector3, pts: [number, number, number][]) => {
  let best = 1e9;
  let bt = 0;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < pts.length - 1; i++) {
    a.set(...pts[i]);
    b.set(...pts[i + 1]);
    const ab = b.clone().sub(a);
    const f = Math.max(0, Math.min(1, v.clone().sub(a).dot(ab) / ab.lengthSq()));
    q.copy(a).addScaledVector(ab, f);
    const d = q.distanceTo(v);
    if (d < best) {
      best = d;
      bt = (i + f) / (pts.length - 1);
    }
  }
  return {d: best, t: bt};
};
const hairGeo = (s: HairSpec) => {
  const g = new THREE.SphereGeometry(1, 180, 140);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const cols = s.colors ? new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3) : null;
  const c0 = s.colors ? new THREE.Color(s.colors[0]) : null;
  const c1 = s.colors ? new THREE.Color(s.colors[1]) : null;
  const tmpC = new THREE.Color();
  if (cols) g.setAttribute('color', cols);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const c = Math.cos(Math.atan2(v.x, v.z));
    const line = c >= 0 ? s.side + (s.front + s.tilt * v.x - s.side) * Math.pow(c, 1.3) : s.side + (s.back - s.side) * -c;
    const m = smooth(line - 0.03, line + 0.1, v.y);
    let th = s.base;
    for (const [px, py, pz, a, sg] of s.puffs) {
      const d2 = (v.x - px) ** 2 + (v.y - py) ** 2 + (v.z - pz) ** 2;
      th += a * Math.exp(-d2 / (sg * sg));
    }
    if (s.ridge) {
      const {d, t} = distToPath(v, s.ridge.pts);
      const sg = s.ridge.sigma * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
      th += s.ridge.amp * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)), 0.7) * Math.exp(-(d * d) / (sg * sg));
    }
    if (s.colors && cols) {
      const side = smooth(0.35, 0.85, Math.abs(v.x)) * (1 - smooth(0.55, 0.85, v.y));
      tmpC.copy(c0!).lerp(c1!, side);
      cols.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
    }
    const [gx, gy, gz, gk, ga] = s.groove;
    th += ga * Math.sin(gk * (v.x * gx + v.y * gy + v.z * gz)) * smooth(0, 0.3, m);
    const r = 0.975 + m * (0.025 + th);
    const front = smooth(0.25, 0.95, v.z) * m;
    pos.setXYZ(i, v.x * r, v.y * r + front * s.fwd * 0.25, v.z * r + front * s.fwd);
  }
  g.computeVertexNormals();
  return g;
};

const TRUMP_HAIR: HairSpec = {
  front: 0.56,
  tilt: -0.18,
  side: 0.26,
  back: -0.28,
  base: 0.07,
  puffs: [
    [0, 0.98, 0.05, 0.1, 0.55],
    [0.85, 0.4, 0.25, 0.07, 0.3],
    [-0.85, 0.4, 0.25, 0.07, 0.3],
  ],
  fwd: 0.26,
  groove: [1, 0.1, -0.7, 22, 0.01],
  ridge: {
    pts: [
      [-0.75, 0.6, -0.15],
      [-0.5, 0.78, 0.36],
      [-0.1, 0.74, 0.68],
      [0.35, 0.62, 0.74],
      [0.7, 0.46, 0.56],
    ],
    amp: 0.34,
    sigma: 0.27,
  },
  colors: ['#e0a032', '#f2dca0'],
};
const HUANG_HAIR: HairSpec = {
  front: 0.5,
  tilt: 0,
  side: 0.2,
  back: -0.25,
  base: 0.1,
  puffs: [[0, 0.85, 0.35, 0.13, 0.5]],
  fwd: 0,
  groove: [1, 0, 0, 30, 0.014],
};
const MUSK_HAIR: HairSpec = {
  front: 0.56,
  tilt: 0.05,
  side: 0.22,
  back: -0.28,
  base: 0.06,
  puffs: [[0, 0.9, 0.3, 0.07, 0.5]],
  fwd: 0.03,
  groove: [1, 0, 0.2, 34, 0.008],
};

/* ------------------------------------------------------------------- face */

const onHead = (x: number, y: number, r = 1): [number, number, number] => {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  return [x * r, y * r, z * r];
};

const TrumpFace: React.FC<{skin: MatProps}> = ({skin}) => {
  const eye = {color: '#ffffff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03};
  const pupil = {color: '#0b0d12', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02};
  return (
    <group>
      {[-1, 1].map((sd) => {
        const c = onHead(0.33 * sd, 0.04, 0.9);
        return (
          <group key={sd} position={c}>
            <mesh scale={[1, 1.08, 0.85]}>
              <sphereGeometry args={[0.23, 48, 32]} />
              <meshPhysicalMaterial {...eye} />
            </mesh>
            <mesh position={[-0.02 * sd, -0.02, 0.165]}>
              <sphereGeometry args={[0.105, 32, 24]} />
              <meshPhysicalMaterial {...pupil} />
            </mesh>
            {/* heavy upper lid: a determined look */}
            <mesh rotation={[0.5, 0, 0.16 * sd]} scale={[1.02, 1, 0.9]}>
              <sphereGeometry args={[0.236, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
              <meshPhysicalMaterial {...skin} side={THREE.DoubleSide} />
            </mesh>
            {/* lower lid: a slight squint */}
            <mesh rotation={[Math.PI - 0.3, 0, -0.1 * sd]} scale={[1.02, 1, 0.9]}>
              <sphereGeometry args={[0.234, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.24]} />
              <meshPhysicalMaterial {...skin} side={THREE.DoubleSide} />
            </mesh>
            {/* brow */}
            <mesh position={[0.01 * sd, 0.25, 0.07]} rotation={[0, 0, Math.PI / 2 + 0.22 * sd]}>
              <capsuleGeometry args={[0.048, 0.24, 8, 16]} />
              <meshPhysicalMaterial color="#c7983f" roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
            </mesh>
          </group>
        );
      })}
      {/* nose */}
      <mesh position={onHead(0, -0.16, 1.0)} scale={[1, 0.9, 0.8]}>
        <sphereGeometry args={[0.12, 32, 24]} />
        <meshPhysicalMaterial {...skin} />
      </mesh>
      {/* firm mouth */}
      {[-1, 1].map((sd) => {
        const [x, y, z] = onHead(0.075 * sd, -0.5, 1.0);
        return (
          <mesh key={`m${sd}`} position={[x, y - 0.012, z + 0.005]} rotation={[-0.5, 0.08 * sd, Math.PI / 2 - 0.06 * sd]}>
            <capsuleGeometry args={[0.032, 0.13, 8, 16]} />
            <meshPhysicalMaterial color="#94463a" roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------- bust */

const Bust: React.FC<{
  outfit: Outfit;
  hair: HairSpec;
  hairMat: MatProps;
  skin: MatProps;
  hidden?: boolean;
  position: [number, number, number];
  rotY?: number;
  scale?: number;
}> = ({outfit, hair, hairMat, skin, hidden, position, rotY = 0, scale = 1}) => {
  const hg = useMemo(() => hairGeo(hair), [hair]);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {/* torso + clothing */}
      <mesh geometry={torsoGeo(0)} scale={[1, 1, ZK]}>
        <meshPhysicalMaterial {...outfit.base} />
      </mesh>
      {outfit.layers.map((l, i) => (
        <ClothLayer key={i} off={l.off} draw={l.draw} mat={l.mat} />
      ))}
      {/* sleeves */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[1.4 * sd, -3.5, -0.05]} rotation={[0, 0, 0.06 * sd]} scale={[1, 1, 0.85]}>
          <capsuleGeometry args={[0.4, 2.6, 12, 32]} />
          <meshPhysicalMaterial {...outfit.base} />
        </mesh>
      ))}
      {/* neck */}
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.36, 0.4, 0.5, 40]} />
        <meshPhysicalMaterial {...skin} {...(hidden ? {roughness: 0.8, clearcoat: 0} : {})} />
      </mesh>
      {outfit.collar === 'shirt' ? (
        <mesh position={[0, -0.86, 0]}>
          <cylinderGeometry args={[0.41, 0.45, 0.22, 48, 1, true]} />
          <meshPhysicalMaterial color={outfit.collarColor} roughness={0.35} clearcoat={0.6} side={THREE.DoubleSide} />
        </mesh>
      ) : (
        <mesh position={[0, -0.9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}>
          <torusGeometry args={[0.45, 0.1, 16, 48]} />
          <meshPhysicalMaterial color={outfit.collarColor} roughness={0.75} />
        </mesh>
      )}
      {/* head */}
      <group position={[0, HEAD_Y + 0.1, 0]} scale={[1, 1.03, 0.97]}>
        <mesh>
          <sphereGeometry args={[1, 96, 72]} />
          <meshPhysicalMaterial {...skin} />
        </mesh>
        <mesh geometry={hg}>
          <meshPhysicalMaterial {...hairMat} />
        </mesh>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[0.98 * sd, -0.02, 0.02]} scale={[0.45, 1, 0.75]}>
            <sphereGeometry args={[0.2, 32, 24]} />
            <meshPhysicalMaterial {...skin} />
          </mesh>
        ))}
        {!hidden && <TrumpFace skin={skin} />}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ scene */

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = tex;
    scene.environmentIntensity = 0.5;
  });
  return null;
};

const SKIN: MatProps = {color: '#f2b98f', roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.14};
const SHADOW: MatProps = {color: '#07080b', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.55};

export const SIDES = {
  musk: {position: [-3.85, -0.4, -1.8] as [number, number, number], rotY: 0.42, scale: 0.92},
  huang: {position: [3.85, -0.4, -1.8] as [number, number, number], rotY: -0.42, scale: 0.92},
};

const Scene: React.FC = () => (
  <>
    <CameraRig position={CAM.position} target={CAM.target} fov={CAM.fov} />
    <Env />
    <ambientLight intensity={0.15} />
    {/* key + fill */}
    <directionalLight position={[-3, 5, 10]} intensity={2.4} color="#fff1de" />
    <directionalLight position={[6, 1, 6]} intensity={0.7} color="#cfe0ff" />
    {/* coloured rims */}
    <pointLight position={[-6.5, 2.5, -4]} intensity={160} color={BLUE} />
    <pointLight position={[-1.6, 3.5, -3]} intensity={60} color={BLUE} />
    <pointLight position={[6.5, 2.5, -4]} intensity={160} color={GREEN} />
    <pointLight position={[1.6, 3.5, -3]} intensity={60} color={GREEN} />
    <pointLight position={[0, 4.5, -3]} intensity={90} color={GOLD} />
    <Bust outfit={MUSK_FIT} hair={MUSK_HAIR} hairMat={{color: '#3a2a20', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08}} skin={SHADOW} hidden {...SIDES.musk} />
    <Bust outfit={HUANG_FIT} hair={HUANG_HAIR} hairMat={{color: '#d3d7de', metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06}} skin={SHADOW} hidden {...SIDES.huang} />
    <Bust
      outfit={TRUMP_FIT}
      hair={TRUMP_HAIR}
      hairMat={{color: '#ffffff', vertexColors: true, metalness: 0.15, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05}}
      skin={SKIN}
      position={[0, -0.05, 0.6]}
      scale={1.04}
    />
  </>
);

/** screen position (1920×1080 px) of a side character's face, for the "?" overlay */
const faceOnScreen = (s: (typeof SIDES)['musk']) => {
  const cam = new THREE.PerspectiveCamera(CAM.fov, W / H, 0.05, 400);
  cam.position.set(...CAM.position);
  cam.lookAt(...CAM.target);
  cam.updateMatrixWorld();
  const local = new THREE.Vector3(0, HEAD_Y + 0.1 - 0.08, 1.0).multiplyScalar(s.scale).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rotY);
  const p = local.add(new THREE.Vector3(...s.position)).project(cam);
  return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
};

const Mystery: React.FC<{at: number[]; color: string}> = ({at, color}) => (
  <div
    style={{
      position: 'absolute',
      left: at[0] - 150,
      top: at[1] - 175,
      width: 300,
      height: 330,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, Arial Black, Arial, sans-serif',
      fontWeight: 900,
      fontSize: 300,
      lineHeight: 1,
      color: '#fff',
      textShadow: `0 0 18px ${color}, 0 0 50px ${color}, 0 0 90px ${color}, 0 6px 0 rgba(0,0,0,0.6)`,
    }}
  >
    ?
  </div>
);

export const AIThumbnail3D: React.FC = () => {
  const musk = faceOnScreen(SIDES.musk);
  const huang = faceOnScreen(SIDES.huang);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1280 / W})`, transformOrigin: '0 0'}}>
        {/* backdrop: three coloured glows over a dark studio */}
        <AbsoluteFill
          style={{
            background: [
              'radial-gradient(ellipse 34% 60% at 50% 34%, rgba(255,186,64,0.55) 0%, rgba(255,186,64,0) 70%)',
              'radial-gradient(ellipse 34% 70% at 12% 40%, rgba(40,120,255,0.6) 0%, rgba(40,120,255,0) 70%)',
              'radial-gradient(ellipse 34% 70% at 88% 40%, rgba(110,200,30,0.55) 0%, rgba(110,200,30,0) 70%)',
              'linear-gradient(180deg, #0a0e1a 0%, #03050a 100%)',
            ].join(','),
          }}
        />
        <svg width={W} height={H} style={{position: 'absolute', opacity: 0.22}}>
          {Array.from({length: 26}).map((_, i) => {
            const y = 40 + i * 40;
            const x0 = (i * 173) % 700;
            const left = i % 2 === 0;
            const c = left ? BLUE : GREEN;
            const xa = left ? x0 * 0.4 : W - x0 * 0.4;
            const xb = left ? xa + 260 : xa - 260;
            return (
              <g key={i} stroke={c} strokeWidth={3} fill="none">
                <path d={`M ${xa} ${y} H ${xb} l ${left ? 30 : -30} 30 H ${left ? xb + 160 : xb - 160}`} />
                <circle cx={left ? xb + 160 : xb - 160} cy={y + 30} r={6} fill={c} />
              </g>
            );
          })}
        </svg>
        <AbsoluteFill>
          <ThreeCanvas width={W} height={H} gl={{antialias: true, alpha: true}} camera={{fov: CAM.fov, position: CAM.position}}>
            <Scene />
          </ThreeCanvas>
        </AbsoluteFill>
        <Mystery at={musk} color={BLUE} />
        <Mystery at={huang} color={GREEN} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="th3Bottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.9} />
            </linearGradient>
          </defs>
          <rect x={0} y={740} width={W} height={340} fill="url(#th3Bottom)" />
        </svg>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40}}>
          <div
            style={{
              fontFamily: 'Inter, Arial Black, Arial, sans-serif',
              fontWeight: 900,
              fontSize: 156,
              letterSpacing: 2,
              lineHeight: 1,
              color: '#fff',
              textShadow: '0 8px 0 #000, 0 0 40px rgba(0,0,0,0.9), 0 0 6px #000',
              WebkitTextStroke: '6px #000',
              paintOrder: 'stroke fill',
            }}
          >
            WHO CONTROLS <span style={{color: GOLD}}>AI?</span>
          </div>
        </AbsoluteFill>
        <Vignette />
        <Grain t={3} opacity={0.05} />
      </div>
    </AbsoluteFill>
  );
};
