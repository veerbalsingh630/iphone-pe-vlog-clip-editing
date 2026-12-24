/**
 * AI visuals: the glowing AI "eye" core, a neural AI head, data streams and small HUD
 * widgets (bars, waveforms, scopes, node graphs) used on command-room screens.
 * All are SVG groups drawn around a centre, so they can sit on any screen or fill the frame.
 */
import React from 'react';
import {clamp, easeOut, mixColor, noise, prog, rng} from '../lib/math';

const TAU = Math.PI * 2;

const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const large = Math.abs(a1 - a0) % TAU > Math.PI ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

export type AICoreProps = {
  t: number;
  cx: number;
  cy: number;
  r: number;
  color?: string; // main glow
  alert?: number; // 0..1 blend to red
  look?: [number, number]; // pupil offset -1..1
  open?: number; // 0..1 boot-up
  dilate?: number;
  id?: string;
};

/** the ominous glowing AI eye with rotating instrument rings */
export const AICore: React.FC<AICoreProps> = ({t, cx, cy, r, color = '#46e2ff', alert = 0, look = [0, 0], open = 1, dilate = 0, id = 'core'}) => {
  const c = mixColor(color, '#ff3a3a', alert);
  const c2 = mixColor('#9af4ff', '#ffb0a0', alert);
  const o = easeOut(open);
  const rings = [
    {rr: 1.0, w: 3, dash: '2 10', sp: 0.06, op: 0.7},
    {rr: 0.93, w: 10, dash: `${r * 0.5} ${r * 0.18}`, sp: -0.25, op: 0.5},
    {rr: 0.84, w: 2, dash: '1 0', sp: 0, op: 0.45},
    {rr: 0.78, w: 18, dash: `${r * 0.08} ${r * 0.04}`, sp: 0.4, op: 0.35},
    {rr: 0.7, w: 3, dash: `${r * 1.2} ${r * 0.3}`, sp: -0.7, op: 0.8},
  ];
  const px = cx + look[0] * r * 0.16;
  const py = cy + look[1] * r * 0.16;
  const pupil = r * (0.13 + dilate * 0.08 + 0.01 * Math.sin(t * 0.2));
  const fibers = 64;
  const fr = rng(11);
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={c} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={c} stopOpacity={0.18} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-iris`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.25" stopColor={c2} />
          <stop offset="0.7" stopColor={c} />
          <stop offset="1" stopColor={mixColor(c, '#000', 0.7)} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.1} fill={`url(#${id}-halo)`} />
      {rings.map((g, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r * g.rr * (0.7 + 0.3 * o)}
          fill="none"
          stroke={c}
          strokeWidth={g.w}
          strokeDasharray={g.dash}
          strokeDashoffset={t * g.sp * r * 0.05}
          opacity={g.op}
        />
      ))}
      {/* segmented arcs with ticks */}
      {[0, 1, 2].map((k) => {
        const a0 = t * 0.012 * (k % 2 ? -1 : 1) + k * 2.1;
        return <path key={k} d={arcPath(cx, cy, r * (1.12 + k * 0.08), a0, a0 + 1.1 + k * 0.4)} fill="none" stroke={c2} strokeWidth={4} strokeLinecap="round" opacity={0.75} />;
      })}
      {Array.from({length: 72}).map((_, i) => {
        const a = (i / 72) * TAU + t * 0.004;
        const long = i % 6 === 0;
        const r0 = r * 1.32;
        const r1 = r * (long ? 1.42 : 1.37);
        return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={c} strokeWidth={long ? 3 : 1.5} opacity={0.6} />;
      })}
      {/* iris */}
      <circle cx={cx} cy={cy} r={r * 0.58} fill={`url(#${id}-iris)`} opacity={0.95} />
      {Array.from({length: fibers}).map((_, i) => {
        const a = (i / fibers) * TAU + fr() * 0.05;
        const r0 = r * (0.18 + fr() * 0.05);
        const r1 = r * (0.42 + fr() * 0.14 + 0.02 * Math.sin(t * 0.07 + i));
        return <line key={i} x1={px + Math.cos(a) * r0} y1={py + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={2} />;
      })}
      <circle cx={cx} cy={cy} r={r * 0.58} fill="none" stroke={c2} strokeWidth={3} opacity={0.9} />
      <circle cx={px} cy={py} r={pupil} fill="#02060c" />
      <circle cx={px} cy={py} r={pupil} fill="none" stroke={c} strokeWidth={3} />
      <circle cx={px - pupil * 0.45} cy={py - pupil * 0.5} r={pupil * 0.28} fill="#ffffff" opacity={0.85} />
      {/* scanning wedge */}
      <path d={`M ${cx} ${cy} L ${cx + Math.cos(t * 0.03) * r * 1.3} ${cy + Math.sin(t * 0.03) * r * 1.3} A ${r * 1.3} ${r * 1.3} 0 0 0 ${cx + Math.cos(t * 0.03 - 0.35) * r * 1.3} ${cy + Math.sin(t * 0.03 - 0.35) * r * 1.3} Z`} fill={c} opacity={0.08} />
    </g>
  );
};

/** points inside a head profile, used for the "neural AI head" */
const HEAD: [number, number][] = [
  [0.05, -1.0], [0.38, -0.95], [0.62, -0.78], [0.76, -0.52], [0.8, -0.25], [0.84, -0.05], [0.98, 0.14], [0.86, 0.22], [0.9, 0.36], [0.84, 0.42],
  [0.86, 0.55], [0.74, 0.66], [0.52, 0.72], [0.44, 0.9], [0.42, 1.08], [-0.42, 1.08], [-0.44, 0.7], [-0.62, 0.48], [-0.72, 0.2], [-0.76, -0.2],
  [-0.7, -0.55], [-0.5, -0.82], [-0.22, -0.98],
];
const inHead = (x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = HEAD.length - 1; i < HEAD.length; j = i++) {
    const [xi, yi] = HEAD[i];
    const [xj, yj] = HEAD[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const headNodes = (() => {
  const r = rng(42);
  const pts: [number, number][] = [];
  while (pts.length < 120) {
    const x = r() * 2 - 1;
    const y = r() * 2.1 - 1;
    if (inHead(x, y)) pts.push([x, y]);
  }
  HEAD.forEach((p) => pts.push(p));
  const links: [number, number][] = [];
  pts.forEach((p, i) => {
    const near = pts
      .map((q, j) => ({j, d: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2}))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    near.forEach((n) => (i < n.j ? links.push([i, n.j]) : null));
  });
  return {pts, links};
})();

/** neural-network profile head facing right, glowing (thumbnail + "AI thinks" shots) */
export const AIHead: React.FC<{t: number; cx: number; cy: number; s: number; color?: string; alert?: number; build?: number; facing?: 1 | -1}> = ({t, cx, cy, s, color = '#46e2ff', alert = 0, build = 1, facing = 1}) => {
  const c = mixColor(color, '#ff3a3a', alert);
  const {pts, links} = headNodes;
  const outline = 'M ' + HEAD.map(([x, y]) => `${(x * s * facing + cx).toFixed(1)} ${(y * s + cy).toFixed(1)}`).join(' L ') + ' Z';
  return (
    <g>
      <defs>
        <radialGradient id="aihead-g">
          <stop offset="0" stopColor={c} stopOpacity={0.35} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={s * 1.6} fill="url(#aihead-g)" />
      <path d={outline} fill={mixColor(c, '#000', 0.85)} fillOpacity={0.6} stroke={c} strokeWidth={4} strokeLinejoin="round" opacity={clamp(build * 2)} />
      {links.map(([a, b], i) => {
        const k = clamp(build * 1.4 - (i / links.length) * 0.6);
        if (k <= 0) return null;
        const [x1, y1] = pts[a];
        const [x2, y2] = pts[b];
        const pulse = 0.3 + 0.7 * Math.max(0, Math.sin(t * 0.12 + i * 0.7));
        return <line key={i} x1={x1 * s * facing + cx} y1={y1 * s + cy} x2={(x1 + (x2 - x1) * k) * s * facing + cx} y2={(y1 + (y2 - y1) * k) * s + cy} stroke={c} strokeWidth={1.6} opacity={0.25 + 0.4 * pulse} />;
      })}
      {pts.map(([x, y], i) => {
        const k = clamp(build * 1.5 - i / pts.length);
        if (k <= 0) return null;
        const fire = Math.max(0, Math.sin(t * 0.09 + i * 1.3)) ** 6;
        return <circle key={i} cx={x * s * facing + cx} cy={y * s + cy} r={(2.5 + fire * 5) * k} fill={fire > 0.5 ? '#ffffff' : c} opacity={0.9} />;
      })}
      {/* "eye" */}
      <circle cx={cx + 0.5 * s * facing} cy={cy - 0.18 * s} r={s * 0.07} fill="#ffffff" />
      <circle cx={cx + 0.5 * s * facing} cy={cy - 0.18 * s} r={s * 0.14} fill="none" stroke={c} strokeWidth={3} opacity={0.8} />
    </g>
  );
};

/** streams of data packets flowing toward (or away from) a point */
export const DataStreams: React.FC<{t: number; cx: number; cy: number; n?: number; color?: string; inward?: boolean; radius?: number; speed?: number; seed?: number; opacity?: number}> = ({
  t,
  cx,
  cy,
  n = 40,
  color = '#46e2ff',
  inward = true,
  radius = 1100,
  speed = 0.012,
  seed = 3,
  opacity = 0.9,
}) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = r() * TAU;
        const ph = (r() + t * speed * (0.6 + r() * 0.8)) % 1;
        const k = inward ? 1 - ph : ph;
        const d0 = radius * k;
        const d1 = radius * Math.max(0, k - (inward ? -0.06 : 0.06));
        const x0 = cx + Math.cos(a) * d0;
        const y0 = cy + Math.sin(a) * d0;
        const x1 = cx + Math.cos(a) * d1;
        const y1 = cy + Math.sin(a) * d1;
        const o = opacity * Math.sin(ph * Math.PI);
        return (
          <g key={i} opacity={o}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={2 + r() * 2} strokeLinecap="round" />
            <rect x={x0 - 3} y={y0 - 3} width={6} height={6} fill="#ffffff" />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// HUD widgets (drawn inside a box x,y,w,h)

export type Box = {x: number; y: number; w: number; h: number};

export const Panel: React.FC<Box & {color?: string; children?: React.ReactNode; fill?: string; opacity?: number}> = ({x, y, w, h, color = '#46e2ff', children, fill = 'rgba(4,16,28,0.75)', opacity = 1}) => (
  <g opacity={opacity}>
    <rect x={x} y={y} width={w} height={h} fill={fill} stroke={color} strokeOpacity={0.6} strokeWidth={2} />
    <path d={`M ${x} ${y + 18} L ${x} ${y} L ${x + 18} ${y} M ${x + w - 18} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - 18}`} stroke={color} strokeWidth={4} fill="none" />
    {children}
  </g>
);

export const Bars: React.FC<Box & {t: number; n?: number; color?: string; seed?: number; level?: number}> = ({x, y, w, h, t, n = 14, color = '#46e2ff', seed = 1, level = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const v = clamp((noise(t * 0.04 + i * 0.7, seed) * 0.5 + 0.5) * level);
      const bw = (w / n) * 0.65;
      return <rect key={i} x={x + (i * w) / n} y={y + h - v * h} width={bw} height={v * h} fill={color} opacity={0.55 + v * 0.45} />;
    })}
  </g>
);

export const Wave: React.FC<Box & {t: number; color?: string; seed?: number; amp?: number; freq?: number}> = ({x, y, w, h, t, color = '#46e2ff', seed = 2, amp = 1, freq = 1}) => {
  let d = '';
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const v = Math.sin(f * 18 * freq + t * 0.2) * 0.4 + noise(f * 6 + t * 0.05, seed) * 0.6;
    d += `${i ? 'L' : 'M'} ${(x + f * w).toFixed(1)} ${(y + h / 2 - v * amp * h * 0.45).toFixed(1)} `;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={2.5} />;
};

export const Scope: React.FC<{t: number; cx: number; cy: number; r: number; color?: string; blips?: number; seed?: number}> = ({t, cx, cy, r, color = '#5aff9a', blips = 5, seed = 4}) => {
  const a = t * 0.06;
  const rr = rng(seed);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="rgba(4,24,12,0.8)" stroke={color} strokeWidth={2} />
      {[0.33, 0.66].map((k) => (
        <circle key={k} cx={cx} cy={cy} r={r * k} fill="none" stroke={color} strokeOpacity={0.4} />
      ))}
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={color} strokeOpacity={0.3} />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={color} strokeOpacity={0.3} />
      <path d={`M ${cx} ${cy} L ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} A ${r} ${r} 0 0 0 ${cx + Math.cos(a - 0.6) * r} ${cy + Math.sin(a - 0.6) * r} Z`} fill={color} opacity={0.3} />
      {Array.from({length: blips}).map((_, i) => {
        const ba = rr() * TAU;
        const br = (0.2 + rr() * 0.75) * r;
        const since = ((a - ba) % TAU + TAU) % TAU;
        const o = Math.max(0, 1 - since / 3);
        return <circle key={i} cx={cx + Math.cos(ba) * br} cy={cy + Math.sin(ba) * br} r={4} fill={color} opacity={o} />;
      })}
    </g>
  );
};

/** tiny abstract text-like rows (never readable words) */
export const GlyphRows: React.FC<Box & {t: number; color?: string; seed?: number; rows?: number}> = ({x, y, w, h, t, color = '#46e2ff', seed = 9, rows = 8}) => {
  const r = rng(seed);
  const scroll = Math.floor(t / 6);
  return (
    <g>
      {Array.from({length: rows}).map((_, i) => {
        const rr = rng(seed + ((i + scroll) % 40) * 31);
        let cx = x;
        const segs: React.ReactNode[] = [];
        let k = 0;
        while (cx < x + w - 20) {
          const sw = 10 + rr() * 50;
          segs.push(<rect key={k++} x={cx} y={y + (i * h) / rows} width={Math.min(sw, x + w - cx)} height={(h / rows) * 0.42} fill={color} opacity={0.25 + rr() * 0.5} />);
          cx += sw + 8;
        }
        r();
        return <g key={i}>{segs}</g>;
      })}
    </g>
  );
};

/** a node graph whose links light up (pattern recognition) */
export const NodeGraph: React.FC<Box & {t: number; n?: number; p?: number; color?: string; hot?: string; seed?: number}> = ({x, y, w, h, t, n = 26, p = 1, color = '#46e2ff', hot = '#ffcf5a', seed = 5}) => {
  const r = rng(seed);
  const pts = Array.from({length: n}).map(() => [x + 20 + r() * (w - 40), y + 20 + r() * (h - 40)] as [number, number]);
  const links: [number, number][] = [];
  pts.forEach((a, i) => {
    pts
      .map((b, j) => ({j, d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2}))
      .filter((o) => o.j > i)
      .sort((u, v) => u.d - v.d)
      .slice(0, 2)
      .forEach((o) => links.push([i, o.j]));
  });
  return (
    <g>
      {links.map(([a, b], i) => {
        const k = clamp(p * 1.3 - (i / links.length) * 0.3);
        const hotK = (i * 7) % 5 === 0 ? clamp(p * 2 - 1) : 0;
        return (
          <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[a][0] + (pts[b][0] - pts[a][0]) * k} y2={pts[a][1] + (pts[b][1] - pts[a][1]) * k} stroke={hotK > 0 ? hot : color} strokeWidth={hotK > 0 ? 3 : 1.5} opacity={0.35 + hotK * 0.6} />
        );
      })}
      {pts.map(([px, py], i) => {
        const pop = easeOut(prog(p, (i / n) * 0.5, (i / n) * 0.5 + 0.2));
        return <circle key={i} cx={px} cy={py} r={(4 + (i % 4 === 0 ? 3 : 0)) * pop + Math.sin(t * 0.1 + i) * 0.6} fill={i % 5 === 0 ? hot : color} />;
      })}
    </g>
  );
};
