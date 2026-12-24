/**
 * YouTube thumbnail (1280×720) for "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk".
 * Same cartoon rig as the film (no photoreal faces): a split background, a warm old classroom on the left and a
 * cold glowing AI lab on the right, a cracked diploma with a big red arrow pointing at it, cartoon Musk large on the
 * right, and "YOUR DEGREE / MEANS NOTHING?" in white and yellow. Drawn on the 1920×1080 grid, scaled down.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grain, Vignette} from '../ww3doc/components/FX';
import {Lead} from '../aidoc/scenes/common';
import {AP, MUSK} from './cast';
import {Diploma, SchoolDesk} from './components/Edu';

const W = 1920;
const H = 1080;
const INK = '#14161c';
const CYAN = '#46e2ff';
const YELLOW = '#ffd23a';
const SEAM = 'M 1010 -20 L 980 220 L 1040 420 L 985 640 L 1045 860 L 1000 1100';

export const DegreeThumbnail: React.FC = () => {
  const t = 30;
  const p = AP.present(t, 1, 2, 0.25, 1);
  p.face.look = [0.5, 0.2];
  p.face.browAng = 0.35;
  p.face.browUp = 0.1;
  p.face.eyes = 'squint';
  p.face.mouth = {open: 0, wide: 0.5, round: 0, teeth: 0, smile: 0.15, lipIn: 0.3};
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1280 / W})`, transformOrigin: '0 0'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <clipPath id="tL">
              <path d={`${SEAM} L -20 1100 L -20 -20 Z`} />
            </clipPath>
            <clipPath id="tR">
              <path d={`${SEAM} L 1940 1100 L 1940 -20 Z`} />
            </clipPath>
            <radialGradient id="tWarm" cx="0.3" cy="0.4" r="0.8">
              <stop offset="0" stopColor="#ffb25a" />
              <stop offset="0.55" stopColor="#a8562a" />
              <stop offset="1" stopColor="#3a1a0e" />
            </radialGradient>
            <radialGradient id="tCold" cx="0.75" cy="0.45" r="0.8">
              <stop offset="0" stopColor="#1f6ad0" />
              <stop offset="0.5" stopColor="#0b2a66" />
              <stop offset="1" stopColor="#030a1e" />
            </radialGradient>
            <radialGradient id="tDip">
              <stop offset="0" stopColor="#fff3b0" stopOpacity={0.95} />
              <stop offset="0.45" stopColor={YELLOW} stopOpacity={0.4} />
              <stop offset="1" stopColor={YELLOW} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="tBottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.7} />
            </linearGradient>
          </defs>

          {/* LEFT: the old classroom */}
          <g clipPath="url(#tL)">
            <rect x={0} y={0} width={W} height={H} fill="url(#tWarm)" />
            <rect x={70} y={330} width={860} height={380} rx={8} fill="#8a5a2e" stroke={INK} strokeWidth={8} />
            <rect x={90} y={350} width={820} height={340} fill="#264a38" stroke={INK} strokeWidth={5} />
            <g fill="none" stroke="#e8efe4" strokeWidth={5} opacity={0.55} strokeLinecap="round">
              <path d="M 140 420 q 40 -30 80 0 t 80 0" />
              <path d="M 140 500 l 300 0 M 140 560 l 220 0 M 520 420 l 260 0 M 520 480 l 180 0" />
            </g>
            <rect x={0} y={860} width={W} height={260} fill="#6a3a1e" />
            <SchoolDesk x={260} y={900} s={1.5} />
            <SchoolDesk x={700} y={930} s={1.3} />
          </g>

          {/* RIGHT: the AI lab */}
          <g clipPath="url(#tR)">
            <rect x={0} y={0} width={W} height={H} fill="url(#tCold)" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${1060 + i * 230} ${170 + (i % 2) * 30})`}>
                <rect x={0} y={0} width={180} height={720} rx={12} fill="#0a1a38" stroke="#1e4a8a" strokeWidth={6} />
                {Array.from({length: 14}).map((_, j) => (
                  <g key={j}>
                    <rect x={18} y={26 + j * 48} width={144} height={30} rx={6} fill="#0e2650" />
                    <circle cx={142} cy={41 + j * 48} r={6} fill={(i * 7 + j * 3) % 4 === 0 ? '#ff4a4a' : CYAN} />
                  </g>
                ))}
              </g>
            ))}
            {Array.from({length: 14}).map((_, i) => {
              const y = 120 + i * 68;
              return <path key={i} d={`M 1040 ${y} L ${1200 + (i % 4) * 90} ${y} L ${1260 + (i % 4) * 90} ${y + 40} L 1940 ${y + 40}`} fill="none" stroke={CYAN} strokeWidth={4} opacity={0.35} />;
            })}
            <rect x={0} y={880} width={W} height={220} fill="#041026" />
            <line x1={1000} y1={880} x2={1940} y2={880} stroke={CYAN} strokeWidth={5} opacity={0.7} />
          </g>

          {/* the seam */}
          <path d={SEAM} stroke="#ffffff" strokeWidth={34} fill="none" opacity={0.35} style={{filter: 'blur(12px)'}} />
          <path d={SEAM} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinejoin="round" />

          {/* cartoon Musk, large on the right */}
          <g>
            <ellipse cx={1560} cy={600} rx={470} ry={520} fill={CYAN} opacity={0.22} style={{filter: 'blur(30px)'}} />
            <g style={{filter: 'drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 18px #46e2ff)'}}>
              <Lead id="thumbMusk" pose={p} outfit={MUSK} x={1560} y={1300} s={1060} t={t} rim={CYAN} facing={-1} />
            </g>
          </g>

          {/* the cracked diploma, glowing, with the red arrow */}
          <circle cx={560} cy={760} r={330} fill="url(#tDip)" />
          <Diploma x={560} y={760} s={0.88} t={t} rot={-7} crack={1} />
          <rect x={0} y={900} width={W} height={180} fill="url(#tBottom)" />
          <g transform="translate(905 610) rotate(146)">
            <path d="M -380 -36 L -150 -36 L -150 -96 L 0 0 L -150 96 L -150 36 L -380 36 Z" fill="none" stroke="#ffffff" strokeWidth={26} strokeLinejoin="round" />
            <path d="M -380 -36 L -150 -36 L -150 -96 L 0 0 L -150 96 L -150 36 L -380 36 Z" fill="#e8141a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>
        </svg>

        <Vignette amount={0.45} />
        {/* headline */}
        <AbsoluteFill style={{alignItems: 'flex-start', justifyContent: 'flex-start', padding: '36px 0 0 56px'}}>
          <div
            style={{
              fontFamily: 'Inter, Arial Black, Arial, sans-serif',
              fontWeight: 900,
              fontSize: 150,
              lineHeight: 0.98,
              letterSpacing: 1,
              WebkitTextStroke: '8px #000',
              paintOrder: 'stroke fill',
              textShadow: '0 10px 0 #000, 0 0 40px rgba(0,0,0,0.9)',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{color: '#ffffff'}}>YOUR DEGREE</div>
            <div style={{color: YELLOW}}>MEANS NOTHING?</div>
          </div>
        </AbsoluteFill>
        <Grain t={3} opacity={0.05} />
      </div>
    </AbsoluteFill>
  );
};
