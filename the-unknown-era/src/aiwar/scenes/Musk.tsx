/**
 * CHAPTER 8 — Elon Musk and the Next AI Revolution (10:07 – 11:20). Buying chips by the hundreds of
 * thousands; xAI and Grok (2023); Colossus in Memphis; Colossus 2 at gigawatt scale (design); SpaceX acquires
 * xAI (Feb 2026); Tesla's physical AI: self-driving and Optimus; the Austin robotaxi (2025); Tesla Shanghai
 * and the Chinese market; competitors that still depend on each other; every machine needs power.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {clamp, easeInOut, easeOut, noise, prog} from '../../ww3doc/lib/math';
import {ColossusInside, ColossusOutside, Launch, Memphis, OneRoof, Rival, Robots, SelfDriving} from '../../aidoc/scenes/Musk';
import {Crate, DataHall} from '../../aidoc/components/Chips';
import {BLUE, Counter, FONT, GOLD, NV, Pill} from '../../aidoc/components/Kit';
import {CNFlag, USFlag} from '../../aidoc/components/Sets';
import {EVCar, Humanoid} from '../../aidoc/components/Vehicles';
import {fAt} from '../lib/time';
import {CN_RED, Gear, PowerLines, Pylon, SphereTower, US_BLUE} from '../components/World';
import {AP, Lead_, MUSK, kk} from './shared';

/** crates of GPUs land around Musk in a dark hall */
const Buying: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.1, y: 30}, {z: 0.95, y: 0}), t, 0.3, 0, 101);
  const slots = Array.from({length: 22}).map((_, i) => ({x: 960 + (i % 2 ? 1 : -1) * (240 + Math.floor(i / 2) * 70) * (1 + 0.1 * (i % 3)), y: 900 - (i % 4) * 110, at: 6 + i * 5}));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#06080c" />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-300 + i * 280} y={-300} width={40} height={1100} fill="#0e1218" />
        ))}
        <rect x={-400} y={880} width={2720} height={600} fill="#0a0c10" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {slots.map((sl, i) => {
          const k = easeOut(clamp((t - sl.at) / 10));
          if (k <= 0) return null;
          return <Crate key={i} x={sl.x} y={sl.y - 500 * (1 - k)} s={0.5} label="GPU" color="#3a4a5a" />;
        })}
        <Lead_ id="mbuy" pose={AP.crossed(t, 3, 0.4)} outfit={MUSK} x={960} y={980} s={470} t={t} rim={BLUE} />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={1450} y={250} text="BY THE HUNDREDS OF THOUSANDS" color={BLUE} k={kk(t, 30, 44)} size={32} dark />
      </svg>
    </Stage>
  );
};

/** Colossus 2: a gauge climbs toward one gigawatt */
const Gigawatt: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 6, d - 10));
  const xs = [-100, 520, 1140];
  return (
    <Stage cam={camMove(t / d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#070b14" />
        <rect x={-400} y={860} width={2720} height={600} fill="#0c1018" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {xs.map((x) => (
          <Pylon key={x} x={x} y={880} s={0.9} />
        ))}
        <PowerLines t={t} xs={xs} y={880} s={0.9} flow={1} speed={0.03} />
        <g transform="translate(1460 860)">
          <rect x={-360} y={-300} width={720} height={300} fill="#1a2028" stroke={INK} strokeWidth={6} />
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-330 + i * 84} y={-270} width={64} height={240} fill="#0c1216" stroke="#2a3446" strokeWidth={3} />
          ))}
          <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={BLUE} letterSpacing={3}>
            COLOSSUS 2
          </text>
        </g>
        <g transform="translate(600 360)">
          <circle r={200} fill="rgba(6,10,18,0.9)" stroke="#2a3446" strokeWidth={6} />
          <path d="M -150 80 A 170 170 0 1 1 150 80" fill="none" stroke="#1a2230" strokeWidth={30} strokeLinecap="round" />
          <path d={`M -150 80 A 170 170 0 ${p > 0.6 ? 1 : 0} 1 ${170 * Math.cos(Math.PI * (1.25 - 1.5 * p) + Math.PI)} ${-170 * Math.sin(Math.PI * (1.25 - 1.5 * p) + Math.PI)}`} fill="none" stroke="#ffd84a" strokeWidth={30} strokeLinecap="round" opacity={p > 0.01 ? 1 : 0} />
          <Counter t={t} from={0} to={1} a={6} b={d - 10} x={0} y={30} size={90} suffix=" GW" decimals={1} anchor="middle" glow="#ffd84a" />
          <text y={110} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#c8ccd4" letterSpacing={3}>
            DESIGNED SCALE
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** physical AI: Musk on a factory floor between a car and a humanoid robot */
const PhysicalAI: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 40}, {z: 1.1, x: -20}), t, 0.3, 0, 103);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#dfe4ea" />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-300 + i * 280} y={-300} width={180} height={700} fill="#c8d0d8" />
        ))}
        <rect x={-400} y={820} width={2720} height={600} fill="#b8c0c8" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <EVCar t={0} x={460} y={930} s={1.0} color="#d8dde4" speed={0} />
        <Lead_ id="mphys" pose={AP.speak(t, 2, 0.3, true)} outfit={MUSK} x={1000} y={1030} s={480} t={t} />
        <Humanoid t={t} x={1500} y={1000} s={1.15} walk={0} />
      </SvgLayer>
    </Stage>
  );
};

/** Austin: a driverless robotaxi on a city street at dusk */
const Robotaxi: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.05}, {z: 1.0});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="atx" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2a5a" />
            <stop offset="1" stopColor="#f0905a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#atx)" />
        {Array.from({length: 16}).map((_, i) => {
          const h = 200 + ((i * 89) % 320);
          return (
            <g key={i}>
              <rect x={-300 + i * 170} y={760 - h} width={150} height={h} fill="#2a2440" stroke={INK} strokeWidth={3} />
              {Array.from({length: Math.floor(h / 50)}).map((__, j) => (
                <rect key={j} x={-280 + i * 170} y={780 - h + j * 50} width={110} height={12} fill="#ffd98a" opacity={0.4 + 0.4 * (Math.sin(i + j * 3) > 0 ? 1 : 0)} />
              ))}
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={760} width={2720} height={700} fill="#2a2a30" />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={((i * 220 - t * 14) % 3080 + 3080) % 3080 - 600} y={900} width={120} height={14} fill="#f2f2e8" />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <EVCar t={t} x={960} y={880} s={1.25} sense={1} color="#f2f4f6" speed={1.4} />
        <Pill x={960} y={150} text="ROBOTAXI · AUSTIN, TEXAS" color={BLUE} k={kk(t, 8, 20)} size={32} dark />
        <Pill x={960} y={240} text="NO ONE IN THE DRIVER'S SEAT" color={GOLD} k={kk(t, 30, 42)} size={26} dark />
      </SvgLayer>
    </Stage>
  );
};

/** a tangle of wires between the two flags */
const Tangled: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06080e'}}>
    <svg width={1920} height={1080}>
      <USFlag t={t} x={120} y={300} w={200} pole={500} />
      <CNFlag t={t} x={1600} y={300} w={200} pole={500} />
      {Array.from({length: 12}).map((_, i) => {
        const k = kk(t, i * 3, 30 + i * 3);
        const y0 = 360 + i * 30;
        const y1 = 360 + ((i * 7) % 12) * 30;
        const c1 = 200 + noise(i, 3) * 600;
        const c2 = 900 + noise(i, 9) * 600;
        const wob = Math.sin(t * 0.05 + i) * 40;
        return <path key={i} d={`M 330 ${y0} C 700 ${c1 + wob}, 1200 ${c2 - wob}, 1590 ${y1}`} stroke={i % 2 ? US_BLUE : CN_RED} strokeWidth={6} fill="none" strokeDasharray={2000} strokeDashoffset={2000 * (1 - k)} opacity={0.85} />;
      })}
      <Pill x={960} y={140} text="A TANGLED RIVALRY" color={GOLD} k={kk(t, 20, 32)} size={34} dark />
    </svg>
  </AbsoluteFill>
);

/** Shanghai: a skyline, and electric cars rolling out of a factory */
const Shanghai: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.08, x: 30}, {z: 1.0, x: -30});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a1230" />
        <circle cx={1500} cy={300} r={300} fill="#d83a7a" opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={0.55}>
        <SphereTower x={1480} y={720} s={0.9} />
        {Array.from({length: 14}).map((_, i) => {
          const h = 200 + ((i * 71) % 300);
          return i === 9 ? null : <rect key={i} x={-200 + i * 170} y={720 - h} width={140} height={h} fill="#2a1e3a" stroke={INK} strokeWidth={3} />;
        })}
        <rect x={-400} y={720} width={2720} height={60} fill="#1a3a5a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-100} y={640} width={900} height={300} fill="#e8ecf0" stroke={INK} strokeWidth={6} />
        <rect x={-100} y={600} width={900} height={50} fill="#c8d0d8" stroke={INK} strokeWidth={6} />
        <rect x={600} y={760} width={200} height={180} fill="#2a3446" stroke={INK} strokeWidth={5} />
        <rect x={-400} y={940} width={2720} height={500} fill="#2a2a30" />
        {[0, 1, 2].map((i) => {
          const x = ((t * 6 + i * 420) % 1400) + 700;
          return <EVCar key={i} t={t} x={x} y={1010} s={0.6} color={['#e8ecf0', '#c83a3a', '#2a2e36'][i]} />;
        })}
        <Pill x={350} y={540} text="TESLA GIGAFACTORY · SHANGHAI" color={CN_RED} k={kk(t, 8, 20)} size={28} dark />
      </SvgLayer>
    </Stage>
  );
};

/** two gears, one blue, one red, turning together */
const Gears: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#05070c'}}>
    <svg width={1920} height={1080}>
      <Glow x={960} y={540} r={500} color={GOLD} opacity={0.08} />
      <Gear t={t} x={720} y={540} r={230} teeth={14} color="#2a5a9a" label="U.S." />
      <Gear t={t} x={1190} y={540} r={230} teeth={14} color="#9a2a2a" dir={-1} phase={360 / 28} label="CHINA" />
      <Pill x={960} y={930} text="COMPETITORS · STILL INTERDEPENDENT" color={GOLD} k={kk(t, 16, 30)} size={30} dark />
    </svg>
  </AbsoluteFill>
);

/** the machines, one by one, go dark — then a spark */
const LightsOut: React.FC<{t: number; d: number}> = ({t, d}) => {
  const off = (i: number) => 0.12 + 0.88 * (1 - kk(t, d * 0.3 + i * d * 0.14, d * 0.3 + i * d * 0.14 + 8));
  const spark = kk(t, d - 14, d - 4);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, opacity: off(0)}}>
        <svg width={1920} height={1080}>
          <g>
            <DataHall t={t} color={NV} />
          </g>
        </svg>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={off(1)}>
          <EVCar t={t} x={1180} y={900} s={0.9} sense={1} />
        </g>
        <g opacity={off(2)}>
          <Humanoid t={t} x={1640} y={930} s={1.0} walk={0} />
        </g>
        <Motes t={t} n={20} color="#fff" opacity={0.15} />
        {spark > 0 ? (
          <g opacity={spark}>
            <Glow x={960} y={540} r={180 * spark} color="#ffd84a" opacity={0.6} />
            <path d="M 980 380 L 900 560 L 960 560 L 930 700 L 1030 510 L 970 510 L 1010 380 Z" fill="#ffe680" />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export const muskShots = (): Shot[] => {
  const m4 = fAt('m4');
  return [
    {at: fAt('m1') - 32, tr: 'dip', amb: 'industrial', hits: [[0, 'whoosh'], [10, 'thud'], [30, 'thud'], [50, 'thud']], render: (t, d) => <Buying t={t} d={d} />},
    {at: fAt('m2'), tr: 'glitch', amb: 'ai', hits: [[0, 'boot']], render: (t, d) => <Rival t={t} d={d} />},
    {at: fAt('m3'), tr: 'zoom', amb: 'map', hits: [[20, 'ping']], render: (t, d) => <Memphis t={t} d={d} />},
    {at: fAt('m3', 'built'), tr: 'whip', amb: 'construction', render: (t, d) => <ColossusOutside t={t} d={d} />},
    {at: fAt('m3', 'filled'), tr: 'zoom', amb: 'servers', hits: [[0, 'whoosh']], render: (t, d) => <ColossusInside t={t} d={d} />},
    {at: m4, tr: 'whipL', amb: 'hum', hits: [[10, 'riser']], render: (t, d) => <Gigawatt t={t} d={d} />},
    {at: fAt('m5'), tr: 'flash', amb: 'launch', hits: [[0, 'boom']], render: (t, d) => <Launch t={t} d={d} />},
    {at: fAt('m5', 'bringing'), tr: 'cut', amb: 'space', hits: [[10, 'ping'], [22, 'ping'], [34, 'ping']], render: (t, d) => <OneRoof t={t} d={d} />},
    {at: fAt('m6'), tr: 'whip', amb: 'factory', render: (t, d) => <PhysicalAI t={t} d={d} />},
    {at: fAt('m6', 'cars'), tr: 'whipL', amb: 'road', render: (t, d) => <SelfDriving t={t} d={d} />},
    {at: fAt('m6', 'humanoid'), tr: 'whip', amb: 'factory', render: (t, d) => <Robots t={t} d={d} />},
    {at: fAt('m7'), tr: 'dip', amb: 'city', render: (t, d) => <Robotaxi t={t} d={d} />},
    {at: fAt('m8'), tr: 'whip', amb: 'tension', render: (t, d) => <Tangled t={t} d={d} />},
    {at: fAt('m9'), tr: 'whipL', amb: 'city', render: (t, d) => <Shanghai t={t} d={d} />},
    {at: fAt('m10'), tr: 'zoom', amb: 'industrial', render: (t, d) => <Gears t={t} d={d} />},
    {at: fAt('m11'), tr: 'dip', amb: 'hum', hits: [[20, 'thud'], [34, 'thud'], [48, 'thud']], render: (t, d) => <LightsOut t={t} d={d} />},
  ];
};
