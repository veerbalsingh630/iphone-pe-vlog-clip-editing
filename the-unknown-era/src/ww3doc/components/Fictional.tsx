/**
 * The hypothetical crisis (chapter 3). Two FICTIONAL neighbouring nations ("NATION A" / "NATION B")
 * — invented coastlines, a border river and a mountain range — so no real country is shown as
 * responsible for an invented incident. Also: a mountain border pass, TV news sets, a wall of
 * screens, a protest crowd, a tense meeting table and a wall clock.
 */
import React from 'react';
import {Outfit} from '../../stickdoc/Stickman';
import {Pose} from '../../stickdoc/rig';
import {CIV, DIPLOMAT_A, DIPLOMAT_B, DIPLOMAT_C, P, Person, SOLDIER} from '../characters/cast';
import {clamp, fbm, mixColor, noise, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {SvgLayer} from './Camera';
import {Ridge, Sky} from './Nature';
import {Flag, INK} from './Props';

export const NATION_A = {a: '#2f6f9f', b: '#e8e2cf', land: '#b8c98a', emblem: 'diamond' as const, ec: '#f2d07a'};
export const NATION_B = {a: '#7a3a6a', b: '#e0b860', land: '#d8c08a', emblem: 'ring' as const, ec: '#f4eee0'};
export const SOLDIER_A: Outfit = {...SOLDIER, body: '#4a6a8a', bodyShade: '#3a5470', hat: {kind: 'helmet', color: '#3a5a7a', strap: '#1a2a3a'}};
export const SOLDIER_B: Outfit = {...SOLDIER, body: '#7a6a4a', bodyShade: '#5e5238', hat: {kind: 'helmet', color: '#6a5a3a', strap: '#2a2014'}};

type MapStyle = 'painted' | 'digital' | 'alert';
const MSTY: Record<MapStyle, {sea0: string; sea1: string; a: string; b: string; edge: string; river: string; border: string; mtn: string}> = {
  painted: {sea0: '#3a7ab8', sea1: '#1e4f86', a: NATION_A.land, b: NATION_B.land, edge: '#3d4a2a', river: '#5ab8f0', border: '#fff7dc', mtn: '#8a7458'},
  digital: {sea0: '#071a2b', sea1: '#030c16', a: '#0e3247', b: '#16304a', edge: '#46e2ff', river: '#36d0ff', border: '#ffffff', mtn: '#2a7a96'},
  alert: {sea0: '#1f0710', sea1: '#0c0306', a: '#3a1018', b: '#4a1820', edge: '#ff5a4a', river: '#ff8a6a', border: '#ffd0a0', mtn: '#8a3a32'},
};

// procedural continent outline (centre 960,540), split by a river from north to south
const coast = (() => {
  const pts: [number, number][] = [];
  const n = 120;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + fbm(Math.cos(a) * 1.8 + 3, 5) * 0.35 + fbm(Math.sin(a) * 2.4 + 9, 8) * 0.18;
    pts.push([960 + Math.cos(a) * 760 * r, 540 + Math.sin(a) * 400 * r]);
  }
  return pts;
})();
const riverPts = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 30; i++) {
    const y = 60 + (i / 30) * 960;
    pts.push([960 + fbm(i * 0.25, 3) * 160 + Math.sin(i * 0.5) * 40, y]);
  }
  return pts;
})();
const toD = (p: [number, number][], close = false) => 'M ' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + (close ? ' Z' : '');

export const FictionalMap: React.FC<{t: number; style?: MapStyle; heat?: number; labels?: number; pulses?: number; mtn?: number; cities?: number}> = ({t, style = 'painted', heat = 0, labels = 1, pulses = 0, mtn = 1, cities = 1}) => {
  const S = MSTY[style];
  const coastD = toD(coast, true);
  const westD = toD([[-400, -400], [riverPts[0][0], -400], ...riverPts, [riverPts[riverPts.length - 1][0], H + 400], [-400, H + 400]], true);
  const r = rng(4);
  const cityPts = Array.from({length: 14}).map(() => [500 + r() * 900, 260 + r() * 520] as [number, number]).filter(([x, y]) => Math.abs(x - 960) > 90);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id={`fsea-${style}`} cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor={S.sea0} />
          <stop offset="1" stopColor={S.sea1} />
        </radialGradient>
        <clipPath id="fland">
          <path d={coastD} />
        </clipPath>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#fsea-${style})`} />
      {style === 'painted'
        ? Array.from({length: 9}).map((_, i) => (
            <path key={i} d={`M -200 ${80 + i * 120} q 60 -14 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke="#ffffff" strokeOpacity={0.1} strokeWidth={3} transform={`translate(${((t * 0.4 + i * 140) % 2400) - 300} 0)`} />
          ))
        : Array.from({length: 24}).map((_, i) => <line key={i} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke={S.edge} strokeOpacity={0.08} />)}
      <path d={coastD} fill="none" stroke={S.edge} strokeOpacity={0.35} strokeWidth={22} />
      <g clipPath="url(#fland)">
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={S.b} />
        <path d={westD} fill={S.a} />
        {heat > 0 ? <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#ff3a2a" opacity={0.35 * heat * (0.7 + 0.3 * Math.sin(t * 0.2))} /> : null}
        {/* relief shading */}
        {style === 'painted'
          ? Array.from({length: 40}).map((_, i) => <circle key={i} cx={300 + r() * 1300} cy={200 + r() * 700} r={40 + r() * 80} fill="#000" opacity={0.04} />)
          : null}
        {/* mountains along the border */}
        {mtn > 0
          ? riverPts.slice(3, 26).map(([x, y], i) => {
              const mx = x + (i % 2 ? 90 : -110) + noise(i, 4) * 30;
              const s = 34 + (i % 3) * 10;
              return (
                <g key={i} opacity={mtn}>
                  <path d={`M ${mx - s} ${y + 10} L ${mx} ${y - s * 1.2} L ${mx + s} ${y + 10} Z`} fill={S.mtn} stroke={S.edge} strokeWidth={3} strokeLinejoin="round" />
                  <path d={`M ${mx - s * 0.32} ${y - s * 0.8} L ${mx} ${y - s * 1.2} L ${mx + s * 0.32} ${y - s * 0.8} Z`} fill={style === 'painted' ? '#f7f3ea' : S.border} opacity={0.9} />
                </g>
              );
            })
          : null}
        {/* border river */}
        <path d={toD(riverPts)} fill="none" stroke={S.river} strokeWidth={16} strokeLinecap="round" />
        <path d={toD(riverPts)} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="20 40" strokeDashoffset={-t * 2} />
        <path d={toD(riverPts)} fill="none" stroke={S.border} strokeWidth={4} strokeDasharray="18 12" transform="translate(16 0)" opacity={0.85} />
        {/* cities */}
        {cityPts.map(([x, y], i) => (
          <g key={i} opacity={cities}>
            <circle cx={x} cy={y} r={i % 4 === 0 ? 12 : 7} fill={style === 'painted' ? '#ffffff' : S.edge} stroke={INK} strokeWidth={3} />
          </g>
        ))}
        {pulses > 0
          ? cityPts.map(([x, y], i) => {
              const ph = ((t * 0.02 + i * 0.13) % 1);
              return <circle key={`p${i}`} cx={x} cy={y} r={10 + ph * 60} fill="none" stroke={style === 'alert' ? '#ff5a4a' : '#46e2ff'} strokeWidth={3} opacity={(1 - ph) * pulses} />;
            })
          : null}
      </g>
      <path d={coastD} fill="none" stroke={style === 'painted' ? INK : S.edge} strokeWidth={5} strokeLinejoin="round" />
      {labels > 0 ? (
        <g opacity={labels} fontFamily="Inter, Arial, sans-serif" fontWeight={900} letterSpacing={8} textAnchor="middle">
          <text x={600} y={560} fontSize={44} fill={style === 'painted' ? '#2a3a22' : S.border} opacity={0.85}>
            NATION A
          </text>
          <text x={1340} y={560} fontSize={44} fill={style === 'painted' ? '#4a3a1a' : S.border} opacity={0.85}>
            NATION B
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** ground-level mountain border pass: fence, gate, watchtowers, guards on both sides */
export const BorderPass: React.FC<{t: number; tension?: number}> = ({t, tension = 1}) => {
  const guard = (seed: number, turn: number): Pose => {
    const p = P.idle(t, seed, turn);
    p.face.browAng = 0.4 * tension;
    p.face.look = [turn > 0 ? 0.8 : -0.8, 0];
    return p;
  };
  return (
    <>
      <Sky mood="storm" id="pass" />
      <SvgLayer depth={0.15}>
        <Ridge seed={141} base={560} amp={300} color="#5a6a7a" snow outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={144} base={700} amp={160} color="#4a5a5a" snow />
      </SvgLayer>
      <SvgLayer depth={0.75}>
        <rect x={-600} y={780} width={W + 1200} height={600} fill="#5a6248" />
        {/* watchtowers */}
        {[260, 1660].map((x, i) => (
          <g key={i}>
            <path d={`M ${x - 50} 800 L ${x - 30} 520 L ${x + 30} 520 L ${x + 50} 800`} fill="none" stroke="#3a3020" strokeWidth={12} />
            <rect x={x - 70} y={460} width={140} height={70} fill="#6a5a40" stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 90} 460 L ${x} 410 L ${x + 90} 460 Z`} fill="#4a3a28" stroke={INK} strokeWidth={5} />
            <path d={`M ${x} 480 L ${x + (i ? -1 : 1) * 900} ${700 + Math.sin(t * 0.03 + i) * 60} L ${x + (i ? -1 : 1) * 900} ${780 + Math.sin(t * 0.03 + i) * 60} Z`} fill="#fff8d8" opacity={0.08} />
          </g>
        ))}
        <Flag t={t} a={NATION_A.a} b={NATION_A.b} emblem={NATION_A.emblem} ec={NATION_A.ec} x={560} y={560} s={1} w={130} />
        <Flag t={t + 20} a={NATION_B.a} b={NATION_B.b} emblem={NATION_B.emblem} ec={NATION_B.ec} x={1360} y={560} s={1} w={130} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {/* fence with gate in the middle */}
        {Array.from({length: 30}).map((_, i) => {
          const x = -400 + i * 100;
          if (x > 860 && x < 1060) return null;
          return <line key={i} x1={x} y1={800} x2={x} y2={940} stroke="#3a3a3a" strokeWidth={8} />;
        })}
        {[820, 860, 900].map((y) => (
          <g key={y}>
            <line x1={-400} y1={y} x2={860} y2={y} stroke="#4a4a4a" strokeWidth={4} />
            <line x1={1060} y1={y} x2={2320} y2={y} stroke="#4a4a4a" strokeWidth={4} />
          </g>
        ))}
        <rect x={880} y={830} width={160} height={16} fill="#efe6d0" stroke={INK} strokeWidth={3} />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={880 + k * 40} y={830} width={20} height={16} fill="#c8302a" />
        ))}
        <Person id="ga1" pose={guard(1, 0.6)} outfit={SOLDIER_A} x={640} y={1000} s={420} t={t} light={{tint: '#8090a0', amount: 0.25}} />
        <Person id="ga2" pose={guard(2, 0.6)} outfit={SOLDIER_A} x={380} y={1030} s={440} t={t} light={{tint: '#8090a0', amount: 0.25}} />
        <Person id="gb1" pose={guard(3, 0.6)} outfit={SOLDIER_B} x={1280} y={1000} s={420} facing={-1} t={t} light={{tint: '#8090a0', amount: 0.25}} />
        <Person id="gb2" pose={guard(4, 0.6)} outfit={SOLDIER_B} x={1540} y={1030} s={440} facing={-1} t={t} light={{tint: '#8090a0', amount: 0.25}} />
      </SvgLayer>
    </>
  );
};

/** TV news frame: anchor in a studio, abstract lower-third, LIVE bug; `fake` adds SIMULATED label */
export const NewsTV: React.FC<{t: number; x: number; y: number; w: number; tone?: string; anchor?: Outfit; seed?: number; fake?: boolean; arrow?: 'up' | 'down'; podium?: boolean; glitch?: number}> = ({
  t,
  x,
  y,
  w,
  tone = '#2f6fc4',
  anchor = DIPLOMAT_C,
  seed = 1,
  fake,
  arrow,
  podium,
  glitch = 0,
}) => {
  const h = w * 0.5625;
  const s = w / 1920;
  const pose = P.idle(t, seed, 0.15);
  const talk = Math.abs(Math.sin(t * 0.55 + seed)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.13 + seed)));
  pose.face.mouth = {open: talk * 0.6, wide: 0.45, round: 0.1, teeth: 0.2, smile: 0.1, lipIn: 0};
  pose.armR = {a1: 0.6 + Math.sin(t * 0.1 + seed) * 0.2, a2: 1.2};
  const gx = glitch > 0 && Math.floor(t / 2) % 3 === 0 ? 30 * glitch : 0;
  const id = `tv${seed}-${Math.round(x)}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={x - 14 * s - 6} y={y - 14 * s - 6} width={w + 28 * s + 12} height={h + 28 * s + 12} rx={10} fill="#0a0a0e" stroke={INK} strokeWidth={4} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x + gx} ${y}) scale(${s})`}>
          <rect x={0} y={0} width={1920} height={1080} fill={mixColor(tone, '#000', 0.55)} />
          <circle cx={1400} cy={420} r={520} fill={tone} opacity={0.35} />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={1000 + i * 120} y={120} width={80} height={600} fill="#ffffff" opacity={0.05} />
          ))}
          {podium ? (
            <g>
              <Person id={`${id}-a`} pose={pose} outfit={anchor} x={960} y={1300} s={900} t={t} shadow={0} />
              <path d="M 720 760 L 1200 760 L 1160 1080 L 760 1080 Z" fill="#3a2a22" stroke={INK} strokeWidth={8} />
              <circle cx={960} cy={880} r={60} fill="none" stroke="#e8c25a" strokeWidth={8} />
              {[-1, 1].map((sd) => (
                <line key={sd} x1={960 + sd * 50} y1={760} x2={960 + sd * 90} y2={640} stroke={INK} strokeWidth={10} />
              ))}
            </g>
          ) : (
            <g>
              <Person id={`${id}-a`} pose={pose} outfit={anchor} x={700} y={1350} s={950} t={t} shadow={0} />
              <rect x={300} y={860} width={1000} height={220} fill="#1a1e2a" stroke={INK} strokeWidth={8} />
            </g>
          )}
          {arrow ? (
            <g transform="translate(1520 380)">
              <circle r={150} fill={arrow === 'up' ? '#2f9f5a' : '#c8302a'} stroke={INK} strokeWidth={10} />
              <path d={arrow === 'up' ? 'M 0 -90 L 70 10 L 25 10 L 25 90 L -25 90 L -25 10 L -70 10 Z' : 'M 0 90 L 70 -10 L 25 -10 L 25 -90 L -25 -90 L -25 -10 L -70 -10 Z'} fill="#fff" />
            </g>
          ) : null}
          {/* lower third */}
          <rect x={0} y={880} width={1920} height={120} fill={fake ? '#8a1a1a' : '#c8302a'} />
          <rect x={60} y={910} width={700} height={22} fill="#fff" />
          <rect x={60} y={950} width={460} height={18} fill="#fff" opacity={0.6} />
          <rect x={0} y={1000} width={1920} height={80} fill="#111" />
          <rect x={-((t * 8) % 400)} y={1025} width={3000} height={24} fill="url(#none)" />
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={((i * 260 - t * 8) % 3120 + 3120) % 3120 - 300} y={1028} width={180} height={20} fill="#ddd" opacity={0.6} />
          ))}
          <rect x={60} y={60} width={150} height={64} rx={6} fill="#e0201a" />
          <text x={135} y={106} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={42} fill="#fff">
            LIVE
          </text>
          {fake ? (
            <g>
              <rect x={1240} y={50} width={620} height={110} rx={8} fill="#000" opacity={0.75} stroke="#ffcf5a" strokeWidth={6} />
              <text x={1550} y={128} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={68} letterSpacing={10} fill="#ffcf5a">
                SIMULATED
              </text>
            </g>
          ) : null}
        </g>
        {glitch > 0 && Math.floor(t / 3) % 2 === 0 ? <rect x={x} y={y + h * noise(t, 3) * 0.5 + h * 0.4} width={w} height={h * 0.08} fill="#46e2ff" opacity={0.5} /> : null}
      </g>
    </g>
  );
};

/** a grid of screens that multiplies outward (spread across millions of screens) */
export const ScreenWall: React.FC<{t: number; k: number; render: (x: number, y: number, w: number, i: number) => React.ReactNode}> = ({k, render}) => {
  const out: React.ReactNode[] = [];
  const levels = 5;
  for (let lv = 0; lv < levels; lv++) {
    const w = 520 / Math.pow(1.9, lv);
    const n = Math.pow(2, lv + 1) + 1;
    const vis = clamp(k * levels - lv);
    if (vis <= 0) continue;
    for (let i = 0; i < n * n; i++) {
      const cx = (i % n) - (n - 1) / 2;
      const cy = Math.floor(i / n) - (n - 1) / 2;
      if (lv > 0 && Math.abs(cx) < (Math.pow(2, lv) + 1) / 2 - 0.5 && Math.abs(cy) < (Math.pow(2, lv) + 1) / 2 - 0.5) continue;
      const x = 960 + cx * w * 1.15 - w / 2;
      const y = 540 + cy * w * 0.5625 * 1.15 - (w * 0.5625) / 2;
      if (x > W + 100 || y > H + 100 || x < -w - 100 || y < -w - 100) continue;
      out.push(
        <g key={`${lv}-${i}`} opacity={vis}>
          {render(x, y, w, lv * 100 + i)}
        </g>,
      );
    }
  }
  return <g>{out}</g>;
};

/** crowd silhouettes with blank placards, in rows */
export const Crowd: React.FC<{t: number; rows?: number; n?: number; y?: number; s?: number; tint?: string; seed?: number; signs?: boolean}> = ({t, rows = 3, n = 9, y = 1000, s = 300, tint = '#30203a', seed = 2, signs = true}) => {
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let row = rows - 1; row >= 0; row--) {
    for (let i = 0; i < n; i++) {
      const x = -100 + (i + (row % 2) * 0.5) * ((W + 200) / n) + r() * 40;
      const pose = P.idle(t, i + row * 10, r() < 0.5 ? 0.6 : -0.6);
      const raise = signs && r() < 0.5;
      if (raise) {
        pose.armR = {a1: 2.7 + Math.sin(t * 0.15 + i) * 0.15, a2: 0.2};
      }
      pose.face.mouth = {open: 0.3 + 0.3 * Math.abs(Math.sin(t * 0.3 + i)), wide: 0.5, round: 0.4, teeth: 0, smile: -0.2, lipIn: 0};
      pose.face.browAng = 0.5;
      const sc = s * (1 - row * 0.15);
      const sign = (hand: [number, number]) => (
        <g>
          <line x1={hand[0]} y1={hand[1]} x2={hand[0]} y2={hand[1] - 0.3} stroke="#5a3a22" strokeWidth={0.02} />
          <rect x={hand[0] - 0.13} y={hand[1] - 0.46} width={0.26} height={0.17} fill={['#f2ead8', '#ffcf5a', '#e8e2cf'][i % 3]} stroke="#1b1620" strokeWidth={0.012} />
          <path d={`M ${hand[0] - 0.08} ${hand[1] - 0.38} L ${hand[0]} ${hand[1] - 0.42} L ${hand[0] + 0.08} ${hand[1] - 0.36}`} stroke="#c8302a" strokeWidth={0.02} fill="none" />
        </g>
      );
      out.push(<Person key={`${row}-${i}`} id={`cr${seed}-${row}-${i}`} pose={pose} outfit={CIV[(i + row) % 5]} x={x} y={y - row * 60} s={sc} facing={i % 2 ? 1 : -1} t={t} light={{tint, amount: 0.35 + row * 0.15}} heldR={raise ? sign : undefined} />);
    }
  }
  return <g>{out}</g>;
};

/** tense diplomatic meeting: two delegations across a table; one leans in, pointing */
export const MeetingTable: React.FC<{t: number; heat?: number; point?: number}> = ({t, heat = 1, point = 1}) => {
  const left = [DIPLOMAT_A, DIPLOMAT_C];
  const right = [DIPLOMAT_B, {...DIPLOMAT_A, body: '#3a4a3a', bodyShade: '#2a3a2a', tie: '#e8c25a', hair: '#6a4a3a'}];
  return (
    <>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a2228" />
        {[...Array(7)].map((_, i) => (
          <rect key={i} x={-400 + i * 400} y={100} width={300} height={560} fill="#352a30" stroke="#1a1214" strokeWidth={6} />
        ))}
        <Flag t={t} a={NATION_A.a} b={NATION_A.b} emblem={NATION_A.emblem} ec={NATION_A.ec} x={260} y={300} s={1} w={140} />
        <Flag t={t + 30} a={NATION_B.a} b={NATION_B.b} emblem={NATION_B.emblem} ec={NATION_B.ec} x={1600} y={300} s={1} w={140} />
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#241a1c" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {left.map((o, i) => {
          const p = P.seatedLook(t, i + 1, 0.6);
          if (i === 0 && point > 0) {
            p.lean = 0.25 * point;
            p.armR = {a1: 1.4, a2: 0.2};
            p.face.browAng = 0.6 * heat;
            p.face.mouth = {open: 0.35 + 0.25 * Math.abs(Math.sin(t * 0.5)), wide: 0.5, round: 0.2, teeth: 0.4, smile: -0.4, lipIn: 0};
          } else {
            p.face.browAng = -0.3 * heat;
          }
          return <Person key={i} id={`ml${i}`} pose={p} outfit={o} x={560 - i * 300} y={1060} s={520} t={t} light={{tint: '#ffd8a0', amount: 0.2}} shadow={0} />;
        })}
        {right.map((o, i) => {
          const p = P.seatedLook(t, i + 5, 0.6);
          p.face.browAng = (i === 0 ? 0.5 : -0.4) * heat;
          p.face.mouth.smile = -0.4 * heat;
          return <Person key={i} id={`mr${i}`} pose={p} outfit={o} x={1360 + i * 300} y={1060} s={520} facing={-1} t={t} light={{tint: '#ffd8a0', amount: 0.2}} shadow={0} />;
        })}
        <path d="M 520 820 L 1400 820 L 1480 900 L 440 900 Z" fill="#5a3a2a" stroke={INK} strokeWidth={6} />
        <rect x={440} y={900} width={1040} height={200} fill="#3a2418" stroke={INK} strokeWidth={6} />
        {[700, 1220].map((x) => (
          <g key={x}>
            <rect x={x - 40} y={806} width={80} height={10} fill="#f2ead8" stroke={INK} strokeWidth={2} />
            <rect x={x + 60} y={780} width={18} height={30} fill="#bfe6ff" opacity={0.7} stroke={INK} strokeWidth={2} />
          </g>
        ))}
      </SvgLayer>
    </>
  );
};

/** analog wall clock (second hand can be sped up) */
export const WallClock: React.FC<{t: number; x: number; y: number; r: number; speed?: number}> = ({t, x, y, r, speed = 1}) => {
  const sec = ((t / 30) * speed) % 60;
  const a = (sec / 60) * Math.PI * 2;
  const m = (((t / 30) * speed) / 60 + 47) / 60 * Math.PI * 2;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.08} fill="#2a2a30" stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={r} fill="#f4f0e6" stroke={INK} strokeWidth={6} />
      {Array.from({length: 60}).map((_, i) => {
        const aa = (i / 60) * Math.PI * 2;
        const l = i % 5 === 0 ? 0.14 : 0.05;
        return <line key={i} x1={x + Math.sin(aa) * r * 0.92} y1={y - Math.cos(aa) * r * 0.92} x2={x + Math.sin(aa) * r * (0.92 - l)} y2={y - Math.cos(aa) * r * (0.92 - l)} stroke={INK} strokeWidth={i % 5 === 0 ? 8 : 3} />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin(m) * r * 0.6} y2={y - Math.cos(m) * r * 0.6} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin(m * 12) * r * 0.4} y2={y - Math.cos(m * 12) * r * 0.4} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <line x1={x - Math.sin(a) * r * 0.15} y1={y + Math.cos(a) * r * 0.15} x2={x + Math.sin(a) * r * 0.85} y2={y - Math.cos(a) * r * 0.85} stroke="#c8302a" strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.05} fill="#c8302a" />
    </g>
  );
};
