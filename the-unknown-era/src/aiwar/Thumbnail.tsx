/**
 * YouTube thumbnail (1280×720) for "America vs China: The Secret War for AI Supremacy".
 * Bright cartoon style with glowing outlines: a blue U.S. half and a red Chinese half split by a
 * lightning seam, glowing circuit traces, one huge glowing AI chip pulled both ways, and
 * "WHO WINS THE AI WAR?". No real person's face. Drawn on the 1920×1080 grid, scaled down.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grain, Vignette} from '../ww3doc/components/FX';
import {GpuDie} from '../aidoc/components/Chips';
import {GOLD, NV} from '../aidoc/components/Kit';
import {CNFlag, USFlag} from '../aidoc/components/Sets';

const W = 1920;
const H = 1080;
const BLUE = '#3a9bff';
const RED = '#ff3b30';

const rng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

/** glowing circuit traces radiating from the centre toward one side */
const Traces: React.FC<{side: -1 | 1; color: string; seed: number}> = ({side, color, seed}) => {
  const r = rng(seed);
  const paths = Array.from({length: 22}).map(() => {
    const y0 = 380 + r() * 320;
    const x0 = 960 + side * 200;
    const x1 = x0 + side * (120 + r() * 220);
    const y1 = y0 + (r() - 0.5) * 360;
    const x2 = x1 + side * (200 + r() * 500);
    return {d: `M ${x0} ${y0} L ${x1} ${y0} L ${x1 + side * Math.abs(y1 - y0) * 0.6} ${y1} L ${x2} ${y1}`, end: [x2, y1] as [number, number], w: 3 + r() * 4};
  });
  return (
    <g>
      {paths.map((p, i) => (
        <g key={i}>
          <path d={p.d} stroke={color} strokeWidth={p.w + 8} fill="none" opacity={0.25} style={{filter: 'blur(6px)'}} />
          <path d={p.d} stroke={color} strokeWidth={p.w} fill="none" strokeLinejoin="round" />
          <circle cx={p.end[0]} cy={p.end[1]} r={p.w + 5} fill="#fff" stroke={color} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

export const AIWarThumbnail: React.FC = () => {
  const t = 24;
  const seam = 'M 960 -20 L 930 160 L 990 300 L 925 470 L 995 640 L 935 820 L 985 1100';
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1280 / W})`, transformOrigin: '0 0'}}>
        <AbsoluteFill style={{clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)', background: 'radial-gradient(circle at 30% 45%, #1b5fd0 0%, #0a2a6a 45%, #030a1e 100%)'}} />
        <AbsoluteFill style={{clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)', background: 'radial-gradient(circle at 70% 45%, #d0241b 0%, #6a0d0a 45%, #1e0302 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <clipPath id="thL">
              <rect x={0} y={0} width={960} height={H} />
            </clipPath>
            <clipPath id="thR">
              <rect x={960} y={0} width={960} height={H} />
            </clipPath>
            <radialGradient id="thGlow">
              <stop offset="0" stopColor="#9dff6a" stopOpacity={0.9} />
              <stop offset="0.4" stopColor={NV} stopOpacity={0.45} />
              <stop offset="1" stopColor={NV} stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* flags in the corners, big and bold */}
          <g clipPath="url(#thL)" opacity={0.95}>
            <g transform="translate(-40 40) scale(1.0)">
              <USFlag t={t} x={30} y={30} w={560} pole={0} />
            </g>
            <Traces side={-1} color={BLUE} seed={7} />
          </g>
          <g clipPath="url(#thR)" opacity={0.95}>
            <g transform="translate(40 40) scale(1.0)">
              <CNFlag t={t} x={1330} y={30} w={560} pole={0} />
            </g>
            <Traces side={1} color={RED} seed={11} />
          </g>
          {/* lightning seam */}
          <path d={seam} stroke="#fff" strokeWidth={30} fill="none" opacity={0.35} style={{filter: 'blur(12px)'}} />
          <path d={seam} stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" />
          {/* the chip */}
          <circle cx={960} cy={500} r={430} fill="url(#thGlow)" />
          {[-1, 1].map((sd) =>
            Array.from({length: 9}).map((_, i) => (
              <line key={`${sd}${i}`} x1={960 + sd * 260} y1={330 + i * 42} x2={960 + sd * (520 + (i % 3) * 120)} y2={300 + i * 52} stroke={sd < 0 ? '#bfe0ff' : '#ffd0c8'} strokeWidth={6 - (i % 3)} strokeLinecap="round" opacity={0.85} />
            )),
          )}
          <rect x={610} y={150} width={700} height={700} rx={50} fill="none" stroke={NV} strokeWidth={40} opacity={0.9} style={{filter: 'blur(16px)'}} />
          <rect x={628} y={168} width={664} height={664} rx={46} fill="none" stroke="#c8ff9a" strokeWidth={10} opacity={0.95} style={{filter: 'blur(3px)'}} />
          <GpuDie t={t} cx={960} cy={500} s={500} color={NV} on={1} />
          <rect x={712} y={252} width={496} height={496} rx={34} fill="none" stroke="#eaffd8" strokeWidth={8} />
          <text x={960} y={528} textAnchor="middle" fontFamily="Inter, Arial Black, Arial, sans-serif" fontWeight={900} fontSize={120} fill="#fff" stroke="#0a2a10" strokeWidth={10} paintOrder="stroke" letterSpacing={4}>
            AI
          </text>
          {/* sparks */}
          {Array.from({length: 26}).map((_, i) => {
            const a = (i / 26) * Math.PI * 2;
            const rr = 300 + (i % 4) * 40;
            return <circle key={i} cx={960 + Math.cos(a) * rr} cy={500 + Math.sin(a) * rr * 0.9} r={4 + (i % 3) * 3} fill={i % 2 ? '#fff6b0' : '#ffffff'} opacity={0.9} />;
          })}
          {/* bottom shade and brush stripe */}
          <rect x={0} y={760} width={W} height={320} fill="url(#thBottom2)" />
          <defs>
            <linearGradient id="thBottom2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.85} />
            </linearGradient>
          </defs>
          <path d="M 40 1000 L 1880 985 L 1860 1040 L 60 1052 Z" fill="#d4141a" opacity={0.9} />
        </svg>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40}}>
          <div
            style={{
              fontFamily: 'Inter, Arial Black, Arial, sans-serif',
              fontWeight: 900,
              fontSize: 138,
              letterSpacing: 1,
              lineHeight: 1,
              color: '#fff',
              textShadow: '0 8px 0 #000, 0 0 40px rgba(0,0,0,0.9), 0 0 6px #000',
              WebkitTextStroke: '7px #000',
              paintOrder: 'stroke fill',
              whiteSpace: 'nowrap',
            }}
          >
            WHO WINS THE <span style={{color: GOLD}}>AI WAR?</span>
          </div>
        </AbsoluteFill>
        <Vignette />
        <Grain t={3} opacity={0.06} />
      </div>
    </AbsoluteFill>
  );
};
