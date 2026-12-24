import React, {useMemo} from 'react';
import {random} from 'remotion';
import {rajdhani} from '../../lib/fonts';

/**
 * Self-routing chip blueprint ("machines designing new technology").
 * Drawn in a 1080 x 1080 board; progress 0..1 builds the layout.
 */
export const ChipBlueprint: React.FC<{id: string; progress: number; t: number; color?: string}> = ({id, progress, t, color = '#3fe3ff'}) => {
  const traces = useMemo(() => {
    const out: {d: string; len: number; start: number}[] = [];
    for (let i = 0; i < 64; i++) {
      const side = i % 4;
      const k = Math.floor(i / 4);
      const off = 300 + k * 30;
      let pts: [number, number][];
      const jog = 40 + random(`${id}-j-${i}`) * 120;
      if (side === 0) pts = [[off, 330], [off, 330 - jog], [off + (random(`${id}-x-${i}`) - 0.5) * 120, 330 - jog - 40], [off, 60]];
      else if (side === 1) pts = [[750, off], [750 + jog, off], [750 + jog + 40, off + (random(`${id}-x-${i}`) - 0.5) * 120], [1020, off]];
      else if (side === 2) pts = [[off, 750], [off, 750 + jog], [off + (random(`${id}-x-${i}`) - 0.5) * 120, 750 + jog + 40], [off, 1020]];
      else pts = [[330, off], [330 - jog, off], [330 - jog - 40, off + (random(`${id}-x-${i}`) - 0.5) * 120], [60, off]];
      const manhattan: [number, number][] = [pts[0]];
      for (let p = 1; p < pts.length; p++) {
        const [px, py] = manhattan[manhattan.length - 1];
        const [nx, ny] = pts[p];
        manhattan.push(side % 2 === 0 ? [px, ny] : [nx, py]);
        manhattan.push([nx, ny]);
      }
      let len = 0;
      for (let p = 1; p < manhattan.length; p++) len += Math.abs(manhattan[p][0] - manhattan[p - 1][0]) + Math.abs(manhattan[p][1] - manhattan[p - 1][1]);
      out.push({d: manhattan.map((p, n) => `${n ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' '), len, start: random(`${id}-s-${i}`) * 0.55});
    }
    return out;
  }, [id]);
  const blocks = [
    {x: 360, y: 360, w: 160, h: 160, label: 'CORE A', at: 0.05},
    {x: 560, y: 360, w: 160, h: 160, label: 'CORE B', at: 0.12},
    {x: 360, y: 560, w: 160, h: 160, label: 'MEM', at: 0.2},
    {x: 560, y: 560, w: 160, h: 160, label: 'NPU', at: 0.28},
  ];
  return (
    <g>
      <defs>
        <pattern id={`${id}-grid`} width={30} height={30} patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke={color} strokeOpacity={0.12} strokeWidth={1} />
        </pattern>
        <pattern id={`${id}-cells`} width={16} height={16} patternUnits="userSpaceOnUse">
          <rect x={2} y={2} width={12} height={12} fill={color} opacity={0.35} />
        </pattern>
      </defs>
      <rect x={-200} y={-200} width={1480} height={1480} fill="#04121c" />
      <rect x={-200} y={-200} width={1480} height={1480} fill={`url(#${id}-grid)`} />
      {traces.map((tr, i) => {
        const p = Math.max(0, Math.min(1, (progress - tr.start) / 0.45));
        if (p <= 0) return null;
        return (
          <g key={i}>
            <path d={tr.d} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={7} strokeDasharray={tr.len} strokeDashoffset={tr.len * (1 - p)} />
            <path d={tr.d} fill="none" stroke={p < 1 ? '#ffffff' : color} strokeWidth={2.5} strokeDasharray={tr.len} strokeDashoffset={tr.len * (1 - p)} />
          </g>
        );
      })}
      {/* package */}
      <rect x={330} y={330} width={420} height={420} rx={12} fill="#071a26" stroke={color} strokeWidth={4} opacity={Math.min(1, progress * 6)} />
      {new Array(15).fill(0).map((_, i) => (
        <g key={i} opacity={Math.min(1, progress * 5)}>
          <rect x={348 + i * 26} y={316} width={10} height={14} fill={color} />
          <rect x={348 + i * 26} y={750} width={10} height={14} fill={color} />
          <rect x={316} y={348 + i * 26} width={14} height={10} fill={color} />
          <rect x={750} y={348 + i * 26} width={14} height={10} fill={color} />
        </g>
      ))}
      {blocks.map((b, i) => {
        const o = Math.max(0, Math.min(1, (progress - b.at) / 0.12));
        return (
          <g key={i} opacity={o}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${id}-cells)`} stroke={color} strokeWidth={2} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={color} opacity={0.12 + 0.1 * Math.sin(t * 6 + i)} />
            <text x={b.x + 10} y={b.y + 26} fill="#dffaff" fontFamily={rajdhani} fontWeight={700} fontSize={22} letterSpacing={2}>
              {b.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/**
 * Wall of monitors showing intelligence evolving faster and faster.
 * danger 0..1 turns screens from cyan to red.
 */
export const MonitorWall: React.FC<{id: string; t: number; danger: number; cols?: number; rows?: number; x?: number; y?: number; w?: number; h?: number}> = ({
  id,
  t,
  danger,
  cols = 3,
  rows = 4,
  x = -120,
  y = 180,
  w = 1320,
  h = 1500,
}) => {
  const cw = w / cols;
  const ch = h / rows;
  const screens: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const sx = x + c * cw + 10;
      const sy = y + r * ch + 10;
      const sw = cw - 20;
      const sh = ch - 20;
      const red = random(`${id}-red-${i}`) < danger;
      const col = red ? '#ff2a3a' : '#3fe3ff';
      const kind = i % 4;
      let content: React.ReactNode = null;
      if (kind === 0) {
        // accelerating curve
        const k = 1 + t * 1.6 + danger * 3;
        const pts = new Array(40).fill(0).map((_, n) => {
          const u = n / 39;
          return `${sx + 30 + u * (sw - 60)},${sy + sh - 40 - Math.min(sh - 80, (Math.exp(u * k) - 1) / (Math.exp(k) - 1) * (sh - 80) * (1 + danger))}`;
        });
        content = (
          <g>
            <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={4} />
            <line x1={sx + 30} y1={sy + sh - 40} x2={sx + sw - 30} y2={sy + sh - 40} stroke={col} strokeOpacity={0.4} strokeWidth={2} />
          </g>
        );
      } else if (kind === 1) {
        // scrolling machine code
        content = (
          <g>
            {new Array(9).fill(0).map((_, n) => {
              const line = Math.floor(t * 9) + n;
              const len = 0.3 + random(`${id}-code-${i}-${line}`) * 0.6;
              return <rect key={n} x={sx + 24 + (random(`${id}-ind-${line}`) > 0.6 ? 30 : 0)} y={sy + 24 + n * ((sh - 40) / 9)} width={(sw - 80) * len} height={8} fill={col} opacity={0.55} />;
            })}
          </g>
        );
      } else if (kind === 2) {
        // generation counter
        const gen = Math.floor(1000 + t * 900 + danger * 40000 + i * 77);
        content = (
          <g>
            <text x={sx + sw / 2} y={sy + sh / 2 - 6} fill={col} fontFamily={rajdhani} fontWeight={700} fontSize={26} textAnchor="middle" letterSpacing={3}>
              MODEL ITERATION
            </text>
            <text x={sx + sw / 2} y={sy + sh / 2 + 52} fill="#ffffff" fontFamily={rajdhani} fontWeight={700} fontSize={64} textAnchor="middle">
              {gen.toLocaleString('en-US')}
            </text>
          </g>
        );
      } else {
        // waveform
        const pts = new Array(60).fill(0).map((_, n) => {
          const u = n / 59;
          const a = Math.sin(u * 30 + t * 12 + i) * Math.sin(u * 7 + t * 3) * (sh * 0.3) * (0.4 + danger);
          return `${sx + 20 + u * (sw - 40)},${sy + sh / 2 + a}`;
        });
        content = <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={3} />;
      }
      const flick = red ? 0.75 + 0.25 * Math.sin(t * 30 + i) : 1;
      screens.push(
        <g key={i} opacity={flick}>
          <rect x={sx - 8} y={sy - 8} width={sw + 16} height={sh + 16} rx={10} fill="#05070b" />
          <rect x={sx} y={sy} width={sw} height={sh} fill={red ? '#1a0306' : '#03121b'} />
          <rect x={sx} y={sy} width={sw} height={sh} fill={col} opacity={0.06} />
          {content}
          {new Array(Math.floor(sh / 8)).fill(0).map((_, n) => (
            <rect key={n} x={sx} y={sy + n * 8} width={sw} height={2} fill="#000" opacity={0.3} />
          ))}
        </g>,
      );
    }
  }
  return <g>{screens}</g>;
};
