/**
 * CHAPTER 6 — Can Humans Stop It? (07:11 – 08:32). Hopeful blue-gold palette.
 * Key image: a human hand switching the AI to supervised mode. International bodies appear as
 * generic halls / field workers: no logos or protected emblems are drawn.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {ANALYST, ANALYST2, ANALYST3, CIV, COMMANDER, DIPLOMAT_A, DIPLOMAT_B, DIPLOMAT_C, P, Person, SCIENTIST} from '../characters/cast';
import {AICore, GlyphRows, Panel, Scope} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Motes, Rays} from '../components/FX';
import {FictionalMap, NATION_A, NATION_B, NewsTV} from '../components/Fictional';
import {CommandRoom, ScreenSvg, analystsRow} from '../components/Interiors';
import {Clouds, Haze, Ridge, Sky, TreeLine} from '../components/Nature';
import {INK, Robot} from '../components/Props';
import {LeaderOffice} from '../components/Rooms';
import {Shot} from '../components/Shots';
import {DecisionPanel, Hand, HexGrid, ModeSwitch} from '../components/Tech';
import {clamp, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

const GOLD = '#ffd27a';
const BLUE = '#5ab8ff';

// ------------------------------------------------------------------ shots

/** the storm gives way to dawn */
const Dawn: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 6, d * 0.9));
  const cam = handheld(camMove(t / d, {z: 1.08, y: 40}, {z: 1.0, y: -20}), t, 0.3, 0, 141);
  return (
    <Stage cam={cam}>
      <Sky mood="dawn" sunX={960} sunY={760 - 200 * k} id="dawn" />
      <AbsoluteFill style={{opacity: 1 - k}}>
        <Sky mood="storm" sunX={960} sunY={760} id="dawnst" />
      </AbsoluteFill>
      <SvgLayer depth={0.2}>
        <Rays t={t} x={960} y={780 - 200 * k} color={GOLD} opacity={0.22 * k} n={10} spread={150} angle={-90} len={1600} id="dwr" />
        <Clouds t={t} seed={12} n={8} y0={80} y1={340} color={mixColor('#3a3f4a', '#f2c9a0', k)} shade={mixColor('#22262e', '#c8907a', k)} speed={0.6} opacity={0.9} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={210} base={760} amp={180} color={mixColor('#22262e', '#5a5a7a', k)} outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <Ridge seed={212} base={860} amp={140} color={mixColor('#16181e', '#3a3a58', k)} />
        <TreeLine seed={5} y={900} n={30} s={0.8} color={mixColor('#101216', '#2a2a40', k)} t={t} />
      </SvgLayer>
      <SvgLayer depth={1.1}>
        <path d={`M -400 ${H + 100} L -400 960 C 300 930 900 990 1400 950 S 2200 940 2400 980 L 2400 ${H + 100} Z`} fill={mixColor('#0a0b0e', '#1e1e30', k)} />
      </SvgLayer>
      <ChapterTag num={6} title="Can Humans Stop It?" t={t} d={Math.min(d, 150)} />
    </Stage>
  );
};

/** AI turned toward prevention: the alert red core cools to gold; de-escalation arrows on the map */
const AIHelps: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d * 0.6));
  return (
    <AbsoluteFill style={{background: mixColor('#12040a', '#0a1426', k)}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.06} color={mixColor('#ff4a3a', GOLD, k)} />
        <AICore t={t} cx={560} cy={540} r={250} color={GOLD} alert={1 - k} />
        <Panel x={980} y={220} w={780} h={640} color={mixColor('#ff5a4a', BLUE, k)}>
          <ScreenSvg x={1000} y={240} w={740} h={600}>
            <FictionalMap t={t} style={k > 0.5 ? 'digital' : 'alert'} heat={0.6 * (1 - k)} labels={0.7} />
          </ScreenSvg>
          {/* de-escalation: arrows pulling apart from the border */}
          {[0, 1].map((i) => {
            const dir = i ? 1 : -1;
            const x0 = 1370 + dir * (20 + 90 * k);
            return (
              <g key={i} opacity={k}>
                <path d={`M ${x0} 540 L ${x0 + dir * 120} 540`} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
                <path d={`M ${x0 + dir * 120} 510 L ${x0 + dir * 160} 540 L ${x0 + dir * 120} 570 Z`} fill={GOLD} />
              </g>
            );
          })}
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/** warning signs caught early: a calm analyst flags an amber contact well ahead of time */
const EarlyWarning: React.FC<{t: number; d: number}> = ({t, d}) => {
  const a = P.point(t, [0.9, -0.5], 1, 3);
  EXPR.focus(a.face, 0.4);
  return (
    <AbsoluteFill style={{background: '#06101c'}}>
      <svg width={W} height={H}>
        <g transform={`translate(${-30 * (t / d)} 0)`}>
          <Scope t={t * 2} cx={1200} cy={500} r={400} color={BLUE} blips={5} seed={4} />
          <circle cx={1380} cy={360} r={18} fill={GOLD} />
          <circle cx={1380} cy={360} r={40 + 20 * Math.sin(t * 0.2)} fill="none" stroke={GOLD} strokeWidth={4} />
          <rect x={1420} y={300} width={210} height={50} rx={8} fill="#000" opacity={0.6 * easeOut(prog(t, 10, 20))} stroke={GOLD} strokeWidth={3} />
          <rect x={1440} y={318} width={120} height={14} fill={GOLD} opacity={easeOut(prog(t, 12, 22))} />
        </g>
        <Person id="ew" pose={a} outfit={ANALYST} x={420} y={1120} s={640} t={t} light={{tint: BLUE, amount: 0.2, rim: BLUE, rimAmount: 0.7, side: 1}} />
      </svg>
    </AbsoluteFill>
  );
};

/** misinformation identified: a scanner sweeps two broadcasts and flags the simulated one */
const FlagFake: React.FC<{t: number; d: number}> = ({t, d}) => {
  const sweep = easeInOut(prog(t, 4, d * 0.7));
  const done = prog(t, d * 0.65, d * 0.75);
  return (
    <AbsoluteFill style={{background: '#070b14'}}>
      <svg width={W} height={H}>
        <NewsTV t={t} x={120} y={260} w={800} seed={2} tone="#2f6fc4" anchor={DIPLOMAT_C} />
        <NewsTV t={t} x={1000} y={260} w={800} seed={7} tone="#4a4a6a" fake podium anchor={DIPLOMAT_A} />
        <rect x={100 + 1720 * sweep} y={230} width={6} height={520} fill={BLUE} opacity={0.9} />
        <rect x={100 + 1720 * sweep - 140} y={230} width={140} height={520} fill={BLUE} opacity={0.08} />
        <g opacity={done}>
          <circle cx={520} cy={860} r={50} fill="#2f9f5a" stroke="#fff" strokeWidth={5} />
          <path d="M 496 860 L 514 878 L 548 842" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          <rect x={990} y={250} width={820} height={474} fill="none" stroke="#ff5a4a" strokeWidth={10} />
          <circle cx={1400} cy={860} r={50} fill="#c8302a" stroke="#fff" strokeWidth={5} />
          <path d="M 1380 840 L 1420 880 M 1420 840 L 1380 880" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** situational awareness: the fog lifts layer by layer from the map */
const ClearPicture: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d * 0.8));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.15 - 0.1 * (t / d)})`}}>
        <FictionalMap t={t} style="painted" labels={0.8} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(150,160,175,${0.75 * (1 - k)})`, filter: 'blur(8px)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 10}).map((_, i) => {
          const x = ((i * 211 + t * (1 + (i % 3))) % 2400) - 240;
          return <ellipse key={i} cx={x} cy={160 + (i % 5) * 190} rx={320} ry={110} fill="#c8d0da" opacity={0.4 * (1 - k)} style={{filter: 'blur(20px)'}} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** decision-makers understand: a calm briefing with a clear chart */
const CalmBriefing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, x: -30}), t, 0.3, 0, 143);
  const pres = P.point(t, [0.7, -0.4], 1, 2);
  const nod = (seed: number, turn: number) => {
    const p = P.idle(t, seed, turn);
    EXPR.smile(p.face, 0.25);
    p.face.look = [turn > 0 ? 0.5 : -0.5, -0.2];
    return p;
  };
  return (
    <Stage cam={cam}>
      <LeaderOffice t={t} night={false} phoneGlow={0}>
        <rect x={600} y={260} width={600} height={360} rx={8} fill="#0b1626" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={660 + i * 100} y={560 - (60 + i * 50) * easeOut(prog(t, i * 5, i * 5 + 20))} width={60} height={(60 + i * 50) * easeOut(prog(t, i * 5, i * 5 + 20))} fill={i === 4 ? GOLD : BLUE} />
        ))}
        <Person id="cb1" pose={pres} outfit={ANALYST3} x={420} y={900} s={520} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="cb2" pose={nod(4, -0.6)} outfit={DIPLOMAT_A} x={1340} y={920} s={540} facing={-1} t={t} light={{tint: GOLD, amount: 0.15}} />
        <Person id="cb3" pose={nod(7, -0.6)} outfit={COMMANDER} x={1660} y={940} s={540} facing={-1} t={t} light={{tint: GOLD, amount: 0.15}} />
      </LeaderOffice>
    </Stage>
  );
};

/** a generic assembly hall: rows of delegates, a speaker at the podium (no emblems) */
const Assembly: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 20}, {z: 1.12, y: -10}), t, 0.3, 0, 145);
  const speaker = P.idle(t, 3, 0);
  speaker.face.mouth = {open: 0.35 * Math.abs(Math.sin(t * 0.5)), wide: 0.4, round: 0.2, teeth: 0.2, smile: 0, lipIn: 0};
  reachTo(speaker, [0.35, 0.55 + 0.06 * Math.sin(t * 0.15)], 1, 'R');
  const outfits = [DIPLOMAT_A, DIPLOMAT_B, DIPLOMAT_C, ANALYST2, ...CIV];
  const row = (n: number, y: number, s: number, depth: number, seed: number, curve: number) => (
    <SvgLayer depth={depth}>
      <path d={`M -400 ${y + 10} Q 960 ${y - curve + 10} 2320 ${y + 10} L 2320 ${y + 60} Q 960 ${y - curve + 60} -400 ${y + 60} Z`} fill="#2a3450" stroke={INK} strokeWidth={4} />
      {Array.from({length: n}).map((_, i) => {
        const x = -200 + (i + 0.5) * (2320 / n);
        const u = (x - 960) / 1360;
        const yy = y - curve * (1 - u * u);
        const p = P.idle(t, seed + i, 0);
        p.face.back = true;
        return <Person key={i} id={`as${seed}-${i}`} pose={p} outfit={outfits[(i + seed) % outfits.length]} x={x} y={yy + s * 0.55} s={s} t={t} light={{tint: '#3a4a7a', amount: 0.3}} shadow={0} />;
      })}
    </SvgLayer>
  );
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#1a2440" />
        <path d="M 300 -100 L 1620 -100 L 1500 520 L 420 520 Z" fill="#24305a" />
        <rect x={700} y={120} width={520} height={300} rx={10} fill="#2f3f6e" stroke="#8aa0d8" strokeWidth={4} />
        {/* abstract assembly seal: interlocking rings (no real emblem) */}
        {[-50, 0, 50].map((o, i) => (
          <circle key={i} cx={960 + o} cy={270} r={62} fill="none" stroke={GOLD} strokeWidth={6} opacity={0.65} />
        ))}
        <rect x={880} y={470} width={160} height={110} fill="#3a2e22" stroke={INK} strokeWidth={5} />
        <Person id="spk" pose={speaker} outfit={DIPLOMAT_C} x={960} y={560} s={220} t={t} light={{tint: GOLD, amount: 0.2}} shadow={0} />
        <rect x={870} y={500} width={180} height={90} fill="#4a3a2a" stroke={INK} strokeWidth={5} />
      </SvgLayer>
      {row(14, 700, 120, 0.55, 3, 60)}
      {row(10, 860, 190, 0.75, 9, 80)}
      {row(7, 1060, 300, 0.95, 17, 100)}
    </Stage>
  );
};

/** autonomous systems as dim silhouettes on racks in a hangar (non-operational, no detail) */
const AutoHangar: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: 80 - (t / d) * 160, z: 1.06}, t, 0.3, 0, 161);
  const drone = (x: number, y: number, s: number, c: string) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-60} y={-14} width={120} height={28} rx={12} fill={c} />
      {[-1, 1].map((sx) => (
        <g key={sx}>
          <line x1={0} y1={0} x2={sx * 120} y2={-20} stroke={c} strokeWidth={10} />
          <ellipse cx={sx * 120} cy={-28} rx={60} ry={8} fill={c} opacity={0.8} />
        </g>
      ))}
    </g>
  );
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#0c111a" />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M ${-200 + i * 380} -60 L ${-320 + i * 380} 760 L ${-80 + i * 380} 760 Z`} fill="#cfe0ff" opacity={0.04} />
        ))}
        {Array.from({length: 7}).map((_, i) => drone(-120 + i * 380, 300, 0.9, '#1c2532'))}
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#121821" />
      </SvgLayer>
      <SvgLayer depth={0.9}>
        {Array.from({length: 4}).map((_, i) => (
          <g key={i}>
            <Robot t={0} x={160 + i * 560} y={900} s={1.4} color="#202a36" eye="#3a4a5a" />
          </g>
        ))}
        <Haze y={860} color="#3a4a62" h={200} opacity={0.4} />
      </SvgLayer>
    </Stage>
  );
};

/** human control: an operator's console with a robot on screen; the human-control light is on */
const HumanControl: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 6, 34));
  return (
    <AbsoluteFill style={{background: '#081222'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={20} colors={[GOLD, BLUE]} opacity={0.15} size={80} />
        <rect x={260} y={120} width={900} height={560} rx={12} fill="#02060c" stroke={INK} strokeWidth={8} />
        <rect x={280} y={140} width={860} height={520} fill="#0c1a2c" />
        <rect x={280} y={520} width={860} height={140} fill="#14243a" />
        <Robot t={0} x={710} y={560} s={1.6} color="#a8b0ba" eye={mixColor('#46e2ff', GOLD, k)} />
        <rect x={300} y={160} width={180} height={44} rx={8} fill="#000" stroke={GOLD} strokeWidth={3} opacity={k} />
        <circle cx={330} cy={182} r={10} fill={GOLD} opacity={k} />
        <rect x={350} y={176} width={110} height={12} fill={GOLD} opacity={k} />
        <ModeSwitch x={1460} y={420} s={1.2} k={k} t={t} />
        <Hand x={1480 + 180 * k - 90} y={640} s={0.8} rot={-8} sleeve="#2a3a5a" t={t} />
      </svg>
    </AbsoluteFill>
  );
};

/** humanitarian field workers (plain white vests, no emblems) helping families */
const FieldWorkers: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: -(t / d) * 160, z: 1.06}, t, 0.4, 0, 147);
  const VEST = {...SCIENTIST, body: '#f2f2ee', bodyShade: '#d4d4cc', tie: undefined, glasses: false, hair: '#3a2a1a'};
  const w1 = P.idle(t, 2, 0.5);
  reachTo(w1, [0.35, 0.55], 1, 'R');
  const w2 = P.typing(t, 5, -0.4, 0.4);
  const c1 = P.idle(t, 8, -0.4);
  EXPR.worry(c1.face, 0.4);
  return (
    <Stage cam={cam}>
      <Sky mood="day" sunX={1500} sunY={260} id="fw" />
      <SvgLayer depth={0.3}>
        <Ridge seed={44} base={640} amp={100} color="#8a9a7a" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <rect x={-600} y={700} width={W + 1600} height={600} fill="#b8a07a" />
        {/* relief tents */}
        {[200, 760, 1400, 1960].map((x, i) => (
          <g key={i}>
            <path d={`M ${x - 180} 760 L ${x} 560 L ${x + 180} 760 Z`} fill="#e8e2d0" stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 40} 760 L ${x} 640 L ${x + 40} 760 Z`} fill="#5a4a3a" />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="fw1" pose={w1} outfit={VEST} x={520} y={1060} s={500} t={t} light={{tint: '#fff2d0', amount: 0.1}} />
        <Person id="fw3" pose={c1} outfit={CIV[1]} x={820} y={1060} s={500} facing={-1} t={t} />
        <Person id="fw4" pose={P.idle(t, 11, -0.3)} outfit={CIV[2]} x={980} y={1060} s={320} facing={-1} t={t} />
        <Person id="fw2" pose={w2} outfit={VEST} x={1440} y={1060} s={500} t={t} light={{tint: '#fff2d0', amount: 0.1}} />
        <rect x={1540} y={760} width={120} height={80} rx={8} fill="#0b1626" stroke={INK} strokeWidth={4} />
        <path d="M 1560 800 L 1590 820 L 1640 780" fill="none" stroke="#ffb84a" strokeWidth={6} />
      </SvgLayer>
    </Stage>
  );
};

/** over-reliance: someone follows an AI arrow on a tablet toward a broken bridge; a colleague stops him */
const BlindFollow: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: (t / d) * 220, z: 1.05}, t, 0.4, 0, 149);
  const walkX = 300 + Math.min(t, d * 0.6) * 5.2;
  const stop = prog(t, d * 0.55, d * 0.7);
  const w = stop < 1 ? P.walk(t, 0.02, 3, 0.8) : P.idle(t, 3, 0.8);
  w.face.look = [0.3, 0.8];
  reachTo(w, [0.3, 0.55], 1, 'R');
  const friend = P.idle(t, 6, -0.6);
  reachTo(friend, [-0.6, 0.1], easeOut(stop), 'R');
  EXPR.worry(friend.face, 0.6);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1600} sunY={600} id="bf" />
      <SvgLayer depth={0.4}>
        <Ridge seed={71} base={760} amp={120} color="#4a3a5a" outline={false} />
        <Haze y={760} color="#ff9a6a" h={200} opacity={0.3} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 860 L 1500 860 L 1520 ${H + 100} Z`} fill="#2e2438" stroke={INK} strokeWidth={6} />
        {/* broken bridge beyond the edge */}
        <path d="M 1500 860 L 1700 880" stroke="#7a5a3a" strokeWidth={14} />
        <path d="M 1830 900 L 2100 860" stroke="#7a5a3a" strokeWidth={14} />
        <path d={`M 2100 ${H + 100} L 2100 860 L 2600 860 L 2600 ${H + 100} Z`} fill="#2e2438" />
        {/* glowing AI arrows on the ground lead straight off the edge */}
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M ${500 + i * 130} 880 l 40 12 l -40 12`} fill="none" stroke="#46e2ff" strokeWidth={6} opacity={0.4 + 0.4 * Math.sin(t * 0.2 - i * 0.6)} />
        ))}
        <Person id="bf1" pose={w} outfit={COMMANDER} x={walkX} y={870} s={300} t={t} light={{tint: '#46e2ff', amount: 0.15}} />
        <rect x={walkX + 46} y={700} width={44} height={30} rx={4} fill="#46e2ff" opacity={0.85} />
        <Person id="bf2" pose={friend} outfit={ANALYST3} x={Math.max(walkX + 260, 1300)} y={870} s={300} facing={-1} t={t} light={{tint: '#ffb07a', amount: 0.2}} />
      </SvgLayer>
    </Stage>
  );
};

/** "ban every computer": the screens switch off one by one, people are left in the dark — then they return */
const Blackout: React.FC<{t: number; d: number}> = ({t, d}) => {
  const off = (i: number) => (t > 8 + i * 5 && t < d * 0.75 ? 0 : 1);
  const back = prog(t, d * 0.75, d * 0.85);
  const dark = 1 - Math.min(1, (t > 8 ? clamp((t - 8) / 30) : 0)) * (1 - back);
  const shock = (seed: number, turn: number) => {
    const p = P.idle(t, seed, turn);
    EXPR.shock(p.face, 0.5 * (1 - back));
    return p;
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: `brightness(${0.35 + 0.65 * dark})`}}>
        <Stage cam={handheld({...CAM0, z: 1.05}, t, 0.3, 0, 151)}>
          <CommandRoom
            t={t}
            tone="hopeful"
            rows={[analystsRow([260, 620, 1300, 1660], 51)]}
            screen={(b) => (
              <g>
                {[0, 1, 2, 3].map((i) => (
                  <g key={i}>
                    <rect x={b.x + 20 + i * (b.w / 4)} y={b.y + 20} width={b.w / 4 - 40} height={b.h - 40} fill={off(i) ? '#0c1a2c' : '#000'} stroke={GOLD} strokeOpacity={0.4} strokeWidth={3} />
                    {off(i) ? <GlyphRows x={b.x + 40 + i * (b.w / 4)} y={b.y + 40} w={b.w / 4 - 80} h={b.h - 80} t={t + i * 9} color={i % 2 ? GOLD : BLUE} /> : null}
                  </g>
                ))}
              </g>
            )}
          >
            <Person id="bo1" pose={shock(3, 0.5)} outfit={ANALYST} x={760} y={1000} s={420} t={t} light={{tint: GOLD, amount: 0.2}} />
            <Person id="bo2" pose={shock(6, -0.5)} outfit={COMMANDER} x={1160} y={1000} s={420} facing={-1} t={t} light={{tint: GOLD, amount: 0.2}} />
          </CommandRoom>
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** where machines help and where humans decide: a conveyor from a blue machine zone to a gold human desk */
const Division: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: 120, z: 1.05}, {x: -120, z: 1.1}), t, 0.3, 0, 153);
  const human = P.typing(t, 4, -0.5, 0.3);
  EXPR.focus(human.face, 0.5);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={1560 + 600} height={H + 800} fill="#0a1830" />
        <rect x={960} y={-400} width={1560} height={H + 800} fill="#2a1e10" />
        <circle cx={360} cy={300} r={500} fill={BLUE} opacity={0.08} />
        <circle cx={1560} cy={300} r={500} fill={GOLD} opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <rect x={-500} y={760} width={1560} height={50} fill="#1a2436" stroke={INK} strokeWidth={5} />
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={-480 + ((i * 60 + t * 3) % 1560)} cy={785} r={14} fill="#2a3a52" stroke={INK} strokeWidth={3} />
        ))}
        {/* data boxes riding the belt, sorted by colour as they pass the arms */}
        {Array.from({length: 9}).map((_, i) => {
          const x = -400 + ((i * 190 + t * 3) % 1500);
          const sorted = x > 300;
          const c = sorted ? [BLUE, '#5aff9a', GOLD][i % 3] : '#8a96a8';
          return <rect key={`b${i}`} x={x} y={700} width={70} height={60} rx={6} fill={mixColor(c, '#000', 0.5)} stroke={c} strokeWidth={4} />;
        })}
        {/* robotic arms */}
        {[120, 420].map((x, i) => {
          const a = Math.sin(t * 0.12 + i) * 20;
          return (
            <g key={i} transform={`translate(${x} 420)`}>
              <rect x={-30} y={-40} width={60} height={40} fill="#3a4a62" stroke={INK} strokeWidth={4} />
              <g transform={`rotate(${a})`}>
                <rect x={-12} y={0} width={24} height={170} fill="#8a96a8" stroke={INK} strokeWidth={4} />
                <g transform={`translate(0 170) rotate(${-a * 1.5})`}>
                  <rect x={-10} y={0} width={20} height={90} fill="#8a96a8" stroke={INK} strokeWidth={4} />
                  <path d="M -20 90 L -20 120 M 20 90 L 20 120" stroke={INK} strokeWidth={6} />
                </g>
              </g>
              <circle cx={0} cy={-20} r={6} fill={BLUE} />
            </g>
          );
        })}
        {/* human desk */}
        <rect x={1180} y={760} width={520} height={30} fill="#5a3e26" stroke={INK} strokeWidth={5} />
        <rect x={1220} y={790} width={20} height={200} fill="#3a2818" />
        <rect x={1640} y={790} width={20} height={200} fill="#3a2818" />
        <rect x={1300} y={700} width={140} height={60} fill="#f3efe6" stroke={INK} strokeWidth={4} />
        <circle cx={1500} cy={300} r={260} fill={GOLD} opacity={0.08} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="dv" pose={human} outfit={COMMANDER} x={1500} y={1100} s={560} facing={-1} t={t} light={{tint: GOLD, amount: 0.25, rim: GOLD, rimAmount: 0.8, side: -1}} />
        <line x1={960} y1={-400} x2={960} y2={1400} stroke="#ffffff" strokeOpacity={0.15} strokeWidth={4} strokeDasharray="18 16" />
      </SvgLayer>
    </Stage>
  );
};

/** THE KEY IMAGE: a hand switches the AI to supervised mode */
const Supervised: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, d * 0.25, d * 0.55));
  const reach = easeOut(prog(t, 0, d * 0.3));
  return (
    <AbsoluteFill style={{background: mixColor('#120a10', '#0a1628', k)}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={22} colors={[GOLD, BLUE]} opacity={0.2} size={90} />
        <g transform={`translate(960 540) scale(${1.15 - 0.1 * (t / d)}) translate(-960 -540)`}>
          <AICore t={t} cx={560} cy={360} r={150} color={GOLD} alert={0.6 * (1 - k)} />
          <DecisionPanel t={t} x={240} y={640} w={720} h={300} color={BLUE} alert={0.3 * (1 - k)} mode={k > 0.5 ? 'supervised' : 'auto'} />
          <ModeSwitch x={1360} y={520} s={1.5} k={k} t={t} />
          <Hand x={1360 - 135 + 270 * k + (1 - reach) * 400} y={560 + 260 + (1 - reach) * 300} s={1.0} rot={-6} sleeve="#2a3a5a" press={k > 0.05 && k < 0.95 ? 0.6 : 0} t={t} />
        </g>
        <circle cx={1360} cy={520} r={260} fill={GOLD} opacity={0.12 * k} />
      </svg>
    </AbsoluteFill>
  );
};

/** testing, verification, clear limits: the AI inside a glass test chamber with boundary rings */
const TestLab: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12, y: -20}), t, 0.3, 0, 155);
  const s1 = P.typing(t, 2, 0.4, 0.5);
  const s2 = P.point(t, [-0.8, -0.4], 1, 9);
  const checks = [0, 1, 2, 3, 4].map((i) => easeOut(prog(t, 10 + i * 12, 18 + i * 12)));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#e8eef4" />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#1a2a40" opacity={0.7} />
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#2a3a52" />
        {/* glass chamber */}
        <rect x={720} y={180} width={480} height={600} rx={20} fill={BLUE} opacity={0.08} stroke="#cfe6ff" strokeWidth={6} />
        <AICore t={t} cx={960} cy={440} r={130} color={BLUE} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={960} cy={440} rx={180 + i * 34} ry={180 + i * 34} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={t * (i % 2 ? 2 : -2)} opacity={0.6} />
        ))}
        {/* checklist (icons only) */}
        <rect x={1300} y={200} width={360} height={420} rx={12} fill="#0b1626" stroke={INK} strokeWidth={6} />
        {checks.map((k, i) => (
          <g key={i}>
            <rect x={1330} y={230 + i * 76} width={46} height={46} rx={6} fill="none" stroke={BLUE} strokeWidth={4} />
            <path d={`M ${1338} ${254 + i * 76} L ${1352} ${268 + i * 76} L ${1372} ${238 + i * 76}`} fill="none" stroke="#5aff9a" strokeWidth={7} strokeLinecap="round" strokeDasharray={`${60 * k} 60`} />
            <rect x={1400} y={244 + i * 76} width={200 - i * 18} height={16} fill="#8aa0c0" />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="tl1" pose={s1} outfit={SCIENTIST} x={420} y={1080} s={520} t={t} light={{tint: BLUE, amount: 0.15}} />
        <Person id="tl2" pose={s2} outfit={ANALYST2} x={1560} y={1120} s={560} facing={-1} t={t} light={{tint: BLUE, amount: 0.15}} />
      </SvgLayer>
    </Stage>
  );
};

/** open channels: two fictional leaders on a hotline, a steady gold link between them */
const Hotline: React.FC<{t: number; d: number}> = ({t, d}) => {
  const pose = (seed: number) => {
    const p = P.idle(t, seed, 0.3);
    reachTo(p, [0.15, 0.74], 1, 'R');
    p.face.mouth = {open: 0.3 * Math.abs(Math.sin(t * 0.45 + seed)), wide: 0.4, round: 0.2, teeth: 0.2, smile: 0.1, lipIn: 0};
    return p;
  };
  const phone = (h: [number, number]) => (
    <g>
      <rect x={h[0] - 0.05} y={h[1] - 0.1} width={0.1} height={0.22} rx={0.03} fill="#c8302a" stroke="#1b1620" strokeWidth={0.015} />
    </g>
  );
  const linkK = easeOut(prog(t, 4, 30));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <rect x={0} y={0} width={960} height={H} fill="#16243c" />
        <rect x={960} y={0} width={960} height={H} fill="#2a1e30" />
        {/* office hints */}
        <rect x={80} y={120} width={300} height={400} fill="#20304e" stroke={INK} strokeWidth={4} />
        <rect x={1540} y={120} width={300} height={400} fill="#3a2a40" stroke={INK} strokeWidth={4} />
        <g transform="translate(140 300) scale(0.55)">
          <rect x={0} y={0} width={10} height={300} fill={INK} />
        </g>
        <Person id="hl1" pose={pose(2)} outfit={{...DIPLOMAT_A, tie: NATION_A.a}} x={560} y={1120} s={620} t={t} heldR={phone} light={{tint: GOLD, amount: 0.15, rim: GOLD, rimAmount: 0.6, side: 1}} />
        <Person id="hl2" pose={pose(5)} outfit={{...DIPLOMAT_B, tie: NATION_B.a}} x={1360} y={1120} s={620} facing={-1} t={t} heldR={phone} light={{tint: GOLD, amount: 0.15, rim: GOLD, rimAmount: 0.6, side: -1}} />
        {/* the link: a steady gold line with pulses travelling both ways */}
        <path d={`M 620 360 Q 960 ${200 - 20 * Math.sin(t * 0.05)} ${620 + 680 * linkK} 360`} fill="none" stroke={GOLD} strokeWidth={6} />
        {linkK > 0.99
          ? [0, 1, 2].map((i) => {
              const u = ((t * 0.02 + i / 3) % 1);
              const x = 620 + 680 * u;
              const y = 360 - 4 * (1 - (2 * u - 1) ** 2) * (160 + 20 * Math.sin(t * 0.05)) / 2;
              return <circle key={i} cx={x} cy={y} r={10} fill="#fff4d0" />;
            })
          : null}
        <rect x={955} y={0} width={10} height={H} fill="#000" />
      </svg>
    </AbsoluteFill>
  );
};

/** an algorithm cannot carry moral responsibility: cold code dissolves, a family at dawn remains */
const MoralWeight: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, d * 0.35, d * 0.75));
  const cam = handheld(camMove(t / d, {z: 1.08}, {z: 1.0}), t, 0.3, 0, 157);
  const parent = P.walk(t, 0.012, 2, 0.4);
  const child = P.walk(t, 0.016, 5, 0.4);
  return (
    <Stage cam={cam}>
      <Sky mood="dawn" sunX={1400} sunY={640} id="mw" />
      <SvgLayer depth={0.4}>
        <Ridge seed={9} base={780} amp={120} color="#7a6a8a" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <path d={`M -400 ${H + 100} L -400 860 C 400 830 1200 880 2400 850 L 2400 ${H + 100} Z`} fill="#4a5a3a" />
        <Person id="mw1" pose={parent} outfit={CIV[0]} x={900 + t * 0.6} y={880} s={300} t={t} light={{tint: '#ffcf9a', amount: 0.25}} />
        <Person id="mw2" pose={child} outfit={CIV[3]} x={1010 + t * 0.6} y={880} s={190} t={t} light={{tint: '#ffcf9a', amount: 0.25}} />
      </SvgLayer>
      <AbsoluteFill style={{opacity: 1 - k, background: 'rgba(2,8,16,0.9)'}}>
        <svg width={W} height={H}>
          {Array.from({length: 18}).map((_, i) => (
            <GlyphRows key={i} x={60 + (i % 6) * 310} y={60 + Math.floor(i / 6) * 330} w={280} h={300} t={t + i * 7} color={BLUE} rows={9} />
          ))}
        </svg>
      </AbsoluteFill>
    </Stage>
  );
};

const ProvidesInfo: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.2, y: -40}, {z: 1.3, y: -60}), t, 0.3, 0, 159);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="hopeful"
        rows={[analystsRow([260, 620, 1300, 1660], 61)]}
        fg={false}
        screen={(b) => (
          <ScreenSvg {...b}>
            <FictionalMap t={t} style="digital" labels={0.7} />
          </ScreenSvg>
        )}
      />
    </Stage>
  );
};

/** responsibility stays with people: the commander, lit gold, nods */
const Responsible: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const pose = P.idle(t, 4, -0.15);
  EXPR.focus(pose.face, 0.4);
  EXPR.smile(pose.face, 0.2);
  pose.face.look = [-0.1, 0.05 + 0.1 * Math.max(0, Math.sin(t * 0.12))];
  const s = 1900 + 220 * p;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(120deg, #2a1e0a 0%, #0a1426 70%)'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={20} colors={[GOLD, BLUE]} opacity={0.22} size={90} />
        <Person id="resp" pose={pose} outfit={COMMANDER} x={900} y={560 + 0.79 * s} s={s} t={t} light={{tint: GOLD, amount: 0.2, rim: GOLD, rimAmount: 1, side: -1}} shadow={0} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ timeline
export const ch6Shots = (): Shot[] => [
  {at: fEnd('e17') + 24, tr: 'dip', amb: 'peace', hits: [[0, 'riser']], render: (t, d) => <Dawn t={t} d={d} />},
  {at: fAt('f2') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <AIHelps t={t} d={d} />},
  {at: fAt('f3') - 3, tr: 'cut', amb: 'room', render: (t, d) => <EarlyWarning t={t} d={d} />},
  {at: fAt('f3', 'identify') - 3, tr: 'whip', amb: 'tv', render: (t, d) => <FlagFake t={t} d={d} />},
  {at: fAt('f3', 'improve') - 3, tr: 'cut', amb: 'map', render: (t, d) => <ClearPicture t={t} d={d} />},
  {at: fAt('f3', 'help') - 3, tr: 'whip', amb: 'office', render: (t, d) => <CalmBriefing t={t} d={d} />},
  {at: fAt('un') - 3, tr: 'dip', amb: 'meeting', render: (t, d) => <Assembly t={t} d={d} />},
  {at: fAt('un', 'autonomous') - 3, tr: 'cut', amb: 'servers', render: (t, d) => <AutoHangar t={t} d={d} />},
  {at: fAt('un', 'keeping') - 3, tr: 'cut', amb: 'room', hits: [[20, 'impact']], render: (t, d) => <HumanControl t={t} d={d} />},
  {at: fAt('icrc') - 3, tr: 'dip', amb: 'wind', render: (t, d) => <FieldWorkers t={t} d={d} />},
  {at: fAt('icrc', 'risks') - 3, tr: 'whip', amb: 'wind', render: (t, d) => <BlindFollow t={t} d={d} />},
  {at: fAt('f4') - 3, tr: 'cut', amb: 'room', hits: [[10, 'glitch'], [24, 'glitch']], render: (t, d) => <Blackout t={t} d={d} />},
  {at: fAt('f5') - 3, tr: 'wipe', amb: 'lab', render: (t, d) => <Division t={t} d={d} />},
  {at: fAt('f6') - 3, tr: 'cut', amb: 'ai', hits: [[40, 'slam']], render: (t, d) => <Supervised t={t} d={d} />},
  {at: fAt('f7') - 3, tr: 'cut', amb: 'lab', render: (t, d) => <TestLab t={t} d={d} />},
  {at: fAt('f8') - 3, tr: 'wipe', amb: 'office', render: (t, d) => <Hotline t={t} d={d} />},
  {at: fAt('f9') - 3, tr: 'dip', amb: 'peace', render: (t, d) => <MoralWeight t={t} d={d} />},
  {at: fAt('f10') - 3, tr: 'cut', amb: 'room', render: (t, d) => <ProvidesInfo t={t} d={d} />},
  {at: fAt('f11') - 3, tr: 'cut', amb: 'peace', hits: [[0, 'impact']], render: (t, d) => <Responsible t={t} d={d} />},
];

export {Haze, Motes, noise, rng, ANALYST3};
