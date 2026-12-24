/**
 * 00:00–00:16.9  THE HOOK
 * black + heartbeat → Earth from darkness → red digital cascade → the (empty-handed) leader →
 * rapid cuts: command centre, jets, armour, warships → commander's eyes → AI fills the frame →
 * hard cut to black → title.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, standPose} from '../../stickdoc/rig';
import {COMMANDER, DIPLOMAT_A, P, Person, worried} from '../characters/cast';
import {AICore, DataStreams, GlyphRows, NodeGraph, Panel, Wave} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Glow, Grain, Letterbox, Vignette} from '../components/FX';
import {Globe, Stars} from '../components/Globe';
import {CommandRoom, ScreenSvg, analystsRow} from '../components/Interiors';
import {Ocean, Ridge, Sky, Clouds} from '../components/Nature';
import {Jet, Radar, Ship, Tank} from '../components/Props';
import {LeaderOffice} from '../components/Rooms';
import {Shot, ShotList} from '../components/Shots';
import {WorldMap} from '../components/WorldMap';
import {CITIES} from '../components/geo';
import {clamp, easeIn, easeInOut, easeOut, expoOut, noise, prog} from '../lib/math';
import {H, W, fAt} from '../lib/time';

// ---------------------------------------------------------------- shots
const Heartbeat: React.FC<{t: number}> = ({t}) => {
  // ECG trace drawing left→right, two beats
  const head = t * 46;
  const pts: string[] = [];
  for (let x = 0; x <= Math.min(W, head); x += 6) {
    const local = x % 960;
    let y = 0;
    const beat = (c: number) => {
      const d = local - c;
      if (d > -40 && d < -20) return -(d + 40) * 0.8;
      if (d >= -20 && d < 0) return -16 + (d + 20) * 7;
      if (d >= 0 && d < 16) return 124 - d * 14;
      if (d >= 16 && d < 40) return -100 + (d - 16) * 4.2;
      return 0;
    };
    y = beat(470);
    pts.push(`${x} ${540 - y * 0.9}`);
  }
  const glow = Math.exp(-Math.abs(head - 470) / 60) + Math.exp(-Math.abs(head - 1430) / 60);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#ff2a2a" strokeWidth={4} opacity={0.85} />
        <circle cx={Math.min(W, head)} cy={540 - 0} r={8} fill="#ff8a7a" />
      </svg>
      <Glow x={Math.min(W, head)} y={540} r={300} color="#ff2a2a" opacity={0.25 + glow * 0.5} />
    </AbsoluteFill>
  );
};

const EarthFromDark: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const lift = easeOut(prog(t, 0, 40));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={320} opacity={lift} />
        <Globe t={t} cx={960} cy={600 - 60 * easeOut(p)} r={430 + 60 * p} lon={40 + t * 0.25} lat={18} mood="night" sun={[-40, 5]} clouds={0.7} cityLights={1} graticule={0} />
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: 1 - lift}} />
    </AbsoluteFill>
  );
};

const RedCascade: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = clamp(t / d);
  const nodes = CITIES.slice(0, 40);
  return (
    <AbsoluteFill style={{background: '#000', transform: `scale(${1.05 + 0.08 * p})`}}>
      <WorldMap
        t={t}
        style="digital"
        to="alert"
        mix={easeInOut(prog(t, 4, 40))}
        center={[25, 30]}
        zoom={1.35}
        borders={1}
        rivers={0.4}
        mountains={0}
        network={{nodes, p: easeOut(prog(t, 0, d * 0.95)), color: '#ff3a2a'}}
        cityLights={0.6}
      />
    </AbsoluteFill>
  );
};

const EmptyOrder: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -40, y: 10, z: 1.05}, {x: 80, y: 30, z: 1.22}), t, 0.6, 0, 3);
  const pose = P.idle(t, 2, 0);
  pose.face.back = true;
  return (
    <Stage cam={cam} background="#000">
      <LeaderOffice t={t} night phoneGlow={1}>
        <Person id="leader-back" pose={pose} outfit={DIPLOMAT_A} x={960} y={790} s={560} t={t} light={{tint: '#203060', amount: 0.5, rim: '#8fb0ff', rimAmount: 0.7, side: 0}} shadow={0} />
      </LeaderOffice>
    </Stage>
  );
};

const AlertRoom: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, y: 20}, {z: 1.25, y: -20, x: 40}), t, 1, 0.15, 5);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t + 200}
        tone="alert"
        alarm={1}
        rows={[analystsRow([260, 620, 1300, 1660], 4)]}
        screen={(b) => (
          <ScreenSvg {...b}>
            <WorldMap t={t + 60} style="alert" center={[30, 35]} zoom={2} borders={1} network={{nodes: CITIES.slice(5, 30), p: 1, color: '#ffcf5a'}} />
          </ScreenSvg>
        )}
      />
    </Stage>
  );
};

const JetsDusk: React.FC<{t: number; d: number}> = ({t}) => {
  const cam = handheld({...CAM0, x: t * 3, z: 1.05}, t, 1.2, 0.2, 7);
  return (
    <Stage cam={cam}>
      <Sky mood="war" sunX={1300} sunY={640} />
      <SvgLayer depth={0.2}>
        <Clouds t={t} seed={4} n={6} y0={200} y1={600} color="#7a3a2a" shade="#4a1e1a" scale={1.3} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={3} base={1000} amp={180} color="#1e1014" outline={false} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <Jet key={i} t={t} x={-300 + t * 70 + i * 220} y={330 + i * 110 - t * 2} s={1.3 - i * 0.2} silhouette="#120a0c" trail={0.6} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

const TanksDust: React.FC<{t: number; d: number}> = ({t}) => {
  const cam = handheld({...CAM0, x: -t * 2, y: 20, z: 1.1}, t, 1, 0.3, 9);
  return (
    <Stage cam={cam}>
      <Sky mood="war" sunX={500} sunY={560} />
      <SvgLayer depth={0.3}>
        <Ridge seed={11} base={760} amp={140} color="#3a1e1e" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Ridge seed={14} base={880} amp={60} color="#2a1810" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-600} y={900} width={W + 1200} height={400} fill="#21140e" />
        <Tank t={t} x={1500 - t * 9} y={930} s={1.6} flip color="#2a2420" turret={-2} />
        <Tank t={t} x={900 - t * 9} y={980} s={2.2} flip color="#1e1a16" />
      </SvgLayer>
    </Stage>
  );
};

const ShipsNight: React.FC<{t: number; d: number}> = ({t}) => {
  const cam = handheld({...CAM0, x: t * 2, z: 1.08}, t, 1, 0.1, 11);
  return (
    <Stage cam={cam}>
      <Sky mood="night" />
      <SvgLayer depth={0.3}>
        <Ocean t={t} horizon={620} color="#13243e" deep="#050a14" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Ship t={t} x={520 + t * 2} y={640} s={0.55} color="#1a2230" wake={0.4} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M 1180 640 L ${-200} ${420 + Math.sin(t * 0.05) * 30} L ${-200} ${520 + Math.sin(t * 0.05) * 30} Z`} fill="#dfefff" opacity={0.12} />
        <Ship t={t} x={1150 + t * 3} y={760} s={1.5} color="#222c3a" wake={0.6} />
      </SvgLayer>
    </Stage>
  );
};

/** extreme close-up of the commander's worried eyes */
const Eyes: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const pose = standPose();
  pose.face.turn = 0.05;
  worried(pose, 0.85, t);
  pose.face.look = [Math.round(noise(t * 0.06, 2) * 3) / 3, 0.1 + noise(t * 0.04, 4) * 0.15];
  pose.face.blink = t > 38 && t < 42 ? 1 : 0;
  const s = 3600 + 400 * easeInOut(p);
  const flick = 0.55 + 0.45 * Math.abs(Math.sin(t * 0.5 + noise(t * 0.3, 1) * 2));
  return (
    <AbsoluteFill style={{background: '#0a0608'}}>
      <svg width={W} height={H}>
        <Person id="eyes" pose={pose} outfit={COMMANDER} x={960 + noise(t * 0.04, 3) * 8} y={540 + 0.79 * s} s={s} t={t} light={{tint: '#ff3a2a', amount: 0.25 * flick, rim: '#46e2ff', rimAmount: 0.6, side: 0.8}} shadow={0} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)'}} />
      <AbsoluteFill style={{background: '#ff2a1a', opacity: 0.1 * flick, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

const AIFills: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const err = prog(t, 30, 44); // the "mistake": the core flips red
  const glitchy = t > 30 && t < 50 && Math.floor(t / 3) % 2 === 0;
  const z = 1 + 0.35 * easeIn(p) + (p > 0.9 ? (p - 0.9) * 20 : 0);
  return (
    <AbsoluteFill style={{background: '#01040a'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${glitchy ? 18 : 0}px)`}}>
        <svg width={W} height={H}>
          <DataStreams t={t} cx={960} cy={540} n={70} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'} speed={0.02} />
          <Panel x={90} y={120} w={420} h={250} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'}>
            <NodeGraph x={90} y={120} w={420} h={250} t={t} p={easeOut(prog(t, 0, 50))} />
          </Panel>
          <Panel x={1410} y={140} w={420} h={200} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'}>
            <Wave x={1420} y={150} w={400} h={180} t={t} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'} />
          </Panel>
          <Panel x={1440} y={720} w={380} h={220} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'}>
            <GlyphRows x={1460} y={740} w={340} h={180} t={t} color={err > 0.5 ? '#ff4a3a' : '#46e2ff'} />
          </Panel>
          <AICore t={t} cx={960} cy={540} r={250 + 40 * easeOut(p)} open={expoOut(prog(t, 0, 20))} alert={err} look={[noise(t * 0.05, 1) * 0.6, noise(t * 0.05, 8) * 0.4]} dilate={err} />
        </svg>
      </AbsoluteFill>
      {glitchy ? <AbsoluteFill style={{background: 'rgba(255,40,40,0.18)', mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

const Black: React.FC = () => <AbsoluteFill style={{background: '#000'}} />;

const TitleCard: React.FC<{t: number}> = ({t}) => {
  const a = expoOut(prog(t, 8, 22));
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', opacity: a, transform: `scale(${1.15 - 0.15 * a})`}}>
        <div style={{fontFamily: 'Inter, Arial, sans-serif', fontWeight: 900, fontSize: 104, letterSpacing: 6, color: '#fff', textShadow: '0 0 30px rgba(255,60,40,0.55)'}}>
          COULD AI START <span style={{color: '#ff3a2a'}}>WORLD WAR 3?</span>
        </div>
        <div style={{height: 3, width: 900 * a, background: 'linear-gradient(90deg, transparent, #ff3a2a, transparent)', margin: '24px auto 0'}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- timeline
export const introShots = (): Shot[] => [
  {at: 0, amb: 'black', hits: [[0, 'boom'], [6, 'heartbeat'], [30, 'heartbeat']], render: (t) => <Heartbeat t={t} />},
  {at: 54, tr: 'dip', amb: 'space', hits: [[4, 'heartbeat'], [28, 'heartbeat']], render: (t, d) => <EarthFromDark t={t} d={d} />},
  {at: 120, tr: 'glitch', amb: 'map', hits: [[10, 'heartbeat'], [30, 'heartbeat']], render: (t, d) => <RedCascade t={t} d={d} />},
  {at: fAt('h2', 'president') - 4, tr: 'whip', amb: 'office', render: (t, d) => <EmptyOrder t={t} d={d} />},
  {at: 207, tr: 'flash', amb: 'alarm', render: (t, d) => <AlertRoom t={t} d={d} />},
  {at: fAt('h3', 'but'), tr: 'whip', amb: 'jets', render: (t, d) => <JetsDusk t={t} d={d} />},
  {at: 258, tr: 'cut', amb: 'tanks', hits: [[0, 'impact']], render: (t, d) => <TanksDust t={t} d={d} />},
  {at: 279, tr: 'whipL', amb: 'ocean', render: (t, d) => <ShipsNight t={t} d={d} />},
  {at: 300, tr: 'cut', amb: 'black', hits: [[0, 'impact'], [6, 'heartbeat'], [26, 'heartbeat'], [44, 'heartbeat']], render: (t, d) => <Eyes t={t} d={d} />},
  {at: 360, tr: 'glitch', amb: 'ai', hits: [[0, 'riser'], [30, 'glitch'], [36, 'glitch']], render: (t, d) => <AIFills t={t} d={d} />},
  {at: 450, tr: 'cut', amb: 'silence', render: () => <Black />},
  {at: 458, tr: 'cut', amb: 'black', hits: [[8, 'title']], render: (t) => <TitleCard t={t} />},
];

export const Intro: React.FC<{offset?: number; end?: number}> = ({offset = 0, end = 508}) => {
  return (
    <AbsoluteFill>
      <ShotList shots={introShots()} end={end} offset={offset} />
    </AbsoluteFill>
  );
};

export const Finishing: React.FC<{t: number; letterbox?: number}> = ({t, letterbox = 0}) => (
  <>
    <Vignette amount={0.5} />
    <Grain t={t} opacity={0.06} />
    {letterbox > 0 ? <Letterbox amount={letterbox} /> : null}
  </>
);

export {EXPR, Radar};
