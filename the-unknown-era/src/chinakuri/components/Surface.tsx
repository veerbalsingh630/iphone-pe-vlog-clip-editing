/**
 * Above ground: the colliery pithead (headframe with turning sheave wheels, winding-engine house, chimney smoke,
 * coal heaps, wagons), with variants for 1958 (dusk, steam-age) and 2026 (floodlights, rescue vehicles' flashing
 * lights). Families can wait at the fence. Plus history silhouettes: steam train, factories, steamship, old Calcutta.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Smoke} from '../../ww3doc/components/FX';
import {clamp, mixColor, noise, rng} from '../../ww3doc/lib/math';
import {H, W} from '../lib/time';
import {AMBER, Dust, flicker, Glow, RED} from './Atmos';
import {Child, Miner, Woman} from './Figures';

export type Sky = 'dusk' | 'night' | 'sepia' | 'dawn' | 'storm';

const SKY: Record<Sky, [string, string, string]> = {
  dusk: ['#1a1f33', '#5a3a3a', '#c2703a'],
  night: ['#05070d', '#0c1220', '#1c2232'],
  sepia: ['#2a2018', '#6a5034', '#c09a62'],
  dawn: ['#1a2236', '#4a4a5a', '#a8806a'],
  storm: ['#0a0c10', '#1a1d24', '#3a3c42'],
};

export const SkyBG: React.FC<{t: number; sky: Sky; stars?: number; moon?: boolean}> = ({t, sky, stars = 0, moon = false}) => {
  const [a, b, c] = SKY[sky];
  const r = rng(7);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 100%)`}}>
      {stars > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {Array.from({length: 140}).map((_, i) => {
            const x = r() * W;
            const y = r() * H * 0.55;
            const tw = 0.5 + 0.5 * Math.sin(t * 0.05 + i);
            return <circle key={i} cx={x} cy={y} r={r() * 1.4 + 0.3} fill="#fff" opacity={stars * tw * (0.3 + r() * 0.6)} />;
          })}
        </svg>
      ) : null}
      {moon ? <Glow x={1520} y={170} r={140} color="#dfe6ff" o={0.5} /> : null}
      {moon ? <div style={{position: 'absolute', left: 1500, top: 150, width: 40, height: 40, borderRadius: '50%', background: '#e8ecf5', opacity: 0.85}} /> : null}
    </AbsoluteFill>
  );
};

/** lattice steel headframe with two sheave wheels; feet at (x, y), height h */
export const Headframe: React.FC<{x: number; y: number; h?: number; t: number; spin?: number; ink?: string; rim?: string}> = ({x, y, h = 520, t, spin = 1, ink = '#0a0a0c', rim}) => {
  const w = h * 0.42;
  const top = y - h;
  const legs = [
    [x - w / 2, y, x - w * 0.14, top + 40],
    [x + w / 2, y, x + w * 0.14, top + 40],
  ];
  const ang = t * 2.4 * spin;
  const wheel = (cx: number, cy: number, r: number, dir: number) => (
    <g transform={`rotate(${ang * dir} ${cx} ${cy})`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink} strokeWidth={7} />
      {Array.from({length: 8}).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke={ink} strokeWidth={3} />;
      })}
      <circle cx={cx} cy={cy} r={6} fill={ink} />
    </g>
  );
  const braces: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const k0 = i / 7;
    const k1 = (i + 1) / 7;
    const lx0 = x - w / 2 + (w / 2 - w * 0.14) * k0;
    const lx1 = x - w / 2 + (w / 2 - w * 0.14) * k1;
    const rx0 = x + w / 2 - (w / 2 - w * 0.14) * k0;
    const rx1 = x + w / 2 - (w / 2 - w * 0.14) * k1;
    const y0 = y - (h - 40) * k0;
    const y1 = y - (h - 40) * k1;
    braces.push(<line key={`h${i}`} x1={lx1} y1={y1} x2={rx1} y2={y1} stroke={ink} strokeWidth={4} />);
    braces.push(<line key={`d${i}`} x1={lx0} y1={y0} x2={rx1} y2={y1} stroke={ink} strokeWidth={3} />);
    braces.push(<line key={`e${i}`} x1={rx0} y1={y0} x2={lx1} y2={y1} stroke={ink} strokeWidth={3} />);
  }
  return (
    <g>
      {rim ? <g opacity={0.35} transform="translate(-2 -2)">{legs.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={rim} strokeWidth={12} />)}</g> : null}
      {legs.map((l, i) => (
        <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={ink} strokeWidth={12} />
      ))}
      {/* back leg (raking strut) */}
      <line x1={x + w * 1.1} y1={y} x2={x + w * 0.12} y2={top + 60} stroke={ink} strokeWidth={10} />
      {braces}
      <rect x={x - w * 0.24} y={top + 26} width={w * 0.48} height={20} fill={ink} />
      {wheel(x - w * 0.13, top + 14, h * 0.085, 1)}
      {wheel(x + w * 0.13, top + 14, h * 0.085, -1)}
      {/* ropes down to the engine house */}
      <line x1={x + w * 0.13 + h * 0.085} y1={top + 14} x2={x + w * 1.9} y2={y - h * 0.32} stroke={ink} strokeWidth={2} />
      <line x1={x - w * 0.13 + h * 0.085} y1={top + 8} x2={x + w * 1.9} y2={y - h * 0.3} stroke={ink} strokeWidth={2} />
    </g>
  );
};

/** building with lit windows */
const House: React.FC<{x: number; y: number; w: number; h: number; ink: string; win?: string; t: number; seed: number; roof?: 'flat' | 'gable'; lit?: number}> = ({x, y, w, h, ink, win = '#ffc070', t, seed, roof = 'gable', lit = 1}) => {
  const r = rng(seed);
  const cols = Math.max(2, Math.floor(w / 46));
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={ink} />
      {roof === 'gable' ? <polygon points={`${x - 10},${y - h} ${x + w / 2},${y - h - h * 0.35} ${x + w + 10},${y - h}`} fill={ink} /> : null}
      {Array.from({length: cols}).map((_, i) =>
        r() < 0.75 * lit ? <rect key={i} x={x + 14 + i * ((w - 28) / cols)} y={y - h * 0.68} width={16} height={24} fill={win} opacity={(0.55 + 0.4 * r()) * flicker(t, seed + i, 0.08)} /> : null,
      )}
    </g>
  );
};

export type PitheadProps = {
  t: number;
  era?: '1958' | '2026';
  sky?: Sky;
  /** camera: horizontal pan (px) and zoom */
  pan?: number;
  zoom?: number;
  workers?: number;
  families?: number;
  emergency?: number;
  smoke?: number;
  dust?: number;
  spin?: number;
  focusY?: number;
};

export const Pithead: React.FC<PitheadProps> = ({t, era = '1958', sky = era === '2026' ? 'night' : 'dusk', pan = 0, zoom = 1, workers = 1, families = 0, emergency = 0, smoke = 1, dust = 0.6, spin = 1, focusY = 640}) => {
  const ink = '#08080a';
  const far = mixColor(SKY[sky][1], '#000', 0.55);
  const em = emergency * (0.5 + 0.5 * Math.sin(t * 0.32));
  const em2 = emergency * (0.5 + 0.5 * Math.sin(t * 0.32 + Math.PI));
  const ground = 860;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <SkyBG t={t} sky={sky} stars={sky === 'night' ? 0.8 : 0} moon={sky === 'night'} />
      <AbsoluteFill style={{transform: `translate(${-pan}px, 0) scale(${zoom})`, transformOrigin: `${W / 2}px ${focusY}px`}}>
        <svg width={W * 1.6} height={H} style={{position: 'absolute', left: -W * 0.3}}>
          {/* distant hills and spoil heaps */}
          <path d={`M0,${ground - 150} Q400,${ground - 230} 800,${ground - 170} T1600,${ground - 190} T2400,${ground - 160} T3100,${ground - 200} L3100,${H} L0,${H} Z`} fill={far} />
          <polygon points={`${1900},${ground} ${2160},${ground - 210} ${2440},${ground}`} fill={mixColor(far, '#000', 0.4)} />
          <polygon points={`${300},${ground} ${520},${ground - 160} ${760},${ground}`} fill={mixColor(far, '#000', 0.4)} />
          {/* chimney + smoke */}
          <rect x={1700} y={ground - 560} width={44} height={560} fill={ink} />
          <rect x={1692} y={ground - 570} width={60} height={16} fill={ink} />
          {smoke > 0 ? <Smoke t={t} x={1722} y={ground - 600} seed={4} color={era === '1958' ? '#3a342e' : '#2a2c30'} scale={1.3} opacity={0.55 * smoke} drift={1.2} rate={0.003} /> : null}
          {/* engine house and buildings */}
          <House x={1250} y={ground} w={330} h={190} ink={ink} t={t} seed={3} />
          <House x={2050} y={ground} w={420} h={140} ink={ink} t={t} seed={5} roof="flat" lit={era === '2026' ? 1 : 0.7} />
          <House x={150} y={ground} w={360} h={120} ink={ink} t={t} seed={9} />
          <Headframe x={1040} y={ground} h={560} t={t} spin={spin} ink={ink} rim={era === '2026' ? '#9fc2ff' : AMBER} />
          {/* wagons on a siding */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={2180 + i * 130} y={ground - 70} width={112} height={50} fill={ink} />
              <circle cx={2205 + i * 130} cy={ground - 14} r={14} fill={ink} />
              <circle cx={2268 + i * 130} cy={ground - 14} r={14} fill={ink} />
            </g>
          ))}
          {/* ground */}
          <rect x={0} y={ground} width={W * 1.6} height={H - ground} fill={'#050505'} />
          {era === '2026' ? (
            <g>
              {/* floodlight masts */}
              {[620, 1500, 2300].map((fx, i) => (
                <g key={i}>
                  <line x1={fx} y1={ground} x2={fx} y2={ground - 420} stroke={ink} strokeWidth={8} />
                  <rect x={fx - 34} y={ground - 440} width={68} height={22} fill="#e8f0ff" opacity={0.9} />
                </g>
              ))}
              {/* rescue vehicles */}
              {[700, 1650].map((vx, i) => (
                <g key={`v${i}`}>
                  <rect x={vx} y={ground - 90} width={220} height={72} rx={8} fill={ink} />
                  <rect x={vx + 150} y={ground - 120} width={60} height={34} rx={6} fill={ink} />
                  <circle cx={vx + 40} cy={ground - 14} r={18} fill={ink} />
                  <circle cx={vx + 180} cy={ground - 14} r={18} fill={ink} />
                  <rect x={vx + 70} y={ground - 100} width={24} height={10} fill={RED} opacity={0.3 + 0.7 * em} />
                  <rect x={vx + 100} y={ground - 100} width={24} height={10} fill="#3a7aff" opacity={0.3 + 0.7 * em2} />
                </g>
              ))}
            </g>
          ) : null}
          {/* workers walking along the yard */}
          {workers > 0
            ? Array.from({length: Math.round(6 * workers)}).map((_, i) => {
                const speed = 0.9 + (i % 3) * 0.2;
                const xx = ((i * 380 + t * speed) % 2900) - 100;
                return <Miner key={i} x={xx} y={ground + 6} s={0.62} t={t} phase={i * 1.7} pose={i % 4 === 3 ? 'carry' : 'walk'} tool={i % 4 === 3 ? 'basket' : i % 4 === 1 ? 'lantern' : undefined} rim={era === '2026' ? '#bcd4ff' : '#ffb070'} rimO={0.3} lamp={era !== '2026' || i % 2 === 0} />;
              })
            : null}
          {/* families at the fence */}
          {families > 0 ? (
            <g>
              <defs>
                <radialGradient id="fam-band">
                  <stop offset="0" stopColor={era === '2026' ? '#8aa6d8' : '#d88a4a'} stopOpacity={0.55} />
                  <stop offset="1" stopColor={era === '2026' ? '#8aa6d8' : '#d88a4a'} stopOpacity={0} />
                </radialGradient>
              </defs>
              <ellipse cx={1150} cy={ground - 20} rx={760} ry={150} fill="url(#fam-band)" />
              <line x1={600} y1={ground - 40} x2={1700} y2={ground - 40} stroke={ink} strokeWidth={4} />
              {Array.from({length: 22}).map((_, i) => (
                <line key={i} x1={600 + i * 52} y1={ground - 64} x2={600 + i * 52} y2={ground + 20} stroke={ink} strokeWidth={5} />
              ))}
              {Array.from({length: Math.round(16 * families)}).map((_, i) => {
                const fx = 640 + i * 66 + noise(i, 3) * 20;
                const k = i % 5;
                return k === 2 ? (
                  <Child key={i} x={fx} y={ground + 70} s={0.95} t={t} rim={era === '2026' ? '#bcd4ff' : AMBER} rimO={era === '2026' ? 0.18 : 0.32} />
                ) : k === 4 ? (
                  <Miner key={i} x={fx} y={ground + 70} s={0.95} t={t} pose="stand" phase={i} lamp={false} rim={era === '2026' ? '#bcd4ff' : AMBER} rimO={era === '2026' ? 0.18 : 0.3} />
                ) : (
                  <Woman key={i} x={fx} y={ground + 70} s={1.0} t={t} phase={i * 2} pose={i % 3 === 0 ? 'grieve' : 'stand'} rim={era === '2026' ? '#bcd4ff' : AMBER} rimO={era === '2026' ? 0.18 : 0.32} />
                );
              })}
            </g>
          ) : null}
        </svg>
        {era === '2026' ? (
          <>
            {[620, 1500, 2300].map((fx, i) => (
              <Glow key={i} x={fx - W * 0.3} y={ground - 430} r={260} color="#dfe9ff" o={0.45} />
            ))}
            <Glow x={700 + 82 - W * 0.3} y={ground - 95} r={220} color={RED} o={0.5 * em} />
            <Glow x={1650 + 112 - W * 0.3} y={ground - 95} r={220} color="#3a7aff" o={0.5 * em2} />
          </>
        ) : null}
        {emergency > 0 && era === '1958' ? <Glow x={1040 - W * 0.3 + 0} y={ground - 40} r={600} color="#ff7a2a" o={0.25 * emergency} /> : null}
      </AbsoluteFill>
      {dust > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Dust t={t} n={50} seed={21} o={0.3 * dust} color={era === '2026' ? '#dfe9ff' : '#ffd9a0'} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** steam locomotive silhouette with puffing smoke, driving across (x moves) */
export const SteamTrain: React.FC<{t: number; x: number; y: number; s?: number; ink?: string}> = ({t, x, y, s = 1, ink = '#0a0806'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Smoke t={t * 2} x={70} y={-150} seed={6} color="#4a4038" scale={0.8} opacity={0.6} drift={-1.6} rate={0.008} />
    <rect x={0} y={-110} width={250} height={70} rx={30} fill={ink} />
    <rect x={190} y={-170} width={90} height={130} fill={ink} />
    <rect x={60} y={-160} width={26} height={50} fill={ink} />
    <rect x={-30} y={-50} width={340} height={20} fill={ink} />
    {[30, 110, 190].map((wx) => (
      <g key={wx} transform={`rotate(${t * 6} ${wx} -20)`}>
        <circle cx={wx} cy={-20} r={30} fill={ink} />
        <line x1={wx - 30} y1={-20} x2={wx + 30} y2={-20} stroke="#2a2420" strokeWidth={3} />
      </g>
    ))}
    {Array.from({length: 4}).map((_, i) => (
      <g key={i}>
        <rect x={340 + i * 200} y={-110} width={180} height={80} fill={ink} />
        <circle cx={380 + i * 200} cy={-22} r={18} fill={ink} />
        <circle cx={480 + i * 200} cy={-22} r={18} fill={ink} />
      </g>
    ))}
  </g>
);

/** row of factory sheds and chimneys (sepia history scenes) */
export const Factories: React.FC<{t: number; y: number; ink?: string}> = ({t, y, ink = '#120e0a'}) => (
  <g>
    {[120, 520, 980, 1420].map((fx, i) => (
      <g key={i}>
        <rect x={fx} y={y - 200} width={340} height={200} fill={ink} />
        {[0, 1, 2, 3].map((k) => (
          <polygon key={k} points={`${fx + k * 85},${y - 200} ${fx + k * 85 + 42},${y - 250} ${fx + k * 85 + 85},${y - 200}`} fill={ink} />
        ))}
        <rect x={fx + 260} y={y - 420} width={36} height={220} fill={ink} />
        <Smoke t={t} x={fx + 278} y={y - 440} seed={10 + i} color="#3a3128" scale={1} opacity={0.5} drift={1} />
      </g>
    ))}
  </g>
);

/** steamship silhouette on water */
export const Steamship: React.FC<{t: number; x: number; y: number; s?: number; ink?: string}> = ({t, x, y, s = 1, ink = '#0c0a08'}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.05) * 3}) scale(${s})`}>
    <Smoke t={t} x={150} y={-200} seed={14} color="#3a3430" scale={0.9} opacity={0.5} drift={-1.4} />
    <path d="M-220,-40 L260,-40 L220,10 L-180,10 Z" fill={ink} />
    <rect x={-120} y={-90} width={240} height={50} fill={ink} />
    <rect x={130} y={-190} width={40} height={100} fill={ink} />
    <line x1={-160} y1={-40} x2={-160} y2={-230} stroke={ink} strokeWidth={6} />
    <line x1={60} y1={-90} x2={60} y2={-250} stroke={ink} strokeWidth={6} />
  </g>
);

/** old Calcutta riverfront: domes, colonnades, ghats (no real building copied; a generic period skyline) */
export const OldCity: React.FC<{t: number; y: number; ink?: string}> = ({t, y, ink = '#100c08'}) => (
  <g>
    <rect x={0} y={y - 120} width={W} height={120} fill={ink} />
    {[80, 420, 760, 1180, 1560].map((bx, i) => (
      <g key={i}>
        <rect x={bx} y={y - 260 - (i % 2) * 40} width={260} height={160 + (i % 2) * 40} fill={ink} />
        {Array.from({length: 6}).map((_, k) => (
          <rect key={k} x={bx + 18 + k * 40} y={y - 230 - (i % 2) * 40} width={14} height={120} fill={mixColor(ink, '#c09a62', 0.15)} />
        ))}
        {i % 2 === 0 ? <ellipse cx={bx + 130} cy={y - 262} rx={70} ry={60} fill={ink} /> : null}
      </g>
    ))}
    <rect x={0} y={y} width={W} height={H - y} fill="#1a140e" />
    {Array.from({length: 18}).map((_, i) => (
      <line key={i} x1={i * 110 + ((t * 0.6) % 110)} y1={y + 40 + (i % 3) * 30} x2={i * 110 + 60 + ((t * 0.6) % 110)} y2={y + 40 + (i % 3) * 30} stroke="#6a5034" strokeWidth={2} opacity={0.4} />
    ))}
  </g>
);

export {clamp};
