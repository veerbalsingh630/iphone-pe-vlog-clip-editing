/**
 * Motion-graphic building blocks for the AI-supremacy film: name tags, counters, documents and stamps,
 * charts, calendars. Everything animates; nothing is a still card. No real logos are drawn.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK} from '../../ww3doc/components/Props';
import {backOut, clamp, easeInOut, easeOut, expoOut, mixColor, noise, prog} from '../../ww3doc/lib/math';

export const NV = '#76d64a';
export const BLUE = '#46b8ff';
export const GOLD = '#ffcf5a';
export const RED = '#ff4a3a';
export const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';

/** lower-third name tag for a person's first appearance */
export const NameTag: React.FC<{t: number; name: string; role: string; x?: number; y?: number; accent?: string; d?: number}> = ({t, name, role, x = 120, y = 820, accent = GOLD, d = 9999}) => {
  const a = expoOut(prog(t, 6, 22));
  const o = Math.min(a, 1 - prog(t, d - 12, d));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `translateX(${(1 - a) * -40}px)`}}>
        <div style={{display: 'flex', alignItems: 'stretch'}}>
          <div style={{width: 8, background: accent, boxShadow: `0 0 16px ${accent}`}} />
          <div style={{padding: '10px 22px', background: 'linear-gradient(90deg, rgba(6,9,16,0.85), rgba(6,9,16,0.25))'}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, letterSpacing: 3, color: '#fff', textShadow: '0 3px 16px #000'}}>{name}</div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: accent, marginTop: 4, clipPath: `inset(0 ${(1 - easeOut(prog(t, 14, 34))) * 100}% 0 0)`}}>{role}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** big animated number (money, days, years) */
export const Counter: React.FC<{t: number; from: number; to: number; a: number; b: number; x: number; y: number; size?: number; color?: string; prefix?: string; suffix?: string; decimals?: number; anchor?: 'start' | 'middle' | 'end'; glow?: string}> = ({
  t,
  from,
  to,
  a,
  b,
  x,
  y,
  size = 120,
  color = '#fff',
  prefix = '',
  suffix = '',
  decimals = 0,
  anchor = 'middle',
  glow,
}) => {
  const k = easeInOut(prog(t, a, b));
  const v = from + (to - from) * k;
  const pop = 1 + 0.08 * Math.max(0, 1 - Math.abs(t - b) / 8);
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size * pop} fill={color} style={glow ? {filter: `drop-shadow(0 0 18px ${glow})`} : undefined} opacity={easeOut(prog(t, a - 8, a + 4))}>
      {prefix}
      {v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}
      {suffix}
    </text>
  );
};

/** a sheet of paper (seen flat), with optional heading, ruled lines and a stamp */
export const Doc: React.FC<{x: number; y: number; w: number; h: number; t: number; title?: string; sub?: string; lines?: number; stamp?: string; stampAt?: number; stampColor?: string; rot?: number; write?: number; seal?: boolean}> = ({
  x,
  y,
  w,
  h,
  t,
  title,
  sub,
  lines = 9,
  stamp,
  stampAt = 0,
  stampColor = RED,
  rot = 0,
  write = 1,
  seal,
}) => {
  const sk = stamp ? prog(t, stampAt, stampAt + 6) : 0;
  const sc = sk > 0 ? 1 + 1.4 * (1 - backOut(sk)) : 0;
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x + 10} y={y + 14} width={w} height={h} fill="#000" opacity={0.35} />
      <rect x={x} y={y} width={w} height={h} fill="#f6f2e8" stroke={INK} strokeWidth={4} />
      {seal ? <circle cx={x + w / 2} cy={y + h * 0.13} r={w * 0.07} fill="none" stroke="#8a7a4a" strokeWidth={4} /> : null}
      {title ? (
        <text x={x + w / 2} y={y + h * (seal ? 0.27 : 0.14)} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.065} fill="#1a1a22" letterSpacing={2}>
          {title}
        </text>
      ) : null}
      {sub ? (
        <text x={x + w / 2} y={y + h * (seal ? 0.33 : 0.2)} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={w * 0.04} fill="#5a5a66" letterSpacing={2}>
          {sub}
        </text>
      ) : null}
      {Array.from({length: lines}).map((_, i) => {
        const ly = y + h * (0.4 + (i / lines) * 0.5);
        const lw = (w * 0.8 - (i % 3) * w * 0.08) * clamp(write * lines - i);
        return <rect key={i} x={x + w * 0.1} y={ly} width={Math.max(0, lw)} height={h * 0.012} fill="#8a8a96" opacity={0.7} />;
      })}
      {stamp && sk > 0 ? (
        <g transform={`translate(${x + w / 2} ${y + h * 0.62}) rotate(-14) scale(${sc})`} opacity={Math.min(1, sk * 2) * 0.92}>
          <rect x={-w * 0.4} y={-w * 0.1} width={w * 0.8} height={w * 0.2} rx={8} fill="none" stroke={stampColor} strokeWidth={8} />
          <text x={0} y={w * 0.045} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.11} fill={stampColor} letterSpacing={3}>
            {stamp}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** line chart that draws itself; values 0..1, optional crash colour after an index */
export const StockChart: React.FC<{t: number; x: number; y: number; w: number; h: number; values: number[]; p: number; color?: string; crashFrom?: number; grid?: boolean; area?: boolean}> = ({
  t,
  x,
  y,
  w,
  h,
  values,
  p,
  color = NV,
  crashFrom,
  grid = true,
  area = true,
}) => {
  const n = values.length - 1;
  const upto = p * n;
  const pts: [number, number][] = [];
  for (let i = 0; i <= Math.floor(upto); i++) pts.push([x + (i / n) * w, y + h - values[i] * h]);
  const fi = Math.floor(upto);
  if (fi < n) {
    const f = upto - fi;
    pts.push([x + (upto / n) * w, y + h - (values[fi] + (values[fi + 1] - values[fi]) * f) * h]);
  }
  const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  const tip = pts[pts.length - 1];
  const crashed = crashFrom !== undefined && upto > crashFrom;
  const c = crashed ? RED : color;
  return (
    <g>
      {grid
        ? Array.from({length: 6}).map((_, i) => (
            <line key={i} x1={x} x2={x + w} y1={y + (i / 5) * h} y2={y + (i / 5) * h} stroke="#ffffff" strokeOpacity={0.08} strokeWidth={2} />
          ))
        : null}
      {area && pts.length > 1 ? <path d={`${d} L ${tip[0]} ${y + h} L ${x} ${y + h} Z`} fill={c} opacity={0.12} /> : null}
      <path d={d} fill="none" stroke={c} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${c})`}} />
      {tip ? <circle cx={tip[0]} cy={tip[1]} r={12 + 3 * Math.sin(t * 0.3)} fill={c} /> : null}
    </g>
  );
};

/** wall/desk calendar page flipping from one date to another */
export const CalendarFlip: React.FC<{t: number; x: number; y: number; s?: number; month: string; from: number; to: number; a: number; b: number; color?: string}> = ({t, x, y, s = 1, month, from, to, a, b, color = RED}) => {
  const k = prog(t, a, b);
  const day = Math.round(from + (to - from) * k);
  const flipping = k > 0 && k < 1;
  const ph = (t * 0.5) % 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-150} y={-170} width={300} height={340} rx={18} fill="#f6f2e8" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-170} width={300} height={90} rx={18} fill={color} stroke={INK} strokeWidth={8} />
      <text x={0} y={-108} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#fff" letterSpacing={6}>
        {month}
      </text>
      <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill="#1a1a22">
        {day}
      </text>
      {flipping ? <path d={`M -140 -70 L 140 -70 L ${140 - ph * 30} ${-70 + 230 * (1 - ph)} L ${-140 + ph * 30} ${-70 + 230 * (1 - ph)} Z`} fill="#e8e2d2" stroke={INK} strokeWidth={5} opacity={0.9} /> : null}
      {[-90, -30, 30, 90].map((rx) => (
        <rect key={rx} x={rx - 8} y={-190} width={16} height={44} rx={8} fill="#3a3a44" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

/** pie with one highlighted slice growing to `share` */
export const Pie: React.FC<{cx: number; cy: number; r: number; share: number; color: string; base?: string; label?: string}> = ({cx, cy, r, share, color, base = '#2a3442', label}) => {
  const a = share * Math.PI * 2;
  const x2 = cx + r * Math.sin(a);
  const y2 = cy - r * Math.cos(a);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={base} stroke={INK} strokeWidth={6} />
      {share > 0.001 ? <path d={`M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z`} fill={color} stroke={INK} strokeWidth={6} /> : null}
      {label ? (
        <text x={cx} y={cy + r + 70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff">
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** a short bold label on a pill (used sparingly, max 3 words) */
export const Pill: React.FC<{x: number; y: number; text: string; color?: string; k?: number; size?: number; dark?: boolean}> = ({x, y, text, color = GOLD, k = 1, size = 30, dark}) => {
  const w = text.length * size * 0.68 + size * 1.4;
  const s = backOut(clamp(k));
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(k * 2)}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={size * 0.85} fill={dark ? 'rgba(6,9,16,0.85)' : color} stroke={dark ? color : INK} strokeWidth={4} />
      <text x={0} y={size * 0.32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} letterSpacing={2} fill={dark ? color : '#14141a'}>
        {text}
      </text>
    </g>
  );
};

/** dollar coins / bills streaming along a path between two points */
export const MoneyFlow: React.FC<{t: number; from: [number, number]; to: [number, number]; n?: number; color?: string; speed?: number; lift?: number; k?: number}> = ({t, from, to, n = 12, color = GOLD, speed = 0.012, lift = 120, k = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const u = (t * speed + i / n) % 1;
      const x = from[0] + (to[0] - from[0]) * u;
      const y = from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * lift;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${Math.sin(u * Math.PI) * k})`}>
          <ellipse rx={22} ry={22 * Math.abs(Math.cos(t * 0.2 + i))} fill={color} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

/** red tape strips, cut by scissors at k */
export const RedTape: React.FC<{t: number; x: number; y: number; w: number; k: number}> = ({t, x, y, w, k}) => {
  const cut = easeOut(k);
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const yy = y + i * 70;
        const sag = 30 + i * 6;
        return (
          <g key={i}>
            <path d={`M ${x} ${yy} Q ${x + w * 0.25} ${yy + sag + cut * 180} ${x + w * 0.48 - cut * 40} ${yy + cut * 260}`} stroke={RED} strokeWidth={22} fill="none" />
            <path d={`M ${x + w} ${yy} Q ${x + w * 0.75} ${yy + sag + cut * 180} ${x + w * 0.52 + cut * 40} ${yy + cut * 260}`} stroke={RED} strokeWidth={22} fill="none" />
          </g>
        );
      })}
      <g transform={`translate(${x + w * 0.5} ${y + 70}) rotate(${-30 + 50 * Math.abs(Math.sin(t * 0.5)) * (1 - cut)})`}>
        <ellipse cx={-70} cy={34} rx={34} ry={24} fill="none" stroke="#e8e8ee" strokeWidth={12} />
        <ellipse cx={-70} cy={-34} rx={34} ry={24} fill="none" stroke="#e8e8ee" strokeWidth={12} />
        <path d="M -40 20 L 120 -6 L -40 -2 Z" fill="#cfd4dc" stroke={INK} strokeWidth={4} />
        <path d="M -40 -20 L 120 6 L -40 2 Z" fill="#dfe4ec" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** generic "breaking news" style lower band on a TV inside the scene (no real network branding) */
export const Ticker: React.FC<{t: number; x: number; y: number; w: number; text: string; color?: string}> = ({t, x, y, w, text, color = RED}) => (
  <g>
    <rect x={x} y={y} width={w} height={56} fill="#0c0f16" />
    <rect x={x} y={y} width={190} height={56} fill={color} />
    <text x={x + 95} y={y + 38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff" letterSpacing={2}>
      NEWS
    </text>
    <clipPath id={`tk${x}${y}`}>
      <rect x={x + 200} y={y} width={w - 210} height={56} />
    </clipPath>
    <text x={x + 210 + w - ((t * 6) % (w + 600))} y={y + 38} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#fff" clipPath={`url(#tk${x}${y})`} letterSpacing={1}>
      {text}
    </text>
  </g>
);

/** blinking camera flashes (press) over a band of the frame */
export const PressFlashes: React.FC<{t: number; n?: number; y0?: number; y1?: number; seed?: number}> = ({t, n = 10, y0 = 500, y1 = 900, seed = 2}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const ph = noise(i * 3.3, seed) * 0.5 + 0.5;
      const on = (t * 0.09 + ph * 7 + i * 0.37) % 1 < 0.08;
      if (!on) return null;
      const x = 80 + ((i * 397 + seed * 91) % 1760);
      const y = y0 + ((i * 211) % Math.max(1, y1 - y0));
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={70} fill="#fff" opacity={0.25} />
          <circle cx={x} cy={y} r={20} fill="#fff" />
        </g>
      );
    })}
  </g>
);

export const tint = (c: string, k: number) => mixColor(c, '#000000', k);
