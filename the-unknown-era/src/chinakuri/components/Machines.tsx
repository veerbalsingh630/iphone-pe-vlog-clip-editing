/**
 * Mine set pieces: the cage ride down the shaft, the coal face with miners and tubs, the bord-and-pillar plan,
 * the ventilation fan, methane molecules with the 5–15% gauge, and the blast front that rushes at the camera.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeOut, mixColor, noise, rng} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, COLD, Dust, EMBER, flicker, Glow} from './Atmos';
import {Miner} from './Figures';

/** inside the cage, looking out through its bars at the shaft wall rushing upward */
export const CageRide: React.FC<{t: number; speed?: number; lamp?: string; miners?: number; light?: number}> = ({t, speed = 9, lamp = AMBER, miners = 1, light = 1}) => {
  const off = (t * speed) % 240;
  const r = rng(4);
  const rocks = Array.from({length: 40}).map(() => [r() * W, r() * 240, 20 + r() * 80, r()]);
  return (
    <AbsoluteFill style={{background: '#050403', overflow: 'hidden'}}>
      {/* shaft wall: brick/rock lining sliding upward */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 7}).map((_, band) => {
          const y0 = band * 240 - off;
          return (
            <g key={band}>
              <rect x={0} y={y0} width={W} height={240} fill={band % 2 ? '#1a1410' : '#16110d'} />
              {rocks.map(([x, y, w, k], i) => (
                <ellipse key={i} cx={x} cy={y0 + y} rx={w} ry={w * 0.35} fill={mixColor('#2a2018', '#000', k * 0.6)} opacity={0.7} />
              ))}
              <rect x={0} y={y0 + 228} width={W} height={12} fill="#3a2a1a" opacity={0.7} />
            </g>
          );
        })}
        {/* guide rails */}
        <rect x={360} y={0} width={30} height={H} fill="#24201c" />
        <rect x={1530} y={0} width={30} height={H} fill="#24201c" />
      </svg>
      {/* lamp light sweeping over the wall */}
      <Glow x={W / 2 + noise(t * 0.03, 2) * 200} y={H / 2 - 40} r={700} color={lamp} o={0.35 * light * flicker(t, 4)} blend="screen" />
      {/* miners inside the cage, silhouetted against the lit wall */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {miners > 0
          ? [
              [520, 1, 'stand'],
              [760, -1, 'stand'],
              [1000, 1, 'look'],
              [1260, -1, 'stand'],
              [1440, 1, 'stand'],
            ].map(([x, f, p], i) => (
              <Miner key={i} x={x as number} y={1150 + Math.sin(t * 0.3 + i) * 2} s={3.2} t={t} pose={p as 'stand'} facing={f as 1 | -1} phase={i * 1.3} rim={lamp} rimO={0.35} lampColor={lamp} tool={i === 2 ? 'lantern' : undefined} />
            ))
          : null}
        {/* cage bars in the foreground */}
        {Array.from({length: 13}).map((_, i) => (
          <rect key={i} x={i * 160 - 10} y={0} width={18} height={H} fill="#0a0907" />
        ))}
        <rect x={0} y={120} width={W} height={22} fill="#0a0907" />
        <rect x={0} y={H - 150} width={W} height={26} fill="#0a0907" />
      </svg>
    </AbsoluteFill>
  );
};

/** side view of a coal face: miners cutting with picks, coal falling, tubs being pushed */
export const CoalFace: React.FC<{t: number; lamp?: string; dust?: number; pan?: number; workers?: number}> = ({t, lamp = AMBER, dust = 1, pan = 0, workers = 1}) => {
  const r = rng(31);
  const chunks = Array.from({length: 26}).map(() => [r(), r(), r()]);
  const tubX = ((t * 1.4) % 2600) - 500;
  return (
    <AbsoluteFill style={{background: '#030303', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${-pan}px)`}}>
        <svg width={W * 1.4} height={H} style={{position: 'absolute'}}>
          {/* roof, coal seam wall, floor */}
          <rect x={0} y={0} width={W * 1.4} height={170} fill="#0d0b09" />
          <rect x={0} y={170} width={W * 1.4} height={640} fill="#0b0a0a" />
          {Array.from({length: 18}).map((_, i) => (
            <path key={i} d={`M0,${200 + i * 34 + noise(i, 2) * 10} Q${W * 0.7},${200 + i * 34 + noise(i, 4) * 26} ${W * 1.4},${200 + i * 34 + noise(i, 6) * 10}`} stroke="#1c1814" strokeWidth={2 + (i % 3)} fill="none" />
          ))}
          {/* glints on coal */}
          {Array.from({length: 90}).map((_, i) => (
            <circle key={`gl${i}`} cx={r() * W * 1.4} cy={180 + r() * 620} r={1.6} fill="#ffe8c0" opacity={0.15 + 0.3 * Math.abs(Math.sin(t * 0.04 + i))} />
          ))}
          <rect x={0} y={810} width={W * 1.4} height={270} fill="#0a0806" />
          {/* timber props */}
          {[260, 760, 1260, 1760, 2260].map((px) => (
            <g key={px}>
              <rect x={px} y={150} width={36} height={680} fill="#3a2a1a" />
              <rect x={px - 60} y={140} width={156} height={26} fill="#3a2a1a" />
            </g>
          ))}
          {/* rails + tub */}
          <rect x={0} y={900} width={W * 1.4} height={8} fill="#3a3a36" />
          <g transform={`translate(${tubX} 0)`}>
            <polygon points="0,820 200,820 186,890 14,890" fill="#141210" stroke="#3a3530" strokeWidth={3} />
            <path d="M10,820 Q60,780 100,800 Q150,770 190,820 Z" fill="#0a0908" />
            <circle cx={40} cy={896} r={16} fill="#141210" />
            <circle cx={160} cy={896} r={16} fill="#141210" />
            <Miner x={-70} y={905} s={1.6} t={t} pose="push" rim={lamp} />
          </g>
        </svg>
        <Glow x={600} y={560} r={520} color={lamp} o={0.42 * flicker(t, 7)} />
        <Glow x={1160} y={560} r={520} color={lamp} o={0.4 * flicker(t, 9)} />
        <Glow x={1600} y={600} r={460} color={lamp} o={0.34 * flicker(t, 11)} />
        <svg width={W * 1.4} height={H} style={{position: 'absolute'}}>
          {/* falling coal chunks near the cutters */}
          {chunks.map(([a, b, c], i) => {
            const period = 40 + b * 40;
            const k = ((t + a * period) % period) / period;
            const x = 560 + (i % 2) * 560 + a * 120 + k * 30;
            const y = 520 + k * k * 300;
            return <rect key={`c${i}`} x={x} y={Math.min(y, 800)} width={8 + c * 10} height={6 + c * 8} fill="#0e0c0b" stroke="#2a241e" opacity={k < 0.98 ? 1 : 0} transform={`rotate(${k * 200} ${x} ${y})`} />;
          })}
          {workers > 0 ? (
            <g>
              <Miner x={520} y={815} s={2.1} t={t} pose="dig" tool="pick" speed={0.14} rim={lamp} />
              <Miner x={1080} y={815} s={2.1} t={t} pose="dig" tool="pick" speed={0.15} phase={2} rim={lamp} />
              <Miner x={1560} y={815} s={2.0} t={t} pose="shovel" tool="shovel" speed={0.11} phase={1} facing={-1} rim={lamp} />
              <Miner x={2000} y={815} s={2.0} t={t} pose="carry" tool="basket" phase={3} rim={lamp} />
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
      {dust > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Dust t={t} n={120} seed={33} o={0.55 * dust} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** top-down bord-and-pillar plan: coal pillars left standing, roadways between, moving lamp dots */
export const PillarPlan: React.FC<{t: number; reveal?: number; zoom?: number; lamps?: number; air?: number; gas?: number}> = ({t, reveal = 1, zoom = 1, lamps = 1, air = 0, gas = 0}) => {
  const cell = 150;
  const pillar = 104;
  const cols = 16;
  const rows = 9;
  const ox = (W - cols * cell) / 2;
  const oy = (H - rows * cell) / 2;
  const r = rng(8);
  const walkers = Array.from({length: 14}).map(() => ({row: Math.floor(r() * rows), col: Math.floor(r() * cols), dir: r() < 0.5 ? 1 : -1, horiz: r() < 0.6, sp: 0.6 + r() * 0.8}));
  return (
    <AbsoluteFill style={{background: '#0d0c0a', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom}) rotate(${-4 + t * 0.004}deg)`, transformOrigin: '50% 50%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {Array.from({length: rows}).map((_, j) =>
            Array.from({length: cols}).map((_, i) => {
              const d = Math.hypot(i - cols / 2, j - rows / 2) / Math.hypot(cols / 2, rows / 2);
              if (d > reveal * 1.05) return null;
              return <rect key={`${i}-${j}`} x={ox + i * cell + (cell - pillar) / 2} y={oy + j * cell + (cell - pillar) / 2} width={pillar} height={pillar} fill="#020202" stroke="#2a241c" strokeWidth={2} />;
            }),
          )}
          {lamps > 0
            ? walkers.map((w, i) => {
                const pos = ((t * w.sp * w.dir) / cell + i * 3.1) % (w.horiz ? cols : rows);
                const p = pos < 0 ? pos + (w.horiz ? cols : rows) : pos;
                const x = w.horiz ? ox + p * cell : ox + w.col * cell;
                const y = w.horiz ? oy + w.row * cell : oy + p * cell;
                return (
                  <g key={i} opacity={lamps * clamp(reveal * 2 - 0.5)}>
                    <circle cx={x} cy={y} r={26} fill={AMBER} opacity={0.18} />
                    <circle cx={x} cy={y} r={5} fill="#ffe8c0" />
                  </g>
                );
              })
            : null}
          {air > 0
            ? Array.from({length: rows + 1}).map((_, j) => {
                const y = oy + j * cell;
                const k = ((t * 3 + j * 90) % (cols * cell)) / (cols * cell);
                return (
                  <g key={`air${j}`} opacity={air * 0.8}>
                    <line x1={ox} y1={y} x2={ox + cols * cell} y2={y} stroke="#7ab8ff" strokeWidth={2} strokeDasharray="14 22" strokeDashoffset={-t * 3} opacity={0.45} />
                    <polygon points={`${ox + k * cols * cell},${y - 10} ${ox + k * cols * cell + 22},${y} ${ox + k * cols * cell},${y + 10}`} fill="#9ccaff" />
                  </g>
                );
              })
            : null}
          {gas > 0
            ? Array.from({length: 40}).map((_, i) => {
                const x = ox + cols * cell * (0.55 + 0.45 * r());
                const y = oy + rows * cell * r();
                const rr = 40 + 80 * r() * gas;
                return <circle key={`gs${i}`} cx={x + noise(t * 0.01, i) * 30} cy={y + noise(t * 0.012, i + 3) * 30} r={rr} fill="#9ad4a0" opacity={0.08 * gas} />;
              })
            : null}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** big ventilation fan at the surface with arrows of fresh air going down */
export const VentFan: React.FC<{t: number; spin?: number; broken?: number; x?: number; y?: number; s?: number}> = ({t, spin = 1, broken = 0, x = W / 2, y = H / 2, s = 1}) => {
  const ang = t * 9 * spin * (1 - broken);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={300} fill="#0c0b0a" stroke="#3a3530" strokeWidth={14} />
      <circle r={270} fill="#060606" />
      <g transform={`rotate(${ang})`}>
        {Array.from({length: 8}).map((_, i) => (
          <path key={i} d="M0,0 C40,-60 60,-180 30,-250 C-10,-240 -30,-120 0,0 Z" fill="#2a2520" stroke="#4a4038" strokeWidth={3} transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <circle r={44} fill="#3a3530" />
      <circle r={16} fill="#1a1714" />
      {broken > 0 ? <path d="M-260,-60 L-120,-10 L-160,60 L40,30 L120,120 L260,80" stroke="#ff6a2a" strokeWidth={6} fill="none" opacity={broken} /> : null}
    </g>
  );
};

/** methane: CH4 molecules drifting (invisible gas made visible) */
export const Methane: React.FC<{t: number; n?: number; k?: number; seed?: number; color?: string; area?: [number, number, number, number]; co?: boolean}> = ({t, n = 18, k = 1, seed = 3, color = '#a8e0b0', area = [0, 0, W, H], co = false}) => {
  const r = rng(seed);
  return (
    <g opacity={k}>
      {Array.from({length: n}).map((_, i) => {
        const [x0, y0, w, h] = area;
        const x = x0 + ((r() * w + t * (0.4 + r() * 0.6) + noise(t * 0.01, i) * 60) % w);
        const y = y0 + ((r() * h - t * (0.2 + r() * 0.3) + noise(t * 0.012, i + 9) * 60 + h * 10) % h);
        const s = 0.7 + r() * 0.8;
        const rot = t * (r() - 0.5) * 2 + r() * 360;
        return (
          co ? (
            <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
              <line x1={-14} y1={0} x2={18} y2={0} stroke="#d8d0c0" strokeWidth={5} />
              <circle cx={-16} cy={0} r={16} fill="#4a4a4a" stroke="#9a9a9a" strokeWidth={2} />
              <circle cx={20} cy={0} r={18} fill="#c84a3a" />
              <text x={-16} y={6} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={F.sans} fill="#eee">C</text>
              <text x={20} y={6} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={F.sans} fill="#fff">O</text>
            </g>
          ) : (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
            {[0, 109, 218, 327].map((a, j) => {
              const ax = Math.cos((a * Math.PI) / 180) * 34;
              const ay = Math.sin((a * Math.PI) / 180) * 34 * (j === 3 ? 0.4 : 1);
              return (
                <g key={j}>
                  <line x1={0} y1={0} x2={ax} y2={ay} stroke={color} strokeWidth={4} opacity={0.6} />
                  <circle cx={ax} cy={ay} r={9} fill="#e8f6ea" opacity={0.8} />
                </g>
              );
            })}
            <circle r={15} fill={color} />
            <text y={6} textAnchor="middle" fontSize={16} fontWeight={700} fontFamily={F.sans} fill="#0a1a0c">
              C
            </text>
          </g>
          )
        );
      })}
    </g>
  );
};

/** vertical gauge 0–20% with the 5–15% explosive band; needle rises to `level` (percent) */
export const GasGauge: React.FC<{t: number; level: number; x?: number; y?: number; show?: number}> = ({t, level, x = 1420, y = 220, show = 1}) => {
  const h = 620;
  const pct = (p: number) => y + h - (p / 20) * h;
  const inBand = level >= 5 && level <= 15;
  const pulse = inBand ? 0.6 + 0.4 * Math.sin(t * 0.4) : 0;
  return (
    <g opacity={show}>
      <rect x={x} y={y} width={90} height={h} rx={10} fill="rgba(10,12,14,0.85)" stroke="rgba(230,220,200,0.5)" strokeWidth={3} />
      <rect x={x + 6} y={pct(15)} width={78} height={pct(5) - pct(15)} fill={EMBER} opacity={0.35 + 0.35 * pulse} />
      {[0, 5, 10, 15, 20].map((p) => (
        <g key={p}>
          <line x1={x - 16} y1={pct(p)} x2={x} y2={pct(p)} stroke="#e8dcc8" strokeWidth={3} />
          <text x={x - 26} y={pct(p) + 10} textAnchor="end" fontFamily={F.sans} fontWeight={700} fontSize={30} fill="#e8dcc8">
            {p}%
          </text>
        </g>
      ))}
      <rect x={x + 22} y={pct(Math.min(20, level))} width={46} height={y + h - pct(Math.min(20, level))} rx={6} fill={inBand ? '#ff8a40' : '#a8e0b0'} />
      <text x={x + 120} y={pct(10) + 12} fontFamily={F.sans} fontWeight={800} fontSize={40} fill={EMBER} opacity={0.5 + 0.5 * pulse}>
        विस्फोटक
      </text>
      <text x={x + 45} y={y - 24} textAnchor="middle" fontFamily={F.sans} fontWeight={700} fontSize={30} fill="#e8dcc8">
        हवा में CH₄
      </text>
    </g>
  );
};

/** fire front rushing at the camera (screen overlay): k 0..1 */
export const BlastFront: React.FC<{t: number; k: number; cx?: number; cy?: number; color?: string}> = ({t, k, cx = W / 2, cy = H / 2 - 30, color = '#ff7a2a'}) => {
  if (k <= 0) return null;
  const rr = 60 + easeOut(k) * 1500;
  const r = rng(5);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'screen'}}>
        <defs>
          <radialGradient id="bf-core">
            <stop offset="0" stopColor="#fffbe8" stopOpacity={1} />
            <stop offset="0.35" stopColor="#ffc060" stopOpacity={0.95} />
            <stop offset="0.7" stopColor={color} stopOpacity={0.7} />
            <stop offset="1" stopColor="#7a1a00" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({length: 26}).map((_, i) => {
          const a = (i / 26) * Math.PI * 2 + noise(i, 2) * 0.3;
          const d = rr * (0.55 + 0.35 * (0.5 + 0.5 * noise(t * 0.08 + i, i)));
          return <circle key={i} cx={cx + Math.cos(a) * d * 0.9} cy={cy + Math.sin(a) * d * 0.55} r={rr * (0.28 + r() * 0.2)} fill="url(#bf-core)" opacity={0.8 * (1 - clamp((k - 0.7) / 0.3))} />;
        })}
        <ellipse cx={cx} cy={cy} rx={rr * 0.8} ry={rr * 0.55} fill="url(#bf-core)" opacity={1 - clamp((k - 0.75) / 0.25)} />
      </svg>
      <AbsoluteFill style={{background: '#fff2d0', opacity: clamp((k - 0.55) / 0.2) * (1 - clamp((k - 0.8) / 0.2))}} />
    </AbsoluteFill>
  );
};

/** cold rescue-lamp beam sweeping (for 2026 rescue scenes) */
export const Searchlight: React.FC<{t: number; x: number; y: number; o?: number}> = ({t, x, y, o = 0.5}) => <Glow x={x + Math.sin(t * 0.02) * 260} y={y} r={520} color={COLD} o={o} />;

export {Dust};
