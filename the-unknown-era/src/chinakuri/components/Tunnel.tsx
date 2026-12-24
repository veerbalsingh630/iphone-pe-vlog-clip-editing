/**
 * One-point-perspective mine roadway: timber supports, coal walls with seams, rails and sleepers, hanging lamps,
 * floor water, fog and smoke, with a camera that dollies through it. Miners walk towards or away from the camera.
 * Options cover the normal working mine, the explosion aftermath (damage, smoke, embers, dead lamps) and rescue.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, mixColor, noise, rng} from '../../ww3doc/lib/math';
import {H, W} from '../lib/time';
import {AMBER, Beam, COLD, Dust, flicker, Glow} from './Atmos';

const FOC = 980;
const HALF_W = 2.1;
const FLOOR = 1.45;
const CEIL = -1.45;
const SPACING = 2.4;

export type TunnelFigure = {x: number; z: number; facing: 'toward' | 'away'; t: number; phase?: number; rescuer?: boolean; lamp?: boolean; walk?: boolean; tool?: 'pick' | 'shovel'};

export type TunnelProps = {
  t: number;
  /** metres travelled by the camera (dolly) */
  camZ: number;
  lamp?: string;
  /** 0 = blackout, 1 = all lamps lit */
  lamps?: number;
  fog?: number;
  smoke?: number;
  damage?: number;
  water?: number;
  emergency?: number;
  embers?: number;
  figures?: TunnelFigure[];
  sway?: number;
  /** horizon shift of the vanishing point */
  vx?: number;
  vy?: number;
  seed?: number;
  /** a far glow (explosion front or daylight) at the vanishing point */
  farGlow?: {color: string; k: number};
  dust?: number;
};

type P = [number, number];

export const Tunnel: React.FC<TunnelProps> = ({
  t,
  camZ,
  lamp = AMBER,
  lamps = 1,
  fog = 1,
  smoke = 0,
  damage = 0,
  water = 0,
  emergency = 0,
  embers = 0,
  figures = [],
  sway = 1,
  vx = 0,
  vy = 0,
  seed = 1,
  farGlow,
  dust = 1,
}) => {
  const cx = W / 2 + vx + noise(t * 0.012, seed) * 22 * sway;
  const cy = H / 2 - 30 + vy + noise(t * 0.015, seed + 5) * 14 * sway;
  const proj = (x: number, y: number, z: number): P => [cx + (x * FOC) / z, cy + (y * FOC) / z];
  const base = Math.floor(camZ / SPACING);
  const off = camZ - base * SPACING;
  const N = 16;
  const near = 0.55;
  const fogK = (z: number) => clamp(1 - Math.exp(-z / (11 * fog)));
  const r = rng(seed);
  const tilt = Array.from({length: 400}).map(() => r() - 0.5);
  const tl400 = (i: number) => tilt[((i % 400) + 400) % 400]; // camZ can go negative (camera pulling back)
  const segs: React.ReactNode[] = [];
  // emergency red pulse
  const em = emergency * (0.55 + 0.45 * Math.sin(t * 0.25));

  for (let i = N; i >= 0; i--) {
    const z0 = i * SPACING - off + near; // near face of segment i
    const z1 = z0 + SPACING;
    if (z1 <= near) continue;
    const zz0 = Math.max(z0, near);
    const idx = base + i; // absolute frame index (stable per support)
    const lit = idx % 2 === 0;
    const lampOn = lamps > 0 && (lamps >= 1 || noise(idx * 3.3, seed) * 0.5 + 0.5 < lamps) && !(damage > 0.5 && tl400(idx) > 0.15);
    const fl = lampOn ? flicker(t + idx * 7, idx) : 0;
    const k0 = fogK(zz0);
    const k1 = fogK(z1);
    // wall shading: warm near lit frames, fading to black with distance
    const glowNear = (lit && lampOn ? 0.95 : 0.5) * fl * lamps;
    const wall = (k: number) => mixColor(mixColor('#1b1712', lamp === COLD ? '#2a3442' : '#4a3520', glowNear * (1 - k)), '#020203', k);
    const floor = (k: number) => mixColor(mixColor('#15120e', '#3a2a18', glowNear * 0.7 * (1 - k)), '#020203', k);
    const a = proj(-HALF_W, CEIL, zz0);
    const b = proj(HALF_W, CEIL, zz0);
    const c = proj(HALF_W, FLOOR, zz0);
    const d = proj(-HALF_W, FLOOR, zz0);
    const a1 = proj(-HALF_W, CEIL, z1);
    const b1 = proj(HALF_W, CEIL, z1);
    const c1 = proj(HALF_W, FLOOR, z1);
    const d1 = proj(-HALF_W, FLOOR, z1);
    const poly = (pts: P[], fill: string, key: string, o = 1) => <polygon key={key} points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill={fill} opacity={o} />;
    const wallCol = wall((k0 + k1) / 2);
    segs.push(
      <g key={`s${idx}`}>
        {poly([a, a1, d1, d], wallCol, 'lw')}
        {poly([b, b1, c1, c], wallCol, 'rw')}
        {poly([a, b, b1, a1], mixColor(wallCol, '#000', 0.35), 'cl')}
        {poly([d, c, c1, d1], floor((k0 + k1) / 2), 'fl')}
        {/* coal seam streaks on both walls */}
        {[-1.1, -0.55, 0.05, 0.6, 1.05].map((yy, j) => {
          const l0 = proj(-HALF_W, yy + tl400((idx * 5 + j)) * 0.12, zz0);
          const l1 = proj(-HALF_W, yy + tl400((idx * 5 + j + 1)) * 0.12, z1);
          const r0 = proj(HALF_W, yy + tl400((idx * 7 + j)) * 0.12, zz0);
          const r1 = proj(HALF_W, yy + tl400((idx * 7 + j + 2)) * 0.12, z1);
          const col = mixColor('#6a5638', '#000', clamp(k0 * 1.1));
          return (
            <g key={`st${j}`} stroke={col} strokeWidth={Math.max(0.6, 5 / zz0)} opacity={0.5 * glowNear + 0.12}>
              <line x1={l0[0]} y1={l0[1]} x2={l1[0]} y2={l1[1]} />
              <line x1={r0[0]} y1={r0[1]} x2={r1[0]} y2={r1[1]} />
            </g>
          );
        })}
        {/* coal blocks on the walls and lagging planks across the roof */}
        {Array.from({length: 7}).map((_, j) => {
          const side = j % 2 === 0 ? -1 : 1;
          const yy = -1.3 + ((tl400((idx * 11 + j)) + 0.5) * 2.5);
          const hh = 0.18 + (tl400((idx * 13 + j)) + 0.5) * 0.35;
          const za = zz0 + (tl400((idx * 17 + j)) + 0.5) * (z1 - zz0) * 0.7;
          const zb = Math.min(z1, za + 0.5 + (tl400((idx * 19 + j)) + 0.5) * 0.9);
          const q = [proj(side * HALF_W, yy, za), proj(side * HALF_W, yy, zb), proj(side * HALF_W, yy + hh, zb), proj(side * HALF_W, yy + hh, za)];
          const shade = tl400((idx * 23 + j)) > 0 ? '#5a4a34' : '#000000';
          return poly(q, mixColor(shade, '#020203', clamp(k0 * 1.05)), `cb${j}`, tl400((idx * 23 + j)) > 0 ? 0.22 * glowNear + 0.05 : 0.35);
        })}
        {[0.5, 1.1, 1.7].map((dz, j) => {
          const zz = zz0 + dz;
          if (zz > z1) return null;
          const p0 = proj(-HALF_W, CEIL, zz);
          const p1 = proj(HALF_W, CEIL, zz);
          return <line key={`lg${j}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={mixColor('#3a2a1a', '#020202', clamp(fogK(zz) * 1.05))} strokeWidth={Math.max(0.8, 10 / zz)} opacity={0.8} />;
        })}
        {/* rails and sleepers */}
        {[-0.48, 0.48].map((rx, j) => {
          const p0 = proj(rx, FLOOR - 0.05, zz0);
          const p1 = proj(rx, FLOOR - 0.05, z1);
          return <line key={`r${j}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={mixColor('#8a8a86', '#030303', clamp(k0 * 1.05))} strokeWidth={Math.max(1, 9 / zz0)} opacity={0.75} />;
        })}
        {[0, 0.6, 1.2, 1.8].map((dz, j) => {
          const zz = zz0 + dz;
          if (zz > z1) return null;
          const p0 = proj(-0.75, FLOOR, zz);
          const p1 = proj(0.75, FLOOR, zz);
          return <line key={`sl${j}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={mixColor('#2a2016', '#020202', clamp(fogK(zz) * 1.05))} strokeWidth={Math.max(1, 14 / zz)} />;
        })}
        {water > 0 ? poly([d, c, c1, d1], `rgba(70,95,120,${0.35 * water * (1 - k0)})`, 'wt') : null}
      </g>,
    );
    // support frame at z0 (timber set)
    if (z0 > near) {
      const fk = fogK(z0);
      const tw = 0.2;
      const tl = damage > 0 ? tl400(idx) * damage * 0.9 : 0;
      const timber = mixColor(mixColor('#3a2a1a', '#8a6236', glowNear * (1 - fk)), '#030303', fk);
      const post = (sx: number) => {
        const top = proj(sx * HALF_W * 0.94 + tl * 0.4, CEIL, z0);
        const bot = proj(sx * HALF_W * 0.97, FLOOR, z0);
        const wpx = (tw * FOC) / z0;
        return <polygon key={`p${sx}`} points={`${top[0] - wpx / 2},${top[1]} ${top[0] + wpx / 2},${top[1]} ${bot[0] + wpx / 2},${bot[1]} ${bot[0] - wpx / 2},${bot[1]}`} fill={timber} />;
      };
      const capL = proj(-HALF_W, CEIL + tl * 0.8, z0);
      const capR = proj(HALF_W, CEIL - tl * 0.8, z0);
      const th = (0.22 * FOC) / z0;
      segs.push(
        <g key={`f${idx}`}>
          {post(-1)}
          {post(1)}
          <polygon points={`${capL[0]},${capL[1]} ${capR[0]},${capR[1]} ${capR[0]},${capR[1] + th} ${capL[0]},${capL[1] + th}`} fill={timber} />
          {lit
            ? (() => {
                const lp = proj(0.15, CEIL + 0.42, z0);
                const rr = (0.06 * FOC) / z0;
                return (
                  <g>
                    <line x1={lp[0]} y1={capL[1] + th} x2={lp[0]} y2={lp[1]} stroke={timber} strokeWidth={Math.max(0.6, 3 / z0)} />
                    <circle cx={lp[0]} cy={lp[1]} r={rr} fill={lampOn ? mixColor('#fff4dc', '#000', fk * 0.7) : '#1a1a1a'} />
                    {lampOn
                      ? (() => {
                          const fp = proj(0.1, FLOOR, z0 + 0.4);
                          return <ellipse cx={fp[0]} cy={fp[1]} rx={(1.5 * FOC) / z0} ry={(0.42 * FOC) / z0} fill="url(#tpool)" opacity={0.55 * (1 - fk) * fl * lamps} />;
                        })()
                      : null}
                  </g>
                );
              })()
            : null}
        </g>,
      );
    }
    // figures that stand inside this segment
    for (const f of figures) {
      const fz = f.z - camZ;
      if (fz >= zz0 && fz < z1 && fz > near) segs.push(<FigureAt key={`fig${f.x}${f.z}`} f={f} fz={fz} proj={proj} fogK={fogK} smoke={smoke} />);
    }
  }

  // lamp glows (screen-space, above geometry)
  const glows: React.ReactNode[] = [];
  for (let i = N; i >= 0; i--) {
    const z0 = i * SPACING - off + near;
    const idx = base + i;
    if (z0 <= near || idx % 2 !== 0 || lamps <= 0) continue;
    if (lamps < 1 && noise(idx * 3.3, seed) * 0.5 + 0.5 >= lamps) continue;
    if (damage > 0.5 && tl400(idx) > 0.15) continue;
    const lp = proj(0.15, CEIL + 0.42, z0);
    const fk = fogK(z0);
    const fl = flicker(t + idx * 7, idx);
    glows.push(<Glow key={`g${idx}`} x={lp[0]} y={lp[1]} r={(1.6 * FOC) / z0} color={lamp} o={0.55 * (1 - fk) * fl * lamps} />);
  }

  return (
    <AbsoluteFill style={{background: '#020203', overflow: 'hidden'}}>
      {farGlow && farGlow.k > 0 ? <Glow x={cx} y={cy} r={260 + farGlow.k * 900} color={farGlow.color} o={farGlow.k} blend="normal" /> : null}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="tpool">
            <stop offset="0" stopColor={lamp} stopOpacity={0.55} />
            <stop offset="1" stopColor={lamp} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="mhalo">
            <stop offset="0" stopColor="#ffe2b0" stopOpacity={0.7} />
            <stop offset="0.35" stopColor="#ffb85c" stopOpacity={0.22} />
            <stop offset="1" stopColor="#ffb85c" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="mhaloC">
            <stop offset="0" stopColor="#e6f0ff" stopOpacity={0.7} />
            <stop offset="0.35" stopColor="#cfe3ff" stopOpacity={0.22} />
            <stop offset="1" stopColor="#cfe3ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        {segs}
      </svg>
      {glows}
      {emergency > 0 ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, rgba(255,40,30,${0.18 * em}) 0%, rgba(120,0,0,${0.32 * em}) 100%)`, mixBlendMode: 'screen'}} /> : null}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {dust > 0 ? <Dust t={t} n={Math.round(80 * dust)} seed={seed + 11} o={0.45 * dust * Math.max(0.25, lamps)} color={lamp === COLD ? '#d8e6ff' : '#ffd9a0'} /> : null}
        {embers > 0 ? <Dust t={t * 2.2} n={Math.round(60 * embers)} seed={seed + 3} color="#ff8a3a" o={0.9 * embers} size={2.6} wind={-1.2} /> : null}
      </svg>
      {smoke > 0 ? <SmokeVeil t={t} k={smoke} cx={cx} cy={cy} /> : null}
    </AbsoluteFill>
  );
};

/** rolling smoke filling the roadway (CSS gradients, cheap) */
export const SmokeVeil: React.FC<{t: number; k: number; cx?: number; cy?: number; color?: string}> = ({t, k, cx = W / 2, cy = H / 2, color = '40,37,34'}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {[0, 1, 2, 3, 4].map((i) => {
      const x = cx + noise(t * 0.006 + i * 3, i) * 700;
      const y = cy + noise(t * 0.005 + i * 5, i + 2) * 260 + i * 30 - 60;
      const rr = 520 + i * 160 + Math.sin(t * 0.02 + i) * 60;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - rr,
            top: y - rr * 0.6,
            width: rr * 2,
            height: rr * 1.2,
            borderRadius: '50%',
            background: `radial-gradient(ellipse, rgba(${color},${0.55 * k}) 0%, rgba(${color},${0.25 * k}) 45%, rgba(${color},0) 72%)`,
          }}
        />
      );
    })}
    <AbsoluteFill style={{background: `rgba(${color},${0.16 * k})`}} />
  </AbsoluteFill>
);

const FigureAt: React.FC<{f: TunnelFigure; fz: number; proj: (x: number, y: number, z: number) => P; fogK: (z: number) => number; smoke: number}> = ({f, fz, proj, fogK, smoke}) => {
  const foot = proj(f.x, FLOOR, fz);
  const s = (FOC / fz) * 0.0095; // 180 units ≈ 1.7 m
  const k = fogK(fz);
  const lamp = f.lamp !== false;
  // in smoke a cap lamp scatters: a soft halo, and (seen from behind) a visible beam into the roadway
  const head = proj(f.x, FLOOR - 1.58, fz);
  const vp = proj(0, -0.2, 1e5);
  const sc = lamp && smoke > 0.15 ? clamp(smoke) * (1 - k) : 0;
  const ang = (Math.atan2(vp[1] - head[1], vp[0] - head[0]) * 180) / Math.PI;
  const id = `mb${Math.round(f.x * 100)}_${Math.round(f.z * 100)}`.replace(/-/g, 'n');
  return (
    <g>
      {sc > 0 ? <circle cx={head[0]} cy={head[1]} r={(FOC / fz) * (0.5 + 0.9 * smoke)} fill={`url(#${f.rescuer ? 'mhaloC' : 'mhalo'})`} opacity={0.55 + 0.35 * sc} /> : null}
      {sc > 0 && f.facing === 'away' ? <Beam id={id} x={head[0]} y={head[1]} angle={ang} len={Math.min(1100, (FOC / fz) * 6)} spread={9} color={f.rescuer ? COLD : '#ffcf8a'} o={0.42 * sc} /> : null}
      <MinerFront x={foot[0]} y={foot[1]} s={s} t={f.t} phase={f.phase} facing={f.facing} rescuer={f.rescuer} lamp={lamp} walk={f.walk !== false} fade={clamp(k * 0.8 + smoke * 0.1)} />
    </g>
  );
};

/** a miner seen from the front (lamp shining at the camera) or from behind, walking along the roadway */
export const MinerFront: React.FC<{x: number; y: number; s: number; t: number; phase?: number; facing: 'toward' | 'away'; rescuer?: boolean; lamp?: boolean; walk?: boolean; fade?: number; ink?: string}> = ({
  x,
  y,
  s,
  t,
  phase = 0,
  facing,
  rescuer = false,
  lamp = true,
  walk = true,
  fade = 0,
  ink = '#060607',
}) => {
  const p = t * 0.17 + phase;
  const st = walk ? Math.sin(p) : 0;
  const bob = walk ? Math.abs(Math.cos(p)) * 4 : 0;
  const col = mixColor(ink, '#14110e', fade);
  const rim = rescuer ? COLD : '#ffb85c';
  const lampCol = rescuer ? COLD : '#ffe6b0';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g opacity={0.28 * (1 - fade)} transform="scale(1.04) translate(0 2)">
        <path d={`M-34,${-150 - bob} Q0,${-160 - bob} 34,${-150 - bob} L24,${-80 - bob} L-24,${-80 - bob} Z`} fill={rim} />
        <circle cx={0} cy={-163 - bob} r={15} fill={rim} />
      </g>
      <g stroke={col} strokeLinecap="round" fill="none">
        <line x1={-11} y1={-88 - bob} x2={-12} y2={-4 - Math.max(0, st) * 12} strokeWidth={17} />
        <line x1={11} y1={-88 - bob} x2={12} y2={-4 - Math.max(0, -st) * 12} strokeWidth={17} />
        <line x1={-28} y1={-140 - bob} x2={-33 - st * 4} y2={-84 - bob + st * 8} strokeWidth={12} />
        <line x1={28} y1={-140 - bob} x2={33 + st * 4} y2={-84 - bob - st * 8} strokeWidth={12} />
      </g>
      <path d={`M-30,${-146 - bob} Q0,${-156 - bob} 30,${-146 - bob} L22,${-82 - bob} L-22,${-82 - bob} Z`} fill={col} />
      {rescuer && facing === 'away' ? <rect x={-17} y={-142 - bob} width={34} height={46} rx={8} fill={mixColor(col, '#3a3e44', 0.25)} /> : null}
      <circle cx={0} cy={-163 - bob} r={13} fill={col} />
      <path d={`M-17,${-163 - bob} Q0,${-190 - bob} 17,${-163 - bob} Z`} fill={col} />
      <rect x={-19} y={-166 - bob} width={38} height={4} rx={2} fill={col} />
      {rescuer && facing === 'toward' ? <rect x={-8} y={-160 - bob} width={16} height={14} rx={5} fill={mixColor(col, '#30343a', 0.3)} /> : null}
      {lamp && facing === 'toward' ? (
        <g>
          <defs>
            <radialGradient id={rescuer ? 'mlampC' : 'mlampA'}>
              <stop offset="0" stopColor={lampCol} stopOpacity={0.75} />
              <stop offset="0.25" stopColor={lampCol} stopOpacity={0.28} />
              <stop offset="1" stopColor={lampCol} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={-172 - bob} r={48} fill={`url(#${rescuer ? 'mlampC' : 'mlampA'})`} opacity={1 - fade} />
          <circle cx={0} cy={-172 - bob} r={4} fill="#ffffff" opacity={1 - fade * 0.6} />
        </g>
      ) : null}
    </g>
  );
};
