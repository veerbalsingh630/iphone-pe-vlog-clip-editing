/**
 * CHAPTER 3 — The Wrong Signal (02:53 – 04:16). HYPOTHETICAL SCENARIO with two FICTIONAL nations.
 * tense border → forces on alert → conflicting news → something goes wrong (incomplete data,
 * misleading warning, a second system disagrees) → a human must choose → time pressure →
 * false report / manipulated video / misleading signal → synthetic media (labelled SIMULATED)
 * spreads to millions of screens → reactions, demands, pressure → international problem →
 * war could begin with a misunderstanding.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, reachTo, standPose} from '../../stickdoc/rig';
import {ANALYST, ANALYST2, COMMANDER, DIPLOMAT_A, DIPLOMAT_B, DIPLOMAT_C, P, Person, worried} from '../characters/cast';
import {AICore, AIHead, DataStreams, Panel, Scope, Wave} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Motes, Scanlines} from '../components/FX';
import {Globe, GlobeLine, Stars} from '../components/Globe';
import {BorderPass, Crowd, FictionalMap, MeetingTable, NATION_A, NATION_B, NewsTV, ScreenWall, SOLDIER_A, SOLDIER_B, WallClock} from '../components/Fictional';
import {CommandRoom, Monitor, ScreenSvg, analystsRow} from '../components/Interiors';
import {Ridge, Sky} from '../components/Nature';
import {PhoneStreet} from '../components/Places';
import {Flag, INK, Robot, Tank} from '../components/Props';
import {LeaderOffice} from '../components/Rooms';
import {Shot} from '../components/Shots';
import {HexGrid, TimeRing} from '../components/Tech';
import {clamp, easeIn, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

const MapShot: React.FC<{t: number; d: number; style?: 'painted' | 'digital' | 'alert'; heat?: number; z0?: number; z1?: number; tag?: boolean; pulses?: number}> = ({t, d, style = 'painted', heat = 0, z0 = 1.0, z1 = 1.12, tag, pulses = 0}) => {
  const p = t / d;
  const z = z0 + (z1 - z0) * easeInOut(p);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${-20 * p}px)`}}>
        <FictionalMap t={t} style={style} heat={heat} pulses={pulses} />
      </AbsoluteFill>
      {tag ? <ChapterTag num={3} title="The Wrong Signal" t={t} d={Math.min(d, 150)} /> : null}
    </AbsoluteFill>
  );
};

const Border: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, x: -40}, {z: 1.15, x: 40}), t, 0.6, 0, 61);
  return (
    <Stage cam={cam}>
      <BorderPass t={t} />
    </Stage>
  );
};

const OnAlert: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: -t * 1.5, z: 1.08}, t, 0.7, 0, 63);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1500} sunY={620} id="alert" />
      <SvgLayer depth={0.3}>
        <Ridge seed={151} base={720} amp={160} color="#3a2a3a" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <rect x={-600} y={840} width={W + 1200} height={500} fill="#2a2420" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Tank key={i} t={0} x={100 + i * 420} y={850} s={0.8} color="#3a4030" dust={0} turret={Math.sin(t * 0.02 + i) * 3} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const pose = P.idle(t, i + 20, 0.5);
          pose.face.browAng = 0.3;
          return <Person key={`s${i}`} id={`al${i}`} pose={pose} outfit={SOLDIER_A} x={260 + i * 420} y={860} s={170} t={t} light={{tint: '#ff9a6a', amount: 0.3}} />;
        })}
        <Flag t={t} a={NATION_A.a} b={NATION_A.b} emblem={NATION_A.emblem} ec={NATION_A.ec} x={1800} y={600} s={0.9} w={120} />
      </SvgLayer>
      <SvgLayer depth={1.2}>
        <path d={`M -400 ${H + 100} L -400 980 C 300 950 800 1000 1300 960 S 2000 940 2400 980 L 2400 ${H + 100} Z`} fill="#1a1412" />
      </SvgLayer>
    </Stage>
  );
};

const ConflictingNews: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12, y: 10}), t, 0.4, 0, 65);
  return (
    <Stage cam={cam} background="#0a0c12">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={W + 800} height={H + 600} fill="#101420" />
        <NewsTV t={t} x={120} y={110} w={820} seed={1} tone="#2f6fc4" arrow="up" anchor={DIPLOMAT_C} />
        <NewsTV t={t} x={980} y={110} w={820} seed={2} tone="#a8282a" arrow="down" anchor={DIPLOMAT_B} />
        <NewsTV t={t} x={120} y={600} w={820} seed={3} tone="#3a8a5a" anchor={DIPLOMAT_A} />
        <NewsTV t={t} x={980} y={600} w={820} seed={4} tone="#8a5a2a" arrow={Math.floor(t / 30) % 2 ? 'up' : 'down'} anchor={ANALYST2} />
      </SvgLayer>
    </Stage>
  );
};

const GoesWrong: React.FC<{t: number; d: number}> = ({t, d}) => {
  const flick = t < 30 && Math.floor(t / 3) % 2 === 0;
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.08}), t, 0.6, t < 20 ? 0.6 : 0.1, 67);
  return (
    <AbsoluteFill style={{filter: flick ? 'brightness(0.35)' : 'none'}}>
      <Stage cam={cam}>
        <CommandRoom
          t={t}
          tone={t > 18 ? 'alert' : 'dark'}
          alarm={t > 18 ? 0.6 : 0}
          rows={[analystsRow([260, 620, 1300, 1660], 23)]}
          screen={(b) => (
            <ScreenSvg {...b}>
              <FictionalMap t={t} style={t > 18 ? 'alert' : 'digital'} labels={0.6} pulses={1} />
            </ScreenSvg>
          )}
        />
      </Stage>
      {flick ? <Scanlines opacity={0.4} t={t} /> : null}
    </AbsoluteFill>
  );
};

/** packets stream into a system; some arrive broken, the progress bar has gaps */
const Incomplete: React.FC<{t: number; d: number}> = ({t, d}) => {
  const r = rng(5);
  return (
    <AbsoluteFill style={{background: '#02060c'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.06} />
        {Array.from({length: 40}).map((_, i) => {
          const y = 140 + (i % 10) * 80;
          const ph = ((t * 0.008 * (0.8 + r() * 0.6) + r()) % 1);
          const x = -100 + ph * 1300;
          const broken = i % 4 === 1;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={broken && ph > 0.55 ? 0.25 : 1}>
              <rect x={-40} y={-22} width={80} height={44} rx={5} fill="#0c1a2a" stroke={broken ? '#ff7a5a' : '#46e2ff'} strokeWidth={3} strokeDasharray={broken ? '10 8' : '0'} />
              <rect x={-28} y={-6} width={broken ? 20 : 50} height={6} fill={broken ? '#ff7a5a' : '#46e2ff'} />
            </g>
          );
        })}
        <Panel x={1260} y={280} w={520} h={520} color="#46e2ff">
          <AICore t={t} cx={1520} cy={500} r={120} alert={prog(t, d * 0.5, d)} />
          {/* progress bar with gaps */}
          {Array.from({length: 20}).map((_, i) => (
            <rect key={i} x={1290 + i * 23} y={720} width={18} height={40} fill={[3, 7, 8, 13, 16].includes(i) ? '#1a0a0a' : '#46e2ff'} stroke={[3, 7, 8, 13, 16].includes(i) ? '#ff5a4a' : 'none'} strokeWidth={2} opacity={i / 20 < easeOut(prog(t, 0, d * 0.9)) ? 1 : 0.15} />
          ))}
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

const FalseWarning: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.3, y: -120}, {z: 1.45, y: -140}), t, 0.6, 0.1, 69);
  const blink = Math.floor(t / 7) % 2 === 0;
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="alert"
        alarm={1}
        fg={false}
        rows={[analystsRow([260, 620, 1300, 1660], 25)]}
        screen={(b) => (
          <g>
            <ScreenSvg {...b}>
              <FictionalMap t={t} style="alert" heat={0.4} labels={0.5} />
            </ScreenSvg>
            {blink ? (
              <g transform={`translate(${b.x + b.w * 0.62} ${b.y + b.h * 0.45})`}>
                <path d="M 0 -110 L 110 80 L -110 80 Z" fill="#ff3a2a" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
                <rect x={-10} y={-50} width={20} height={80} fill="#fff" />
                <circle cx={0} cy={55} r={11} fill="#fff" />
              </g>
            ) : null}
            <path d={`M ${b.x + b.w * 0.5} ${b.y + b.h * 0.5} L ${b.x + b.w * 0.62} ${b.y + b.h * 0.45}`} stroke="#ffcf5a" strokeWidth={4} strokeDasharray="10 8" />
          </g>
        )}
      />
    </Stage>
  );
};

const TwoSystems: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -60, z: 1.05}, {x: 60, z: 1.12}), t, 0.5, 0, 71);
  const look = Math.sin(t * 0.09) > 0 ? -0.8 : 0.8;
  const a = P.idle(t, 3, 0);
  a.face.look = [look, -0.2];
  a.face.turn = look * 0.5;
  worried(a, 0.6, t);
  a.face.look = [look, -0.2];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#070b14" />
        <circle cx={500} cy={400} r={600} fill="#ff3a2a" opacity={0.12} />
        <circle cx={1420} cy={400} r={600} fill="#2fd07a" opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {[
          {x: 160, c: '#ff4a3a', style: 'alert' as const},
          {x: 1040, c: '#3fe08a', style: 'digital' as const},
        ].map((m, i) => (
          <g key={i}>
            <rect x={m.x - 20} y={120} width={760} height={470} rx={10} fill="#04060a" stroke={INK} strokeWidth={6} />
            <ScreenSvg x={m.x} y={140} w={720} h={430}>
              <FictionalMap t={t} style={m.style} heat={i === 0 ? 0.6 : 0} labels={0.5} pulses={i === 0 ? 1 : 0} />
            </ScreenSvg>
            <rect x={m.x} y={140} width={720} height={430} fill="none" stroke={m.c} strokeWidth={6} />
            {i === 0 ? (
              <g transform={`translate(${m.x + 620} 230)`}>
                <path d="M 0 -50 L 50 36 L -50 36 Z" fill="#ff3a2a" stroke="#fff" strokeWidth={5} />
              </g>
            ) : (
              <g transform={`translate(${m.x + 620} 230)`}>
                <circle r={48} fill="#2f9f5a" stroke="#fff" strokeWidth={5} />
                <path d="M -22 2 L -6 20 L 24 -16" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
              </g>
            )}
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="two" pose={a} outfit={ANALYST} x={960} y={1120} s={640} t={t} light={{tint: look < 0 ? '#ff6a5a' : '#5aff9a', amount: 0.3, rim: look < 0 ? '#ff6a5a' : '#5aff9a', rimAmount: 1, side: look < 0 ? -1 : 1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

const DecideWhat: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const pose = standPose();
  pose.face.turn = 0;
  pose.face.look = [Math.sin(t * 0.06) * 0.6, 0];
  EXPR.focus(pose.face, 0.5);
  worried(pose, 0.5, t);
  pose.face.look = [Math.sin(t * 0.06) * 0.6, 0];
  const s = 2000 + 400 * p;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #3a0808 0%, #05070c 45%, #05070c 55%, #08321e 100%)'}}>
      <svg width={W} height={H}>
        <Person id="dw" pose={pose} outfit={COMMANDER} x={960} y={560 + 0.79 * s} s={s} t={t} light={{tint: '#202030', amount: 0.35, rim: Math.sin(t * 0.06) > 0 ? '#5aff9a' : '#ff5a4a', rimAmount: 1, side: Math.sin(t * 0.06) > 0 ? 1 : -1}} shadow={0} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,0.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const TimeMatters: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#08070a'}}>
    <AbsoluteFill style={{transform: `scale(${1.1 + 0.25 * easeIn(t / d)})`}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={16} colors={['#ff5a4a', '#ffcf5a']} opacity={0.15} />
        <WallClock t={t} x={960} y={540} r={380} speed={8} />
        <TimeRing t={t} cx={960} cy={540} r={460} k={easeInOut(t / d)} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** the leader pressed from all sides; the phone keeps flashing */
const Pressure: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, r: -1}, {z: 1.3, r: 1.5, y: -30}), t, 0.8, 0.05, 73);
  const leader = P.idle(t, 2, 0.1);
  worried(leader, 0.9, t);
  const adv = (seed: number, turn: number) => {
    const p = P.idle(t, seed, turn);
    p.face.mouth = {open: 0.4 * Math.abs(Math.sin(t * 0.6 + seed)), wide: 0.5, round: 0.2, teeth: 0.3, smile: -0.2, lipIn: 0};
    reachTo(p, [0.3, 0.6 + 0.08 * Math.sin(t * 0.2 + seed)], 1, 'R');
    return p;
  };
  return (
    <Stage cam={cam}>
      <LeaderOffice t={t} night phoneGlow={Math.floor(t / 5) % 2 ? 1 : 0.1}>
        <Person id="pl" pose={leader} outfit={DIPLOMAT_A} x={960} y={800} s={560} t={t} light={{tint: '#ffcf8a', amount: 0.2}} shadow={0} />
        <Person id="pa1" pose={adv(1, 0.6)} outfit={DIPLOMAT_B} x={560} y={820} s={560} t={t} light={{tint: '#ffcf8a', amount: 0.25}} shadow={0} />
        <Person id="pa2" pose={adv(2, 0.6)} outfit={COMMANDER} x={1370} y={820} s={560} facing={-1} t={t} light={{tint: '#ffcf8a', amount: 0.25}} shadow={0} />
      </LeaderOffice>
    </Stage>
  );
};

/** three quick beats: false report, manipulated video, misleading signal */
const FalseReport: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 0, 18));
  return (
    <AbsoluteFill style={{background: '#2a2018'}}>
      <svg width={W} height={H}>
        <rect x={0} y={0} width={W} height={H} fill="#3a2a1e" />
        <g transform={`translate(${960 - (1 - k) * 900} 540) rotate(${-6 + (1 - k) * -20}) scale(${1 + 0.05 * (t / d)})`}>
          <rect x={-330} y={-420} width={660} height={840} fill="#f2ead8" stroke={INK} strokeWidth={6} />
          {Array.from({length: 14}).map((_, i) => (
            <rect key={i} x={-270} y={-300 + i * 44} width={i % 4 === 3 ? 300 : 520} height={14} fill="#9a9080" />
          ))}
          <rect x={-270} y={-380} width={300} height={34} fill="#3a3a3a" />
          <g transform={`translate(160 230) rotate(-14) scale(${1.4 - 0.4 * easeOut(prog(t, 14, 24))})`} opacity={prog(t, 14, 18)}>
            <rect x={-150} y={-50} width={300} height={100} fill="none" stroke="#c8302a" strokeWidth={10} />
            <path d="M -110 -10 L -60 -10 M -110 20 L -30 20 M 0 -10 L 110 -10 M 0 20 L 80 20" stroke="#c8302a" strokeWidth={14} />
          </g>
          {/* the giveaway: mismatched seal and a smudged line */}
          <circle cx={-200} cy={330} r={46} fill="none" stroke="#2f5fae" strokeWidth={6} strokeDasharray="12 8" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const ManipVideo: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06080c'}}>
    <svg width={W} height={H}>
      <g transform={`translate(${960 - 760 * (1 + 0.05 * (t / d))} ${540 - 427 * (1 + 0.05 * (t / d))}) scale(${1 + 0.05 * (t / d)})`}>
        <NewsTV t={t} x={0} y={0} w={1520} seed={7} tone="#4a4a6a" fake podium anchor={DIPLOMAT_C} glitch={1} />
      </g>
      {/* pixel blocks over the face */}
      {Array.from({length: 18}).map((_, i) => (
        <rect key={i} x={858 + (i % 6) * 34} y={500 + Math.floor(i / 6) * 34} width={34} height={34} fill={['#d8c8b0', '#b8a890', '#f2e8d8', '#9a8a78'][(i + Math.floor(t / 3)) % 4]} opacity={Math.floor(t / 4) % 2 ? 0.85 : 0} />
      ))}
    </svg>
  </AbsoluteFill>
);

const PhantomBlips: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#020a06'}}>
    <svg width={W} height={H}>
      <g transform={`translate(960 540) scale(${1 + 0.1 * (t / d)}) translate(-960 -540)`}>
        <Scope t={t * 3} cx={960} cy={540} r={430} color="#5aff9a" blips={6} seed={8} />
        {/* phantom contacts that flicker in and out */}
        {[0, 1, 2, 3].map((i) => {
          const on = noise(t * 0.4 + i * 9, 3) > 0.1;
          const a = i * 1.3 + 0.4;
          return on ? (
            <g key={i}>
              <circle cx={960 + Math.cos(a) * 260} cy={540 + Math.sin(a) * 260} r={14} fill="#ff5a4a" />
              <circle cx={960 + Math.cos(a) * 260} cy={540 + Math.sin(a) * 260} r={30} fill="none" stroke="#ff5a4a" strokeWidth={3} />
            </g>
          ) : null;
        })}
      </g>
    </svg>
    <Scanlines opacity={0.2} t={t} />
  </AbsoluteFill>
);

const SynthMedia: React.FC<{t: number; d: number}> = ({t, d}) => {
  const build = easeInOut(prog(t, 0, d * 0.7));
  return (
    <AbsoluteFill style={{background: '#03060c'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.07} />
        <AIHead t={t} cx={720} cy={520} s={330} build={build} />
        <DataStreams t={t} cx={720} cy={520} n={30} radius={700} inward={false} speed={0.02} />
        {/* generated outputs: picture, voice waveform, video frame */}
        {[0, 1, 2].map((i) => {
          const k = easeOut(prog(t, 20 + i * 18, 40 + i * 18));
          const x = 1180;
          const y = 160 + i * 270;
          return (
            <g key={i} opacity={k} transform={`translate(${(1 - k) * -200} 0)`}>
              <rect x={x} y={y} width={560} height={220} rx={10} fill="#0b1626" stroke="#46e2ff" strokeWidth={4} />
              {i === 0 ? (
                <g>
                  <circle cx={x + 110} cy={y + 110} r={70} fill="#f7f3ec" stroke={INK} strokeWidth={5} />
                  <circle cx={x + 90} cy={y + 100} r={9} fill={INK} />
                  <circle cx={x + 130} cy={y + 100} r={9} fill={INK} />
                  <rect x={x + 220} y={y + 60} width={280} height={18} fill="#46e2ff" />
                  <rect x={x + 220} y={y + 100} width={200} height={14} fill="#fff" opacity={0.5} />
                </g>
              ) : i === 1 ? (
                <Wave x={x + 20} y={y + 20} w={520} h={180} t={t} color="#ffcf5a" freq={2} />
              ) : (
                <g>
                  <rect x={x + 30} y={y + 30} width={280} height={160} fill="#2a3a5a" />
                  <path d={`M ${x + 140} ${y + 80} L ${x + 200} ${y + 110} L ${x + 140} ${y + 140} Z`} fill="#fff" />
                </g>
              )}
              <rect x={x + 360} y={y + 160} width={180} height={40} rx={6} fill="#000" stroke="#ffcf5a" strokeWidth={3} />
              <text x={x + 450} y={y + 189} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={22} letterSpacing={3} fill="#ffcf5a">
                SIMULATED
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Spread: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 10, d * 0.95));
  const z = 1.6 - 0.9 * easeInOut(prog(t, 0, d));
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <svg width={W} height={H}>
          <ScreenWall t={t} k={0.2 + 0.8 * k} render={(x, y, w, i) => <NewsTV t={t + i * 3} x={x} y={y} w={w} seed={i % 5 + 1} tone="#4a4a6a" fake podium anchor={DIPLOMAT_C} />} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Reactions: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: 40, z: 1.08}, {x: -40, z: 1.16}), t, 0.8, 0.05, 75);
  return (
    <Stage cam={cam}>
      <PhoneStreet t={t} n={6} alarm={easeOut(prog(t, 0, 20))} />
    </Stage>
  );
};

const Demands: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, x: -60}, {z: 1.2, x: -100}), t, 0.6, 0, 77);
  return (
    <Stage cam={cam}>
      <MeetingTable t={t} heat={1} point={1} />
    </Stage>
  );
};

const PublicPressure: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.1, y: 40}, {z: 1.2, y: 20}), t, 1, 0.08, 79);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a1a2a" />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#ff7a3a" opacity={0.08} />
        {[...Array(6)].map((_, i) => (
          <rect key={i} x={-300 + i * 420} y={100 + (i % 2) * 80} width={340} height={900} fill="#3a2838" stroke={INK} strokeWidth={4} />
        ))}
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Crowd t={t} rows={2} n={11} y={760} s={200} tint="#40284a" seed={3} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Crowd t={t} rows={2} n={7} y={1100} s={420} tint="#30203a" seed={7} />
      </SvgLayer>
    </Stage>
  );
};

/** zoom out: phone → fictional map → the whole globe, lines reaching other nations */
const International: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const mapK = 1 - easeInOut(prog(t, d * 0.3, d * 0.55));
  const globeK = easeInOut(prog(t, d * 0.35, d * 0.6));
  // no single origin: alarm lines ripple between many places at once (the crisis itself stays fictional)
  const pts: [number, number][] = [[-60, 40], [-100, 30], [5, 50], [100, 35], [140, 35], [-45, -15], [25, -25], [80, 20], [120, -5], [-75, 5], [40, 45], [-20, 10]];
  const lines: GlobeLine[] = pts.map((c, i) => ({
    from: c,
    to: pts[(i * 5 + 3) % pts.length],
    p: easeOut(prog(t, d * 0.5 + i * 3, d * 0.5 + i * 3 + 30)),
    color: '#ff5a4a',
    width: 3,
  }));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {globeK > 0 ? (
        <AbsoluteFill style={{opacity: globeK}}>
          <svg width={W} height={H}>
            <Stars t={t} n={200} />
            <Globe t={t} cx={960} cy={540} r={420 + 40 * p} lon={10 + t * 0.15} lat={20} mood="alert" lines={lines} cityLights={0.6} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {mapK > 0 ? (
        <AbsoluteFill style={{opacity: mapK, transform: `scale(${2.2 - 1.8 * easeInOut(prog(t, 0, d * 0.55))})`}}>
          <FictionalMap t={t} style="alert" heat={0.8} labels={1} pulses={1} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const NoWeaponNeeded: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 0}, {z: 1.15, x: 30}), t, 0.3, 0, 81);
  const lightOn = t < d * 0.75 ? 1 : 0.25;
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#0a0c10" />
        {[...Array(9)].map((_, i) => (
          <line key={i} x1={-400 + i * 330} y1={0} x2={-400 + i * 330} y2={760} stroke="#1a1e26" strokeWidth={14} />
        ))}
        <path d={`M 860 -40 L 1060 -40 L 1400 900 L 520 900 Z`} fill="#dfe8f0" opacity={0.08 * lightOn} />
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#12151c" />
        <ellipse cx={960} cy={880} rx={460} ry={60} fill="#dfe8f0" opacity={0.08 * lightOn} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Robot t={0} x={960} y={880} s={2.2} color="#7a8088" eye={lightOn > 0.5 ? '#2a3a40' : '#1a1a1a'} />
      </SvgLayer>
    </Stage>
  );
};

const Misunderstand: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.25, x: 60}), t, 0.3, 0, 83);
  const c = P.idle(t, 5, -0.4);
  c.face.look = [-0.7, -0.2];
  worried(c, 0.5, t);
  c.face.look = [-0.7, -0.2];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#04070d" />
        <rect x={200} y={200} width={820} height={520} rx={10} fill="#02060a" stroke="#1a2a3a" strokeWidth={8} />
        <rect x={220} y={220} width={780} height={480} fill="#0a1a2a" />
        {/* an ambiguous blob: is it a threat or nothing? */}
        <g transform={`translate(610 460) scale(${1 + 0.05 * Math.sin(t * 0.1)})`}>
          {Array.from({length: 7}).map((_, i) => (
            <circle key={i} cx={Math.cos(i) * 60 + noise(t * 0.03 + i, 2) * 30} cy={Math.sin(i * 1.3) * 40} r={40 + i * 6} fill={mixColor('#ffcf5a', '#ff5a4a', (Math.sin(t * 0.05) + 1) / 2)} opacity={0.18} />
          ))}
        </g>
        <Scanlines opacity={0} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="mu" pose={c} outfit={COMMANDER} x={1460} y={1180} s={820} facing={-1} t={t} light={{tint: '#203040', amount: 0.5, rim: '#ffcf5a', rimAmount: 0.8, side: -1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

// ------------------------------------------------------------------ timeline
export const ch3Shots = (): Shot[] => {
  const c12 = fAt('c12');
  return [
    {at: fEnd('b19') + 18, tr: 'dip', amb: 'wind', render: (t, d) => <MapShot t={t} d={d} tag z0={1.0} z1={1.15} />},
    {at: fAt('c2') - 3, tr: 'cut', amb: 'wind', render: (t, d) => <Border t={t} d={d} />},
    {at: fAt('c3') - 3, tr: 'whip', amb: 'tanks', render: (t, d) => <OnAlert t={t} d={d} />},
    {at: fAt('c4') - 3, tr: 'cut', amb: 'tv', render: (t, d) => <ConflictingNews t={t} d={d} />},
    {at: fAt('c5') - 3, tr: 'glitch', amb: 'alarm', hits: [[0, 'impact'], [18, 'glitch']], render: (t, d) => <GoesWrong t={t} d={d} />},
    {at: fAt('c6') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <Incomplete t={t} d={d} />},
    {at: fAt('c7') - 3, tr: 'cut', amb: 'alarm', hits: [[8, 'beep'], [22, 'beep'], [36, 'beep']], render: (t, d) => <FalseWarning t={t} d={d} />},
    {at: fAt('c8') - 3, tr: 'whip', amb: 'room', render: (t, d) => <TwoSystems t={t} d={d} />},
    {at: fAt('c9') - 3, tr: 'cut', amb: 'black', hits: [[0, 'heartbeat'], [28, 'heartbeat'], [56, 'heartbeat'], [84, 'heartbeat']], render: (t, d) => <DecideWhat t={t} d={d} />},
    {at: fAt('c10') - 3, tr: 'zoom', amb: 'office', render: (t, d) => <TimeMatters t={t} d={d} />},
    {at: fAt('c11') - 3, tr: 'cut', amb: 'office', render: (t, d) => <Pressure t={t} d={d} />},
    {at: c12 - 3, tr: 'whip', amb: 'office', render: (t, d) => <FalseReport t={t} d={d} />},
    {at: fAt('c12', 'manipulated') - 3, tr: 'glitch', amb: 'tv', render: (t, d) => <ManipVideo t={t} d={d} />},
    {at: fAt('c12', 'misleading') - 3, tr: 'glitch', amb: 'room', render: (t, d) => <PhantomBlips t={t} d={d} />},
    {at: fAt('c12', 'even') - 3, tr: 'cut', amb: 'map', render: (t, d) => <MapShot t={t} d={d} style="alert" heat={0.8} pulses={1} z0={1.15} z1={1.3} />},
    {at: fAt('c13') - 3, tr: 'glitch', amb: 'ai', render: (t, d) => <SynthMedia t={t} d={d} />},
    {at: fAt('c14') - 3, tr: 'cut', amb: 'tv', render: (t, d) => <Spread t={t} d={d} />},
    {at: fAt('c15') - 3, tr: 'whip', amb: 'city', render: (t, d) => <Reactions t={t} d={d} />},
    {at: fAt('c16') - 3, tr: 'cut', amb: 'meeting', hits: [[6, 'slam']], render: (t, d) => <Demands t={t} d={d} />},
    {at: fAt('c17') - 3, tr: 'whip', amb: 'crowd', render: (t, d) => <PublicPressure t={t} d={d} />},
    {at: fAt('c18') - 3, tr: 'zoom', amb: 'space', hits: [[60, 'riser'], [110, 'impact']], render: (t, d) => <International t={t} d={d} />},
    {at: fAt('c19') - 3, tr: 'dip', amb: 'black', render: (t, d) => <NoWeaponNeeded t={t} d={d} />},
    {at: fAt('c20') - 3, tr: 'cut', amb: 'black', render: (t, d) => <Misunderstand t={t} d={d} />},
  ];
};

export {ANALYST2, DIPLOMAT_A, Monitor, Motes, SOLDIER_B, clamp, NATION_B};
