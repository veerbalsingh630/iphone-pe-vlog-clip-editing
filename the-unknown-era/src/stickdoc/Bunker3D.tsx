/**
 * Serpukhov-15 command centre, 1983 — a colourful, game-like toon interior built
 * procedurally with three.js (cel-shaded MeshToonMaterial + ink outline hulls).
 *
 * World units are metres. y = 0 is the operators' pit, the duty officer's gallery
 * is raised to GAL_Y. The giant situation map is on the back wall at z = -15.
 */
import {useThree} from '@react-three/fiber';
import {Bloom, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import React, {useLayoutEffect, useMemo} from 'react';
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {LandMask, rng, useLandMask} from '../ww3/three-utils';
import {LightShaft} from '../ww3/Volumetrics';
import {Cam, V3, applyCam} from './camera';
import {LAUNCHES} from './timeline';

export const GAL_Y = 1.3;
export const DESK_TOP = 0.6; // stick-figure scale furniture
export const SEAT_M = 0.27;
export const MAP = {cx: 0, cy: 3.9, z: -14.9, w: 13, h: 4.6};
export const PETROV_DESK = {min: [1.4, GAL_Y, -1.1] as V3, max: [3.8, GAL_Y + DESK_TOP + 0.03, -0.15] as V3};
export const DESK_PANEL = {min: [1.45, GAL_Y + DESK_TOP, -1.05] as V3, max: [2.3, GAL_Y + DESK_TOP + 0.42, -0.55] as V3};
export const PHONE_AT: V3 = [3.3, GAL_Y + DESK_TOP + 0.03, -0.5];
export const CHAIR_HOME: V3 = [2.75, GAL_Y, 0.25];

const INK = '#1d1820';

// ---------------------------------------------------------------------------
// materials

const useGradient = () =>
  useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([70, 150, 210, 255]), 4, 1, THREE.RedFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }, []);

const GradientCtx = React.createContext<THREE.Texture | null>(null);

type BoxProps = {
  p: V3;
  s: V3;
  c: string;
  r?: V3;
  o?: number; // outline thickness (m), 0 = none
  map?: THREE.Texture;
  em?: string;
  emi?: number;
  emMap?: THREE.Texture;
};

const TBox: React.FC<BoxProps> = ({p, s, c, r, o = 0.02, map, em, emi = 0, emMap}) => {
  const grad = React.useContext(GradientCtx);
  return (
    <group position={p} rotation={r ?? [0, 0, 0]}>
      <mesh>
        <boxGeometry args={s} />
        <meshToonMaterial color={c} gradientMap={grad} map={map ?? null} emissive={em ?? '#000000'} emissiveIntensity={emi} emissiveMap={emMap ?? null} />
      </mesh>
      {o > 0 ? (
        <mesh scale={[(s[0] + 2 * o) / s[0], (s[1] + 2 * o) / s[1], (s[2] + 2 * o) / s[2]]}>
          <boxGeometry args={s} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      ) : null}
    </group>
  );
};

const TCyl: React.FC<{p: V3; r: number; h: number; c: string; rot?: V3; o?: number; seg?: number; r2?: number; em?: string; emi?: number}> = ({
  p,
  r,
  h,
  c,
  rot,
  o = 0.015,
  seg = 20,
  r2,
  em,
  emi = 0,
}) => {
  const grad = React.useContext(GradientCtx);
  return (
    <group position={p} rotation={rot ?? [0, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
        <meshToonMaterial color={c} gradientMap={grad} emissive={em ?? '#000000'} emissiveIntensity={emi} />
      </mesh>
      {o > 0 ? (
        <mesh>
          <cylinderGeometry args={[(r2 ?? r) + o, r + o, h + o * 2, seg]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------------------
// canvas textures

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};

const useTextures = () =>
  useMemo(() => {
    const R = rng(7);
    const pitFloor = canvasTex(
      256,
      256,
      (g) => {
        g.fillStyle = '#245a63';
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#2a6872';
        g.fillRect(0, 0, 128, 128);
        g.fillRect(128, 128, 128, 128);
        g.strokeStyle = '#173f46';
        g.lineWidth = 4;
        g.strokeRect(0, 0, 128, 128);
        g.strokeRect(128, 128, 128, 128);
        g.strokeRect(128, 0, 128, 128);
        g.strokeRect(0, 128, 128, 128);
      },
      [14, 10],
    );
    const parquet = canvasTex(
      256,
      256,
      (g) => {
        for (let i = 0; i < 8; i++) {
          g.fillStyle = ['#9b5a34', '#8f5230', '#a6623a', '#94562f'][i % 4];
          g.fillRect(0, i * 32, 256, 32);
          g.fillStyle = 'rgba(40,18,8,0.55)';
          g.fillRect(0, i * 32, 256, 3);
          const off = (i * 97) % 256;
          g.fillRect(off, i * 32, 3, 32);
          g.fillRect((off + 128) % 256, i * 32, 3, 32);
        }
      },
      [8, 3],
    );
    const wall = canvasTex(
      512,
      512,
      (g) => {
        g.fillStyle = '#efe2c3';
        g.fillRect(0, 0, 512, 512);
        g.fillStyle = '#2f8a7c';
        g.fillRect(0, 300, 512, 212);
        g.fillStyle = '#c8452f';
        g.fillRect(0, 288, 512, 12);
        g.strokeStyle = 'rgba(80,60,40,0.25)';
        g.lineWidth = 3;
        for (let x = 0; x <= 512; x += 128) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, 288);
          g.stroke();
        }
        g.strokeStyle = 'rgba(10,40,35,0.35)';
        for (let x = 64; x <= 512; x += 128) {
          g.beginPath();
          g.moveTo(x, 300);
          g.lineTo(x, 512);
          g.stroke();
        }
      },
      [6, 1],
    );
    const lampColors = ['#ff4b3e', '#ffd23f', '#5be37a', '#ffffff', '#46b6ff', '#ff9a2e'];
    const panelDraw = (lampsOnly: boolean, seed: number) => (g: CanvasRenderingContext2D) => {
      const r = rng(seed);
      g.fillStyle = lampsOnly ? '#000' : '#d9d0b8';
      g.fillRect(0, 0, 512, 256);
      if (!lampsOnly) {
        g.fillStyle = '#b9ad92';
        g.fillRect(0, 0, 512, 18);
        g.fillRect(0, 238, 512, 18);
      }
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 14; col++) {
          const x = 20 + col * 34;
          const y = 30 + row * 40;
          const kind = r();
          const color = lampColors[Math.floor(r() * lampColors.length)];
          if (kind < 0.62) {
            const lit = r() < 0.55;
            if (lampsOnly) {
              if (lit) {
                g.fillStyle = color;
                g.beginPath();
                g.arc(x + 12, y + 12, 9, 0, Math.PI * 2);
                g.fill();
              }
            } else {
              g.fillStyle = '#3a3438';
              g.beginPath();
              g.arc(x + 12, y + 12, 12, 0, Math.PI * 2);
              g.fill();
              g.fillStyle = color;
              g.beginPath();
              g.arc(x + 12, y + 12, 9, 0, Math.PI * 2);
              g.fill();
            }
          } else if (!lampsOnly) {
            g.fillStyle = ['#e44b3a', '#3a3438', '#f2f0e8', '#2f6fc4'][Math.floor(r() * 4)];
            rrect(g, x + 2, y + 4, 22, 16, 4);
            g.fill();
            g.strokeStyle = '#2a2428';
            g.lineWidth = 2;
            g.stroke();
          }
        }
      }
    };
    const panel = [canvasTex(512, 256, panelDraw(false, 11)), canvasTex(512, 256, panelDraw(false, 23))];
    const panelEm = [canvasTex(512, 256, panelDraw(true, 11)), canvasTex(512, 256, panelDraw(true, 23))];
    const crt = canvasTex(
      256,
      512,
      (g) => {
        g.fillStyle = '#062a12';
        g.fillRect(0, 0, 256, 512);
        for (let y = 10; y < 512; y += 18) {
          let x = 14;
          while (x < 230) {
            const w = 8 + R() * 46;
            if (R() < 0.82) {
              g.fillStyle = R() < 0.1 ? '#e8ff9a' : '#55ff7a';
              g.fillRect(x, y, Math.min(w, 240 - x), 8);
            }
            x += w + 8;
          }
        }
      },
      [1, 0.45],
    );
    const cabinet = canvasTex(256, 512, (g) => {
      g.fillStyle = '#7d93a8';
      g.fillRect(0, 0, 256, 512);
      g.fillStyle = '#5d7186';
      g.fillRect(0, 0, 256, 20);
      g.fillRect(0, 300, 256, 6);
      // tape windows
      for (const cx of [72, 184]) {
        g.fillStyle = '#26303a';
        g.beginPath();
        g.arc(cx, 140, 56, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#c9d2da';
        g.beginPath();
        g.arc(cx, 140, 44, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#4a3a30';
        g.beginPath();
        g.arc(cx, 140, 30, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#d8d0c0';
        g.beginPath();
        g.arc(cx, 140, 9, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 12; i++) {
        g.fillStyle = lampColors[i % lampColors.length];
        g.beginPath();
        g.arc(30 + (i % 6) * 38, 340 + Math.floor(i / 6) * 36, 9, 0, Math.PI * 2);
        g.fill();
      }
    });
    const clock = canvasTex(256, 256, (g) => {
      g.fillStyle = '#f4efe2';
      g.beginPath();
      g.arc(128, 128, 124, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#1d1820';
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const big = i % 5 === 0;
        g.lineWidth = big ? 9 : 3;
        const r0 = big ? 92 : 104;
        g.beginPath();
        g.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0);
        g.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114);
        g.stroke();
      }
      g.fillStyle = '#c8452f';
      g.beginPath();
      g.arc(128, 128, 8, 0, Math.PI * 2);
      g.fill();
    });
    // "СТАРТ" (START) — the launch banner, as a dot-matrix light board
    const GLYPHS: Record<string, string[]> = {
      С: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
      Т: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
      А: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
      Р: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
    };
    const word = ['С', 'Т', 'А', 'Р', 'Т'];
    const banner = (lit: boolean) =>
      canvasTex(1024, 192, (g) => {
        g.fillStyle = lit ? '#000' : '#2a0b0b';
        g.fillRect(0, 0, 1024, 192);
        const cell = 22;
        const x0 = (1024 - (word.length * 6 - 1) * cell) / 2;
        const y0 = (192 - 7 * cell) / 2;
        word.forEach((ch, i) =>
          GLYPHS[ch].forEach((row, ry) =>
            row.split('').forEach((px, rx) => {
              const on = px === '#';
              g.fillStyle = on ? (lit ? '#ff3020' : '#5a1612') : lit ? '#000' : '#3a0f0d';
              g.beginPath();
              g.arc(x0 + (i * 6 + rx) * cell + cell / 2, y0 + ry * cell + cell / 2, cell * 0.38, 0, Math.PI * 2);
              g.fill();
            }),
          ),
        );
      });
    return {pitFloor, parquet, wall, panel, panelEm, crt, cabinet, clock, banner: banner(false), bannerLit: banner(true)};
  }, []);

// ---------------------------------------------------------------------------
// the situation map (live canvas)

const LON0 = -170;
const LON1 = 175;
const LAT0 = 80;
const LAT1 = -44;
const MW = 2048;
const MH = 724;
const mx = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * MW;
const my = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * MH;

const SITES: [number, number][] = [
  [47.5, -111.2],
  [48.2, -101.3],
  [46.9, -104.5],
  [41.1, -104.8],
  [47.0, -108.0],
];
const TARGET: [number, number] = [55.75, 37.6];

const useSituationMap = (mask: LandMask | null) => {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = MW;
    c.height = MH;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const makeBase = (land: string, sea: string, grid: string) => {
      const b = document.createElement('canvas');
      b.width = MW;
      b.height = MH;
      const g = b.getContext('2d')!;
      g.fillStyle = sea;
      g.fillRect(0, 0, MW, MH);
      g.strokeStyle = grid;
      g.lineWidth = 2;
      for (let lon = -180; lon <= 180; lon += 15) {
        g.beginPath();
        g.moveTo(mx(lon), 0);
        g.lineTo(mx(lon), MH);
        g.stroke();
      }
      for (let lat = -45; lat <= 90; lat += 15) {
        g.beginPath();
        g.moveTo(0, my(lat));
        g.lineTo(MW, my(lat));
        g.stroke();
      }
      if (mask) {
        g.fillStyle = land;
        const step = 1.25;
        for (let lat = LAT0; lat > LAT1; lat -= step) {
          for (let lon = LON0; lon < LON1; lon += step) {
            if (mask.isLand(lat, lon)) {
              g.beginPath();
              g.arc(mx(lon), my(lat), 3.6, 0, Math.PI * 2);
              g.fill();
            }
          }
        }
      }
      return b;
    };
    const calm = makeBase('#4fe0ff', '#0a2236', '#123c58');
    const red = makeBase('#ffb03a', '#2a0a10', '#5a1420');
    const draw = (f: number, alarm: number, blink: number) => {
      const g = c.getContext('2d')!;
      g.globalAlpha = 1;
      g.drawImage(calm, 0, 0);
      if (alarm > 0) {
        g.globalAlpha = Math.min(1, alarm * (0.75 + 0.25 * blink));
        g.drawImage(red, 0, 0);
        g.globalAlpha = 1;
      }
      // launch arcs
      LAUNCHES.forEach((start, i) => {
        if (f < start) return;
        const p = Math.min(1, (f - start) / 40);
        const [la, lo] = SITES[i];
        const a: [number, number] = [mx(lo), my(la)];
        const b: [number, number] = [mx(TARGET[1]), my(TARGET[0])];
        const ctrl: [number, number] = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 260 - i * 18];
        const pt = (t: number): [number, number] => [
          (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * ctrl[0] + t * t * b[0],
          (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * ctrl[1] + t * t * b[1],
        ];
        g.lineCap = 'round';
        for (const [w, col] of [
          [16, 'rgba(255,60,40,0.25)'],
          [6, '#ff4a32'],
          [2, '#ffe2c0'],
        ] as [number, string][]) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          const n = 48;
          for (let k = 0; k <= n * p; k++) {
            const q = pt(k / n);
            if (k === 0) g.moveTo(q[0], q[1]);
            else g.lineTo(q[0], q[1]);
          }
          g.stroke();
        }
        const head = pt(p);
        g.fillStyle = '#fff4dc';
        g.beginPath();
        g.arc(head[0], head[1], 9, 0, Math.PI * 2);
        g.fill();
        // pulsing launch site
        const ring = ((f - start) % 20) / 20;
        g.strokeStyle = `rgba(255,70,50,${1 - ring})`;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(a[0], a[1], 10 + ring * 40, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = blink > 0.5 ? '#ff3a2a' : '#ffd0c0';
        g.beginPath();
        g.arc(a[0], a[1], 11, 0, Math.PI * 2);
        g.fill();
      });
      // own territory marker
      g.strokeStyle = alarm > 0 ? '#ffd23f' : '#7cf0ff';
      g.lineWidth = 4;
      const t = [mx(TARGET[1]), my(TARGET[0])];
      g.strokeRect(t[0] - 16, t[1] - 16, 32, 32);
      // scanlines
      g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = (f * 2) % 6; y < MH; y += 6) g.fillRect(0, y, MW, 2);
      tex.needsUpdate = true;
    };
    return {tex, draw};
  }, [mask]);
};

// ---------------------------------------------------------------------------
// pieces

const Console: React.FC<{x: number; z: number; body: string; panel: THREE.Texture; panelEm: THREE.Texture; crt: THREE.Texture; f: number; alarm: number; i: number}> = ({
  x,
  z,
  body,
  panel,
  panelEm,
  crt,
  f,
  alarm,
  i,
}) => {
  const flick = 0.75 + 0.25 * Math.sin(f * 0.9 + i * 2.1);
  return (
    <group position={[x, 0, z]}>
      <TBox p={[0, 0.3, 0]} s={[1.7, 0.6, 0.75]} c={body} />
      <TBox p={[0, 0.66, -0.12]} s={[1.7, 0.05, 0.6]} r={[-0.45, 0, 0]} c="#d9d0b8" map={panel} em="#ffffff" emMap={panelEm} emi={0.9 * flick + alarm * 0.6} />
      <TBox p={[0, 0.98, -0.32]} s={[1.75, 0.08, 0.3]} c={body} />
      {[-0.42, 0.42].map((dx, k) => (
        <group key={k} position={[dx, 1.25, -0.3]}>
          <TBox p={[0, 0, 0]} s={[0.56, 0.44, 0.42]} c="#cfc6ae" />
          <mesh position={[0, 0.01, 0.215]}>
            <planeGeometry args={[0.42, 0.32]} />
            <meshBasicMaterial map={crt} color={alarm > 0.5 && (k + i) % 2 ? '#ff9a8a' : '#ffffff'} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Beacon: React.FC<{p: V3; f: number; alarm: number; phase: number; reach?: number}> = ({p, f, alarm, phase, reach = 6}) => {
  const a = f * 0.32 + phase;
  const on = alarm > 0.01;
  return (
    <group position={p}>
      <TCyl p={[0, -0.12, 0]} r={0.16} h={0.1} c="#3a3438" />
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color={on ? '#ff3826' : '#6a1d18'} toneMapped={false} />
      </mesh>
      {on ? (
        <>
          <LightShaft
            from={new THREE.Vector3(0, 0.05, 0)}
            to={new THREE.Vector3(Math.cos(a) * reach, -0.6, Math.sin(a) * reach)}
            radius={1.4}
            color="#ff2a1a"
            intensity={alarm * 0.9}
            f={f}
          />
          <LightShaft
            from={new THREE.Vector3(0, 0.05, 0)}
            to={new THREE.Vector3(-Math.cos(a) * reach, -0.6, -Math.sin(a) * reach)}
            radius={1.4}
            color="#ff2a1a"
            intensity={alarm * 0.9}
            f={f}
          />
        </>
      ) : null}
    </group>
  );
};

const Chair: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[0, 1, 2, 3, 4].map((k) => (
      <TBox key={k} p={[Math.sin((k / 5) * Math.PI * 2) * 0.15, 0.04, Math.cos((k / 5) * Math.PI * 2) * 0.15]} s={[0.05, 0.04, 0.3]} r={[0, (k / 5) * Math.PI * 2, 0]} c="#2b2a30" o={0.01} />
    ))}
    <TCyl p={[0, 0.16, 0]} r={0.03} h={0.2} c="#5a5a62" o={0.01} />
    <TBox p={[0, SEAT_M - 0.03, 0]} s={[0.46, 0.08, 0.44]} c="#7a2a2a" />
    <TBox p={[0, SEAT_M + 0.32, 0.22]} s={[0.44, 0.52, 0.07]} c="#7a2a2a" />
  </group>
);

/** chair occluders (in world space) for holdout mattes */
export const chairBoxes = (p: V3) => ({
  seat: {min: [p[0] - 0.23, p[1] + SEAT_M - 0.07, p[2] - 0.22] as V3, max: [p[0] + 0.23, p[1] + SEAT_M + 0.01, p[2] + 0.22] as V3},
  back: {min: [p[0] - 0.22, p[1] + SEAT_M + 0.06, p[2] + 0.185] as V3, max: [p[0] + 0.22, p[1] + SEAT_M + 0.58, p[2] + 0.255] as V3},
});

const PetrovDesk: React.FC<{tex: ReturnType<typeof useTextures>; f: number; alarm: number; blink: number}> = ({tex, f, alarm, blink}) => {
  const [x0, y0, z0] = PETROV_DESK.min;
  const [x1, , z1] = PETROV_DESK.max;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const top = y0 + DESK_TOP;
  return (
    <group>
      <TBox p={[cx, top, cz]} s={[x1 - x0, 0.06, z1 - z0]} c="#a8673c" />
      <TBox p={[x0 + 0.3, y0 + DESK_TOP / 2, cz]} s={[0.55, DESK_TOP - 0.03, z1 - z0 - 0.08]} c="#8e5432" />
      <TBox p={[x1 - 0.3, y0 + DESK_TOP / 2, cz]} s={[0.55, DESK_TOP - 0.03, z1 - z0 - 0.08]} c="#8e5432" />
      <TBox p={[cx, y0 + DESK_TOP / 2 + 0.05, z0 + 0.06]} s={[x1 - x0 - 1.1, DESK_TOP - 0.14, 0.04]} c="#7c4729" />
      {[0, 1, 2].map((k) => (
        <TBox key={k} p={[x1 - 0.3, y0 + 0.12 + k * 0.17, z0 + 0.02]} s={[0.4, 0.12, 0.02]} c="#b77447" o={0.008} />
      ))}
      {/* control panel facing the officer */}
      <group position={[(DESK_PANEL.min[0] + DESK_PANEL.max[0]) / 2, top + 0.03, (DESK_PANEL.min[2] + DESK_PANEL.max[2]) / 2]}>
        <TBox p={[0, 0.12, -0.1]} s={[0.82, 0.24, 0.3]} c="#3f6f8f" />
        <TBox p={[0, 0.3, 0.02]} s={[0.82, 0.05, 0.42]} r={[0.7, 0, 0]} c="#d9d0b8" map={tex.panel[1]} em="#ffffff" emMap={tex.panelEm[1]} emi={1 + alarm * blink * 0.8} />
      </group>
      {/* banker's lamp */}
      <group position={[x0 + 1.15, top + 0.03, z0 + 0.3]}>
        <TCyl p={[0, 0.02, 0]} r={0.09} h={0.04} c="#c9a24a" />
        <TCyl p={[0, 0.14, 0]} r={0.012} h={0.22} c="#c9a24a" o={0.008} />
        <mesh position={[0, 0.27, 0.04]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.34, 18, 1, false, 0, Math.PI]} />
          <meshToonMaterial color="#1f8a4c" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.25, 0.04]}>
          <boxGeometry args={[0.28, 0.02, 0.08]} />
          <meshBasicMaterial color="#fff1c4" toneMapped={false} />
        </mesh>
      </group>
      {/* papers, logbook, second (beige) phone */}
      <TBox p={[cx + 0.15, top + 0.035, z1 - 0.35]} s={[0.34, 0.012, 0.25]} r={[0, 0.15, 0]} c="#f4efe2" o={0.006} />
      <TBox p={[cx + 0.2, top + 0.045, z1 - 0.32]} s={[0.3, 0.012, 0.22]} r={[0, -0.1, 0]} c="#e9e2cf" o={0.006} />
      <TBox p={[x1 - 0.25, top + 0.07, z0 + 0.3]} s={[0.26, 0.08, 0.2]} c="#e6d6b0" o={0.01} />
      <TBox p={[x1 - 0.25, top + 0.13, z0 + 0.3]} s={[0.24, 0.04, 0.07]} c="#e6d6b0" o={0.01} />
      {/* panel lamp blinking with the alarm */}
      <mesh position={[x0 + 0.55, top + 0.33, z0 + 0.42]}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshBasicMaterial color={alarm > 0 && blink > 0.5 ? '#ff2a1a' : '#5a1a16'} toneMapped={false} />
      </mesh>
      <group visible={f >= 0} />
    </group>
  );
};

// ---------------------------------------------------------------------------

export type BunkerProps = {
  f: number;
  cam: Cam;
  alarm: number; // 0 … 1
  blink: number; // 0 … 1 (banner / lamps flash)
  chair: {p: V3; yaw: number};
  pulse: number; // 0 … 1 red light pulse
};

const SceneCamera: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    applyCam(camera, cam);
  });
  return null;
};

const Hall: React.FC<BunkerProps> = ({f, cam, alarm, blink, chair, pulse}) => {
  const grad = useGradient();
  const tex = useTextures();
  const mask = useLandMask(staticFile('ww3/textures/earth_specular_2048.jpg'));
  const map = useSituationMap(mask);
  map.draw(f, alarm, blink);
  tex.crt.offset.y = (f * 0.004) % 1;

  const R = rng(3);
  const consoleColors = ['#2f9fa0', '#e0783a', '#3f73c8', '#d9a52f', '#2f9fa0', '#c9503e'];
  const redK = alarm * (0.55 + 0.45 * pulse);
  const fogColor = new THREE.Color('#0d1a26').lerp(new THREE.Color('#2a0a0e'), alarm * 0.85);

  return (
    <GradientCtx.Provider value={grad}>
      <SceneCamera cam={cam} />
      <color attach="background" args={[fogColor.getStyle()]} />
      <fog attach="fog" args={[fogColor, 14, 40]} />
      <hemisphereLight args={['#b9d4ff', '#3a2a2a', 1.15 - alarm * 0.45]} />
      <directionalLight position={[-6, 10, 8]} intensity={1.6 - alarm * 0.6} color="#fff0d8" />
      <directionalLight position={[8, 6, -10]} intensity={0.55} color={alarm > 0 ? '#ff6a50' : '#7fd6ff'} />
      {/* map glow */}
      <pointLight position={[0, 3.6, -12.8]} intensity={(alarm > 0 ? 40 * (0.6 + 0.4 * blink) * alarm : 28)} distance={16} decay={1.4} color={alarm > 0 ? '#ff3a2a' : '#45d4ff'} />
      {/* alarm floods */}
      <pointLight position={[0, 5.5, -4]} intensity={redK * 50} distance={22} decay={1.3} color="#ff2a1a" />
      <pointLight position={[2.7, GAL_Y + 2.6, 1.5]} intensity={redK * 18} distance={8} decay={1.4} color="#ff3020" />
      {/* desk lamp */}
      <pointLight position={[2.55, GAL_Y + DESK_TOP + 0.3, -0.75]} intensity={6} distance={3.2} decay={1.6} color="#ffd9a0" />
      {/* ceiling fills */}
      {[-6, 0, 6].map((x) => (
        <pointLight key={x} position={[x, 6.8, -7]} intensity={12 - alarm * 7} distance={14} decay={1.4} color="#ffe6bd" />
      ))}
      <pointLight position={[0, 5.5, 2.5]} intensity={10 - alarm * 5} distance={10} decay={1.4} color="#ffe6bd" />

      {/* pit floor + gallery */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8.5]}>
        <planeGeometry args={[20, 13]} />
        <meshToonMaterial map={tex.pitFloor} gradientMap={grad} />
      </mesh>
      <TBox p={[0, GAL_Y / 2, 1.1]} s={[20, GAL_Y, 7]} c="#d8c9a6" o={0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GAL_Y + 0.001, 1.1]}>
        <planeGeometry args={[20, 7]} />
        <meshToonMaterial map={tex.parquet} gradientMap={grad} />
      </mesh>
      <TBox p={[0, GAL_Y / 2, -2.42]} s={[20, GAL_Y, 0.06]} c="#2f8a7c" o={0.02} />
      {/* railing */}
      <TBox p={[0, GAL_Y + 0.72, -2.3]} s={[20, 0.07, 0.09]} c="#d9472f" o={0.02} />
      <TBox p={[0, GAL_Y + 0.38, -2.3]} s={[20, 0.035, 0.035]} c="#d9472f" o={0.012} />
      {Array.from({length: 21}).map((_, i) => (
        <TBox key={i} p={[-10 + i, GAL_Y + 0.36, -2.3]} s={[0.045, 0.72, 0.045]} c="#d9472f" o={0.012} />
      ))}

      {/* walls */}
      <mesh position={[0, 3.8, -15]}>
        <planeGeometry args={[20, 7.6]} />
        <meshToonMaterial map={tex.wall} gradientMap={grad} />
      </mesh>
      <mesh position={[-10, 3.8, -5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 7.6]} />
        <meshToonMaterial map={tex.wall} gradientMap={grad} />
      </mesh>
      <mesh position={[10, 3.8, -5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 7.6]} />
        <meshToonMaterial map={tex.wall} gradientMap={grad} />
      </mesh>
      <mesh position={[0, 3.8, 4.6]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[20, 7.6]} />
        <meshToonMaterial map={tex.wall} gradientMap={grad} />
      </mesh>
      {/* ceiling: beams + light panels */}
      <mesh position={[0, 7.6, -5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshToonMaterial color="#5d6670" gradientMap={grad} />
      </mesh>
      {[-13, -10, -7, -4, -1, 2].map((z) => (
        <TBox key={z} p={[0, 7.35, z]} s={[20, 0.45, 0.4]} c="#8d969e" o={0.02} />
      ))}
      {[-11.5, -8.5, -5.5, -2.5, 0.5, 3.2].map((z) =>
        [-6, -2, 2, 6].map((x) => (
          <mesh key={`${x}${z}`} position={[x, 7.32, z]}>
            <boxGeometry args={[2.2, 0.06, 0.7]} />
            <meshBasicMaterial color={alarm > 0 ? '#ffd0b8' : '#fff4d8'} toneMapped={false} />
          </mesh>
        )),
      )}
      {/* pipes along the back wall */}
      {[
        [6.9, '#d9472f'],
        [6.6, '#e8b23a'],
        [6.3, '#3f73c8'],
      ].map(([y, c]) => (
        <TCyl key={String(y)} p={[0, y as number, -14.7]} r={0.09} h={20} rot={[0, 0, Math.PI / 2]} c={c as string} o={0.015} />
      ))}

      {/* situation map + frame */}
      <TBox p={[MAP.cx, MAP.cy, MAP.z - 0.04]} s={[MAP.w + 0.5, MAP.h + 0.5, 0.12]} c="#30343c" o={0.03} />
      <mesh position={[MAP.cx, MAP.cy, MAP.z + 0.03]}>
        <planeGeometry args={[MAP.w, MAP.h]} />
        <meshBasicMaterial map={map.tex} toneMapped={false} />
      </mesh>
      {/* СТАРТ banner */}
      <TBox p={[0, 6.75, -14.86]} s={[4.6, 0.95, 0.14]} c="#30343c" o={0.03} />
      <mesh position={[0, 6.75, -14.78]}>
        <planeGeometry args={[4.3, 0.8]} />
        <meshBasicMaterial map={alarm > 0 && blink > 0.5 ? tex.bannerLit : tex.banner} color={alarm > 0 && blink > 0.5 ? '#ffffff' : '#aaaaaa'} toneMapped={false} />
      </mesh>
      {/* side status boards */}
      {[-8.2, 8.2].map((x, k) => (
        <group key={x} position={[x, 3.9, -14.9]}>
          <TBox p={[0, 0, 0]} s={[2.6, 3.4, 0.12]} c="#30343c" o={0.03} />
          {Array.from({length: 8}).map((_, r) => (
            <mesh key={r} position={[0, 1.3 - r * 0.37, 0.07]}>
              <planeGeometry args={[2.2, 0.24]} />
              <meshBasicMaterial
                color={alarm > 0 && (r + k) % 3 === 0 && blink > 0.5 ? '#ff4030' : ['#2fd27a', '#ffd23f', '#46b6ff'][(r + k) % 3]}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* operators' consoles in the pit (two rows) */}
      {[-10.4, -6.8].map((z, row) =>
        [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((x, i) => (
          <Console
            key={`${row}-${i}`}
            x={x}
            z={z}
            body={consoleColors[(i + row * 2) % consoleColors.length]}
            panel={tex.panel[(i + row) % 2]}
            panelEm={tex.panelEm[(i + row) % 2]}
            crt={tex.crt}
            f={f}
            alarm={alarm}
            i={i + row * 7}
          />
        )),
      )}
      {/* mainframe cabinets on the side walls */}
      {[-9.45, 9.45].map((x) =>
        Array.from({length: 7}).map((_, i) => (
          <group key={`${x}${i}`} position={[x, 0, -13.5 + i * 1.25]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <TBox p={[0, 1.1, 0]} s={[1.0, 2.2, 0.8]} c="#7d93a8" />
            <mesh position={[0, 1.1, 0.405]}>
              <planeGeometry args={[0.98, 2.15]} />
              <meshToonMaterial map={tex.cabinet} gradientMap={grad} emissive="#ffffff" emissiveIntensity={0.12} emissiveMap={tex.cabinet} />
            </mesh>
            {[-0.22, 0.22].map((dx) => (
              <mesh key={dx} position={[dx, 1.69, 0.41]} rotation={[0, 0, (f * 0.12 + R() * 6) * (dx > 0 ? 1 : -1.3)]}>
                <ringGeometry args={[0.06, 0.15, 6, 1]} />
                <meshBasicMaterial color="#2a2226" transparent opacity={0.55} />
              </mesh>
            ))}
          </group>
        )),
      )}
      {/* columns at the gallery edge */}
      {[-8.6, 8.6].map((x) => (
        <group key={x}>
          <TBox p={[x, 3.8, -2.0]} s={[0.7, 7.6, 0.7]} c="#e9dcc0" />
          <TBox p={[x, 1.4, -2.0]} s={[0.74, 0.18, 0.74]} c="#d9472f" o={0.02} />
        </group>
      ))}

      {/* gallery back wall dressing */}
      <TBox p={[-2.2, GAL_Y + 1.05, 4.55]} s={[1.2, 2.1, 0.08]} c="#5b3b2a" />
      <TBox p={[-2.2, GAL_Y + 1.05, 4.5]} s={[1.0, 1.95, 0.04]} c="#7a4e34" o={0.015} />
      <group position={[2.7, GAL_Y + 2.45, 4.52]} rotation={[0, Math.PI, 0]}>
        <TCyl p={[0, 0, 0]} r={0.36} h={0.08} rot={[Math.PI / 2, 0, 0]} c="#3a3438" o={0.02} />
        <mesh position={[0, 0, 0.05]}>
          <circleGeometry args={[0.32, 40]} />
          <meshBasicMaterial map={tex.clock} />
        </mesh>
        {/* shortly after midnight */}
        <mesh position={[0, 0, 0.07]} rotation={[0, 0, -((12 + 0.2) / 12) * Math.PI * 2]}>
          <planeGeometry args={[0.035, 0.36]} />
          <meshBasicMaterial color="#1d1820" />
        </mesh>
        <mesh position={[0, 0, 0.065]} rotation={[0, 0, -(0.2 / 12) * Math.PI * 2]}>
          <planeGeometry args={[0.05, 0.24]} />
          <meshBasicMaterial color="#1d1820" />
        </mesh>
      </group>
      {[5.2, 6.1, 7.0].map((x) => (
        <group key={x}>
          <TBox p={[x, GAL_Y + 0.7, 4.2]} s={[0.8, 1.4, 0.6]} c="#8a9aa8" />
          {[0, 1, 2].map((k) => (
            <TBox key={k} p={[x, GAL_Y + 0.3 + k * 0.42, 3.89]} s={[0.6, 0.3, 0.02]} c="#a7b5c1" o={0.008} />
          ))}
        </group>
      ))}
      <group position={[0.6, GAL_Y + 2.2, 4.52]}>
        <TBox p={[0, 0, 0]} s={[2.0, 1.3, 0.05]} c="#c8302a" />
        <mesh position={[0, 0.05, -0.03]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.32, 5]} />
          <meshBasicMaterial color="#f2c443" />
        </mesh>
      </group>

      <PetrovDesk tex={tex} f={f} alarm={alarm} blink={blink} />
      <Chair p={chair.p} yaw={chair.yaw} />

      {/* siren beacons */}
      <Beacon p={[-8.6, 5.2, -1.6]} f={f} alarm={alarm} phase={0} />
      <Beacon p={[8.6, 5.2, -1.6]} f={f} alarm={alarm} phase={1.7} />
      <Beacon p={[-4.5, 6.9, -14.6]} f={f} alarm={alarm} phase={0.9} reach={5} />
      <Beacon p={[4.5, 6.9, -14.6]} f={f} alarm={alarm} phase={2.6} reach={5} />
      <Beacon p={[1.0, GAL_Y + 3.4, 4.45]} f={f} alarm={alarm} phase={3.1} reach={4} />
    </GradientCtx.Provider>
  );
};

export const BunkerScene: React.FC<BunkerProps & {bloom?: number}> = ({bloom = 1, ...p}) => (
  <>
    <Hall {...p} />
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.85 * bloom} luminanceThreshold={0.72} luminanceSmoothing={0.18} radius={0.65} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette eskil={false} offset={0.28} darkness={0.55} />
    </EffectComposer>
  </>
);
