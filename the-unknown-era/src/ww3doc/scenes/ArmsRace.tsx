/**
 * CHAPTER 1 — A New Kind of Arms Race (00:16.9 – 01:33)
 * painted past → generals, armies, borders, leaders → old map becomes digital → AI core,
 * patterns, command room → satellites, servers, signals → ships, aircraft, convoys →
 * software x-ray → "not science fiction" → the human hand over the decision.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, pointAt, reachTo, standPose} from '../../stickdoc/rig';
import {ANALYST, ANALYST2, COMMANDER, P, Person, SCIENTIST} from '../characters/cast';
import {AICore, Bars, DataStreams, GlyphRows, NodeGraph, Panel, Wave} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Glow, Motes, Scanlines, Smoke} from '../components/FX';
import {Globe, GlobeLine, Stars} from '../components/Globe';
import {MarchColumn, OLD_GENERAL, OLD_SOLDIER, OLD_SOLDIER_B, OldBattlefield, RiverBorder, WarTable, Cannon} from '../components/History';
import {CommandRoom, ScreenSvg, analystsRow} from '../components/Interiors';
import {Clouds, Haze, Ocean, Ridge, Sky, TreeLine} from '../components/Nature';
import {Jet, Satellite, Ship, Tank, Truck} from '../components/Props';
import {Parchment, ServerHall, Tent} from '../components/Rooms';
import {Shot} from '../components/Shots';
import {CircuitBoard, DecisionPanel, EraTimeline, Hand, HexGrid, InfoSort} from '../components/Tech';
import {Marker, WorldMap} from '../components/WorldMap';
import {CITIES} from '../components/geo';
import {clamp, easeInOut, easeOut, expoOut, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

// --------------------------------------------------------------------- the past
const Battlefield: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -120, z: 1.08}, {x: 120, z: 1.16}), t, 0.5, 0, 2);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <OldBattlefield t={t} />
      </Stage>
      <AbsoluteFill style={{background: '#c8a070', mixBlendMode: 'multiply', opacity: 0.28}} />
      <ChapterTag num={1} title="A New Kind of Arms Race" t={t} d={Math.min(d, 140)} />
    </AbsoluteFill>
  );
};

const GeneralsMaps: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {y: 40, z: 1.0}, {y: 90, z: 1.18, x: 40}), t, 0.6, 0, 4);
  const gen = P.idle(t, 1, 0.55);
  pointAt(gen, [0.42, 0.42], 1);
  gen.lean = 0.22;
  gen.face.look = [0.6, 0.6];
  EXPR.focus(gen.face, 0.7);
  const off1 = P.crossed(t, 3, 0.4);
  off1.face.look = [0.7, 0.5];
  const off2 = P.idle(t, 5, -0.4);
  off2.face.look = [-0.6, 0.5];
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Tent
          t={t}
          table={<Parchment t={t} x={470} y={770} w={980} h={120} skew={-8} />}
        >
          <Person id="gen" pose={gen} outfit={OLD_GENERAL} x={700} y={900} s={560} t={t} light={{tint: '#ffb860', amount: 0.3, rim: '#ffd27a', rimAmount: 0.5, side: 0.5}} shadow={0} />
          <Person id="off1" pose={off1} outfit={OLD_SOLDIER} x={1240} y={900} s={520} facing={-1} t={t} light={{tint: '#ffb860', amount: 0.3}} shadow={0} />
          <Person id="off2" pose={off2} outfit={OLD_SOLDIER_B} x={1500} y={930} s={540} facing={-1} t={t} light={{tint: '#ffb860', amount: 0.35}} shadow={0} />
        </Tent>
      </Stage>
      <AbsoluteFill style={{background: '#a07040', mixBlendMode: 'multiply', opacity: 0.22}} />
    </AbsoluteFill>
  );
};

const ArmiesMove: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: 0, z: 1.12}, {x: 160, z: 1.12}), t, 0.4, 0, 6);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Sky mood="dawn" sunX={300} sunY={420} id="arm-sky" />
        <SvgLayer depth={0.2}>
          <Ridge seed={71} base={600} amp={200} color="#9a7e68" snow outline={false} />
        </SvgLayer>
        <SvgLayer depth={0.45}>
          <Ridge seed={74} base={720} amp={90} color="#7a6448" />
          <path d="M -600 760 C 0 740 600 790 1200 760 S 2000 740 2520 770" fill="none" stroke="#b89a6a" strokeWidth={26} />
          <MarchColumn id="armyfar" t={t} x0={1400} y={760} n={26} s={70} gap={38} speed={0.9} rows={2} rowDy={10} light={{tint: '#e8b88a', amount: 0.35}} />
          <Smoke t={t} x={200} y={760} seed={31} color="#d8c0a0" scale={0.9} opacity={0.35} drift={1.2} />
        </SvgLayer>
        <SvgLayer depth={0.8}>
          <Ridge seed={79} base={920} amp={60} color="#5a4a32" />
          <MarchColumn id="armynear" t={t} x0={900} y={930} n={9} s={170} gap={100} speed={1.6} alt={OLD_SOLDIER_B} light={{tint: '#e8b88a', amount: 0.3}} />
          <Cannon x={260 + t * 1.6} y={935} s={1.2} t={t} />
        </SvgLayer>
        <SvgLayer depth={1.25}>
          <TreeLine seed={12} y={1120} n={6} s={2.4} color="#3a4a22" t={t} x0={-300} x1={2300} />
        </SvgLayer>
      </Stage>
      <AbsoluteFill style={{background: '#c8a070', mixBlendMode: 'multiply', opacity: 0.25}} />
    </AbsoluteFill>
  );
};

const BordersCrossed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -60, y: 30, z: 1.15}, {x: 100, y: 10, z: 1.25}), t, 0.6, 0, 8);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <RiverBorder t={t + 40} />
      </Stage>
      <AbsoluteFill style={{background: '#c8a070', mixBlendMode: 'multiply', opacity: 0.25}} />
    </AbsoluteFill>
  );
};

const LeadersDecide: React.FC<{t: number; d: number; fight: number; stop: number}> = ({t, d, fight, stop}) => {
  // fist on the table at "fight", open palm raised at "stop"
  const pose = P.idle(t, 7, 0);
  pose.face.look = [0, 0.2];
  const kF = prog(t, fight - 8, fight + 2) * (1 - prog(t, stop - 14, stop - 4));
  const kS = prog(t, stop - 6, stop + 4);
  if (kF > 0) {
    reachTo(pose, [0.22, 0.42 + 0.06 * (1 - easeOut(prog(t, fight - 2, fight + 2)))], kF, 'R');
    EXPR.focus(pose.face, kF);
    pose.lean = 0.12 * kF;
  }
  if (kS > 0) {
    reachTo(pose, [0.2, 0.86], kS, 'R');
    pose.face.browUp = 0.3 * kS;
  }
  const shake = Math.exp(-Math.abs(t - fight) / 4) * (t >= fight ? 1 : 0);
  const push = camMove(prog(t, 0, d), {y: 40, z: 1.0}, {y: -40, z: 1.25});
  const cam = handheld(push, t, 0.5, shake * 0.8, 9);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <WarTable t={t} leaderPose={pose} />
      </Stage>
      <AbsoluteFill style={{background: '#b08050', mixBlendMode: 'multiply', opacity: 0.22}} />
    </AbsoluteFill>
  );
};

/** the parchment map turns digital while an era timeline sweeps to TODAY */
const OldToDigital: React.FC<{t: number; d: number; era: number}> = ({t, d, era}) => {
  const p = t / d;
  const mix = easeInOut(prog(t, era - 24, era + 10));
  const z = 1.0 + 0.12 * easeInOut(p);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <WorldMap t={t} style="illustrated" to="digital" mix={mix} center={[20, 30]} zoom={1.25} borders={1} rivers={1} mountains={1 - mix} graticule={0.5} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#caa070', mixBlendMode: 'multiply', opacity: 0.45 * (1 - mix)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 40%, rgba(60,30,10,0.7) 100%)', opacity: 1 - mix}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <EraTimeline t={t} p={easeInOut(prog(t, 4, era + 6))} />
      </svg>
      {mix > 0 && mix < 1 ? <Scanlines opacity={0.25 * Math.sin(mix * Math.PI)} t={t} /> : null}
    </AbsoluteFill>
  );
};

// --------------------------------------------------------------------- today: AI
const AIBoot: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  return (
    <AbsoluteFill style={{background: '#01050c'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.08} offset={t * 0.5} />
        <DataStreams t={t} cx={960} cy={540} n={110} speed={0.016} radius={1200} />
        <AICore t={t} cx={960} cy={540} r={170 + 70 * easeOut(p)} open={expoOut(prog(t, 4, 34))} look={[noise(t * 0.03, 1) * 0.5, 0]} />
        <Motes t={t} n={50} color="#9af4ff" size={2} opacity={0.5} />
      </svg>
    </AbsoluteFill>
  );
};

const Patterns: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * p}) translateX(${-40 * p}px)`}}>
        <WorldMap t={t} style="digital" center={[60, 25]} zoom={2.2} borders={1} rivers={0.6} graticule={0.6} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <NodeGraph x={260} y={160} w={1400} h={760} t={t} n={44} p={easeOut(prog(t, 0, d * 0.8))} seed={8} />
      </svg>
      <Scanlines opacity={0.12} t={t} />
    </AbsoluteFill>
  );
};

/** command room: AI recommendation panel beside the map; a commander studies it */
const DecisionSupport: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -60, y: 30, z: 1.0}, {x: 60, y: 0, z: 1.12}), t, 0.6, 0, 12);
  const cmd = P.idle(t, 2, -0.45);
  cmd.face.look = [-0.6, -0.3];
  EXPR.focus(cmd.face, 0.5);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="dark"
        rows={[analystsRow([250, 600, 1320, 1680], 2)]}
        screen={(b) => (
          <g>
            <ScreenSvg x={b.x} y={b.y} w={b.w * 0.68} h={b.h}>
              <WorldMap t={t} style="digital" center={[40, 30]} zoom={2.4} borders={1} markers={[{lon: 52, lat: 33, color: '#ffcf5a', r: 10, ring: true, at: 10}]} />
            </ScreenSvg>
            <Panel x={b.x + b.w * 0.7} y={b.y + 20} w={b.w * 0.28} h={b.h - 40} color="#46e2ff">
              <Bars x={b.x + b.w * 0.72} y={b.y + 50} w={b.w * 0.24} h={120} t={t} n={9} />
              <Wave x={b.x + b.w * 0.72} y={b.y + 200} w={b.w * 0.24} h={90} t={t} />
              <GlyphRows x={b.x + b.w * 0.72} y={b.y + 320} w={b.w * 0.24} h={110} t={t} rows={5} />
            </Panel>
          </g>
        )}
      >
        <Person id="cmd-ds" pose={cmd} outfit={COMMANDER} x={1500} y={1090} s={640} facing={-1} t={t} light={{tint: '#46a8ff', amount: 0.3, rim: '#46e2ff', rimAmount: 0.8, side: -1}} shadow={0} />
      </CommandRoom>
    </Stage>
  );
};

const SatelliteWatch: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={300} />
        <Globe t={t} cx={960 - 60 * p} cy={1640} r={1250} lon={10 + t * 0.06} lat={30} mood="day" sun={[0, 10]} clouds={1} graticule={0} />
        <g transform={`translate(${-80 * p} ${-20 * p})`}>
          <Satellite t={t} x={820 + 220 * p} y={330 - 40 * p} s={1.5} rot={-8} beam={easeOut(prog(t, 10, 30))} />
        </g>
        <Satellite t={t + 40} x={1640 - 90 * p} y={170} s={0.45} rot={12} />
      </svg>
    </AbsoluteFill>
  );
};

const ServersAnalyst: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 0}, {z: 1.15, y: -20}), t, 0.5, 0, 14);
  const a = P.idle(t, 3, 0);
  a.face.back = true;
  return (
    <Stage cam={cam}>
      <ServerHall t={t}>
        <rect x={620} y={250} width={680} height={400} fill="#03121e" stroke="#46e2ff" strokeWidth={4} opacity={0.92} />
        <AICore t={t} cx={960} cy={450} r={120} />
        <DataStreams t={t} cx={960} cy={450} n={40} radius={500} speed={0.02} />
        <Glow x={960} y={450} r={400} color="#46e2ff" opacity={0.0} />
        <Person id="srv-an" pose={a} outfit={ANALYST} x={960} y={1110} s={620} t={t} light={{tint: '#103050', amount: 0.55, rim: '#46e2ff', rimAmount: 1, side: 0}} shadow={0} />
      </ServerHall>
    </Stage>
  );
};

const SignalsFlood: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.25, y: -60}, {z: 1.0, y: 0}), t, 0.6, 0, 16);
  const markers = React.useMemo(() => {
    const r = rng(77);
    const out: Marker[] = [];
    for (let i = 0; i < 420; i++) {
      const c = CITIES[Math.floor(r() * CITIES.length)];
      out.push({lon: c[0] + (r() - 0.5) * 18, lat: c[1] + (r() - 0.5) * 12, color: r() < 0.15 ? '#ffcf5a' : '#7ff4ff', r: 5 + r() * 4, at: Math.floor(r() * 150), ring: r() < 0.3});
    }
    return out;
  }, []);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="future"
        rows={[analystsRow([230, 560, 1360, 1690], 5)]}
        screen={(b) => (
          <ScreenSvg {...b}>
            <WorldMap t={t} style="digital" center={[10, 25]} zoom={1.15} borders={1} markers={markers} cityLights={0.5} />
          </ScreenSvg>
        )}
      >
        <Person id="sig-a" pose={P.typing(t, 9, 0.5, 1.6)} outfit={ANALYST2} x={420} y={1090} s={560} t={t} light={{tint: '#46c8ff', amount: 0.3, rim: '#5af0ff', rimAmount: 0.8}} shadow={0} />
      </CommandRoom>
    </Stage>
  );
};

// --------------------------------------------------------------------- the world in motion
const NavalPatrol: React.FC<{t: number; d: number}> = ({t}) => {
  const cam = handheld({...CAM0, x: t * 1.5, z: 1.05}, t, 0.8, 0, 18);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1300} sunY={560} id="naval" />
      <SvgLayer depth={0.1}>
        <Clouds t={t} seed={5} n={5} y0={120} y1={380} color="#f2a07a" shade="#8a4a5a" scale={1.2} />
      </SvgLayer>
      <SvgLayer depth={0.3}>
        <Ocean t={t} horizon={600} color="#3a4a7a" deep="#141a34" />
        <rect x={1220} y={600} width={160} height={480} fill="#ffcf8a" opacity={0.18} />
        <Ship t={t} x={300 + t * 0.6} y={612} s={0.35} color="#3a3a50" wake={0.3} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Ship t={t} x={900 + t * 2.2} y={800} s={1.6} color="#4a5468" wake={1} />
      </SvgLayer>
    </Stage>
  );
};

const AircraftSkies: React.FC<{t: number; d: number}> = ({t}) => {
  const cam = handheld({...CAM0, z: 1.05}, t, 1.2, 0.05, 20);
  return (
    <Stage cam={cam}>
      <Sky mood="day" sunX={1600} sunY={180} id="air" />
      <SvgLayer depth={0.2}>
        <Clouds t={t} seed={13} n={8} y0={700} y1={1000} scale={1.6} speed={-6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Jet t={t} x={700 + Math.sin(t * 0.03) * 30} y={420 + Math.sin(t * 0.04) * 14} s={1.7} />
        <Jet t={t} x={1150 + Math.sin(t * 0.03 + 1) * 30} y={560 + Math.sin(t * 0.04 + 1) * 14} s={1.25} />
      </SvgLayer>
      <SvgLayer depth={1.6}>
        <Clouds t={t} seed={17} n={4} y0={900} y1={1100} scale={2.4} speed={-30} />
      </SvgLayer>
    </Stage>
  );
};

const ConvoyScene: React.FC<{t: number; digital?: number}> = ({t}) => (
  <>
    <Sky mood="day" sunX={400} sunY={200} id="convoy" />
    <SvgLayer depth={0.15}>
      <Ridge seed={91} base={520} amp={260} color="#8fa6c8" snow outline={false} />
    </SvgLayer>
    <SvgLayer depth={0.35}>
      <Haze y={560} color="#dceaf6" opacity={0.5} />
      <Ridge seed={93} base={660} amp={120} color="#7a9a6a" />
    </SvgLayer>
    <SvgLayer depth={0.65}>
      <rect x={-600} y={720} width={W + 1200} height={600} fill="#9ab86a" />
      <path d="M -600 980 C 0 900 400 780 900 760 S 1700 720 2520 700" fill="none" stroke="#c8b08a" strokeWidth={60} />
      <path d="M -600 980 C 0 900 400 780 900 760 S 1700 720 2520 700" fill="none" stroke="#e8d8b0" strokeWidth={4} strokeDasharray="30 30" />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 1700 - ((t * 3 + i * 260) % 2400);
        const y = x > 900 ? 760 - (x - 900) * 0.07 : 760 + Math.pow((900 - x) / 1500, 1.4) * 220;
        const s = 0.5 + Math.max(0, (900 - x) / 1500) * 0.6;
        return i % 2 ? <Truck key={i} t={t} x={x} y={y} s={s} flip /> : <Tank key={i} t={t} x={x} y={y} s={s * 0.9} flip />;
      })}
      <TreeLine seed={4} y={740} n={14} s={0.55} t={t} x0={1200} x1={2300} />
    </SvgLayer>
  </>
);

const Convoy: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -80, y: -30, z: 1.1}, {x: 80, y: 0, z: 1.15}), t, 0.5, 0, 22);
  return (
    <Stage cam={cam}>
      <ConvoyScene t={t} />
    </Stage>
  );
};

/** the same landscape, x-rayed: a scan line reveals the software layer under everything */
const SoftwareXray: React.FC<{t: number; d: number}> = ({t, d}) => {
  const tt = t + 90;
  const cam = handheld(camMove(t / d, {x: 80, y: 0, z: 1.15}, {x: 140, y: -20, z: 1.2}), tt, 0.5, 0, 22);
  const k = easeInOut(prog(t, 0, d * 0.8));
  const sx = W * k;
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <ConvoyScene t={tt} />
      </Stage>
      <AbsoluteFill style={{clipPath: `inset(0 ${W - sx}px 0 0)`, filter: 'grayscale(1) brightness(0.55) sepia(1) hue-rotate(160deg) saturate(3.5) contrast(1.3)'}}>
        <Stage cam={cam}>
          <ConvoyScene t={tt} />
        </Stage>
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g style={{clipPath: `inset(0 ${W - sx}px 0 0)`}}>
          <HexGrid opacity={0.15} id="xhex" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x0 = 300 + i * 260;
            const y0 = 760 + (i % 3) * 40;
            return <path key={i} d={`M ${x0} ${y0} Q ${x0 + 100} ${300} 960 60`} fill="none" stroke="#5af0ff" strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={-t * 3} opacity={0.8} />;
          })}
        </g>
        <rect x={sx - 3} y={0} width={6} height={H} fill="#bff8ff" />
        <rect x={sx - 40} y={0} width={40} height={H} fill="#46e2ff" opacity={0.25} />
      </svg>
    </AbsoluteFill>
  );
};

const NetworkGlobe: React.FC<{t: number; d: number}> = ({t, d}) => {
  const hub: [number, number] = [15, 20];
  const lines: GlobeLine[] = CITIES.slice(0, 26).map((c, i) => ({from: c, to: hub, p: easeOut(prog(t, i * 1.5, i * 1.5 + 30)), color: i % 4 ? '#46e2ff' : '#ffcf5a', width: 2.5}));
  return (
    <AbsoluteFill style={{background: '#01040a'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={220} />
        <Globe t={t} cx={960} cy={540} r={400 + 30 * (t / d)} lon={20 + t * 0.2} lat={15} mood="digital" lines={lines} cityLights={1} graticule={0.6} />
      </svg>
    </AbsoluteFill>
  );
};

const NotSciFi: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.3 - 0.15 * (t / d)}) translateX(${-60 * (t / d)}px) rotate(-4deg)`}}>
      <svg width={W} height={H}>
        <CircuitBoard t={t} />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,0.8) 100%)'}} />
  </AbsoluteFill>
);

const AnalystsFaces: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -40, z: 1.08}, {x: 40, z: 1.16}), t, 0.6, 0, 24);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="dark"
        rowView="front"
        screenGlow={0.4}
        rows={[analystsRow([280, 620, 960, 1300, 1640], 7), analystsRow([400, 900, 1500], 11)]}
        screen={(b) => <GlyphRows {...b} t={t} rows={9} />}
      />
    </Stage>
  );
};

const SortingScreen: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000', transform: `scale(${1.04 + 0.06 * (t / d)})`}}>
    <svg width={W} height={H}>
      <InfoSort t={t} x={0} y={0} w={W} h={H} speed={1.5} />
    </svg>
    <Scanlines opacity={0.16} t={t} />
  </AbsoluteFill>
);

const CommanderBefore: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 60}, {z: 1.3, y: -10}), t, 0.4, 0, 26);
  const c = P.idle(t, 4, 0);
  c.face.back = true;
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="dark"
        rows={[analystsRow([280, 640, 1280, 1640], 3)]}
        fg={false}
        screen={(b) => (
          <ScreenSvg {...b}>
            <WorldMap t={t} style="digital" center={[30, 30]} zoom={1.6} borders={1} network={{nodes: CITIES.slice(0, 20), p: 1}} />
          </ScreenSvg>
        )}
      >
        <Person id="cmd-back" pose={c} outfit={COMMANDER} x={960} y={1280} s={900} t={t} light={{tint: '#0a1428', amount: 0.7, rim: '#46e2ff', rimAmount: 1, side: 0}} shadow={0} />
      </CommandRoom>
    </Stage>
  );
};

const HandHover: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const hover = Math.sin(t * 0.05) * 8;
  return (
    <AbsoluteFill style={{background: '#03060c'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={30} opacity={0.25} size={70} />
        <g transform={`translate(0 ${-30 * p}) scale(${1 + 0.06 * p})`}>
          <DecisionPanel t={t} x={260} y={600} w={1400} h={420} />
          <Hand x={1240 - 80 * easeOut(prog(t, 0, 40))} y={640 + hover - 120 * easeOut(prog(t, 0, 40))} s={1.25} rot={-14} tremble={0.6} t={t} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const CommanderThinks: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const pose = standPose();
  pose.face.turn = -0.35;
  pose.face.look = [-0.7, -0.1];
  EXPR.focus(pose.face, 0.6);
  pose.face.blink = (t % 90) < 3 ? 1 : 0;
  const s = 1900 + 200 * p;
  return (
    <AbsoluteFill style={{background: '#050a14'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={24} colors={['#46e2ff', '#2a6ab8', '#ffcf5a']} opacity={0.3} size={90} />
        <Person id="cmd-think" pose={pose} outfit={COMMANDER} x={1180} y={560 + 0.79 * s} s={s} t={t} light={{tint: '#46a8ff', amount: 0.35, rim: '#46e2ff', rimAmount: 1, side: -1}} shadow={0} />
      </svg>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,20,40,0.5), transparent 50%)'}} />
    </AbsoluteFill>
  );
};

// --------------------------------------------------------------------- timeline
export const ch1Shots = (): Shot[] => {
  const fight = fAt('a5', 'fight');
  const stop = fAt('a5', 'stop');
  const a5 = fAt('a5');
  const a6 = fAt('a6') - 6;
  const era = fAt('a6', 'new');
  return [
    {at: 508, tr: 'fade', amb: 'battle', hits: [[30, 'cannon'], [75, 'cannon']], render: (t, d) => <Battlefield t={t} d={d} />},
    {at: fAt('a2') - 3, tr: 'cut', amb: 'tent', render: (t, d) => <GeneralsMaps t={t} d={d} />},
    {at: fAt('a3') - 2, tr: 'whip', amb: 'march', render: (t, d) => <ArmiesMove t={t} d={d} />},
    {at: fAt('a4') - 2, tr: 'cut', amb: 'river', render: (t, d) => <BordersCrossed t={t} d={d} />},
    {at: a5 - 2, tr: 'fade', amb: 'office', hits: [[fight - (a5 - 2), 'slam']], render: (t, d) => <LeadersDecide t={t} d={d} fight={fight - (a5 - 2)} stop={stop - (a5 - 2)} />},
    {at: a6, tr: 'dip', amb: 'map', hits: [[era - a6 - 10, 'riser'], [era - a6 + 6, 'glitch']], render: (t, d) => <OldToDigital t={t} d={d} era={era - a6} />},
    {at: fAt('a7') - 4, tr: 'glitch', amb: 'ai', render: (t, d) => <AIBoot t={t} d={d} />},
    {at: fAt('a7', 'recognize') - 4, tr: 'whip', amb: 'map', render: (t, d) => <Patterns t={t} d={d} />},
    {at: fAt('a7', 'process') - 4, tr: 'cut', amb: 'room', render: (t, d) => <DecisionSupport t={t} d={d} />},
    {at: fAt('a8') - 4, tr: 'fade', amb: 'space', render: (t, d) => <SatelliteWatch t={t} d={d} />},
    {at: fAt('a8', 'computers') - 4, tr: 'whip', amb: 'servers', render: (t, d) => <ServersAnalyst t={t} d={d} />},
    {at: fAt('a8', 'military') - 4, tr: 'cut', amb: 'room', render: (t, d) => <SignalsFlood t={t} d={d} />},
    {at: fAt('a9') - 4, tr: 'dip', amb: 'ocean', render: (t, d) => <NavalPatrol t={t} d={d} />},
    {at: fAt('a10') - 3, tr: 'whip', amb: 'jets', render: (t, d) => <AircraftSkies t={t} d={d} />},
    {at: fAt('a11') - 3, tr: 'cut', amb: 'tanks', render: (t, d) => <Convoy t={t} d={d} />},
    {at: fAt('a12') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <SoftwareXray t={t} d={d} />},
    {at: fAt('a12', 'software') - 3, tr: 'zoom', amb: 'space', render: (t, d) => <NetworkGlobe t={t} d={d} />},
    {at: fAt('a13') - 3, tr: 'flash', amb: 'circuit', render: (t, d) => <NotSciFi t={t} d={d} />},
    {at: fAt('a14') - 3, tr: 'cut', amb: 'room', render: (t, d) => <AnalystsFaces t={t} d={d} />},
    {at: fAt('a14', 'process') - 3, tr: 'whip', amb: 'ai', render: (t, d) => <SortingScreen t={t} d={d} />},
    {at: fAt('a15') - 4, tr: 'fade', amb: 'room', render: (t, d) => <CommanderBefore t={t} d={d} />},
    {at: fAt('a16') - 3, tr: 'cut', amb: 'black', hits: [[0, 'heartbeat'], [24, 'heartbeat'], [48, 'heartbeat']], render: (t, d) => <HandHover t={t} d={d} />},
    {at: fAt('a16', 'decisions') - 3, tr: 'cut', amb: 'black', render: (t, d) => <CommanderThinks t={t} d={d} />},
  ];
};

export const CH1_END = fEnd('a16');
export {ANALYST, SCIENTIST, clamp};
