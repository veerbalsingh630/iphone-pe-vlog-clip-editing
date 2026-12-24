/**
 * FINAL — The Final Warning (08:34 – 10:00). Callback to the opening (red lines on Earth), the honest
 * answer (nobody knows), the risk recipe, the other possibility, then the pull-back: red zones fade,
 * peaceful scenes, Earth, a human silhouette, THE UNKNOWN ERA, final impact.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {ANALYST3, CIV, COMMANDER, DIPLOMAT_A, P, Person, SCIENTIST} from '../characters/cast';
import {AICore, AIHead, DataStreams} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Logo, Motes, Rays} from '../components/FX';
import {Crowd, FictionalMap} from '../components/Fictional';
import {Globe, GlobeLine, Stars} from '../components/Globe';
import {CITIES} from '../components/geo';
import {Clouds, Haze, Ridge, Sky, Skyline} from '../components/Nature';
import {Village} from '../components/Places';
import {INK, Robot} from '../components/Props';
import {Shot} from '../components/Shots';
import {DecisionPanel, Hand, HexGrid, ModeSwitch} from '../components/Tech';
import {clamp, easeIn, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

const GOLD = '#ffd27a';
const BLUE = '#5ab8ff';
const RED = '#ff4a3a';

/** callback to the opening: red lines spread over the night Earth (no single origin) */
const FinalQuestion: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lines: GlobeLine[] = CITIES.slice(0, 28).map((c, i) => ({from: c, to: CITIES[(i * 9 + 4) % 28], p: easeOut(prog(t, 6 + i * 2, 36 + i * 2)), color: RED, width: 2.5}));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={300} />
        <Globe t={t} cx={960} cy={560} r={440 + 40 * (t / d)} lon={-40 + t * 0.12} lat={22} mood="night" lines={lines} redness={0.4 * easeInOut(prog(t, 0, d))} cityLights={1} graticule={0} />
      </svg>
      <ChapterTag num={7} title="The Final Warning" t={t} d={Math.min(d, 150)} />
    </AbsoluteFill>
  );
};

/** nobody knows: a lone figure at a fork, one road toward red light, one toward gold */
const Fork: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 20}, {z: 1.1, y: -10}), t, 0.3, 0, 171);
  const me = P.idle(t, 3, 0);
  me.face.back = true;
  return (
    <Stage cam={cam}>
      <Sky mood="night" sunX={960} sunY={-200} id="fork" />
      <SvgLayer depth={0.1}>
        <Stars t={t} n={200} />
        <circle cx={420} cy={640} r={420} fill={RED} opacity={0.12} />
        <circle cx={1500} cy={640} r={420} fill={GOLD} opacity={0.14} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={33} base={700} amp={90} color="#141826" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <rect x={-600} y={700} width={W + 1200} height={600} fill="#0e1018" />
        <path d="M 860 1300 L 940 820 L 520 700 L 470 700 L 900 830 L 820 1300 Z" fill="#2a1e22" />
        <path d="M 1060 1300 L 980 820 L 1400 700 L 1450 700 L 1020 830 L 1100 1300 Z" fill="#2a2a22" />
        <path d="M 800 1300 L 960 820 L 1120 1300 Z" fill="#22222a" />
        <path d="M 940 820 L 495 700" stroke={RED} strokeOpacity={0.35} strokeWidth={4} />
        <path d="M 980 820 L 1425 700" stroke={GOLD} strokeOpacity={0.4} strokeWidth={4} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="fork" pose={me} outfit={ANALYST3} x={960} y={1010} s={330} t={t} light={{tint: '#141826', amount: 0.6, rim: GOLD, rimAmount: 0.5, side: 1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

/** no consciousness required: a hollow wireframe head, cold data still flowing through it */
const NotConscious: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#02060c'}}>
    <svg width={W} height={H}>
      <HexGrid opacity={0.05} />
      <DataStreams t={t} cx={960} cy={540} n={40} color={BLUE} inward radius={900} speed={0.02} opacity={0.6} />
      <AIHead t={t} cx={960} cy={540} s={360 + 40 * (t / d)} build={0.55 + 0.1 * Math.sin(t * 0.05)} color={BLUE} />
    </svg>
  </AbsoluteFill>
);

/** no emotions, hatred or ambition: three expressive faces dissolve into cold particles */
const NoEmotion: React.FC<{t: number; d: number}> = ({t, d}) => {
  const faces = [
    {x: 520, brow: 0.6, mouth: 'M -40 50 Q 0 20 40 50', c: '#ff7a5a'}, // anger
    {x: 960, brow: -0.6, mouth: 'M -40 55 Q 0 30 40 55', c: '#7a9aff'}, // sorrow
    {x: 1400, brow: 0.3, mouth: 'M -40 40 Q 10 70 44 30', c: GOLD}, // ambition (smirk)
  ];
  return (
    <AbsoluteFill style={{background: '#05070c'}}>
      <svg width={W} height={H}>
        {faces.map((f, i) => {
          const k = easeIn(prog(t, d * (0.3 + i * 0.12), d * (0.62 + i * 0.12)));
          const r = rng(i + 4);
          return (
            <g key={i}>
              <g opacity={1 - k} transform={`translate(${f.x} 520)`}>
                <circle r={150} fill="#f7f3ec" stroke={INK} strokeWidth={10} />
                <path d={`M -80 ${-40 - f.brow * 20} L -30 ${-40 + f.brow * 14}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <path d={`M 80 ${-40 - f.brow * 20} L 30 ${-40 + f.brow * 14}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <circle cx={-55} cy={0} r={16} fill={INK} />
                <circle cx={55} cy={0} r={16} fill={INK} />
                <path d={f.mouth} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <circle r={170} fill="none" stroke={f.c} strokeWidth={6} opacity={0.6} />
              </g>
              {Array.from({length: 60}).map((_, j) => {
                const a = r() * Math.PI * 2;
                const rr = r() * 150;
                const fly = k * (200 + r() * 500);
                return <rect key={j} x={f.x + Math.cos(a) * (rr + fly)} y={520 + Math.sin(a) * (rr + fly) - k * 120} width={10} height={10} fill={j % 3 ? '#f7f3ec' : f.c} opacity={k * (1 - k) * 3} />;
              })}
            </g>
          );
        })}
        <circle cx={960} cy={520} r={14} fill={BLUE} opacity={easeOut(prog(t, d * 0.7, d))} />
      </svg>
    </AbsoluteFill>
  );
};

/** the risk recipe, beat 1: flawed information (cracked data cards) */
const Flawed: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06080e'}}>
    <svg width={W} height={H}>
      {Array.from({length: 7}).map((_, i) => {
        const x = 220 + i * 250;
        const y = 540 + Math.sin(t * 0.05 + i) * 30;
        const bad = i % 2 === 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${bad ? 6 : -2})`}>
            <rect x={-90} y={-120} width={180} height={240} rx={12} fill="#0c1a2a" stroke={bad ? '#ff7a5a' : BLUE} strokeWidth={5} />
            {[0, 1, 2, 3].map((l) => (
              <rect key={l} x={-60} y={-80 + l * 40} width={l === 3 ? 60 : 120} height={14} fill={bad ? '#ff7a5a' : BLUE} opacity={bad && l === 1 ? 0.15 : 0.8} />
            ))}
            {bad ? <path d="M -90 -30 L -20 0 L -50 40 L 30 70 L 90 50" fill="none" stroke="#000" strokeWidth={10} /> : null}
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

/** beat 2: overconfidence — a commander, arms folded, smiling at a red screen */
const Overconfident: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = P.idle(t, 6, 0.2);
  EXPR.smile(p.face, 0.7);
  p.face.browAng = -0.2;
  p.face.eyes = 'happy';
  p.armR = {a1: 1.9, a2: 2.4};
  p.armL = {a1: 1.9, a2: 2.4};
  const s = 1300 + 150 * (t / d);
  return (
    <AbsoluteFill style={{background: '#1a0608'}}>
      <svg width={W} height={H}>
        <rect x={1100} y={160} width={700} height={460} rx={10} fill="#2a0608" stroke="#ff5a4a" strokeWidth={6} />
        <path d="M 1450 260 L 1560 460 L 1340 460 Z" fill="#ff3a2a" opacity={0.5 + 0.5 * Math.sin(t * 0.3)} />
        <Person id="oc" pose={p} outfit={COMMANDER} x={680} y={560 + 0.79 * s * 0.75} s={s} t={t} light={{tint: '#ff6a5a', amount: 0.2, rim: '#ff6a5a', rimAmount: 1, side: 1}} shadow={0} />
      </svg>
    </AbsoluteFill>
  );
};

/** beat 3: automated systems — consoles cycling by themselves, nobody's hand on them */
const Automated: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#04060c'}}>
    <svg width={W} height={H}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${-60 * (t / d)} 0)`}>
          <DecisionPanel t={t + i * 17} x={80 + i * 620} y={420 + (i % 2) * 60} w={560} h={240} alert={0.4 + 0.4 * Math.sin(t * 0.08 + i)} />
        </g>
      ))}
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={140 + i * 150} cy={860} r={12} fill={Math.floor(t / 4 + i) % 3 === 0 ? RED : '#2a3a4a'} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** beat 4: political tension — a shouting speaker over a crowd */
const Tension: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05}, {z: 1.15}), t, 0.8, 0.05, 173);
  const sp = P.idle(t, 2, 0);
  sp.face.mouth = {open: 0.6 * Math.abs(Math.sin(t * 0.6)), wide: 0.6, round: 0.3, teeth: 0.5, smile: -0.3, lipIn: 0};
  sp.face.browAng = 0.5;
  reachTo(sp, [0.3, 0.75 + 0.08 * Math.sin(t * 0.3)], 1, 'R');
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a1418" />
        <circle cx={960} cy={300} r={500} fill="#ff6a3a" opacity={0.12} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <rect x={840} y={500} width={240} height={200} fill="#3a2418" stroke={INK} strokeWidth={6} />
        <Person id="tsp" pose={sp} outfit={DIPLOMAT_A} x={960} y={600} s={330} t={t} light={{tint: '#ff9a6a', amount: 0.25}} shadow={0} />
        <rect x={830} y={560} width={260} height={150} fill="#4a3022" stroke={INK} strokeWidth={6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Crowd t={t} rows={2} n={9} y={1120} s={360} tint="#3a1c24" seed={11} />
      </SvgLayer>
    </Stage>
  );
};

/** the recipe combined: four sparks spiral into a red storm over the map */
const Combined: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d * 0.7));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * (t / d)})`}}>
        <FictionalMap t={t} style="alert" heat={k} labels={0.4} pulses={1} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[0, 1, 2, 3].map((i) => {
          const a = i * (Math.PI / 2) + t * 0.05;
          const rr = 620 * (1 - k) + 40;
          return <circle key={i} cx={960 + Math.cos(a) * rr} cy={540 + Math.sin(a) * rr * 0.6} r={24} fill={[BLUE, '#ff7a5a', GOLD, '#c86aff'][i]} />;
        })}
        <circle cx={960} cy={540} r={60 + 340 * k} fill={RED} opacity={0.18 * k} />
      </svg>
    </AbsoluteFill>
  );
};

/** another possibility: the storm parts and light breaks through */
const LightBreaks: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d));
  return (
    <Stage cam={handheld(camMove(t / d, {z: 1.08}, {z: 1.0}), t, 0.3, 0, 175)}>
      <Sky mood="dawn" sunX={960} sunY={380} id="lb" />
      <AbsoluteFill style={{opacity: 1 - k * 0.85}}>
        <Sky mood="storm" sunX={960} sunY={380} id="lbs" />
      </AbsoluteFill>
      <SvgLayer depth={0.2}>
        <Rays t={t} x={960} y={300} color={GOLD} opacity={0.3 * k} n={12} spread={160} angle={90} len={1500} id="lbr" />
        <g transform={`translate(${-500 * k} 0)`}>
          <Clouds t={t} seed={3} n={5} y0={160} y1={420} color="#4a4a58" shade="#2a2a34" opacity={0.95} />
        </g>
        <g transform={`translate(${2400 * k * 0.25} 0)`}>
          <Clouds t={t} seed={8} n={5} y0={180} y1={440} color="#4a4a58" shade="#2a2a34" opacity={0.95} />
        </g>
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Ridge seed={22} base={780} amp={160} color={mixColor('#1a1c24', '#4a4a6a', k)} outline={false} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 900 C 400 870 1300 930 2400 890 L 2400 ${H + 100} Z`} fill={mixColor('#0a0b10', '#2a2a40', k)} />
      </SvgLayer>
    </Stage>
  );
};

/** complexity untangles: knotted red lines straighten into an ordered gold network */
const Untangle: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 6, d * 0.85));
  const r = rng(91);
  const nodes = Array.from({length: 16}).map((_, i) => ({
    a: [200 + r() * 1520, 140 + r() * 800] as [number, number],
    b: [360 + (i % 4) * 400, 200 + Math.floor(i / 4) * 230] as [number, number],
  }));
  const pos = nodes.map((n) => [n.a[0] + (n.b[0] - n.a[0]) * k + noise(t * 0.05, nodes.indexOf(n)) * 20 * (1 - k), n.a[1] + (n.b[1] - n.a[1]) * k] as [number, number]);
  const links: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    if (i % 4 < 3) links.push([i, i + 1]);
    if (i < 12) links.push([i, i + 4]);
  }
  const knots: [number, number][] = Array.from({length: 18}).map(() => [Math.floor(r() * 16), Math.floor(r() * 16)]);
  const c = mixColor(RED, GOLD, k);
  return (
    <AbsoluteFill style={{background: mixColor('#12060a', '#0a1222', k)}}>
      <svg width={W} height={H}>
        {knots.map(([a, b], i) => (
          <line key={`k${i}`} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={RED} strokeWidth={3} opacity={0.6 * (1 - k)} />
        ))}
        {links.map(([a, b], i) => (
          <line key={i} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={c} strokeWidth={4} opacity={0.3 + 0.7 * k} />
        ))}
        {pos.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={c} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** threats understood earlier: a small spark on the map is caught and calmed */
const EarlyCalm: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, d * 0.3, d * 0.8));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.2 + 0.1 * (t / d)}) translateY(20px)`}}>
        <FictionalMap t={t} style="digital" labels={0.5} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={980} cy={500} r={30 + 20 * Math.sin(t * 0.3) * (1 - k)} fill={mixColor(RED, GOLD, k)} opacity={0.8} />
        <circle cx={980} cy={500} r={60 + 140 * k} fill="none" stroke={GOLD} strokeWidth={5} opacity={k} />
        <circle cx={980} cy={500} r={120 + 200 * k} fill="none" stroke={BLUE} strokeWidth={3} opacity={k * 0.6} />
      </svg>
    </AbsoluteFill>
  );
};

/** misinformation identified: a phone in a hand, the fake clip gets flagged before it is shared */
const PhoneFlag: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 10, 26));
  return (
    <AbsoluteFill style={{background: '#0c1220'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={20} colors={[BLUE, GOLD]} opacity={0.2} size={90} />
        <g transform={`translate(960 560) rotate(-4) scale(${1 + 0.04 * (t / d)})`}>
          <rect x={-220} y={-400} width={440} height={800} rx={50} fill="#101418" stroke={INK} strokeWidth={10} />
          <rect x={-190} y={-350} width={380} height={680} rx={20} fill="#1e2a40" />
          <rect x={-170} y={-300} width={340} height={220} fill="#3a3a5a" />
          <circle cx={0} cy={-200} r={50} fill="#f7f3ec" />
          <rect x={-170} y={-60} width={300} height={16} fill="#8aa0c0" />
          <rect x={-170} y={-30} width={220} height={16} fill="#8aa0c0" opacity={0.6} />
          <rect x={-170} y={-300} width={340} height={220} fill="none" stroke="#ff7a5a" strokeWidth={8 * k} />
          <g opacity={k}>
            <rect x={-170} y={20} width={340} height={90} rx={14} fill="#2a1410" stroke="#ff7a5a" strokeWidth={4} />
            <circle cx={-120} cy={65} r={26} fill="#ff7a5a" />
            <rect x={-122} y={48} width={6} height={22} fill="#fff" />
            <circle cx={-119} cy={78} r={4} fill="#fff" />
            <rect x={-70} y={52} width={200} height={12} fill="#ffb8a0" />
            <rect x={-70} y={72} width={140} height={10} fill="#ffb8a0" opacity={0.6} />
          </g>
          <rect x={-170} y={140} width={150} height={60} rx={30} fill="#2a3a52" opacity={1 - k * 0.7} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** mistakes prevented: the hand stops above the control and pulls back; the panel goes supervised */
const Prevented: React.FC<{t: number; d: number}> = ({t, d}) => {
  const down = easeOut(prog(t, 0, d * 0.35));
  const back = easeInOut(prog(t, d * 0.45, d * 0.8));
  const sw = easeInOut(prog(t, d * 0.55, d * 0.85));
  return (
    <AbsoluteFill style={{background: mixColor('#100608', '#081424', sw)}}>
      <svg width={W} height={H}>
        <DecisionPanel t={t} x={260} y={600} w={1400} h={420} alert={0.6 * (1 - sw)} mode={sw > 0.5 ? 'supervised' : 'auto'} />
        <ModeSwitch x={1600} y={260} s={0.9} k={sw} t={t} />
        <Hand x={1000} y={720 - 260 * down + 380 * back} s={1.2} rot={-8} tremble={0.4 * (1 - back)} t={t} />
      </svg>
    </AbsoluteFill>
  );
};

/** the future is not decided by AI alone: a city wakes at sunrise */
const CityWakes: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: -(t / d) * 180, z: 1.05}, t, 0.3, 0, 177);
  const r = rng(5);
  const outfits = [...CIV, ANALYST3, SCIENTIST];
  return (
    <Stage cam={cam}>
      <Sky mood="dawn" sunX={1300} sunY={520} id="cw" />
      <SvgLayer depth={0.3}>
        <Skyline seed={45} base={760} hMin={180} hMax={480} color="#7a5a7a" lit={0.3} t={t} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Skyline seed={46} base={860} hMin={120} hMax={300} color="#5a3e5a" lit={0.5} t={t} />
        <rect x={-800} y={860} width={W + 1600} height={500} fill="#4a3a48" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 9}).map((_, i) => {
          const dir = i % 2 ? 1 : -1;
          const speed = 0.8 + r() * 0.5;
          const x = ((((i / 9) * 2800 + dir * t * speed * 2.4) % 2800) + 2800) % 2800 - 500;
          return <Person key={i} id={`cw${i}`} pose={P.walk(t, 0.02 * speed, i * 3, 0.5)} outfit={outfits[i % outfits.length]} x={x} y={1060 - (i % 3) * 40} s={300 - (i % 3) * 40} facing={dir as 1 | -1} t={t} light={{tint: '#ffcf9a', amount: 0.25}} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

/** built by people: engineers assembling a machine at a workbench */
const Builders: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: -30}, {z: 1.1, x: 30}), t, 0.3, 0, 179);
  const a = P.typing(t, 2, 0.5, 0.8);
  const b = P.point(t, [-0.7, -0.2], 1, 5);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a3448" />
        <circle cx={960} cy={300} r={520} fill={GOLD} opacity={0.08} />
        <rect x={-600} y={780} width={W + 1200} height={600} fill="#3a4458" />
        <rect x={560} y={740} width={800} height={40} fill="#5a3e26" stroke={INK} strokeWidth={6} />
        <Robot t={0} x={960} y={740} s={1.4} color="#c8d0da" eye={GOLD} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={880 + i * 80} cy={560} r={6} fill={GOLD} opacity={Math.floor(t / 6 + i) % 2 ? 1 : 0.2} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="bd1" pose={a} outfit={SCIENTIST} x={420} y={1100} s={560} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="bd2" pose={b} outfit={ANALYST3} x={1520} y={1100} s={560} facing={-1} t={t} light={{tint: GOLD, amount: 0.15}} />
      </SvgLayer>
    </Stage>
  );
};

/** deployed by governments: a cabinet table approving a plan */
const Governs: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05}, {z: 1.15, y: -20}), t, 0.3, 0, 181);
  const seat = (seed: number, turn: number) => {
    const p = P.idle(t, seed, turn);
    EXPR.focus(p.face, 0.4);
    return p;
  };
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a2430" />
        {Array.from({length: 5}).map((_, i) => (
          <rect key={i} x={-200 + i * 480} y={100} width={300} height={520} fill="#3a3040" stroke={INK} strokeWidth={4} />
        ))}
        <circle cx={960} cy={160} r={400} fill={GOLD} opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={0.85}>
        <path d="M 260 800 L 1660 800 L 1780 920 L 140 920 Z" fill="#5a3e2a" stroke={INK} strokeWidth={6} />
        <rect x={860} y={810} width={200} height={70} fill="#f3efe6" stroke={INK} strokeWidth={4} />
        <path d="M 900 840 L 930 860 L 990 820" fill="none" stroke="#2f9f5a" strokeWidth={8} opacity={easeOut(prog(t, 20, 34))} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="gv1" pose={seat(2, 0.6)} outfit={DIPLOMAT_A} x={380} y={1100} s={520} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="gv2" pose={seat(4, 0.2)} outfit={COMMANDER} x={760} y={1160} s={520} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="gv3" pose={seat(6, -0.2)} outfit={SCIENTIST} x={1160} y={1160} s={520} facing={-1} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="gv4" pose={seat(8, -0.6)} outfit={CIV[2]} x={1540} y={1100} s={520} facing={-1} t={t} light={{tint: GOLD, amount: 0.15}} />
      </SvgLayer>
    </Stage>
  );
};

/** controlled by rules: the AI core held inside gold guardrails */
const Guardrails: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 0, d * 0.6));
  return (
    <AbsoluteFill style={{background: '#081222'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.05} color={GOLD} />
        <AICore t={t} cx={960} cy={540} r={180} color={BLUE} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={960} cy={540} r={250 + i * 50} fill="none" stroke={GOLD} strokeWidth={8 - i} strokeDasharray={`${(2 * Math.PI * (250 + i * 50)) * k} 9999`} transform={`rotate(${-90 + (i % 2 ? t : -t) * 0.4} 960 540)`} opacity={0.8 - i * 0.12} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** smarter than us? a small human silhouette before a towering AI head */
const Towering: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 60}, {z: 1.08, y: -60}), t, 0.3, 0, 183);
  const me = P.idle(t, 4, 0);
  me.face.back = true;
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#04070e" />
        <Stars t={t} n={150} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <AIHead t={t} cx={860} cy={400} s={480} color={BLUE} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 940 C 400 910 1500 960 2400 930 L 2400 ${H + 100} Z`} fill="#0a0c12" />
        <Person id="tw" pose={me} outfit={ANALYST3} x={1180} y={1000} s={380} t={t} light={{tint: '#0a0c12', amount: 0.55, rim: BLUE, rimAmount: 1, side: 1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

/** wise enough to control: the human lifts a hand, the AI glow cools to gold and lowers */
const WiseEnough: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 10, d * 0.8));
  const me = P.idle(t, 4, 0);
  me.face.back = true;
  reachTo(me, [0.32, 0.72 + 0.04 * k], easeOut(prog(t, 4, 20)), 'R');
  return (
    <Stage cam={handheld(camMove(t / d, {z: 1.08, y: -20}, {z: 1.0, y: 20}), t, 0.3, 0, 185)}>
      <SvgLayer depth={0.2}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={mixColor('#04070e', '#16120a', k)} />
        <Stars t={t} n={150} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <g transform={`translate(0 ${120 * k}) scale(1)`}>
          <AIHead t={t} cx={860} cy={400} s={480 - 110 * k} color={mixColor(BLUE, GOLD, k)} />
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 940 C 400 910 1500 960 2400 930 L 2400 ${H + 100} Z`} fill="#0a0c12" />
        <Person id="we" pose={me} outfit={ANALYST3} x={1180} y={1010} s={420} t={t} light={{tint: '#0a0c12', amount: 0.5, rim: GOLD, rimAmount: 1, side: 1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

/** not inevitable: the red fades from the Earth */
const EarthHeals: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d * 0.85));
  const lines: GlobeLine[] = CITIES.slice(0, 28).map((c, i) => ({from: c, to: CITIES[(i * 9 + 4) % 28], p: 1, color: mixColor(RED, GOLD, k), width: 2.5 * (1 - k) + 0.5}));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={300} />
        <Globe t={t} cx={960} cy={560} r={460 - 40 * (t / d)} lon={20 + t * 0.12} lat={20} mood={k > 0.5 ? 'hopeful' : 'night'} lines={k < 0.98 ? lines : []} redness={0.5 * (1 - k)} cityLights={1} graticule={0} glowColor={mixColor('#ff4a3a', '#ffe2a0', k)} />
      </svg>
    </AbsoluteFill>
  );
};

/** peaceful today: children playing in the village square */
const Peaceful: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, x: 40}, {z: 1.12, x: -40}), t, 0.3, 0, 187);
  return (
    <Stage cam={cam}>
      <Village t={t} people={8} mood="day" fear={0} move={1} seed={9} />
    </Stage>
  );
};

/** tomorrow: a human silhouette on a hill at sunrise, the Earth's horizon curving below */
const Tomorrow: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d));
  const me = P.idle(t, 5, 0);
  me.face.back = true;
  return (
    <Stage cam={handheld(camMove(t / d, {z: 1.12, y: 30}, {z: 1.0, y: -20}), t, 0.2, 0, 189)}>
      <Sky mood="dawn" sunX={1240} sunY={620 - 120 * k} id="tmr" />
      <SvgLayer depth={0.2}>
        <Rays t={t} x={1240} y={620 - 120 * k} color={GOLD} opacity={0.25} n={12} spread={170} angle={-90} len={1600} id="tmrr" />
        <Clouds t={t} seed={44} n={6} y0={120} y1={360} color="#f2c9a0" shade="#c8907a" opacity={0.7} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={81} base={780} amp={120} color="#6a5a7a" outline={false} />
        <Haze y={760} color="#ffcf9a" h={200} opacity={0.35} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <Skyline seed={12} base={880} hMin={40} hMax={140} color="#4a3a58" lit={0.3} t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M 200 ${H + 100} L 200 900 C 400 820 600 800 760 830 C 900 860 980 960 1000 ${H + 100} Z`} fill="#1e1826" />
        <Person id="tm" pose={me} outfit={ANALYST3} x={600} y={820} s={260} t={t} light={{tint: '#1e1826', amount: 0.6, rim: GOLD, rimAmount: 1, side: 1}} shadow={0} />
        <Motes t={t} n={30} color="#ffe2a0" opacity={0.35} />
      </SvgLayer>
    </Stage>
  );
};

const LogoEnd: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fade = 1 - easeIn(prog(t, d - 50, d - 8));
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade}}>
      <svg width={W} height={H}>
        <Stars t={t} n={200} />
        <circle cx={960} cy={540} r={700} fill={GOLD} opacity={0.05} />
      </svg>
      <Logo t={t} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 230}}>
        <div style={{fontFamily: 'Inter, Arial, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: 8, color: '#cfd8e6', opacity: easeOut(prog(t, 60, 90)) * fade}}>THE FUTURE IS CLOSER THAN WE THINK</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ timeline
export const finalShots = (): Shot[] => [
  {at: fEnd('f11') + 24, tr: 'dip', amb: 'space', hits: [[0, 'boom'], [12, 'heartbeat'], [40, 'heartbeat']], render: (t, d) => <FinalQuestion t={t} d={d} />},
  {at: fAt('g2') - 3, tr: 'cut', amb: 'wind', render: (t, d) => <Fork t={t} d={d} />},
  {at: fAt('g3') - 3, tr: 'glitch', amb: 'ai', render: (t, d) => <NotConscious t={t} d={d} />},
  {at: fAt('g4') - 3, tr: 'cut', amb: 'black', render: (t, d) => <NoEmotion t={t} d={d} />},
  {at: fAt('g5') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <Flawed t={t} d={d} />},
  {at: fAt('g5', 'human') - 3, tr: 'whip', amb: 'alarm', render: (t, d) => <Overconfident t={t} d={d} />},
  {at: fAt('g5', 'automated') - 3, tr: 'whip', amb: 'room', render: (t, d) => <Automated t={t} d={d} />},
  {at: fAt('g5', 'political') - 3, tr: 'whip', amb: 'crowd', render: (t, d) => <Tension t={t} d={d} />},
  {at: fAt('g5', 'could') - 3, tr: 'glitch', amb: 'alarm', hits: [[0, 'riser'], [50, 'impact']], render: (t, d) => <Combined t={t} d={d} />},
  {at: fAt('g6') - 3, tr: 'dip', amb: 'wind', render: (t, d) => <LightBreaks t={t} d={d} />},
  {at: fAt('g7') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <Untangle t={t} d={d} />},
  {at: fAt('g7', 'understand') - 3, tr: 'cut', amb: 'map', render: (t, d) => <EarlyCalm t={t} d={d} />},
  {at: fAt('g7', 'identify') - 3, tr: 'whip', amb: 'city', render: (t, d) => <PhoneFlag t={t} d={d} />},
  {at: fAt('g7', 'prevent') - 3, tr: 'cut', amb: 'room', hits: [[30, 'slam']], render: (t, d) => <Prevented t={t} d={d} />},
  {at: fAt('g8') - 3, tr: 'dip', amb: 'city', render: (t, d) => <CityWakes t={t} d={d} />},
  {at: fAt('g9') - 3, tr: 'cut', amb: 'lab', render: (t, d) => <Builders t={t} d={d} />},
  {at: fAt('g9', 'governments') - 3, tr: 'whip', amb: 'meeting', render: (t, d) => <Governs t={t} d={d} />},
  {at: fAt('g9', 'rules') - 3, tr: 'zoom', amb: 'ai', render: (t, d) => <Guardrails t={t} d={d} />},
  {at: fAt('g10') - 3, tr: 'dip', amb: 'space', render: (t, d) => <Towering t={t} d={d} />},
  {at: fAt('g11') - 3, tr: 'cut', amb: 'peace', render: (t, d) => <WiseEnough t={t} d={d} />},
  {at: fAt('g12') - 3, tr: 'dip', amb: 'space', hits: [[0, 'riser']], render: (t, d) => <EarthHeals t={t} d={d} />},
  {at: fAt('g13') - 3, tr: 'cut', amb: 'birds', render: (t, d) => <Peaceful t={t} d={d} />},
  {at: fAt('g13', 'determine') - 3, tr: 'dip', amb: 'peace', render: (t, d) => <Tomorrow t={t} d={d} />},
  {at: fAt('g14') - 6, tr: 'flash', amb: 'black', hits: [[0, 'title']], render: (t, d) => <LogoEnd t={t} d={d} />},
];

export {Bokeh, Haze, clamp, AICore};
