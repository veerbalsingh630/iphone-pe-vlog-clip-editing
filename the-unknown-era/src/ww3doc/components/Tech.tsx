/**
 * Close-up tech pieces: circuit-board macro, information-sorting screen, a stylised hand,
 * a decision console (abstract, non-operational), hex grids, an era timeline and a
 * shrinking "decision time" ring (symbolic, never a real countdown).
 */
import React from 'react';
import {clamp, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {INK} from './Props';

export const HexGrid: React.FC<{color?: string; opacity?: number; size?: number; id?: string; offset?: number}> = ({color = '#46e2ff', opacity = 0.12, size = 40, id = 'hex', offset = 0}) => {
  const w = size * Math.sqrt(3);
  const h = size * 3;
  const d = `M ${w / 2} 0 L ${w} ${size / 2} L ${w} ${size * 1.5} L ${w / 2} ${size * 2} L 0 ${size * 1.5} L 0 ${size / 2} Z M ${w / 2} ${size * 2} L ${w / 2} ${h}`;
  return (
    <g>
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${offset})`}>
          <path d={d} fill="none" stroke={color} strokeWidth={1.5} />
        </pattern>
      </defs>
      <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={`url(#${id})`} opacity={opacity} />
    </g>
  );
};

/** macro shot of a circuit board with pulses racing along traces */
export const CircuitBoard: React.FC<{t: number; color?: string; seed?: number}> = ({t, color = '#46e2ff', seed = 4}) => {
  const r = rng(seed);
  const traces: string[] = [];
  for (let i = 0; i < 46; i++) {
    let x = r() * (W + 400) - 200;
    let y = r() * (H + 200) - 100;
    let d = `M ${x.toFixed(0)} ${y.toFixed(0)}`;
    for (let k = 0; k < 5; k++) {
      const horiz = r() < 0.5;
      const len = 80 + r() * 260;
      if (horiz) x += (r() < 0.5 ? -1 : 1) * len;
      else y += (r() < 0.5 ? -1 : 1) * len;
      d += ` L ${x.toFixed(0)} ${y.toFixed(0)}`;
      if (r() < 0.5) {
        x += 40;
        y += 40 * (r() < 0.5 ? -1 : 1);
        d += ` L ${x.toFixed(0)} ${y.toFixed(0)}`;
      }
    }
    traces.push(d);
  }
  const chips = Array.from({length: 7}).map(() => ({x: r() * W, y: r() * H, w: 120 + r() * 200, h: 90 + r() * 140}));
  return (
    <g>
      <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#04221a" />
      <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#000" opacity={0.35} />
      {traces.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="#1d6a4a" strokeWidth={6} strokeLinejoin="round" />
          <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray="30 900" strokeDashoffset={-(t * (8 + (i % 5) * 3) + i * 97)} opacity={0.95} />
        </g>
      ))}
      {chips.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={6} fill="#0c1014" stroke="#2a3a34" strokeWidth={4} />
          {Array.from({length: Math.floor(c.w / 18)}).map((_, k) => (
            <g key={k}>
              <rect x={c.x + 8 + k * 18} y={c.y - 14} width={8} height={14} fill="#c8a24a" />
              <rect x={c.x + 8 + k * 18} y={c.y + c.h} width={8} height={14} fill="#c8a24a" />
            </g>
          ))}
          <rect x={c.x + 14} y={c.y + 14} width={c.w - 28} height={c.h - 28} fill="none" stroke={color} strokeOpacity={0.2 + 0.3 * (noise(t * 0.05 + i, 2) * 0.5 + 0.5)} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

/** information cards flowing into an AI, sorted into labelled-by-colour bins (no text) */
export const InfoSort: React.FC<{t: number; x: number; y: number; w: number; h: number; color?: string; speed?: number}> = ({t, x, y, w, h, color = '#46e2ff', speed = 1}) => {
  const bins = ['#46e2ff', '#5aff9a', '#ffcf5a', '#ff7a5a'];
  const cx = x + w * 0.42;
  const cy = y + h / 2;
  const r = rng(9);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#030b14" />
      {/* AI node */}
      <circle cx={cx} cy={cy} r={h * 0.16} fill={mixColor(color, '#000', 0.6)} stroke={color} strokeWidth={4} />
      <circle cx={cx} cy={cy} r={h * 0.07} fill="#ffffff" opacity={0.6 + 0.4 * Math.sin(t * 0.2)} />
      {bins.map((b, i) => (
        <g key={i}>
          <rect x={x + w * 0.8} y={y + h * (0.08 + i * 0.22)} width={w * 0.15} height={h * 0.18} fill={mixColor(b, '#000', 0.75)} stroke={b} strokeWidth={3} />
        </g>
      ))}
      {Array.from({length: 26}).map((_, i) => {
        const ph = (r() + t * 0.008 * speed) % 1;
        const bin = i % 4;
        const y0 = y + r() * h;
        let px: number;
        let py: number;
        if (ph < 0.5) {
          const k = easeInOut(ph / 0.5);
          px = x + 20 + (cx - x - 20) * k;
          py = y0 + (cy - y0) * k;
        } else {
          const k = easeInOut((ph - 0.5) / 0.5);
          px = cx + (x + w * 0.875 - cx) * k;
          py = cy + (y + h * (0.17 + bin * 0.22) - cy) * k;
        }
        const col = ph < 0.5 ? '#c8d6e6' : bins[bin];
        return (
          <g key={i} transform={`translate(${px} ${py})`} opacity={Math.sin(ph * Math.PI) * 0.9 + 0.1}>
            <rect x={-22} y={-14} width={44} height={28} rx={3} fill="#0c1a2a" stroke={col} strokeWidth={2.5} />
            <rect x={-15} y={-7} width={22} height={4} fill={col} />
            <rect x={-15} y={1} width={30} height={4} fill={col} opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Stylised hand entering from below (index finger extended). Draws in px around wrist (x,y).
 * press 0..1 curls the finger down slightly; skin + sleeve colours match the stickman style.
 */
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; sleeve?: string; press?: number; tremble?: number; t?: number}> = ({x, y, s = 1, rot = 0, sleeve = '#4f6b3a', press = 0, tremble = 0, t = 0}) => {
  const tx = noise(t * 0.4, 3) * 4 * tremble;
  const ty = noise(t * 0.4, 7) * 4 * tremble;
  const fingerBend = press * 18;
  return (
    <g transform={`translate(${x + tx} ${y + ty}) rotate(${rot}) scale(${s})`}>
      {/* sleeve */}
      <path d="M -120 520 L -110 120 L 110 120 L 130 520 Z" fill={sleeve} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -112 150 L 112 150" stroke="#000" strokeOpacity={0.25} strokeWidth={14} />
      <rect x={-100} y={96} width={200} height={40} rx={10} fill="#efe6d0" stroke={INK} strokeWidth={8} />
      {/* palm + curled fingers */}
      <path
        d="M -86 100 C -100 40 -96 -20 -70 -48 C -40 -70 30 -72 60 -56 C 90 -40 98 10 92 60 C 88 86 84 96 80 104 Z"
        fill="#f7f3ec"
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      {[-50, -12, 26].map((fx, i) => (
        <path key={i} d={`M ${fx} -52 C ${fx - 6} -92 ${fx + 34} -96 ${fx + 34} -56`} fill="#f7f3ec" stroke={INK} strokeWidth={8} />
      ))}
      {/* thumb */}
      <path d="M -82 20 C -130 0 -138 -40 -112 -54 C -96 -60 -78 -40 -66 -22" fill="#f7f3ec" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {/* index finger */}
      <g transform={`rotate(${fingerBend} 50 -60)`}>
        <path d="M 34 -50 C 30 -120 36 -200 52 -236 C 62 -256 92 -252 94 -228 C 96 -190 86 -110 78 -50 Z" fill="#f7f3ec" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 60 -226 C 66 -236 82 -236 86 -224" fill="none" stroke="#dcd4c8" strokeWidth={6} />
      </g>
      <path d="M -60 10 C -30 24 20 24 56 6" fill="none" stroke="#dcd4c8" strokeWidth={6} />
    </g>
  );
};

/** abstract decision console: one large glowing control and two option pads (no text) */
export const DecisionPanel: React.FC<{t: number; x: number; y: number; w: number; h: number; color?: string; alert?: number; mode?: 'auto' | 'supervised'; glow?: number}> = ({t, x, y, w, h, color = '#46e2ff', alert = 0, mode = 'auto', glow = 1}) => {
  const c = mixColor(color, '#ff3a2a', alert);
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.15);
  return (
    <g>
      <path d={`M ${x} ${y + h} L ${x + w * 0.08} ${y} L ${x + w * 0.92} ${y} L ${x + w} ${y + h} Z`} fill="#0b1220" stroke={INK} strokeWidth={6} />
      <path d={`M ${x + w * 0.1} ${y + h * 0.1} L ${x + w * 0.9} ${y + h * 0.1}`} stroke={c} strokeOpacity={0.4} strokeWidth={3} />
      {/* big control */}
      <ellipse cx={x + w * 0.5} cy={y + h * 0.55} rx={w * 0.14} ry={h * 0.3} fill={mixColor(c, '#000', 0.5)} stroke={INK} strokeWidth={6} />
      <ellipse cx={x + w * 0.5} cy={y + h * 0.52} rx={w * 0.11} ry={h * 0.22} fill={c} opacity={0.55 + 0.45 * pulse * glow} />
      <ellipse cx={x + w * 0.47} cy={y + h * 0.45} rx={w * 0.04} ry={h * 0.06} fill="#ffffff" opacity={0.5} />
      <ellipse cx={x + w * 0.5} cy={y + h * 0.52} rx={w * 0.22} ry={h * 0.45} fill={c} opacity={0.12 * glow} />
      {/* option pads: check / cross icons */}
      {[0, 1].map((i) => {
        const px = x + w * (i ? 0.78 : 0.22);
        const py = y + h * 0.55;
        const on = mode === 'supervised' ? i === 0 : false;
        return (
          <g key={i}>
            <rect x={px - w * 0.08} y={py - h * 0.22} width={w * 0.16} height={h * 0.44} rx={10} fill={on ? '#1f5a3a' : '#121a28'} stroke={i ? '#ff7a5a' : '#5aff9a'} strokeWidth={4} />
            {i === 0 ? (
              <path d={`M ${px - w * 0.035} ${py} L ${px - w * 0.005} ${py + h * 0.1} L ${px + w * 0.045} ${py - h * 0.1}`} fill="none" stroke="#5aff9a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d={`M ${px - w * 0.03} ${py - h * 0.08} L ${px + w * 0.03} ${py + h * 0.08} M ${px + w * 0.03} ${py - h * 0.08} L ${px - w * 0.03} ${py + h * 0.08}`} stroke="#ff7a5a" strokeWidth={8} strokeLinecap="round" />
            )}
          </g>
        );
      })}
    </g>
  );
};

/** two-position switch AUTO ↔ HUMAN (icons only: a chip and a person) */
export const ModeSwitch: React.FC<{x: number; y: number; s?: number; k: number; t: number}> = ({x, y, s = 1, k, t}) => {
  const kk = easeInOut(clamp(k));
  const knobX = -90 + 180 * kk;
  const c = mixColor('#ff7a5a', '#5aff9a', kk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-200} y={-70} width={400} height={140} rx={70} fill="#0b1220" stroke={INK} strokeWidth={8} />
      <rect x={-180} y={-50} width={360} height={100} rx={50} fill={mixColor(c, '#000', 0.6)} stroke={c} strokeWidth={4} />
      {/* chip icon (left) */}
      <g transform="translate(-110 0)" opacity={1 - kk * 0.6}>
        <rect x={-22} y={-22} width={44} height={44} rx={5} fill="none" stroke="#ffb0a0" strokeWidth={5} />
        {[-12, 0, 12].map((d) => (
          <g key={d}>
            <line x1={d} y1={-32} x2={d} y2={-22} stroke="#ffb0a0" strokeWidth={4} />
            <line x1={d} y1={22} x2={d} y2={32} stroke="#ffb0a0" strokeWidth={4} />
          </g>
        ))}
      </g>
      {/* person icon (right) */}
      <g transform="translate(110 0)" opacity={0.4 + kk * 0.6}>
        <circle cx={0} cy={-14} r={12} fill="none" stroke="#c8ffd8" strokeWidth={5} />
        <path d="M -22 26 C -20 4 20 4 22 26" fill="none" stroke="#c8ffd8" strokeWidth={5} />
      </g>
      <circle cx={knobX} cy={0} r={56} fill="#e8eef4" stroke={INK} strokeWidth={8} />
      <circle cx={knobX} cy={0} r={70} fill={c} opacity={0.15 + 0.1 * Math.sin(t * 0.2)} />
    </g>
  );
};

/** era timeline bar sweeping through centuries (labels are only century years) */
export const EraTimeline: React.FC<{t: number; p: number; y?: number; color?: string}> = ({p, y = 930, color = '#ffcf5a'}) => {
  const marks = ['1800', '1900', '2000', 'TODAY'];
  const x0 = 260;
  const x1 = 1660;
  const head = x0 + (x1 - x0) * easeInOut(p);
  return (
    <g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={4} />
      <line x1={x0} y1={y} x2={head} y2={y} stroke={color} strokeWidth={6} />
      {marks.map((m, i) => {
        const mx = x0 + ((x1 - x0) * i) / (marks.length - 1);
        const lit = head >= mx - 2;
        return (
          <g key={m}>
            <circle cx={mx} cy={y} r={lit ? 12 : 8} fill={lit ? color : '#333'} stroke={INK} strokeWidth={3} />
            <text x={mx} y={y + 54} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={30} letterSpacing={4} fill={lit ? '#fff' : '#777'}>
              {m}
            </text>
          </g>
        );
      })}
      <circle cx={head} cy={y} r={18} fill={color} opacity={0.4} />
    </g>
  );
};

/** symbolic shrinking window of decision time (a ring that closes; no numbers) */
export const TimeRing: React.FC<{t: number; cx: number; cy: number; r: number; k: number; color?: string}> = ({t, cx, cy, r, k, color = '#ff4a3a'}) => {
  const frac = clamp(1 - k);
  const a = frac * Math.PI * 2;
  const x = cx + Math.sin(a) * r;
  const y = cy - Math.cos(a) * r;
  const large = a > Math.PI ? 1 : 0;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={22} />
      {frac > 0.001 ? <path d={`M ${cx} ${cy - r} A ${r} ${r} 0 ${large} 1 ${x} ${y}`} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" /> : null}
      <circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="4 10" strokeDashoffset={-t} />
      <circle cx={cx} cy={cy} r={r * 0.12} fill={color} opacity={0.7 + 0.3 * Math.sin(t * 0.3)} />
      <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

export const fadeIn = (t: number, a = 0, b = 15) => easeOut(prog(t, a, b));
