import React, {useMemo} from 'react';
import {random} from 'remotion';
import {noise2D} from '@remotion/noise';

/**
 * Procedural futuristic skyline layer: buildings with lit-window patterns,
 * stepped crowns, antennas with aircraft lights, neon strips and holo ads.
 */
type Building = {x: number; w: number; h: number; pat: number; crown: number; antenna: boolean; neon: number; holo: boolean};

export const Skyline: React.FC<{
  id: string;
  seed: string;
  baseY: number;
  minH: number;
  maxH: number;
  x0?: number;
  x1?: number;
  minW?: number;
  maxW?: number;
  top?: string;
  bottom?: string;
  windowColor?: string;
  windowOpacity?: number;
  neonColors?: string[];
  neonChance?: number;
  t: number;
  edge?: string;
  /** emphasise a central gap (for a hero tower) */
  gap?: [number, number];
}> = ({
  id,
  seed,
  baseY,
  minH,
  maxH,
  x0 = -520,
  x1 = 1600,
  minW = 60,
  maxW = 170,
  top = '#162234',
  bottom = '#060a11',
  windowColor = '#ffd9a0',
  windowOpacity = 0.75,
  neonColors = ['#3fe3ff', '#ff2a6a', '#b96bff'],
  neonChance = 0.25,
  t,
  edge,
  gap,
}) => {
  const buildings = useMemo(() => {
    const out: Building[] = [];
    let x = x0;
    let i = 0;
    while (x < x1) {
      const r = (k: string) => random(`${seed}-${k}-${i}`);
      const w = minW + r('w') * (maxW - minW);
      const center = x + w / 2;
      const inGap = gap && center > gap[0] && center < gap[1];
      if (!inGap) {
        out.push({
          x,
          w,
          h: minH + Math.pow(r('h'), 1.4) * (maxH - minH),
          pat: Math.floor(r('p') * 3),
          crown: Math.floor(r('c') * 4),
          antenna: r('a') > 0.6,
          neon: r('n') < neonChance ? Math.floor(r('nc') * neonColors.length) : -1,
          holo: r('ho') > 0.88,
        });
      }
      x += w + r('g') * 18;
      i++;
    }
    return out;
  }, [seed, x0, x1, minW, maxW, minH, maxH, gap, neonChance, neonColors.length]);

  const flick = 0.85 + 0.15 * noise2D(seed + 'fl', t * 0.6, 0);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bld`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        {[0, 1, 2].map((p) => (
          <pattern key={p} id={`${id}-win${p}`} width={48} height={64} patternUnits="userSpaceOnUse">
            {new Array(12).fill(0).map((_, k) => {
              const cx = (k % 4) * 12 + 3;
              const cy = Math.floor(k / 4) * 21 + 4;
              const lit = random(`${id}-${p}-${k}`) > 0.55;
              return lit ? <rect key={k} x={cx} y={cy} width={6} height={11} fill={k % 5 === 0 ? '#9fe9ff' : windowColor} opacity={0.55 + random(`${id}-o${p}${k}`) * 0.45} /> : null;
            })}
          </pattern>
        ))}
      </defs>
      {buildings.map((b, i) => {
        const y = baseY - b.h;
        return (
          <g key={i}>
            <rect x={b.x} y={y} width={b.w} height={b.h + 600} fill={`url(#${id}-bld)`} />
            {b.crown === 1 ? <rect x={b.x + b.w * 0.2} y={y - 40} width={b.w * 0.6} height={42} fill={top} /> : null}
            {b.crown === 2 ? <polygon points={`${b.x},${y} ${b.x + b.w / 2},${y - 60} ${b.x + b.w},${y}`} fill={top} /> : null}
            {b.crown === 3 ? <rect x={b.x + b.w * 0.35} y={y - 90} width={b.w * 0.3} height={92} fill={top} /> : null}
            <rect x={b.x + 6} y={y + 14} width={b.w - 12} height={b.h - 20} fill={`url(#${id}-win${b.pat})`} opacity={windowOpacity * flick} />
            {edge ? <rect x={b.x} y={y} width={2} height={b.h} fill={edge} opacity={0.5} /> : null}
            {b.antenna ? (
              <g>
                <line x1={b.x + b.w / 2} y1={y} x2={b.x + b.w / 2} y2={y - 70 - (b.crown === 3 ? 90 : 0)} stroke={top} strokeWidth={3} />
                <circle cx={b.x + b.w / 2} cy={y - 72 - (b.crown === 3 ? 90 : 0)} r={4} fill="#ff2a3a" opacity={Math.sin(t * 4 + i) > 0.2 ? 1 : 0.15} />
              </g>
            ) : null}
            {b.neon >= 0 ? (
              <g>
                <rect x={b.x + b.w - 14} y={y + 30} width={6} height={Math.min(260, b.h * 0.5)} fill={neonColors[b.neon]} opacity={0.95} />
                <rect x={b.x + b.w - 24} y={y + 20} width={26} height={Math.min(280, b.h * 0.5) + 20} fill={neonColors[b.neon]} opacity={0.18} />
              </g>
            ) : null}
            {b.holo ? (
              <g opacity={0.55 + 0.3 * Math.sin(t * 3 + i)}>
                <rect x={b.x + 8} y={y + 60} width={b.w - 16} height={(b.w - 16) * 0.6} fill="#3fe3ff" opacity={0.18} stroke="#3fe3ff" strokeWidth={2} />
                <line x1={b.x + 16} y1={y + 80} x2={b.x + b.w - 30} y2={y + 80} stroke="#bff6ff" strokeWidth={3} />
                <line x1={b.x + 16} y1={y + 94} x2={b.x + b.w * 0.6} y2={y + 94} stroke="#bff6ff" strokeWidth={3} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** The AI "eye" shown on the giant surveillance screens. open: 0..1 */
export const AIEyeDisplay: React.FC<{id: string; w: number; h: number; open: number; t: number; color?: string; lookX?: number}> = ({id, w, h, open, t, color = '#ff2a3a', lookX = 0}) => {
  const cx = w / 2;
  const cy = h / 2;
  const ew = w * 0.42;
  const eh = h * 0.3 * open;
  const almond = `M ${cx - ew} ${cy} Q ${cx} ${cy - eh * 2} ${cx + ew} ${cy} Q ${cx} ${cy + eh * 2} ${cx - ew} ${cy} Z`;
  const ir = Math.min(w, h) * 0.2;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-bg`} cx="0.5" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#2a0408" />
          <stop offset="1" stopColor="#050102" />
        </radialGradient>
        <radialGradient id={`${id}-iris`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.18" stopColor="#ffd0d0" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="0.8" stopColor="#4a0008" />
          <stop offset="1" stopColor={color} />
        </radialGradient>
        <clipPath id={`${id}-almond`}>
          <path d={almond} />
        </clipPath>
        <pattern id={`${id}-grid`} width={24} height={24} patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={color} strokeOpacity={0.18} strokeWidth={1} />
        </pattern>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-bg)`} />
      <rect width={w} height={h} fill={`url(#${id}-grid)`} />
      <circle cx={cx} cy={cy} r={ir * 2.6} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="10 14" transform={`rotate(${t * 20} ${cx} ${cy})`} />
      <circle cx={cx} cy={cy} r={ir * 3.1} fill="none" stroke={color} strokeOpacity={0.2} strokeWidth={6} strokeDasharray="2 22" transform={`rotate(${-t * 12} ${cx} ${cy})`} />
      <path d={almond} fill="#120204" stroke={color} strokeWidth={4} />
      <g clipPath={`url(#${id}-almond)`}>
        <circle cx={cx + lookX * ew * 0.4} cy={cy} r={ir} fill={`url(#${id}-iris)`} />
        <circle cx={cx + lookX * ew * 0.4} cy={cy} r={ir * 0.34} fill="#050000" />
        {new Array(24).fill(0).map((_, i) => (
          <line
            key={i}
            x1={cx + lookX * ew * 0.4 + Math.cos((i / 24) * Math.PI * 2) * ir * 0.42}
            y1={cy + Math.sin((i / 24) * Math.PI * 2) * ir * 0.42}
            x2={cx + lookX * ew * 0.4 + Math.cos((i / 24) * Math.PI * 2) * ir * 0.95}
            y2={cy + Math.sin((i / 24) * Math.PI * 2) * ir * 0.95}
            stroke="#ffb0b0"
            strokeOpacity={0.35}
            strokeWidth={2}
          />
        ))}
        <circle cx={cx + lookX * ew * 0.4 + ir * 0.3} cy={cy - ir * 0.3} r={ir * 0.12} fill="#fff" opacity={0.8} />
      </g>
      {/* scanlines */}
      {new Array(Math.floor(h / 6)).fill(0).map((_, i) => (
        <rect key={i} x={0} y={i * 6} width={w} height={2} fill="#000" opacity={0.25} />
      ))}
      <rect x={0} y={((t * 160) % (h + 80)) - 40} width={w} height={40} fill={color} opacity={0.08} />
      <rect width={w} height={h} fill="none" stroke={color} strokeWidth={6} strokeOpacity={0.6} />
    </g>
  );
};

/** Flying vehicles / drones crossing a band of sky with light trails. */
export const Flyers: React.FC<{seed: string; count: number; y0: number; y1: number; t: number; scale?: number; speed?: number}> = ({seed, count, y0, y1, t, scale = 1, speed = 1}) => (
  <g>
    {new Array(count).fill(0).map((_, i) => {
      const r = (k: string) => random(`${seed}-${k}-${i}`);
      const dir = r('d') > 0.5 ? 1 : -1;
      const v = (80 + r('v') * 160) * speed;
      const span = 2400;
      const x = (((r('x') * span + t * v * dir) % span) + span) % span - 660;
      const y = y0 + r('y') * (y1 - y0);
      const s = scale * (0.5 + r('s') * 0.8);
      const drone = r('k') > 0.55;
      const blink = Math.sin(t * 9 + i * 2) > 0.3;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
          <line x1={-160} y1={0} x2={-10} y2={0} stroke={drone ? '#ff3b4a' : '#9fe9ff'} strokeWidth={3} strokeOpacity={0.35} />
          {drone ? (
            <g>
              <rect x={-14} y={-4} width={28} height={8} rx={4} fill="#0b0f16" />
              <line x1={-22} y1={-8} x2={22} y2={-8} stroke="#28313d" strokeWidth={3} />
              <circle cx={0} cy={4} r={4} fill="#ff2a3a" opacity={blink ? 1 : 0.3} />
            </g>
          ) : (
            <g>
              <path d="M -30 0 C -24 -12 20 -14 34 -2 C 26 6 -20 8 -30 0 Z" fill="#0c121b" />
              <rect x={20} y={-3} width={14} height={4} fill="#fff4d6" />
              <rect x={-30} y={-2} width={8} height={4} fill="#ff3b4a" />
            </g>
          )}
        </g>
      );
    })}
  </g>
);

/** Searchlight cone from a point (used by the surveillance eye). */
export const Beam: React.FC<{x: number; y: number; angle: number; length: number; width: number; color?: string; opacity?: number; id: string}> = ({x, y, angle, length, width, color = '#ff2a3a', opacity = 0.25, id}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={opacity} style={{mixBlendMode: 'screen'}}>
    <defs>
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.9" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <polygon points={`-12,0 12,0 ${width / 2},${length} ${-width / 2},${length}`} fill={`url(#${id}-beam)`} />
  </g>
);
