/**
 * The past: painted battlefields, marching columns, river borders and a war-cabinet table.
 * Uniforms and flags are fictional. Sepia/oil-paint palette to separate "history" from "today".
 */
import React from 'react';
import {Outfit} from '../../stickdoc/Stickman';
import {Pose} from '../../stickdoc/rig';
import {P, Person, heldFlag} from '../characters/cast';
import {mixColor, noise, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {SvgLayer} from './Camera';
import {Smoke} from './FX';
import {Clouds, Ridge, Sky, TreeLine} from './Nature';
import {Flag, INK} from './Props';

export const OLD_SOLDIER: Outfit = {body: '#3a4f8a', bodyShade: '#2b3b6a', sleeve: true, belt: '#efe6d0', buckle: '#d8b04a', buttons: '#e0c060', shoes: '#1d1a1a', hat: {kind: 'kepi', color: '#2b3b6a', band: '#a8282a'}};
export const OLD_SOLDIER_B: Outfit = {body: '#8a3a2a', bodyShade: '#6a2a1e', sleeve: true, belt: '#efe6d0', buckle: '#d8b04a', buttons: '#e0c060', shoes: '#1d1a1a', hat: {kind: 'kepi', color: '#4a2a1e', band: '#e0c060'}};
export const OLD_GENERAL: Outfit = {
  body: '#2b3b6a', bodyShade: '#1e2b50', sleeve: true, boards: '#e0c060', buttons: '#e0c060', belt: '#c8a24a', buckle: '#e8d080', shoes: '#141212', scarf: '#a8282a',
  hat: {kind: 'kepi', color: '#1e2b50', band: '#e0c060', plume: '#f4f0e6'},
};
export const LEADER_OLD: Outfit = {body: '#2a2a30', bodyShade: '#1e1e24', sleeve: true, lapels: '#22222a', shirt: '#f6f2ea', tie: '#7a1a1a', shoes: '#111', hair: '#9a9a9a'};

const SEPIA = {sky: '#d9b88a', far: '#a88e6a', mid: '#7a6448', near: '#5a4a32', ground: '#6a5a3a', smoke: '#cbb89a'};

export const Cannon: React.FC<{x: number; y: number; s?: number; t: number; fireAt?: number; flip?: boolean}> = ({x, y, s = 1, t, fireAt = -999, flip}) => {
  const k = t - fireAt;
  const recoil = k >= 0 && k < 20 ? Math.sin((k / 20) * Math.PI) * 14 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`translate(${-recoil} 0)`}>
        <path d="M -70 -46 L 110 -66 L 114 -50 L -64 -26 Z" fill="#2a2420" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-70} cy={-36} r={14} fill="#2a2420" stroke={INK} strokeWidth={4} />
      </g>
      <path d="M -60 -30 L 30 -30 L 10 0 L -80 0 Z" fill="#6a4a2a" stroke={INK} strokeWidth={5} />
      <circle cx={-20} cy={-14} r={34} fill="none" stroke="#4a3220" strokeWidth={10} />
      <circle cx={-20} cy={-14} r={34} fill="none" stroke={INK} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={-20} y1={-14} x2={-20 + Math.cos(i) * 32} y2={-14 + Math.sin(i) * 32} stroke="#4a3220" strokeWidth={5} />
      ))}
      {k >= 0 && k < 10 ? <circle cx={124} cy={-60} r={30 + k * 6} fill="#ffe7a0" opacity={1 - k / 10} /> : null}
    </g>
  );
};

/** a column of walking soldiers along the ground line */
export const MarchColumn: React.FC<{t: number; x0: number; y: number; n: number; s: number; gap: number; speed?: number; outfit?: Outfit; alt?: Outfit; facing?: 1 | -1; seed?: number; id: string; light?: {tint: string; amount: number}; rows?: number; rowDy?: number}> = ({
  t,
  x0,
  y,
  n,
  s,
  gap,
  speed = 1.2,
  outfit = OLD_SOLDIER,
  alt,
  facing = 1,
  seed = 1,
  id,
  light,
  rows = 1,
  rowDy = 0,
}) => {
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < n; i++) {
      const jitter = r() * gap * 0.2;
      const x = x0 + facing * (t * speed) - facing * i * gap + jitter + row * gap * 0.4;
      const pose: Pose = P.walk(t + i * 7 + row * 13, (speed / s) * 1.0, i + row * 3, 0.5);
      out.push(<Person key={`${row}-${i}`} id={`${id}-${row}-${i}`} pose={pose} outfit={alt && (i + row) % 3 === 2 ? alt : outfit} x={x} y={y + row * rowDy} s={s * (1 + row * 0.08)} facing={facing} t={t} light={light} shadow={0.25} />);
    }
  return <g>{out}</g>;
};

/** painted battlefield of the past: smoke, distant ranks, cannons, a flag bearer */
export const OldBattlefield: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky mood="dawn" sunX={1450} sunY={330} id="oldsky" />
    <SvgLayer depth={0.15}>
      <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={SEPIA.sky} opacity={0.35} />
      <Clouds t={t} seed={8} n={6} y0={90} y1={330} color="#f2dcb8" shade="#c9a888" opacity={0.8} />
    </SvgLayer>
    <SvgLayer depth={0.3}>
      <Ridge seed={21} base={640} amp={170} color={SEPIA.far} outline={false} />
      {/* distant fort */}
      <g transform="translate(1260 520)">
        <rect x={-110} y={-60} width={220} height={70} fill="#8a7458" stroke={INK} strokeWidth={4} />
        <rect x={-130} y={-110} width={50} height={120} fill="#8a7458" stroke={INK} strokeWidth={4} />
        <rect x={80} y={-110} width={50} height={120} fill="#8a7458" stroke={INK} strokeWidth={4} />
        <Flag t={t} a="#8a1a1a" b="#efe6d0" w={60} x={-105} y={-170} s={0.4} />
      </g>
      <Smoke t={t} x={1100} y={600} seed={4} color={SEPIA.smoke} scale={0.8} opacity={0.45} />
    </SvgLayer>
    <SvgLayer depth={0.5}>
      <Ridge seed={33} base={760} amp={90} color={SEPIA.mid} />
      <MarchColumn id="far" t={t} x0={300} y={720} n={18} s={55} gap={34} speed={0.6} rows={2} rowDy={14} light={{tint: '#d9b88a', amount: 0.35}} />
      <Smoke t={t} x={420} y={700} seed={9} color={SEPIA.smoke} scale={1.1} opacity={0.5} />
      <Smoke t={t + 70} x={1500} y={720} seed={12} color={SEPIA.smoke} scale={0.9} opacity={0.4} />
    </SvgLayer>
    <SvgLayer depth={0.8}>
      <Ridge seed={41} base={900} amp={50} color={SEPIA.near} />
      <Cannon x={520} y={880} s={1.3} t={t} fireAt={30} />
      <Cannon x={980} y={900} s={1.1} t={t} fireAt={75} />
      <Smoke t={t} x={680} y={820} seed={15} color="#e8dcc8" scale={0.8} opacity={0.55} rate={0.006} />
    </SvgLayer>
    <SvgLayer depth={1.1}>
      <rect x={-600} y={1000} width={W + 1200} height={300} fill="#4a3a24" />
      <TreeLine seed={5} y={1040} n={8} s={1.6} color="#4a5a2a" t={t} x0={-200} x1={500} />
      <Person id="bearer" pose={P.walk(t, 0.011, 2, 0.6)} outfit={OLD_SOLDIER_B} x={1450 + t * 0.8} y={1080} s={360} t={t} light={{tint: '#ffcf8a', amount: 0.25}} heldR={heldFlag('#8a1a1a', '#efe6d0', t)} />
    </SvgLayer>
  </>
);

/** river border with a bridge, striped border pole and soldiers crossing */
export const RiverBorder: React.FC<{t: number; modern?: boolean}> = ({t, modern}) => (
  <>
    <Sky mood={modern ? 'day' : 'dawn'} sunX={400} sunY={300} id="rbsky" />
    <SvgLayer depth={0.2}>
      <Ridge seed={55} base={560} amp={220} color={modern ? '#7f9fbf' : '#a88e6a'} snow outline={false} />
    </SvgLayer>
    <SvgLayer depth={0.45}>
      <Ridge seed={61} base={650} amp={80} color={modern ? '#5f8a5a' : '#7a6a48'} />
      <TreeLine seed={9} y={650} n={20} s={0.6} t={t} />
    </SvgLayer>
    <SvgLayer depth={0.75}>
      <rect x={-600} y={700} width={W + 1200} height={600} fill={modern ? '#6f9a4a' : '#7a6a42'} />
      {/* river running across */}
      <path d={`M -600 760 C 200 730 600 800 1100 770 S ${W + 200} 740 ${W + 600} 760 L ${W + 600} 860 C 1700 850 1300 900 900 870 S 0 840 -600 870 Z`} fill="#4a9ad8" stroke={INK} strokeWidth={4} />
      <path d="M -600 800 C 200 780 600 840 1100 815 S 1800 790 2520 805" fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="30 50" strokeDashoffset={-t * 3} />
      {/* bridge */}
      <path d="M 700 760 L 1200 760 L 1200 790 L 700 790 Z" fill="#7a5a3a" stroke={INK} strokeWidth={5} />
      <path d="M 720 790 Q 950 880 1180 790" fill="none" stroke="#5a3a22" strokeWidth={12} />
      {/* border pole */}
      <g transform="translate(1280 760)">
        <rect x={-8} y={-120} width={16} height={120} fill="#efe6d0" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-8} y={-110 + i * 36} width={16} height={18} fill="#c8302a" />
        ))}
        <path d="M 8 -90 L 210 -90 L 210 -78 L 8 -78 Z" fill="#efe6d0" stroke={INK} strokeWidth={3} transform={`rotate(${-70} 8 -84)`} />
      </g>
      <MarchColumn id="cross" t={t} x0={980} y={762} n={7} s={150} gap={80} speed={1.4} outfit={modern ? undefined : OLD_SOLDIER} />
    </SvgLayer>
    <SvgLayer depth={1.2}>
      <path d={`M -600 ${H + 50} C 200 960 700 1010 1100 990 S 1800 960 ${W + 600} 1000 L ${W + 600} ${H + 300} L -600 ${H + 300} Z`} fill={modern ? '#4f7a3a' : '#5a4a2a'} stroke={INK} strokeWidth={4} />
      {Array.from({length: 40}).map((_, i) => {
        const r = rng(i + 77);
        const x = -300 + r() * (W + 600);
        const y = 1000 + r() * 80;
        const sw = noise(t * 0.04 + i, 2) * 6;
        return <path key={i} d={`M ${x} ${y} q ${sw} -30 ${sw + 4} -60 M ${x + 8} ${y} q ${sw} -24 ${sw + 10} -46`} stroke={modern ? '#3a6a2a' : '#4a3a1e'} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
    </SvgLayer>
  </>
);

/** long war-cabinet table: leader at the head, advisors seated in profile */
export const WarTable: React.FC<{t: number; leaderPose: Pose; children?: React.ReactNode; lamp?: number}> = ({t, leaderPose, children, lamp = 1}) => {
  const adv = [
    {x: 500, f: 1 as const, o: {body: '#3a3a42', bodyShade: '#2a2a30', sleeve: true, lapels: '#30303a', shirt: '#f6f2ea', tie: '#2f4f8a', shoes: '#111', hair: '#4a3a30'}},
    {x: 760, f: 1 as const, o: OLD_GENERAL},
    {x: 1180, f: -1 as const, o: {body: '#4a3a2e', bodyShade: '#3a2c22', sleeve: true, lapels: '#3a2e24', shirt: '#f6f2ea', tie: '#7a1a1a', shoes: '#111', hair: '#1a1a1a', glasses: true}},
    {x: 1440, f: -1 as const, o: {...OLD_GENERAL, hat: {kind: 'kepi' as const, color: '#1e2b50', band: '#e0c060'}}},
  ];
  return (
    <>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a1e18" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-500 + i * 260} y={100} width={220} height={500} fill="#3a2a20" stroke="#1a1210" strokeWidth={6} />
        ))}
        {/* wall map */}
        <rect x={660} y={110} width={600} height={360} fill="#e8d3a0" stroke="#4a3220" strokeWidth={10} />
        <path d="M 700 380 C 800 300 860 420 960 330 S 1140 200 1220 280" fill="none" stroke="#4a7ab0" strokeWidth={6} />
        <path d="M 720 200 C 820 260 900 160 1000 230 S 1160 360 1220 420" fill="none" stroke="#8a2a1a" strokeWidth={4} strokeDasharray="12 9" />
        <ellipse cx={960} cy={160} rx={700} ry={220} fill="#ffcf7a" opacity={0.12 * lamp} />
        <rect x={-600} y={700} width={W + 1200} height={600} fill="#1e1410" />
      </SvgLayer>
      <SvgLayer depth={0.85}>
        <Person id="leader" pose={leaderPose} outfit={LEADER_OLD} x={960} y={800} s={420} t={t} light={{tint: '#ffcf7a', amount: 0.25}} shadow={0} />
        {/* hanging lamp */}
        <line x1={960} y1={-100} x2={960} y2={140} stroke={INK} strokeWidth={4} />
        <path d="M 880 140 L 1040 140 L 1000 100 L 920 100 Z" fill="#2f5a3a" stroke={INK} strokeWidth={4} />
        <ellipse cx={960} cy={150} rx={60} ry={10} fill="#fff0c0" opacity={lamp} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {adv.map((a, i) => {
          const pose = P.seatedLook(t, i + 4, 0.6);
          pose.face.look = [0.5, -0.2];
          return <Person key={i} id={`adv${i}`} pose={pose} outfit={a.o} x={a.x} y={1040} s={420} facing={a.f} t={t} light={{tint: '#ffcf7a', amount: 0.2}} shadow={0} />;
        })}
        {/* table in perspective */}
        <path d="M 760 760 L 1160 760 L 1500 1100 L 420 1100 Z" fill="#5a3422" stroke={INK} strokeWidth={6} />
        <path d="M 820 780 L 1100 780 L 1300 980 L 620 980 Z" fill="#e8d3a0" stroke="#6a4a22" strokeWidth={4} opacity={0.95} />
        <path d="M 680 940 C 800 860 900 960 1000 880 S 1200 820 1260 900" fill="none" stroke="#4a7ab0" strokeWidth={5} />
        {children}
      </SvgLayer>
    </>
  );
};

export {mixColor};
