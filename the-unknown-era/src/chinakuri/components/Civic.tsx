/**
 * Symbolic civic scenes for the inquiry and its aftermath: a court room (no faces), a round parliament colonnade,
 * report pages, a conference table, and a gavel. Nothing here reproduces a real document's text.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeOut, noise} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, Dust, Glow} from './Atmos';
import {Miner} from './Figures';

const ink = '#0b0a09';

/** court room: tall windows with light shafts, judge's bench, scales of justice */
export const Court: React.FC<{t: number; zoom?: number; sepia?: number}> = ({t, zoom = 1, sepia = 1}) => {
  const swing = Math.sin(t * 0.03) * 3;
  return (
    <AbsoluteFill style={{background: sepia ? 'linear-gradient(180deg,#2a2016 0%,#120d08 100%)' : 'linear-gradient(180deg,#141820 0%,#06070a 100%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 45%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="ct-ray" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0" stopColor="#ffe2b0" stopOpacity={0.3} />
              <stop offset="1" stopColor="#ffe2b0" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[300, 760, 1220, 1680].map((x, i) => (
            <g key={i}>
              <rect x={x - 70} y={110} width={140} height={360} rx={70} fill="#d8b884" opacity={0.22} />
              <polygon points={`${x - 70},${300} ${x + 70},${300} ${x + 330},${H} ${x + 50},${H}`} fill="url(#ct-ray)" />
            </g>
          ))}
          {/* bench */}
          <rect x={460} y={520} width={1000} height={260} fill={ink} />
          <rect x={420} y={500} width={1080} height={30} fill="#1a1510" />
          <rect x={880} y={330} width={160} height={190} rx={10} fill={ink} />
          {/* judge: a seated featureless silhouette */}
          <circle cx={960} cy={390} r={34} fill="#050505" />
          <path d="M890,520 Q900,430 960,428 Q1020,430 1030,520 Z" fill="#050505" />
          {/* scales of justice on the wall */}
          <g transform={`translate(960 205)`}>
            <line x1={0} y1={-60} x2={0} y2={40} stroke={AMBER} strokeWidth={5} />
            <g transform={`rotate(${swing})`}>
              <line x1={-110} y1={-40} x2={110} y2={-40} stroke={AMBER} strokeWidth={5} />
              {[-110, 110].map((sx) => (
                <g key={sx}>
                  <line x1={sx} y1={-40} x2={sx - 30} y2={20} stroke={AMBER} strokeWidth={2} />
                  <line x1={sx} y1={-40} x2={sx + 30} y2={20} stroke={AMBER} strokeWidth={2} />
                  <path d={`M${sx - 40},20 Q${sx},48 ${sx + 40},20 Z`} fill={AMBER} />
                </g>
              ))}
            </g>
          </g>
          {/* rows of benches with seated silhouettes */}
          {[0, 1].map((row) => (
            <g key={row}>
              <rect x={150} y={840 + row * 110} width={1620} height={30} fill="#16120d" />
              {Array.from({length: 9}).map((_, i) => (
                <g key={i}>
                  <circle cx={240 + i * 180 + row * 60} cy={790 + row * 110} r={26} fill="#060505" />
                  <path d={`M${200 + i * 180 + row * 60},850 Q${240 + i * 180 + row * 60},${800 + row * 110} ${280 + i * 180 + row * 60},${850 + row * 110} Z`} fill="#060505" />
                </g>
              ))}
            </g>
          ))}
        </svg>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Dust t={t} n={70} seed={41} o={0.45} color="#ffe2b0" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** round parliament colonnade at dusk (symbolic) */
export const Parliament: React.FC<{t: number; zoom?: number; dusk?: boolean}> = ({t, zoom = 1, dusk = true}) => {
  const cols = 34;
  return (
    <AbsoluteFill style={{background: dusk ? 'linear-gradient(180deg,#1a2236 0%,#5a4040 60%,#b0704a 100%)' : 'linear-gradient(180deg,#0a0e18 0%,#1a2030 100%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 60%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <ellipse cx={W / 2} cy={760} rx={760} ry={90} fill={ink} />
          <rect x={W / 2 - 760} y={540} width={1520} height={220} fill="#120f0c" />
          {Array.from({length: cols}).map((_, i) => {
            const a = Math.PI * (i / (cols - 1));
            const x = W / 2 - Math.cos(a) * 740;
            const sc = 0.75 + 0.25 * Math.sin(a);
            return <rect key={i} x={x - 9 * sc} y={560} width={18 * sc} height={200} fill="#2a241e" opacity={0.6 + 0.4 * Math.sin(a)} />;
          })}
          <ellipse cx={W / 2} cy={540} rx={770} ry={60} fill={ink} />
          <rect x={W / 2 - 780} y={520} width={1560} height={30} fill={ink} />
          <rect x={0} y={800} width={W} height={280} fill="#070605" />
          {/* flag pole */}
          <line x1={W / 2} y1={520} x2={W / 2} y2={330} stroke={ink} strokeWidth={6} />
          <path d={`M${W / 2},335 Q${W / 2 + 50},${330 + Math.sin(t * 0.1) * 8} ${W / 2 + 100},335 L${W / 2 + 100},395 Q${W / 2 + 50},${390 + Math.sin(t * 0.1 + 1) * 8} ${W / 2},395 Z`} fill="#141210" />
        </svg>
        <Glow x={W / 2} y={640} r={600} color="#ffcf8a" o={0.12} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** a stack of report pages; the top page shows a generic title and a stamp */
export const Report: React.FC<{t: number; title?: string; stamp?: string; stampAt?: number; lines?: number}> = ({t, title = 'जाँच रिपोर्ट', stamp, stampAt = 40, lines = 14}) => {
  const k = easeOut(clamp(t / 30));
  const sk = clamp((t - stampAt) / 8);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a2016 0%, #0a0806 80%)'}}>
      <Glow x={W / 2} y={380} r={700} color="#ffd9a0" o={0.18} />
      {[3, 2, 1, 0].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: W / 2 - 360 + i * 10,
            top: 150 + i * 8 + (1 - k) * 80,
            width: 720,
            height: 860,
            background: i === 0 ? '#e8dcc0' : '#cbbd9c',
            transform: `rotate(${(i - 1.5) * 1.6 + (i === 0 ? Math.sin(t * 0.02) * 0.4 : 0)}deg)`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            opacity: i === 0 ? k : 1,
          }}
        >
          {i === 0 ? (
            <div style={{padding: '70px 70px'}}>
              <div style={{fontFamily: F.serif, fontSize: 64, color: '#2a1c10', textAlign: 'center'}}>{title}</div>
              <div style={{height: 3, background: '#2a1c10', margin: '26px 60px 40px', opacity: 0.6}} />
              {Array.from({length: lines}).map((_, j) => (
                <div key={j} style={{height: 12, background: '#7a6a50', opacity: 0.35, margin: '20px 0', width: `${70 + noise(j, 3) * 25}%`}} />
              ))}
            </div>
          ) : null}
        </div>
      ))}
      {stamp && sk > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: W / 2 + 40,
            top: 640,
            padding: '10px 26px',
            border: '6px solid #a8281c',
            color: '#a8281c',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 56,
            transform: `rotate(-10deg) scale(${1.6 - 0.6 * sk})`,
            opacity: 0.85 * sk,
          }}
        >
          {stamp}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** conference: long table, silhouettes on both sides, papers, a hanging lamp */
export const Conference: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#1c1710 0%,#080604 100%)'}}>
    <Glow x={W / 2} y={260} r={760} color="#ffcf8a" o={0.28} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <line x1={W / 2} y1={0} x2={W / 2} y2={200} stroke="#000" strokeWidth={4} />
      <path d={`M${W / 2 - 90},250 L${W / 2 + 90},250 L${W / 2 + 40},200 L${W / 2 - 40},200 Z`} fill="#0a0806" />
      <polygon points="360,700 1560,700 1820,960 100,960" fill="#2a1e12" />
      <polygon points="360,700 1560,700 1580,720 340,720" fill="#3a2a1a" />
      {Array.from({length: 7}).map((_, i) => (
        <g key={i}>
          <rect x={460 + i * 160} y={730 + (i % 2) * 20} width={90} height={60} fill="#d8ccb0" opacity={0.7} transform={`rotate(${(i - 3) * 4} ${505 + i * 160} 760)`} />
        </g>
      ))}
      {Array.from({length: 6}).map((_, i) => (
        <g key={`l${i}`}>
          <circle cx={300 + i * 50} cy={600 + i * 60} r={34 + i * 3} fill="#050404" />
          <path d={`M${250 + i * 50},${720 + i * 60} Q${300 + i * 50},${620 + i * 60} ${350 + i * 50},${720 + i * 60} Z`} fill="#050404" />
          <circle cx={1620 - i * 50} cy={600 + i * 60} r={34 + i * 3} fill="#050404" />
          <path d={`M${1570 - i * 50},${720 + i * 60} Q${1620 - i * 50},${620 + i * 60} ${1670 - i * 50},${720 + i * 60} Z`} fill="#050404" />
        </g>
      ))}
      <Dust t={t} n={60} seed={52} o={0.4} color="#ffe2b0" />
    </svg>
  </AbsoluteFill>
);

/** shift change at the pit-top: one group arriving, one leaving, a lamp-room window */
export const ShiftChange: React.FC<{t: number; night?: boolean}> = ({t, night = true}) => (
  <AbsoluteFill style={{background: night ? 'linear-gradient(180deg,#05070d 0%,#141a26 70%,#1c2230 100%)' : '#222'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect x={0} y={840} width={W} height={240} fill="#050505" />
      <rect x={1180} y={420} width={560} height={420} fill="#0c0c0e" />
      <rect x={1260} y={520} width={180} height={120} fill="#e8f0ff" opacity={0.75} />
      <rect x={1500} y={520} width={160} height={120} fill="#e8f0ff" opacity={0.5} />
      {Array.from({length: 5}).map((_, i) => (
        <Miner key={`in${i}`} x={((t * 1.2 + i * 160) % 1300) - 200} y={850} s={1.25} t={t} pose="walk" phase={i * 1.4} rim="#bcd4ff" rimO={0.3} lampColor="#dfe9ff" />
      ))}
      {Array.from({length: 4}).map((_, i) => (
        <Miner key={`out${i}`} x={1300 - ((t * 0.9 + i * 190) % 1300)} y={880} s={1.35} t={t} pose="walk" facing={-1} phase={i * 2.1} rim="#bcd4ff" rimO={0.3} lamp={false} />
      ))}
    </svg>
    <Glow x={1350} y={580} r={360} color="#dfe9ff" o={0.35} />
  </AbsoluteFill>
);
