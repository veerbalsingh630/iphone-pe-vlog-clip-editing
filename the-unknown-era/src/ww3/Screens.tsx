import {useMemo} from 'react';
import * as THREE from 'three';
import {clamp01, LandMask, lerp, noise1, rng} from './three-utils';

// Text-free control-room UI drawn on 2D canvases every frame and used as textures
// for the giant screen wall and the desk monitors.

const mix = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
const mixA = (a: [number, number, number], b: [number, number, number], t: number, alpha: number) =>
  `rgba(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))},${alpha})`;
const CY: [number, number, number] = [63, 227, 255];
const AM: [number, number, number] = [255, 179, 71];
const RD: [number, number, number] = [255, 42, 48];
const RD2: [number, number, number] = [255, 90, 60];

type Ctx = CanvasRenderingContext2D;

const panelBg = (ctx: Ctx, x: number, y: number, w: number, h: number, alert: number) => {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, mix([6, 18, 30], [34, 4, 6], alert));
  g.addColorStop(1, mix([2, 8, 14], [14, 2, 3], alert));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = mixA(CY, RD, alert, 0.12);
  ctx.lineWidth = 1;
  const step = 24;
  ctx.beginPath();
  for (let gx = x + step; gx < x + w; gx += step) {
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
  }
  for (let gy = y + step; gy < y + h; gy += step) {
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
  }
  ctx.stroke();
  // corner brackets
  ctx.strokeStyle = mixA(CY, RD, alert, 0.7);
  ctx.lineWidth = 3;
  const c = 18;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 6 + c);
  ctx.lineTo(x + 6, y + 6);
  ctx.lineTo(x + 6 + c, y + 6);
  ctx.moveTo(x + w - 6 - c, y + h - 6);
  ctx.lineTo(x + w - 6, y + h - 6);
  ctx.lineTo(x + w - 6, y + h - 6 - c);
  ctx.stroke();
};

const radar = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const R = Math.min(w, h) * 0.42;
  ctx.strokeStyle = mixA(CY, RD, alert, 0.45);
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, (R * i) / 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - R, cy);
  ctx.lineTo(cx + R, cy);
  ctx.moveTo(cx, cy - R);
  ctx.lineTo(cx, cy + R);
  ctx.stroke();
  const a = f * 0.09 * (1 + alert * 0.8) + seed;
  for (let k = 0; k < 24; k++) {
    const aa = a - k * 0.03;
    ctx.strokeStyle = mixA(CY, RD, alert, 0.5 * (1 - k / 24));
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(aa) * R, cy + Math.sin(aa) * R);
    ctx.stroke();
  }
  const r = rng(seed * 100 + 3);
  for (let i = 0; i < 9; i++) {
    const ba = r() * Math.PI * 2;
    const br = (0.2 + r() * 0.75) * R;
    const since = (((a - ba) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const vis = Math.max(0, 1 - since / 3);
    ctx.fillStyle = mixA(i < 3 ? AM : CY, RD2, alert, vis);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, 5, 0, Math.PI * 2);
    ctx.fill();
  }
};

const graph = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  for (let l = 0; l < 3; l++) {
    ctx.strokeStyle = l === 0 ? mixA(CY, RD, alert, 0.95) : l === 1 ? mixA(AM, RD2, alert, 0.75) : mixA(CY, RD, alert, 0.35);
    ctx.lineWidth = l === 0 ? 3 : 2;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const px = x + 16 + ((w - 32) * i) / 64;
      const v = noise1((i + f * 0.5) * 0.18, seed + l * 7) * (0.35 + alert * 0.4) + noise1((i + f * 0.5) * 0.7, seed + l) * 0.12;
      const py = y + h * (0.3 + l * 0.2) - v * h * 0.25;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
};

const bars = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  const n = 14;
  const bw = (w - 40) / n;
  for (let i = 0; i < n; i++) {
    const v = 0.25 + 0.55 * (0.5 + 0.5 * noise1(i * 0.9 + f * 0.06, seed)) + alert * 0.2 * (0.5 + 0.5 * noise1(i + f * 0.3, seed + 3));
    const bh = (h - 50) * Math.min(1, v);
    ctx.fillStyle = mixA(i % 4 === 0 ? AM : CY, RD, alert, 0.85);
    ctx.fillRect(x + 20 + i * bw + 3, y + h - 25 - bh, bw - 6, bh);
  }
};

const matrix = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  const r = rng(seed);
  const cols = 12;
  const rows = 9;
  const cw = (w - 40) / cols;
  const rh = (h - 40) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const p = r();
      const on = Math.sin(f * 0.15 + p * 40) > 0.3 - alert * 0.6;
      ctx.fillStyle = on ? mixA(p > 0.85 ? AM : CY, RD, alert, 0.85) : mixA(CY, RD, alert, 0.12);
      ctx.fillRect(x + 20 + i * cw + 3, y + 20 + j * rh + 3, cw - 6, rh - 6);
    }
};

const wave = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  ctx.strokeStyle = mixA(CY, RD, alert, 0.9);
  ctx.lineWidth = 2;
  for (let l = 0; l < 4; l++) {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const px = x + 16 + ((w - 32) * i) / 120;
      const t = i / 120;
      const amp = Math.sin(t * Math.PI) * (0.15 + 0.05 * l + alert * 0.1);
      const py = y + h * (0.2 + l * 0.2) + Math.sin(t * (18 + l * 5) + f * (0.25 + l * 0.05) + seed) * amp * h * 0.4;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
};

const orbit = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, seed: number) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.strokeStyle = mixA(CY, RD, alert, 0.4);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.min(w, h) * 0.16, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const rx = w * (0.22 + k * 0.05);
    const ry = h * (0.1 + k * 0.06);
    const rot = seed + k * 0.7;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    const a = f * (0.03 + k * 0.012) + k;
    ctx.fillStyle = mixA(AM, RD2, alert, 1);
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};

const worldMap = (ctx: Ctx, x: number, y: number, w: number, h: number, f: number, alert: number, mask: LandMask, spread: number, dim: number) => {
  const cols = 150;
  const rows = 72;
  const cw = w / cols;
  const rh = h / rows;
  const seeds = [
    [0.53, 0.26],
    [0.29, 0.3],
    [0.6, 0.24],
    [0.58, 0.38],
    [0.66, 0.4],
    [0.56, 0.68],
    [0.71, 0.36],
    [0.37, 0.62],
  ];
  for (let j = 0; j < rows; j++) {
    const lat = 82 - (j / rows) * 140;
    for (let i = 0; i < cols; i++) {
      const lon = -180 + (i / cols) * 360;
      if (!mask.isLand(lat, lon)) continue;
      const u = i / cols;
      const v = j / rows;
      let red = 0;
      seeds.forEach(([sx, sy], k) => {
        const d = Math.hypot((u - sx) * 1.9, v - sy);
        red = Math.max(red, clamp01((spread * 0.75 - k * 0.04 - d) / 0.03));
      });
      ctx.fillStyle = red > 0.5 ? `rgba(255,${Math.round(40 + 40 * (1 - red))},40,${0.9 * dim})` : mixA(CY, RD, alert, 0.55 * dim);
      ctx.fillRect(x + i * cw + cw * 0.2, y + j * rh + rh * 0.2, cw * 0.6, rh * 0.6);
    }
  }
  // arcs
  ctx.lineWidth = 3;
  for (let k = 0; k < seeds.length - 1; k++) {
    const t = clamp01(spread * 1.4 - k * 0.12);
    if (t <= 0) continue;
    const [ax, ay] = seeds[k];
    const [bx, by] = seeds[(k * 3 + 1) % seeds.length];
    ctx.strokeStyle = `rgba(255,60,50,${0.85 * dim})`;
    ctx.beginPath();
    for (let s = 0; s <= 30 * t; s++) {
      const q = s / 30;
      const px = x + lerp(ax, bx, q) * w;
      const py = y + lerp(ay, by, q) * h - Math.sin(q * Math.PI) * h * 0.12;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // scanning line
  const sx = x + ((f * 9) % w);
  ctx.fillStyle = mixA(CY, RD, alert, 0.18 * dim);
  ctx.fillRect(sx, y, 6, h);
};

const WALL_W = 3072;
const WALL_H = 1024;
const COLS = 9;
const ROWS = 3;
const BEZ = 12;
const PW = (WALL_W - (COLS + 1) * BEZ) / COLS;
const PH = (WALL_H - (ROWS + 1) * BEZ) / ROWS;
const px = (c: number) => BEZ + c * (PW + BEZ);
const py = (r: number) => BEZ + r * (PH + BEZ);

const WIDGETS = [radar, graph, bars, matrix, wave, orbit];

export type ScreenState = {f: number; alert: number; wake: number; spread: number; mask: LandMask; strobe: number};

const drawWall = (ctx: Ctx, s: ScreenState) => {
  const {f, alert, wake, spread, mask} = s;
  ctx.fillStyle = '#010203';
  ctx.fillRect(0, 0, WALL_W, WALL_H);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (c >= 3 && c <= 5 && r <= 1) continue;
      const x = px(c);
      const y = py(r);
      panelBg(ctx, x, y, PW, PH, alert);
      const k = (c * 5 + r * 3) % WIDGETS.length;
      WIDGETS[k](ctx, x, y, PW, PH, f, alert, c * 3.1 + r * 1.7);
    }
  // centre: world map, which dims as the AI interface takes over
  const x = px(3);
  const y = py(0);
  const w = PW * 3 + BEZ * 2;
  const h = PH * 2 + BEZ;
  panelBg(ctx, x, y, w, h, alert);
  const dim = 1 - 0.75 * clamp01(wake * 1.4);
  worldMap(ctx, x + 30, y + 40, w - 60, h - 80, f, alert, mask, spread, dim);
  if (wake > 0) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, h * 0.6);
    g.addColorStop(0, mixA(CY, RD, alert, 0.35 * wake));
    g.addColorStop(1, mixA(CY, RD, alert, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  // red alert strobe across the wall
  if (s.strobe > 0) {
    ctx.fillStyle = `rgba(255,30,30,${0.18 * s.strobe})`;
    ctx.fillRect(0, 0, WALL_W, WALL_H);
  }
};

const MON_W = 512;
const MON_H = 320;
const drawMonitor = (ctx: Ctx, s: ScreenState, k: number) => {
  ctx.fillStyle = '#020407';
  ctx.fillRect(0, 0, MON_W, MON_H);
  panelBg(ctx, 0, 0, MON_W, MON_H, s.alert);
  const fn = [graph, radar, matrix, bars][k % 4];
  fn(ctx, 0, 0, MON_W, MON_H, s.f + k * 13, s.alert, k * 2.3 + 1);
  if (k % 2 === 0) wave(ctx, 0, MON_H * 0.55, MON_W, MON_H * 0.45, s.f, s.alert, k);
  if (s.strobe > 0) {
    ctx.fillStyle = `rgba(255,30,30,${0.25 * s.strobe})`;
    ctx.fillRect(0, 0, MON_W, MON_H);
  }
};

export const useScreens = () =>
  useMemo(() => {
    const wallCanvas = document.createElement('canvas');
    wallCanvas.width = WALL_W;
    wallCanvas.height = WALL_H;
    const wallTex = new THREE.CanvasTexture(wallCanvas);
    wallTex.colorSpace = THREE.SRGBColorSpace;
    wallTex.anisotropy = 8;
    const monCanvases = [0, 1, 2, 3].map(() => {
      const c = document.createElement('canvas');
      c.width = MON_W;
      c.height = MON_H;
      return c;
    });
    const monTex = monCanvases.map((c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
    let last = -1;
    const update = (s: ScreenState) => {
      if (s.f === last) return;
      last = s.f;
      drawWall(wallCanvas.getContext('2d')!, s);
      wallTex.needsUpdate = true;
      monCanvases.forEach((c, k) => drawMonitor(c.getContext('2d')!, s, k));
      monTex.forEach((t) => (t.needsUpdate = true));
    };
    return {wallTex, monTex, update};
  }, []);

/** Map a point of the wall canvas (pixels) to the world, for the curved wall. */
export const WALL = {radius: 20, centerZ: 5, span: 1.32, bottom: 1.6, height: 8.6};
export const wallCenterY = () => WALL.bottom + WALL.height * (1 - (py(0) + (PH * 2 + BEZ) / 2) / WALL_H);
