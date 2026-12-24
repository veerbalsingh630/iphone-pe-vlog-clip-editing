/**
 * Other interiors: leader's office, general's field tent, server hall, conference room,
 * research lab and a living room with a TV. Each returns parallax layers (needs a <Stage>).
 */
import React from 'react';
import {mixColor, noise, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {SvgLayer} from './Camera';
import {Flag, INK} from './Props';

/** wooden office with blinds, a desk, a lamp and a (silent) red phone */
export const LeaderOffice: React.FC<{t: number; night?: boolean; children?: React.ReactNode; phoneGlow?: number}> = ({t, night = true, children, phoneGlow = 0.6}) => {
  const wall = night ? '#2a1e1c' : '#6a4a38';
  const wall2 = night ? '#1a1212' : '#4a3226';
  return (
    <>
      <SvgLayer depth={0.55}>
        <defs>
          <linearGradient id="office-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={wall2} />
            <stop offset="1" stopColor={wall} />
          </linearGradient>
          <linearGradient id="office-win" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? '#0d1a3a' : '#9ad0ff'} />
            <stop offset="1" stopColor={night ? '#2a3a6a' : '#e8f4ff'} />
          </linearGradient>
        </defs>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="url(#office-wall)" />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={-560 + i * 230} y={560} width={200} height={300} fill="none" stroke="#000" strokeOpacity={0.3} strokeWidth={4} />
        ))}
        {/* tall window with blinds */}
        <rect x={620} y={70} width={680} height={560} fill="url(#office-win)" stroke={INK} strokeWidth={8} />
        {night
          ? Array.from({length: 26}).map((_, i) => {
              const r = rng(i + 3);
              return <rect key={i} x={640 + r() * 640} y={380 + r() * 220} width={10 + r() * 18} height={14} fill="#ffd98a" opacity={0.4 + 0.4 * r()} />;
            })
          : null}
        {Array.from({length: 18}).map((_, i) => (
          <rect key={i} x={620} y={80 + i * 31} width={680} height={14} fill={night ? '#3a2e2a' : '#d8c8b0'} opacity={0.88} />
        ))}
        <line x1={960} y1={70} x2={960} y2={630} stroke={INK} strokeWidth={8} />
        {/* curtains */}
        <path d="M 520 40 C 560 300 540 500 580 700 L 640 700 C 610 500 640 300 610 40 Z" fill="#6a1e22" stroke={INK} strokeWidth={5} />
        <path d="M 1400 40 C 1360 300 1380 500 1340 700 L 1280 700 C 1310 500 1280 300 1310 40 Z" fill="#6a1e22" stroke={INK} strokeWidth={5} />
        {/* fictional flag on a stand */}
        <line x1={1560} y1={180} x2={1560} y2={760} stroke="#c8a24a" strokeWidth={10} />
        <circle cx={1560} cy={172} r={14} fill="#e8c25a" stroke={INK} strokeWidth={4} />
        <Flag t={t} a="#2f4f8a" b="#e8e2cf" w={170} x={1566} y={200} s={1} emblem="star" ec="#f2d07a" />
        <rect x={-600} y={760} width={W + 1200} height={600} fill={night ? '#1a1010' : '#4a2e22'} />
        <rect x={-600} y={756} width={W + 1200} height={10} fill="#000" opacity={0.4} />
      </SvgLayer>
      {children ? <SvgLayer depth={0.8}>{children}</SvgLayer> : null}
      <SvgLayer depth={1.1}>
        {/* desk */}
        <path d="M 180 760 L 1740 760 L 1840 860 L 80 860 Z" fill="#5a3422" stroke={INK} strokeWidth={6} />
        <rect x={80} y={860} width={1760} height={320} fill="#4a2a1a" stroke={INK} strokeWidth={6} />
        <rect x={140} y={900} width={500} height={170} rx={8} fill="none" stroke="#000" strokeOpacity={0.3} strokeWidth={5} />
        <rect x={1280} y={900} width={500} height={170} rx={8} fill="none" stroke="#000" strokeOpacity={0.3} strokeWidth={5} />
        {/* lamp */}
        <path d="M 360 590 L 470 590 L 500 680 L 330 680 Z" fill="#2f5a3a" stroke={INK} strokeWidth={5} />
        <rect x={408} y={680} width={14} height={80} fill="#c8a24a" />
        <ellipse cx={415} cy={762} rx={60} ry={10} fill="#c8a24a" stroke={INK} strokeWidth={4} />
        <ellipse cx={415} cy={700} rx={260} ry={70} fill="#ffd27a" opacity={0.16} />
        {/* red phone */}
        <g transform="translate(1260 700)">
          <ellipse cx={0} cy={58} rx={130} ry={20} fill="#000" opacity={0.3} />
          <path d="M -110 58 L -80 0 L 80 0 L 110 58 Z" fill="#b5161a" stroke={INK} strokeWidth={5} />
          <path d="M -120 -10 C -120 -46 120 -46 120 -10 L 96 6 C 60 -14 -60 -14 -96 6 Z" fill="#d81e22" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={28} r={20} fill="#2a0a0a" stroke={INK} strokeWidth={4} />
          <circle cx={70} cy={40} r={7} fill="#ff6a5a" opacity={phoneGlow * (0.5 + 0.5 * Math.sin(t * 0.15))} />
        </g>
        {/* papers + pen */}
        <path d="M 760 735 L 1060 725 L 1080 775 L 770 790 Z" fill="#f2ead8" stroke={INK} strokeWidth={4} />
        <line x1={980} y1={760} x2={1110} y2={730} stroke="#1a1a1a" strokeWidth={8} strokeLinecap="round" />
      </SvgLayer>
    </>
  );
};

/** canvas field tent at night lit by a lantern; map table in the middle */
export const Tent: React.FC<{t: number; children?: React.ReactNode; table?: React.ReactNode}> = ({t, children, table}) => {
  const flick = 0.85 + 0.15 * noise(t * 0.3, 2);
  return (
    <>
      <SvgLayer depth={0.5}>
        <defs>
          <radialGradient id="tent-lamp" cx="50%" cy="30%" r="70%">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity={0.55 * flick} />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#3a2a1a" />
        {/* canvas panels sloping to the ridge */}
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M ${W / 2} -60 L ${-500 + i * 360} ${H} L ${-320 + i * 360} ${H} Z`} fill={i % 2 ? '#6a5236' : '#7a6040'} stroke="#2a1e12" strokeWidth={4} />
        ))}
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="url(#tent-lamp)" />
        <line x1={W / 2} y1={-60} x2={W / 2} y2={H} stroke="#3a2614" strokeWidth={22} />
        <rect x={-600} y={780} width={W + 1200} height={500} fill="#2a1e12" />
      </SvgLayer>
      <SvgLayer depth={0.75}>
        {/* hanging lantern */}
        <line x1={W / 2} y1={-40} x2={W / 2} y2={150} stroke={INK} strokeWidth={4} />
        <rect x={W / 2 - 30} y={150} width={60} height={80} rx={8} fill="#ffd27a" stroke={INK} strokeWidth={5} opacity={flick} />
        <circle cx={W / 2} cy={190} r={120} fill="#ffcf7a" opacity={0.16 * flick} />
        {children}
      </SvgLayer>
      <SvgLayer depth={1}>
        {/* map table */}
        <path d="M 360 760 L 1560 760 L 1700 900 L 220 900 Z" fill="#5a3a22" stroke={INK} strokeWidth={6} />
        <rect x={220} y={900} width={1480} height={40} fill="#3a2414" stroke={INK} strokeWidth={6} />
        <rect x={300} y={940} width={40} height={200} fill="#3a2414" stroke={INK} strokeWidth={5} />
        <rect x={1580} y={940} width={40} height={200} fill="#3a2414" stroke={INK} strokeWidth={5} />
        {table}
      </SvgLayer>
    </>
  );
};

/** hand-drawn parchment map with rivers, hills and moving arrows (fictional land) */
export const Parchment: React.FC<{t: number; x: number; y: number; w: number; h: number; arrows?: number; skew?: number}> = ({t, x, y, w, h, arrows = 1, skew = 0}) => {
  const r = rng(21);
  return (
    <g transform={`translate(${x} ${y}) skewX(${skew})`}>
      <path d={`M 0 8 Q ${w * 0.3} -6 ${w * 0.6} 6 T ${w} 0 L ${w - 6} ${h} Q ${w * 0.5} ${h + 10} 4 ${h - 4} Z`} fill="#e8d3a0" stroke="#6a4a22" strokeWidth={5} />
      <path d={`M ${w * 0.05} ${h * 0.7} C ${w * 0.25} ${h * 0.5} ${w * 0.3} ${h * 0.9} ${w * 0.5} ${h * 0.6} S ${w * 0.8} ${h * 0.3} ${w * 0.95} ${h * 0.45}`} fill="none" stroke="#4a7ab0" strokeWidth={6} />
      <path d={`M ${w * 0.1} ${h * 0.2} C ${w * 0.3} ${h * 0.35} ${w * 0.55} ${h * 0.15} ${w * 0.62} ${h * 0.35} S ${w * 0.85} ${h * 0.9} ${w * 0.9} ${h * 0.95}`} fill="none" stroke="#8a2a1a" strokeWidth={4} strokeDasharray="14 10" />
      {Array.from({length: 14}).map((_, i) => {
        const hx = r() * w * 0.9 + w * 0.05;
        const hy = r() * h * 0.8 + h * 0.1;
        return <path key={i} d={`M ${hx - 16} ${hy} L ${hx} ${hy - 22} L ${hx + 16} ${hy}`} fill="none" stroke="#7a5a32" strokeWidth={4} />;
      })}
      {Array.from({length: 4}).map((_, i) => {
        const k = ((t * 0.006 * arrows + i * 0.25) % 1) * arrows;
        const ax = w * (0.2 + i * 0.18);
        const ay = h * (0.25 + (i % 2) * 0.4);
        return (
          <g key={i} transform={`translate(${ax + k * 60} ${ay - k * 20})`}>
            <path d="M -40 0 L 10 0 M 0 -12 L 14 0 L 0 12" fill="none" stroke={i % 2 ? '#1a3a8a' : '#8a1a1a'} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      {Array.from({length: 6}).map((_, i) => (
        <rect key={`b${i}`} x={w * (0.15 + i * 0.13)} y={h * (0.55 + (i % 3) * 0.1)} width={26} height={16} fill={i % 2 ? '#1a3a8a' : '#8a1a1a'} stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};

/** receding server hall with blinking racks */
export const ServerHall: React.FC<{t: number; color?: string; children?: React.ReactNode}> = ({t, color = '#46e2ff', children}) => {
  const racks = (side: -1 | 1, depth: number) =>
    Array.from({length: 7}).map((_, i) => {
      const k = i / 7;
      const x = W / 2 + side * (980 - 840 * Math.pow(k, 0.7)) * (1 / (1 + depth));
      const w = 260 * (1 - k * 0.8);
      const h = 760 * (1 - k * 0.78);
      const y = 540 - h * 0.52;
      const bx = side < 0 ? x - w : x;
      return (
        <g key={`${side}-${i}`}>
          <rect x={bx} y={y} width={w} height={h} fill={mixColor('#0a1420', '#03070c', k)} stroke={INK} strokeWidth={3} />
          {Array.from({length: 16}).map((_, j) => {
            const on = noise(t * 0.2 + i * 7 + j * 3 + side * 11, 2) > 0;
            return <rect key={j} x={bx + w * 0.12} y={y + h * (0.06 + j * 0.056)} width={w * 0.76} height={h * 0.028} fill={j % 5 === 0 ? '#5aff9a' : color} opacity={(on ? 0.85 : 0.18) * (1 - k * 0.5)} />;
          })}
        </g>
      );
    });
  return (
    <>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#02060c" />
        <rect x={W / 2 - 160} y={330} width={320} height={300} fill={color} opacity={0.18} />
        <path d={`M -600 ${H + 300} L ${W / 2 - 150} 640 L ${W / 2 + 150} 640 L ${W + 600} ${H + 300} Z`} fill="#06101a" />
        {Array.from({length: 9}).map((_, i) => (
          <line key={i} x1={W / 2 - 150 + i * 37.5} y1={640} x2={-600 + i * ((W + 1200) / 8)} y2={H + 300} stroke={color} strokeOpacity={0.12} strokeWidth={2} />
        ))}
        {/* ceiling */}
        <path d={`M -600 -300 L ${W / 2 - 150} 320 L ${W / 2 + 150} 320 L ${W + 600} -300 Z`} fill="#050b14" />
        {Array.from({length: 6}).map((_, i) => {
          const k = i / 6;
          const y = 320 - 600 * Math.pow(1 - k, 1.6);
          const hw = 150 + 900 * Math.pow(1 - k, 1.6);
          return <rect key={i} x={W / 2 - hw * 0.25} y={y} width={hw * 0.5} height={6 + 14 * (1 - k)} fill="#bfe6ff" opacity={0.35} />;
        })}
        {racks(-1, 0)}
        {racks(1, 0)}
      </SvgLayer>
      {children ? <SvgLayer depth={1}>{children}</SvgLayer> : null}
    </>
  );
};

export {Flag};
