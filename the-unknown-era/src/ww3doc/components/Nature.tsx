/**
 * Illustrated outdoor environments: sky, clouds, layered mountains, hills, rivers, trees,
 * ocean, rain and a city skyline. Everything is procedural + deterministic, so every
 * chapter can get a different landscape from a different seed and palette.
 */
import React from 'react';
import {fbm, mixColor, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {INK} from './Props';

export type Mood = 'dawn' | 'day' | 'dusk' | 'storm' | 'night' | 'peace' | 'war';

export const SKY: Record<Mood, {top: string; mid: string; bot: string; sun?: string; haze: string; far: string; near: string; ground: string}> = {
  dawn: {top: '#2c3e78', mid: '#e8906a', bot: '#ffd8a0', sun: '#fff0c8', haze: '#f6b890', far: '#7a6a8f', near: '#3c4a5a', ground: '#4f6b3a'},
  day: {top: '#3a8ade', mid: '#8fc8f2', bot: '#d8f0ff', sun: '#fffbe8', haze: '#cfe8f8', far: '#7f9fbf', near: '#4f7a5a', ground: '#7fae52'},
  dusk: {top: '#1d2350', mid: '#7a3a6a', bot: '#ff8a4a', sun: '#ffd27a', haze: '#c86a6a', far: '#4a3a5a', near: '#2a2438', ground: '#3a3a2a'},
  storm: {top: '#1f2630', mid: '#3a4652', bot: '#5a6670', haze: '#6a7680', far: '#3a444e', near: '#262c34', ground: '#3a4232'},
  night: {top: '#050a1a', mid: '#0d1c3a', bot: '#1d3460', haze: '#1d3460', far: '#14223e', near: '#0a1426', ground: '#0e1a1a'},
  peace: {top: '#4a9ae8', mid: '#a8d8ff', bot: '#fff0c8', sun: '#fffbe0', haze: '#ffe8c0', far: '#8fb0d8', near: '#5f9a6a', ground: '#8fc25a'},
  war: {top: '#1a0e12', mid: '#5a1e1a', bot: '#c8502a', sun: '#ff9a4a', haze: '#8a3a2a', far: '#3a1e1e', near: '#1e1414', ground: '#2a2018'},
};

export const Sky: React.FC<{mood: Mood; sunX?: number; sunY?: number; id?: string}> = ({mood, sunX = 1400, sunY = 420, id = 'sky'}) => {
  const P = SKY[mood];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.top} />
          <stop offset="0.6" stopColor={P.mid} />
          <stop offset="1" stopColor={P.bot} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor={P.sun ?? '#fff'} stopOpacity={0.95} />
          <stop offset="0.25" stopColor={P.sun ?? '#fff'} stopOpacity={0.45} />
          <stop offset="1" stopColor={P.sun ?? '#fff'} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}-g)`} />
      {P.sun ? (
        <g>
          <circle cx={sunX} cy={sunY} r={360} fill={`url(#${id}-sun)`} />
          <circle cx={sunX} cy={sunY} r={46} fill={P.sun} />
        </g>
      ) : null}
    </svg>
  );
};

/** stylised cartoon clouds drifting at `speed` px/frame */
export const Clouds: React.FC<{t: number; seed?: number; n?: number; y0?: number; y1?: number; scale?: number; speed?: number; color?: string; shade?: string; opacity?: number}> = ({
  t,
  seed = 1,
  n = 7,
  y0 = 80,
  y1 = 420,
  scale = 1,
  speed = 0.4,
  color = '#ffffff',
  shade = '#c9d6e6',
  opacity = 1,
}) => {
  const r = rng(seed);
  const span = W + 900;
  return (
    <g opacity={opacity}>
      {Array.from({length: n}).map((_, i) => {
        const s = (0.6 + r() * 0.8) * scale;
        const x = ((r() * span + t * speed * (0.7 + r() * 0.6)) % span) - 450;
        const y = y0 + r() * (y1 - y0);
        const puffs = 4 + Math.floor(r() * 3);
        const pts = Array.from({length: puffs}).map((_, k) => [k * 70 - puffs * 35 + r() * 20, -r() * 50 - (k > 0 && k < puffs - 1 ? 30 : 0), 50 + r() * 36] as const);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            {pts.map(([px, py, pr], k) => (
              <circle key={`o${k}`} cx={px} cy={py} r={pr + 5} fill={INK} opacity={0.0} />
            ))}
            <rect x={-puffs * 40} y={-20} width={puffs * 80} height={46} rx={23} fill={shade} />
            {pts.map(([px, py, pr], k) => (
              <circle key={k} cx={px} cy={py + 6} r={pr} fill={shade} />
            ))}
            {pts.map(([px, py, pr], k) => (
              <circle key={`h${k}`} cx={px - 6} cy={py} r={pr * 0.92} fill={color} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** a mountain/hill ridgeline filled to the bottom of the frame */
export const Ridge: React.FC<{seed: number; base: number; amp: number; rough?: number; color: string; snow?: boolean; outline?: boolean; xOff?: number; width?: number}> = ({
  seed,
  base,
  amp,
  rough = 0.004,
  color,
  snow,
  outline = true,
  xOff = 0,
  width = W + 1200,
}) => {
  const step = 24;
  const pts: [number, number][] = [];
  for (let x = -600; x <= width; x += step) {
    const v = fbm((x + xOff) * rough, seed);
    const peak = Math.pow(Math.abs(fbm((x + xOff) * rough * 0.5, seed + 9)), 1.4);
    pts.push([x, base - (v * 0.5 + 0.5) * amp - peak * amp * 0.9]);
  }
  const d = `M -600 ${H + 400} ` + pts.map(([x, y]) => `L ${x} ${y.toFixed(1)}`).join(' ') + ` L ${width} ${H + 400} Z`;
  const snowD = snow
    ? pts
        .filter((p, i) => i > 0 && i < pts.length - 1 && p[1] < pts[i - 1][1] && p[1] < pts[i + 1][1] && p[1] < base - amp * 0.9)
        .map(([x, y]) => `M ${x - 34} ${y + 30} L ${x} ${y} L ${x + 34} ${y + 30} L ${x + 14} ${y + 22} L ${x} ${y + 34} L ${x - 14} ${y + 22} Z`)
        .join(' ')
    : '';
  return (
    <g>
      <path d={d} fill={color} stroke={outline ? INK : 'none'} strokeWidth={4} strokeLinejoin="round" />
      {snow ? <path d={snowD} fill="#f6f8fb" /> : null}
    </g>
  );
};

/** winding river from the horizon to the foreground, with flowing highlights */
export const River: React.FC<{t: number; horizon: number; color?: string; seed?: number; x0?: number; width?: number}> = ({t, horizon, color = '#5ab8f0', seed = 3, x0 = 960, width = 520}) => {
  const n = 40;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  const mid: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const y = horizon + (H + 100 - horizon) * Math.pow(f, 1.6);
    const wdt = 6 + width * Math.pow(f, 1.8);
    const cx = x0 + Math.sin(f * 5 + seed) * 220 * f + fbm(f * 3, seed) * 120 * f;
    left.push([cx - wdt / 2, y]);
    right.push([cx + wdt / 2, y]);
    mid.push([cx, y]);
  }
  const d = 'M ' + left.map((p) => p.join(' ')).join(' L ') + ' L ' + right.reverse().map((p) => p.join(' ')).join(' L ') + ' Z';
  const md = 'M ' + mid.map((p) => p.join(' ')).join(' L ');
  return (
    <g>
      <path d={d} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={md} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={5} strokeDasharray="18 46" strokeDashoffset={-t * 3} />
      <path d={md} fill="none" stroke="#ffffff" strokeOpacity={0.3} strokeWidth={3} strokeDasharray="8 70" strokeDashoffset={-t * 4.4} transform="translate(26 0)" />
    </g>
  );
};

export const Tree: React.FC<{x: number; y: number; s?: number; kind?: 'pine' | 'round'; color?: string; t?: number}> = ({x, y, s = 1, kind = 'pine', color = '#2f6b3a', t = 0}) => {
  const sway = Math.sin(t * 0.05 + x * 0.01) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-6} y={-30} width={12} height={30} fill="#5a3a24" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${sway} 0 -30)`}>
        {kind === 'pine' ? (
          <path d="M 0 -150 L 42 -70 L 24 -70 L 52 -28 L -52 -28 L -24 -70 L -42 -70 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        ) : (
          <g>
            <circle cx={0} cy={-80} r={50} fill={color} stroke={INK} strokeWidth={4} />
            <circle cx={-16} cy={-96} r={18} fill="#ffffff" opacity={0.15} />
          </g>
        )}
      </g>
    </g>
  );
};

export const TreeLine: React.FC<{seed: number; y: number; n?: number; s?: number; color?: string; t?: number; x0?: number; x1?: number}> = ({seed, y, n = 16, s = 1, color, t = 0, x0 = -100, x1 = W + 100}) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => (
        <Tree key={i} x={x0 + (i / n) * (x1 - x0) + r() * 60} y={y + r() * 20} s={s * (0.7 + r() * 0.5)} kind={r() < 0.6 ? 'pine' : 'round'} color={color ?? (r() < 0.5 ? '#2f6b3a' : '#3f8a4a')} t={t} />
      ))}
    </g>
  );
};

/** ocean with layered waves; horizon y */
export const Ocean: React.FC<{t: number; horizon: number; color?: string; deep?: string; calm?: number}> = ({t, horizon, color = '#2f7fc8', deep = '#0f3a6e', calm = 0}) => {
  const amp = 1 - calm * 0.7;
  const rows = 9;
  return (
    <g>
      <defs>
        <linearGradient id="ocean-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixColor(color, '#ffffff', 0.25)} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      <rect x={-300} y={horizon} width={W + 600} height={H - horizon + 300} fill="url(#ocean-g)" />
      {Array.from({length: rows}).map((_, i) => {
        const f = (i + 1) / rows;
        const y = horizon + Math.pow(f, 1.7) * (H - horizon + 60);
        const a = (4 + f * 22) * amp;
        const wl = 60 + f * 220;
        const off = (t * (0.6 + f * 2.2)) % wl;
        let d = `M ${-400 - off} ${y}`;
        for (let x = -400 - off; x < W + 400; x += wl) d += ` q ${wl / 4} ${-a} ${wl / 2} 0 t ${wl / 2} 0`;
        return <path key={i} d={d} fill="none" stroke="#ffffff" strokeOpacity={0.12 + f * 0.25} strokeWidth={2 + f * 4} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** rain streaks (overlay) */
export const Rain: React.FC<{t: number; n?: number; opacity?: number; angle?: number}> = ({t, n = 160, opacity = 0.5, angle = 12}) => {
  const r = rng(77);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g opacity={opacity} transform={`skewX(${-angle})`}>
        {Array.from({length: n}).map((_, i) => {
          const x = r() * (W + 400);
          const sp = 38 + r() * 30;
          const y = ((r() * H + t * sp) % (H + 200)) - 100;
          return <line key={i} x1={x} y1={y} x2={x} y2={y + 40 + r() * 30} stroke="#d8e6f2" strokeWidth={2} strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
};

/** city skyline row (buildings with lit windows) */
export const Skyline: React.FC<{seed: number; base: number; hMin?: number; hMax?: number; color?: string; lit?: number; t?: number; outline?: boolean; window?: string}> = ({
  seed,
  base,
  hMin = 120,
  hMax = 420,
  color = '#3a4a6a',
  lit = 0.5,
  t = 0,
  outline = true,
  window = '#ffd98a',
}) => {
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  let x = -300;
  let i = 0;
  while (x < W + 300) {
    const w = 70 + r() * 120;
    const h = hMin + r() * (hMax - hMin);
    const top = base - h;
    const roof = r();
    out.push(
      <g key={i}>
        <rect x={x} y={top} width={w} height={h + 400} fill={color} stroke={outline ? INK : 'none'} strokeWidth={4} />
        {roof < 0.25 ? <rect x={x + w * 0.3} y={top - 30} width={w * 0.4} height={30} fill={color} stroke={outline ? INK : 'none'} strokeWidth={4} /> : null}
        {roof > 0.85 ? <line x1={x + w / 2} y1={top} x2={x + w / 2} y2={top - 60} stroke={INK} strokeWidth={4} /> : null}
        {Array.from({length: Math.floor(h / 34)}).map((_, row) =>
          Array.from({length: Math.floor(w / 26)}).map((_, col) => {
            const on = r() < lit;
            const flick = on && r() < 0.05 ? (Math.floor(t / 20 + row) % 2 ? 1 : 0.4) : 1;
            return on ? <rect key={`${row}-${col}`} x={x + 10 + col * 26} y={top + 14 + row * 34} width={12} height={16} fill={window} opacity={0.85 * flick} /> : null;
          }),
        )}
      </g>,
    );
    x += w + 6 + r() * 20;
    i++;
  }
  return <g>{out}</g>;
};

/** soft atmospheric haze band at a height */
export const Haze: React.FC<{y: number; color: string; h?: number; opacity?: number}> = ({y, color, h = 260, opacity = 0.6}) => (
  <g>
    <defs>
      <linearGradient id={`haze${Math.round(y)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={0} />
        <stop offset="0.5" stopColor={color} stopOpacity={opacity} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={-400} y={y - h / 2} width={W + 800} height={h} fill={`url(#haze${Math.round(y)})`} />
  </g>
);
