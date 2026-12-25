// YouTube thumbnails for the Chinakuri film (VEERBAL LODHI). Rendered at 1920x1080 and scaled to 1280x720.
// People are silhouettes only. Every word on a thumbnail is backed by the film's sourced script.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Glow} from './components/Atmos';
import {Memorial} from './components/Cards';
import {SplitEras} from './components/Extras';
import {MinerFront, Tunnel} from './components/Tunnel';
import {BlastFront} from './components/Machines';
import {Grain} from '../ww3doc/components/FX';
import {F, loadFonts} from './lib/fonts';
import {rng} from '../ww3doc/lib/math';

loadFonts();

const stroke = (w: number, c = '#000'): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});
const drop = '0 10px 30px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.7)';

const Brand: React.FC<{right?: boolean}> = ({right}) => (
  <div style={{position: 'absolute', top: 44, [right ? 'right' : 'left']: 56, fontFamily: F.sans, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: '#f6e6c8', textShadow: drop, ...stroke(1.5)}}>VEERBAL LODHI</div>
);

const Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    <Grain t={7} opacity={0.06} />
  </>
);

/** A: the same colliery, death twice: 1958 | 2026 */
const TwoEras: React.FC = () => (
  <AbsoluteFill>
    <SplitEras t={60} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: F.title, fontSize: 250, lineHeight: 1.05, color: '#fff3dc', textShadow: drop, ...stroke(10)}}>
      दो बार लौटी <span style={{color: '#ff3b30'}}>मौत</span>
    </div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

/** B: 176 lamps, one blast */
const Lamps: React.FC = () => (
  <AbsoluteFill>
    <Memorial t={400} count={176} />
    <Glow x={960} y={-80} r={900} color="#ff4a1a" o={0.55} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: F.title, fontSize: 380, lineHeight: 1, color: '#ffd27a', textShadow: drop, ...stroke(12)}}>176</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: F.title, fontSize: 150, lineHeight: 1.1, color: '#fff3dc', textShadow: drop, ...stroke(9)}}>
      ज़िंदगियाँ · <span style={{color: '#ff3b30'}}>एक धमाका</span>
    </div>
    <div style={{position: 'absolute', right: 56, bottom: 44, fontFamily: F.title, fontSize: 64, color: '#f6e6c8', textShadow: drop, ...stroke(4)}}>1958</div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

/** C: a lone miner in a smoke-filled roadway */
const Roadway: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 380, top: 0, width: 1920, height: 1080}}>
      <Tunnel t={40} camZ={3} lamps={0.95} smoke={0.25} damage={0.8} embers={0.8} farGlow={{color: '#ff6a20', k: 0.7}} figures={[{x: 0, z: 8.6, facing: 'toward', t: 40, walk: false}]} />
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.7) 38%, rgba(0,0,0,0) 62%)'}} />
    <div style={{position: 'absolute', left: 70, top: 230, width: 1000, fontFamily: F.title, fontSize: 168, lineHeight: 1.12, color: '#fff3dc', textShadow: drop, ...stroke(9)}}>
      ज़मीन के नीचे
      <br />
      <span style={{color: '#ffb347'}}>क्या हुआ?</span>
    </div>
    <div style={{position: 'absolute', left: 74, top: 700, fontFamily: F.sans, fontWeight: 800, fontSize: 60, color: '#ff3b30', textShadow: drop, ...stroke(3)}}>चिनाकुरी · 1958</div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

/** sparks and rocks flung out of the blast, frozen mid-flight */
const Debris: React.FC<{cx: number; cy: number}> = ({cx, cy}) => {
  const r = rng(11);
  const sparks = Array.from({length: 46}, () => {
    const a = r() * Math.PI * 2;
    const d = 260 + r() * 700;
    const len = 50 + r() * 170;
    return {a, d, len, w: 2 + r() * 3.5, o: 0.45 + r() * 0.5};
  });
  const rocks = Array.from({length: 16}, () => {
    const a = r() * Math.PI * 2;
    const d = 330 + r() * 620;
    return {a, d, s: 10 + r() * 26, rot: r() * 360};
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="spk" x1="0" x2="1">
          <stop offset="0" stopColor="#ff7a2a" stopOpacity={0} />
          <stop offset="1" stopColor="#fff1c4" stopOpacity={1} />
        </linearGradient>
      </defs>
      {sparks.map((p, i) => {
        const x1 = cx + Math.cos(p.a) * p.d;
        const y1 = cy + Math.sin(p.a) * p.d * 0.62;
        return (
          <g key={i} transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(Math.sin(p.a) * 0.62, Math.cos(p.a)) * 180) / Math.PI})`}>
            <rect x={-p.len} y={-p.w / 2} width={p.len} height={p.w} rx={p.w / 2} fill="url(#spk)" opacity={p.o} />
          </g>
        );
      })}
      {rocks.map((k, i) => (
        <g key={`r${i}`} transform={`translate(${cx + Math.cos(k.a) * k.d} ${cy + Math.sin(k.a) * k.d * 0.62}) rotate(${k.rot}) scale(${k.s / 20})`}>
          <path d="M-20,-6 L-8,-18 L12,-14 L20,2 L8,16 L-14,12 Z" fill="#ff8a3a" opacity={0.55} transform="translate(-2 -2)" />
          <path d="M-20,-6 L-8,-18 L12,-14 L20,2 L8,16 L-14,12 Z" fill="#0a0705" />
        </g>
      ))}
    </svg>
  );
};

/** D/E: a blast tearing down the roadway behind a miner running for his life; one line of text */
const BlastLine: React.FC<{text: React.ReactNode}> = ({text}) => (
  <AbsoluteFill style={{background: '#050403'}}>
    <Tunnel t={40} camZ={2} lamps={0.55} smoke={0.15} damage={0.35} embers={1} farGlow={{color: '#ff5a1a', k: 1}} />
    <BlastFront t={40} k={0.1} cx={960} cy={520} color="#ff5a1a" />
    <Glow x={960} y={520} r={520} color="#ff3a10" o={0.45} />
    <Glow x={960} y={500} r={170} color="#fff4d0" o={0.9} />
    <Debris cx={960} cy={510} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 28%, rgba(0,0,0,0.55) 80%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <MinerFront x={1330} y={1110} s={3.3} t={9} facing="toward" walk />
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.92) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.title, fontSize: 184, lineHeight: 1.05, color: '#fff3dc', textShadow: drop, ...stroke(11)}}>
      {text}
    </div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

const Again: React.FC = () => <BlastLine text={<>68 साल बाद <span style={{color: '#ff3b30'}}>फिर धमाका!</span></>} />;
const SameMine: React.FC = () => <BlastLine text={<>फिर वही खदान, <span style={{color: '#ff3b30'}}>फिर मौत!</span></>} />;

export type ThumbVariant = 'A' | 'B' | 'C' | 'D' | 'E';
const VARIANTS: Record<ThumbVariant, React.FC> = {A: TwoEras, B: Lamps, C: Roadway, D: Again, E: SameMine};
export const ChinakuriThumb: React.FC<{variant: ThumbVariant}> = ({variant}) => {
  const V = VARIANTS[variant];
  return <V />;
};
