import React from 'react';
import {random} from 'remotion';
import {project} from '../../lib/shapes';

/**
 * One-point-perspective server corridor ("massive computing infrastructure").
 * zc = camera position along the corridor; increasing it dollies forward.
 */
export const DataCenter: React.FC<{id: string; t: number; zc: number; vpX?: number; vpY?: number; accent?: string}> = ({id, t, zc, vpX = 540, vpY = 860, accent = '#3fe3ff'}) => {
  const f = 560;
  const SEG = 1.25;
  // World units are metres; f is the focal length in px (half-aisle 1.2 m ≈ 670 px at 1 m).
  const X = 1.2;
  const TOP = -1.45;
  const FLOOR = 1.3;
  const base = Math.floor(zc / SEG);
  const frac = zc - base * SEG;
  const racks: React.ReactNode[] = [];
  for (let i = 46; i >= 0; i--) {
    const z0 = i * SEG - frac + 0.35;
    const z1 = z0 + SEG * 0.92;
    if (z0 <= 0.2) continue;
    const idx = i + base;
    for (const side of [-1, 1]) {
      const sx = side * X;
      const a = project(sx, TOP, z0, vpX, vpY, f);
      const b = project(sx, TOP, z1, vpX, vpY, f);
      const c = project(sx, FLOOR, z1, vpX, vpY, f);
      const d = project(sx, FLOOR, z0, vpX, vpY, f);
      const fog = Math.min(1, z0 / 40);
      const leds: React.ReactNode[] = [];
      if (z0 < 30) {
        for (let r = 0; r < 9; r++) {
          for (let u = 0; u < 3; u++) {
            const k = `${idx}-${side}-${r}-${u}`;
            const on = random('on' + k) > 0.3 && Math.sin(t * (2 + random('sp' + k) * 7) + random('ph' + k) * 6) > -0.5;
            if (!on) continue;
            const zz = z0 + (u + 0.5) * (SEG * 0.92 / 3);
            const yy = TOP + 0.16 + r * ((FLOOR - TOP - 0.32) / 8);
            const p = project(sx * 0.985, yy, zz, vpX, vpY, f);
            const col = random('c' + k) > 0.86 ? (random('cc' + k) > 0.5 ? '#ff3b4a' : '#ffb347') : accent;
            const sz = Math.max(1.2, p.s * 0.03);
            leds.push(<rect key={k} x={p.x - sz / 2} y={p.y - sz * 0.3} width={sz} height={sz * 0.6} fill={col} opacity={0.95 * (1 - fog * 0.6)} />);
          }
        }
      }
      racks.push(
        <g key={`${i}-${side}`}>
          <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill={i % 2 ? '#0b121c' : '#0e1622'} stroke="#1f2b3a" strokeWidth={Math.max(0.5, a.s * 0.006)} />
          <line x1={(a.x + b.x) / 2} y1={(a.y + b.y) / 2} x2={(c.x + d.x) / 2} y2={(c.y + d.y) / 2} stroke="#060a10" strokeWidth={Math.max(0.5, a.s * 0.01)} />
          {leds}
          <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill="#0a3448" opacity={fog * 0.85} />
        </g>,
      );
    }
  }
  // ceiling light panels
  const lights: React.ReactNode[] = [];
  for (let i = 40; i >= 0; i--) {
    const z0 = i * SEG * 2 - ((zc % (SEG * 2)) + SEG * 2) % (SEG * 2) + 0.5;
    if (z0 <= 0.3) continue;
    const z1 = z0 + SEG * 0.8;
    const a = project(-0.3, TOP - 0.06, z0, vpX, vpY, f);
    const b = project(0.3, TOP - 0.06, z0, vpX, vpY, f);
    const c = project(0.3, TOP - 0.06, z1, vpX, vpY, f);
    const d = project(-0.3, TOP - 0.06, z1, vpX, vpY, f);
    lights.push(<polygon key={i} points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill="#dff8ff" opacity={0.85} />);
    const fa = project(-0.3, FLOOR, z0, vpX, vpY, f);
    const fb = project(0.3, FLOOR, z0, vpX, vpY, f);
    const fc = project(0.3, FLOOR, z1, vpX, vpY, f);
    const fd = project(-0.3, FLOOR, z1, vpX, vpY, f);
    lights.push(<polygon key={'r' + i} points={`${fa.x},${fa.y} ${fb.x},${fb.y} ${fc.x},${fc.y} ${fd.x},${fd.y}`} fill="#8feaff" opacity={0.18} />);
  }
  const floorLines: React.ReactNode[] = [];
  for (let k = -3; k <= 3; k++) {
    const p0 = project(k * 0.38, FLOOR, 0.4, vpX, vpY, f);
    const p1 = project(k * 0.38, FLOOR, 60, vpX, vpY, f);
    floorLines.push(<line key={'l' + k} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#1d3b4f" strokeWidth={2} />);
  }
  for (let i = 0; i < 40; i++) {
    const z = i * SEG - (zc % SEG) + 0.4;
    if (z <= 0.3) continue;
    const p0 = project(-X, FLOOR, z, vpX, vpY, f);
    const p1 = project(X, FLOOR, z, vpX, vpY, f);
    floorLines.push(<line key={'z' + i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#1d3b4f" strokeWidth={Math.max(0.5, p0.s * 0.005)} />);
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-vp`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#bff6ff" stopOpacity="0.95" />
          <stop offset="0.25" stopColor={accent} stopOpacity="0.45" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2a3a" />
          <stop offset="1" stopColor="#03070b" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-600} width={2400} height={3200} fill="#04070c" />
      <polygon points={`${-600},${2600} ${1680},${2600} ${vpX},${vpY}`} fill={`url(#${id}-floor)`} />
      {floorLines}
      {lights}
      <circle cx={vpX} cy={vpY} r={520} fill={`url(#${id}-vp)`} />
      {racks}
      {/* cable trays */}
      {[-1, 1].map((side) => {
        const a = project(side * 0.9, TOP - 0.12, 0.5, vpX, vpY, f);
        const b = project(side * 1.1, TOP - 0.12, 0.5, vpX, vpY, f);
        const c = project(side * 1.1, TOP - 0.12, 60, vpX, vpY, f);
        const d = project(side * 0.9, TOP - 0.12, 60, vpX, vpY, f);
        return <polygon key={side} points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill="#1a2533" />;
      })}
    </g>
  );
};
