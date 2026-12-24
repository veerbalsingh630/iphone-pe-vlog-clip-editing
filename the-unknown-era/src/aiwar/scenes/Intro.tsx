/**
 * CHAPTER 1 — The War Nobody Can See (0:00 – 1:06). The hook: a silent war seen from orbit; no armies, no
 * missiles; a chip on a fingertip; design / build / power; two capitals; the United States, China and the
 * island in between; "not a secret plot"; factories, export rules, data centres; the title.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Smoke} from '../../ww3doc/components/FX';
import {Globe, Stars} from '../../ww3doc/components/Globe';
import {Radar} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeIn, easeInOut, easeOut, expoOut, prog} from '../../ww3doc/lib/math';
import {DieMacro} from '../../aidoc/scenes/Intro';
import {DataHall, FabLine, GpuDie} from '../../aidoc/components/Chips';
import {BLUE, Doc, FONT, GOLD, NV, Pill, RED} from '../../aidoc/components/Kit';
import {CapitolDome, CNFlag, USFlag} from '../../aidoc/components/Sets';
import {AP, CLEANROOM, Lead_} from './shared';
import {fAt} from '../lib/time';
import {CN_RED, ConspiracyBoard, Fingertip, GreatHall, HeroChip, PowerLines, Pylon, RobotArm, SplitSeam, TW_GOLD, US_BLUE} from '../components/World';
import {kk} from '../../aidoc/scenes/common';

const US: [number, number] = [-98, 39];
const CN: [number, number] = [104, 35];
const TW: [number, number] = [121, 23.7];

/** night Earth from orbit: the two powers glow and silent pulses of light pass between them */
const SilentWar: React.FC<{t: number; d: number}> = ({t, d}) => {
  const pulses = Array.from({length: 10}).map((_, i) => {
    const a = 20 + i * 9;
    const p = ((t - a) % 60) / 50;
    return {from: i % 2 ? US : CN, to: i % 2 ? CN : US, p: t > a ? clamp(p) : 0, color: i % 2 ? US_BLUE : CN_RED, width: 3};
  });
  const hb = Math.max(0, Math.sin((t / 30) * Math.PI * 2)) ** 8;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={300} />
        <g transform={`translate(960 600) scale(${1 + 0.12 * easeInOut(t / d)}) translate(-960 -600)`}>
          <Globe t={t} cx={960} cy={640} r={520} lon={-185 + t * 0.12} lat={28} mood="night" cityLights={1} graticule={0} lines={pulses} points={[{lon: US[0], lat: US[1], k: kk(t, 6, 30), color: US_BLUE, ring: true}, {lon: CN[0], lat: CN[1], k: kk(t, 12, 36), color: CN_RED, ring: true}]} />
        </g>
        <circle cx={960} cy={640} r={540} fill="none" stroke="#fff" strokeWidth={2} opacity={0.15 * hb} />
      </svg>
    </AbsoluteFill>
  );
};

/** an empty parade square at dusk: flags snapping in the wind, nobody marching */
const EmptySquare: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 40}, {z: 1.12, x: -40}), t, 0.4, 0, 3);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="sqSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2238" />
            <stop offset="0.7" stopColor="#7a4a4a" />
            <stop offset="1" stopColor="#d88a5a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1000} fill="url(#sqSky)" />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={640} width={2720} height={800} fill="#3a3a40" />
        {Array.from({length: 14}).map((_, i) => (
          <line key={i} x1={960 + (i - 7) * 60} y1={640} x2={960 + (i - 7) * 320} y2={1300} stroke="#4a4a52" strokeWidth={4} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={-400} y1={680 + i * i * 34} x2={2320} y2={680 + i * i * 34} stroke="#4a4a52" strokeWidth={4} />
        ))}
        <rect x={160} y={480} width={1600} height={160} fill="#2a2a30" stroke="#1b1620" strokeWidth={5} />
        {Array.from({length: 4}).map((_, i) => (
          <rect key={i} x={160} y={500 + i * 36} width={1600} height={8} fill="#3a3a42" />
        ))}
        {[260, 640, 1280, 1660].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={640} x2={x} y2={260} stroke="#c8c8d0" strokeWidth={6} />
            <path d={`M ${x} 262 q 60 ${18 * Math.sin(t * 0.35 + i)} 120 0 t 120 0 l 0 80 q -60 ${18 * Math.sin(t * 0.35 + i + 1)} -120 0 t -120 0 Z`} fill={i < 2 ? '#5a6a8a' : '#8a5a5a'} stroke="#1b1620" strokeWidth={4} />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1.2}>
        <Smoke t={t} x={-100} y={980} n={6} color="#c8b8a8" opacity={0.15} drift={2} scale={1.5} />
        <Motes t={t} n={30} color="#ffd8b0" opacity={0.35} />
      </SvgLayer>
    </Stage>
  );
};

/** a quiet missile field at night: closed hatches, a radar dish turning slowly */
const QuietSilo: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, y: 30}, {z: 1.0, y: 0}), t, 0.3, 0, 5);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#05070e" />
        <Stars t={t} n={200} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <path d="M -400 700 Q 400 640 960 680 T 2320 660 L 2320 1400 L -400 1400 Z" fill="#141a22" stroke="#1b1620" strokeWidth={5} />
        {[520, 960, 1400].map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={860 + i * 10} rx={170} ry={40} fill="#2a323e" stroke="#1b1620" strokeWidth={6} />
            <ellipse cx={x} cy={856 + i * 10} rx={130} ry={28} fill="#3a4452" stroke="#1b1620" strokeWidth={4} />
            <line x1={x - 130} y1={856 + i * 10} x2={x + 130} y2={856 + i * 10} stroke="#1b1620" strokeWidth={4} />
            <circle cx={x + 150} cy={830 + i * 10} r={6} fill={RED} opacity={0.3 + 0.7 * (Math.sin(t * 0.15 + i) > 0.6 ? 1 : 0)} />
          </g>
        ))}
        <Radar t={t * 0.4} x={1700} y={690} s={0.9} />
      </SvgLayer>
    </Stage>
  );
};

/** macro: a fingertip with a chip resting on the nail */
const Fingernail: React.FC<{t: number; d: number}> = ({t, d}) => {
  const z = 0.75 + 0.45 * easeInOut(t / d);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1c2a22 0%, #050807 70%)'}}>
      <svg width={1920} height={1080}>
        <g transform={`translate(960 560) scale(${z}) translate(-960 -560)`}>
          <Fingertip t={t} x={960} y={620} s={1.05} glow={kk(t, 10, 40)} />
        </g>
        <Pill x={1460} y={260} text="SMALLER THAN A FINGERNAIL" color={NV} k={kk(t, 30, 44)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** only a handful of advanced chip factories on Earth: a few points light up on the globe */
const FewFabs: React.FC<{t: number; d: number}> = ({t, d}) => {
  const sites: [number, number, string][] = [
    [121, 24.8, TW_GOLD],
    [120.3, 23.0, TW_GOLD],
    [127.1, 37.2, BLUE],
    [-112.1, 33.7, BLUE],
    [126.9, 36.9, BLUE],
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={220} />
        <Globe t={t} cx={960} cy={560} r={440} lon={170 - t * 0.25} lat={22} mood="night" cityLights={0.5} graticule={0} points={sites.map(([lon, lat, c], i) => ({lon, lat, k: kk(t, 10 + i * 8, 30 + i * 8), color: c, ring: true}))} />
        <Pill x={960} y={1000} text="A HANDFUL OF FACTORIES" color={GOLD} k={kk(t, 20, 34)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** DESIGN: a chip blueprint draws itself */
export const Blueprint: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = expoOut(prog(t, 0, d * 0.8));
  return (
    <AbsoluteFill style={{background: '#0a2a52'}}>
      <svg width={1920} height={1080}>
        {Array.from({length: 40}).map((_, i) => (
          <line key={i} x1={i * 50} y1={0} x2={i * 50} y2={1080} stroke="#3a6aa8" strokeWidth={1} opacity={0.4} />
        ))}
        {Array.from({length: 24}).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 50} x2={1920} y2={i * 50} stroke="#3a6aa8" strokeWidth={1} opacity={0.4} />
        ))}
        <g transform={`translate(960 540) scale(${1.1 + 0.15 * (t / d)}) rotate(${-4 + 4 * (t / d)})`} fill="none" stroke="#e8f4ff" strokeWidth={3}>
          <rect x={-300} y={-300} width={600} height={600} strokeDasharray={2400} strokeDashoffset={2400 * (1 - k)} />
          <rect x={-220} y={-220} width={440} height={440} strokeDasharray={1760} strokeDashoffset={1760 * (1 - clamp(k * 1.3 - 0.2))} />
          {Array.from({length: 12}).map((_, i) => (
            <path key={i} d={`M ${-220 + i * 40} -220 L ${-220 + i * 40} ${-120 + (i % 3) * 60} L ${-180 + i * 30} 220`} strokeDasharray={600} strokeDashoffset={600 * (1 - clamp(k * 1.6 - 0.4 - i * 0.03))} opacity={0.7} />
          ))}
          {Array.from({length: 16}).map((_, i) => (
            <line key={`p${i}`} x1={-300 + 20 + i * 36} y1={-300} x2={-300 + 20 + i * 36} y2={-340} opacity={clamp(k * 2 - 1)} />
          ))}
        </g>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={120} text="DESIGN" color="#e8f4ff" k={kk(t, 2, 12)} size={44} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** BUILD: robot arms in a cleanroom place a wafer */
const BuildArms: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, x: 60}, {z: 1.0, x: -20}), t, 0.4, 0, 9);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <FabLine t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <RobotArm t={t} x={620} y={760} s={1.2} a={0.5 + 0.5 * Math.sin(t * 0.12)} />
        <RobotArm t={t} x={1340} y={760} s={1.2} a={0.5 + 0.5 * Math.sin(t * 0.12 + 2)} seed={2} />
        <Lead_ id="bcr" pose={AP.stand(t, 3, 0.5, [0.4, 0.2])} outfit={CLEANROOM} x={980} y={1000} s={420} t={t} />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={120} text="BUILD" color={GOLD} k={kk(t, 2, 12)} size={44} dark />
      </svg>
    </Stage>
  );
};

/** POWER: pylons march to the horizon, pulses race along the cables */
const PowerSurge: React.FC<{t: number; d: number}> = ({t, d}) => {
  const xs = [-200, 480, 1160, 1840, 2520];
  const cam = camMove(t / d, {z: 1.0, x: 0}, {z: 1.08, x: -60});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a0e1c" />
        <Stars t={t} n={120} />
        <rect x={-400} y={820} width={2720} height={600} fill="#0e1218" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {xs.map((x) => (
          <Pylon key={x} x={x} y={880} s={1.25} color="#9aa6b4" />
        ))}
        <PowerLines t={t} xs={xs} y={880} s={1.25} flow={kk(t, 0, 10)} speed={0.03} />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={120} text="POWER" color="#ffd84a" k={kk(t, 2, 12)} size={44} dark />
      </svg>
    </Stage>
  );
};

/** the payoff: an AI core opens its eye */
const AwakenCore: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0a1a2a 0%, #010306 70%)'}}>
    <svg width={1920} height={1080}>
      <Motes t={t} n={70} color="#46e2ff" opacity={0.4} />
      <AICore t={t} cx={960} cy={540} r={250 + 30 * easeOut(t / d)} open={kk(t, 4, 26)} />
      <Pill x={960} y={930} text="THE MOST CAPABLE AI" color="#46e2ff" k={kk(t, 16, 30)} size={34} dark />
    </svg>
  </AbsoluteFill>
);

/** two capitals, split screen, both aiming to lead in AI */
const TwoCapitals: React.FC<{t: number; d: number}> = ({t, d}) => {
  const sl = easeOut(prog(t, 0, 22));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <clipPath id="tcL">
          <rect x={0} y={0} width={960} height={1080} />
        </clipPath>
        <clipPath id="tcR">
          <rect x={960} y={0} width={960} height={1080} />
        </clipPath>
        <g clipPath="url(#tcL)" transform={`translate(${-200 * (1 - sl)} 0)`}>
          <rect x={-300} y={0} width={1400} height={1080} fill="#0e1e3a" />
          <circle cx={480} cy={300} r={360} fill={US_BLUE} opacity={0.12} />
          <g transform={`translate(${-20 * (t / d)} 0)`}>
            <CapitolDome t={t} x={480} y={860} s={1.0} lit={0.6} />
          </g>
          <USFlag t={t} x={140} y={300} w={190} pole={560} />
          <rect x={-300} y={860} width={1400} height={240} fill="#0a1428" />
        </g>
        <g clipPath="url(#tcR)" transform={`translate(${200 * (1 - sl)} 0)`}>
          <rect x={860} y={0} width={1400} height={1080} fill="#2a0e10" />
          <circle cx={1440} cy={300} r={360} fill={CN_RED} opacity={0.12} />
          <g transform={`translate(${20 * (t / d)} 0)`}>
            <GreatHall t={t} x={1440} y={860} s={0.62} lit={0.6} />
          </g>
          <CNFlag t={t} x={1680} y={300} w={190} pole={560} />
          <rect x={860} y={860} width={1400} height={240} fill="#1a080a" />
        </g>
        <SplitSeam t={t} k={sl} />
        <Pill x={480} y={980} text="WASHINGTON" color={US_BLUE} k={kk(t, 12, 24)} size={36} dark />
        <Pill x={1440} y={980} text="BEIJING" color={CN_RED} k={kk(t, 18, 30)} size={36} dark />
        <g opacity={kk(t, 40, 56)}>
          <text x={960} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff" letterSpacing={6} style={{filter: 'drop-shadow(0 4px 18px #000)'}}>
            GOAL: LEAD THE WORLD IN AI
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** the United States: chip design hubs light up across the map */
const USSide: React.FC<{t: number; d: number}> = ({t, d}) => {
  const zoom = 3.2 - 0.5 * easeInOut(t / d);
  const hubs: [number, number][] = [
    [-121.9, 37.4],
    [-97.7, 30.3],
    [-122.3, 47.6],
    [-71.1, 42.4],
    [-78.6, 35.8],
  ];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[-97, 38]} zoom={zoom} regions={[{name: 'United States of America', color: US_BLUE, a: 0.55 * kk(t, 0, 20)}]} markers={hubs.map(([lon, lat], i) => ({lon, lat, color: '#bfe6ff', r: 9, at: 14 + i * 8, ring: true}))} cityLights={0.6} borders={0.6} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform="translate(1500 300)" opacity={kk(t, 30, 46)}>
          <rect x={-170} y={-170} width={340} height={340} rx={20} fill="rgba(6,12,24,0.85)" stroke={US_BLUE} strokeWidth={4} />
          <GpuDie t={t} cx={0} cy={-10} s={220} color={US_BLUE} />
          <text x={0} y={145} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff" letterSpacing={3}>
            DESIGNED IN THE U.S.
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** China: a vast factory floor, arms and conveyors working in red light */
export const ChinaSide: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.2, x: -80}, {z: 1.0, x: 60}), t, 0.3, 0, 13);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1e0c0e" />
        {Array.from({length: 12}).map((_, i) => (
          <g key={i}>
            <rect x={-300 + i * 220} y={150 + (i % 3) * 30} width={160} height={480} fill="#2e1216" stroke="#1b1620" strokeWidth={4} />
            {Array.from({length: 8}).map((__, j) => (
              <rect key={j} x={-280 + i * 220} y={180 + (i % 3) * 30 + j * 55} width={120} height={14} fill="#ff8a5a" opacity={0.25 + 0.35 * (Math.sin(t * 0.08 + i * 2 + j) > 0 ? 1 : 0)} />
            ))}
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <rect x={-400} y={700} width={2720} height={700} fill="#24100e" />
        <rect x={-400} y={740} width={2720} height={40} fill="#4a2a24" stroke="#1b1620" strokeWidth={5} />
        {Array.from({length: 14}).map((_, i) => {
          const x = ((i * 210 + t * 3) % 2940) - 500;
          return <rect key={i} x={x} y={690} width={120} height={50} rx={6} fill="#8a949e" stroke="#1b1620" strokeWidth={4} />;
        })}
        {[200, 620, 1040, 1460, 1880].map((x, i) => (
          <RobotArm key={x} t={t} x={x} y={690} s={0.8} color="#e86a2a" seed={i * 1.3} a={0.5 + 0.5 * Math.sin(t * 0.14 + i)} />
        ))}
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <CNFlag t={t} x={1700} y={170} w={150} pole={260} />
        <Pill x={480} y={140} text="WORLD'S BIGGEST MANUFACTURER" color={CN_RED} k={kk(t, 16, 30)} size={30} dark />
      </svg>
    </Stage>
  );
};

/** the island in between: a pan from China across the strait to a glowing Taiwan */
const InBetween: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 0, d));
  const lon = 150 - 29 * p;
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[lon, 27]} zoom={2.6 + 2.6 * p} regions={[{name: 'United States of America', color: US_BLUE, a: 0.5 * (1 - p)}, {name: 'China', color: CN_RED, a: 0.5}, {name: 'Taiwan', color: TW_GOLD, a: 0.4 + 0.6 * kk(t, 30, 60)}]} markers={[{lon: TW[0], lat: TW[1], color: TW_GOLD, r: 12, at: 30, ring: true}]} cityLights={0.6} borders={0.6} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Glow x={960} y={540} r={220 * kk(t, 30, 60)} color={TW_GOLD} opacity={0.25} />
        <Pill x={1260} y={360} text="TAIWAN" color={TW_GOLD} k={kk(t, 50, 64)} size={36} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** "This is not a secret plot": a conspiracy board whose red strings fall away */
const NotAPlot: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.05}, {z: 1.15, y: 20});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <ConspiracyBoard t={t} snap={easeIn(prog(t, d * 0.35, d))} />
      </SvgLayer>
    </Stage>
  );
};

/** out of sight: three windows on the competition — factories, export rules, data centres */
const OutOfSight: React.FC<{t: number; d: number; marks: number[]}> = ({t, d, marks}) => {
  const panes = [
    {k: kk(t, marks[0] - 4, marks[0] + 10), label: 'FACTORIES', c: GOLD},
    {k: kk(t, marks[1] - 4, marks[1] + 10), label: 'EXPORT RULES', c: RED},
    {k: kk(t, marks[2] - 4, marks[2] + 10), label: 'DATA CENTERS', c: NV},
  ];
  const z = 1 + 0.06 * (t / d);
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      {panes.map((pn, i) => (
        <div key={i} style={{position: 'absolute', left: 40 + i * 627, top: 160, width: 587, height: 700, overflow: 'hidden', opacity: pn.k, transform: `translateY(${(1 - pn.k) * 60}px)`, border: `4px solid ${pn.c}`, borderRadius: 18}}>
          <div style={{position: 'absolute', left: -666, top: -190, width: 1920, height: 1080, transform: `scale(${z * 0.9})`}}>
            <svg width={1920} height={1080}>
              {i === 0 ? <FabLine t={t} /> : null}
              {i === 1 ? (
                <g>
                  <rect x={-200} y={-200} width={2400} height={1500} fill="#2a1e16" />
                  <Doc x={760} y={260} w={400} h={540} t={t} title="EXPORT CONTROLS" sub="ADVANCED COMPUTING" lines={9} stamp="RESTRICTED" stampAt={marks[1] + 14} stampColor={RED} rot={-3} />
                </g>
              ) : null}
              {i === 2 ? <DataHall t={t} /> : null}
            </svg>
          </div>
          <div style={{position: 'absolute', bottom: 18, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: pn.c, textShadow: '0 2px 10px #000'}}>{pn.label}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** a dark skyline at night: lights everywhere, but nothing to see */
const SightCity: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, y: 30}, {z: 1.1, y: 0});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#03050c" />
        <Stars t={t} n={140} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {Array.from({length: 26}).map((_, i) => {
          const h = 240 + ((i * 137) % 380);
          const x = -300 + i * 100;
          return (
            <g key={i}>
              <rect x={x} y={900 - h} width={86} height={h} fill="#0a0e18" stroke="#1b1620" strokeWidth={3} />
              {Array.from({length: Math.floor(h / 40)}).map((__, j) => (
                <rect key={j} x={x + 14} y={920 - h + j * 40} width={58} height={8} fill={j % 4 === 0 ? NV : '#ffd27a'} opacity={0.15 + 0.5 * (Math.sin(t * 0.05 + i * 1.7 + j) > 0.4 ? 1 : 0)} />
              ))}
            </g>
          );
        })}
        <rect x={-400} y={900} width={2720} height={500} fill="#05070c" />
      </SvgLayer>
    </Stage>
  );
};

/** the title: two flags, one chip, the words */
const Title: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = kk(t, 0, 30);
  const sub = kk(t, 40, 60);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <defs>
          <linearGradient id="ttl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0c2a5a" />
            <stop offset="0.48" stopColor="#060a14" />
            <stop offset="0.52" stopColor="#14060a" />
            <stop offset="1" stopColor="#5a0e10" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#ttl)" opacity={k} />
        <Motes t={t} n={60} color="#ffd8a0" opacity={0.3} />
        <g opacity={k}>
          <USFlag t={t} x={110 - 60 * (1 - k)} y={520} w={220} pole={560} />
          <CNFlag t={t} x={1590 + 60 * (1 - k)} y={520} w={220} pole={560} />
        </g>
        <g opacity={kk(t, 10, 36)}>
          <HeroChip t={t} x={960} y={690} s={0.5 + 0.05 * (t / d)} color={GOLD} />
        </g>
        <Glow x={960} y={690} r={300} color={GOLD} opacity={0.18 * k} />
      </svg>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 230}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, letterSpacing: 6, color: '#fff', textShadow: '0 10px 50px rgba(0,0,0,0.9)', opacity: k, transform: `scale(${1.08 - 0.08 * k})`}}>
          <span style={{color: '#8fc8ff'}}>AMERICA</span> <span style={{color: '#ffffff', fontSize: 90}}>VS</span> <span style={{color: '#ff8a7a'}}>CHINA</span>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, letterSpacing: 10, color: GOLD, marginTop: 10, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, textShadow: '0 4px 24px #000'}}>THE SECRET WAR FOR AI SUPREMACY</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: '#c8ccd4', marginTop: 520, opacity: kk(t, 70, 90)}}>THE BATTLE FOR CHIPS, TECHNOLOGY AND GLOBAL POWER</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const introShots = (): Shot[] => {
  const i11 = fAt('i11');
  return [
    {at: 0, tr: 'cut', amb: 'space', hits: [[30, 'heartbeat'], [60, 'heartbeat']], render: (t, d) => <SilentWar t={t} d={d} />},
    {at: fAt('i2'), tr: 'dip', amb: 'wind', render: (t, d) => <EmptySquare t={t} d={d} />},
    {at: fAt('i2', 'no', 1), tr: 'cut', amb: 'night', render: (t, d) => <QuietSilo t={t} d={d} />},
    {at: fAt('i3'), tr: 'flash', amb: 'hum', hits: [[0, 'impact'], [36, 'ping']], render: (t, d) => <Fingernail t={t} d={d} />},
    {at: fAt('i4'), tr: 'zoom', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <DieMacro t={t} d={d} />},
    {at: fAt('i4', 'made'), tr: 'whip', amb: 'space', hits: [[10, 'ping'], [26, 'ping'], [42, 'ping']], render: (t, d) => <FewFabs t={t} d={d} />},
    {at: fAt('i5'), tr: 'glitch', amb: 'circuit', hits: [[0, 'marker']], render: (t, d) => <Blueprint t={t} d={d} />},
    {at: fAt('i5', 'build'), tr: 'whip', amb: 'fab', hits: [[0, 'thud']], render: (t, d) => <BuildArms t={t} d={d} />},
    {at: fAt('i5', 'power'), tr: 'whipL', amb: 'hum', hits: [[0, 'impact']], render: (t, d) => <PowerSurge t={t} d={d} />},
    {at: fAt('i5', 'train'), tr: 'flash', amb: 'ai', hits: [[4, 'boot'], [10, 'riser']], render: (t, d) => <AwakenCore t={t} d={d} />},
    {at: fAt('i6'), tr: 'zoom', amb: 'tension', hits: [[0, 'slam'], [40, 'impact']], render: (t, d) => <TwoCapitals t={t} d={d} />},
    {at: fAt('i7'), tr: 'whipL', amb: 'map', hits: [[14, 'ping'], [30, 'ping']], render: (t, d) => <USSide t={t} d={d} />},
    {at: fAt('i8'), tr: 'whip', amb: 'factory', render: (t, d) => <ChinaSide t={t} d={d} />},
    {at: fAt('i9'), tr: 'zoom', amb: 'map', hits: [[30, 'riser'], [56, 'impact']], render: (t, d) => <InBetween t={t} d={d} />},
    {at: fAt('i10'), tr: 'cut', amb: 'tension', hits: [[30, 'snip'], [40, 'paper']], render: (t, d) => <NotAPlot t={t} d={d} />},
    {at: i11, tr: 'dip', amb: 'night', render: (t, d) => <SightCity t={t} d={d} />},
    {at: fAt('i11', 'in') - 4, tr: 'cut', amb: 'servers', hits: [[fAt('i11', 'export') - fAt('i11', 'in') + 18, 'stamp']], render: (t, d) => <OutOfSight t={t} d={d} marks={[4, fAt('i11', 'export') - fAt('i11', 'in') + 4, fAt('i11', 'data') - fAt('i11', 'in') + 4]} />},
    {at: fAt('i12') - 6, tr: 'flash', amb: 'title', hits: [[0, 'title'], [46, 'boom']], render: (t, d) => <Title t={t} d={d} />},
  ];
};
