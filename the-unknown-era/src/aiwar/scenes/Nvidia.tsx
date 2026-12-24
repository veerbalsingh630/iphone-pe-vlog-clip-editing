/**
 * CHAPTER 3 — Jensen Huang and the Nvidia Empire (2:16 – 3:29). Born in Taiwan (1963), to America; Nvidia
 * co-founded in 1993; CUDA (2006); AlexNet (2012); ChatGPT and the demand boom; $5 trillion (Oct 2025);
 * fabless: designed by Nvidia, made by TSMC; China one of its biggest markets; caught in the middle.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Rays, Smoke} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {easeInOut} from '../../ww3doc/lib/math';
import {reachTo} from '../../stickdoc/rig';
import {AlexNet, Boom, Booth, Code, Contest, Diner, Keynote, Pacific, Science} from '../../aidoc/scenes/Nvidia';
import {ChatBoom} from '../../aidoc/scenes/Musk';
import {Designed, MadeTW} from '../../aidoc/scenes/China';
import {Crate, GpuCard} from '../../aidoc/components/Chips';
import {FONT, GOLD, NV, Pill} from '../../aidoc/components/Kit';
import {CNFlag, USFlag} from '../../aidoc/components/Sets';
import {fAt} from '../lib/time';
import {CN_RED, US_BLUE} from '../components/World';
import {AP, JENSEN, Lead_, STAFF, kk} from './shared';

const TW: [number, number] = [121, 23.7];

/** Taiwan glows on a night map: where Jensen Huang was born */
const Birthplace: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#020a14'}}>
    <WorldMap t={t} style="night" center={[119, 24]} zoom={7 - 2 * easeInOut(t / d)} regions={[{name: 'Taiwan', color: NV, a: kk(t, 10, 30)}]} markers={[{lon: TW[0], lat: TW[1] + 1.3, color: NV, r: 10, at: 20, ring: true}]} cityLights={0.6} borders={0.7} detail="50m" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Pill x={1300} y={430} text="TAIWAN · 1963" color={NV} k={kk(t, 40, 54)} size={34} dark />
    </svg>
  </AbsoluteFill>
);

/** a small box labelled CUDA under a dim spot; people walk past without looking */
const Unnoticed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.08});
  return (
    <Stage cam={cam} background="#07080c">
      <SvgLayer depth={1}>
        <path d="M 900 -100 L 1020 -100 L 1180 820 L 740 820 Z" fill="#fff" opacity={0.06} />
        <ellipse cx={960} cy={830} rx={240} ry={40} fill="#fff" opacity={0.08} />
        <rect x={860} y={700} width={200} height={130} fill="#1a1e26" stroke={INK} strokeWidth={5} />
        <rect x={890} y={640} width={140} height={60} rx={6} fill="#0c1410" stroke={NV} strokeWidth={4} />
        <text x={960} y={682} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={NV} letterSpacing={3}>
          CUDA
        </text>
        {[0, 1, 2, 3].map((i) => {
          const x = ((t * (7 + i) + i * 600) % 2600) - 340;
          return <Lead_ key={i} id={`pass${i}`} pose={AP.walk(t + i * 20, 0.02, i, 0.6)} outfit={STAFF[i % STAFF.length]} x={x} y={1000 + (i % 2) * 40} s={380} t={t} tint="#000" amount={0.75} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

/** the engine: one GPU, lit like a hero */
const Engine: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.18, y: 30}), t, 0.3, 0, 23);
  return (
    <Stage cam={cam} background="#020503">
      <SvgLayer depth={0.5}>
        <Rays t={t} x={960} y={-200} color={NV} opacity={0.25} n={10} spread={40} angle={90} len={1500} />
        <Motes t={t} n={60} color={NV} opacity={0.4} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Glow x={960} y={560} r={500} color={NV} opacity={0.22} />
        <GpuCard t={t} x={960} y={560} s={1.6} glow={1} />
      </SvgLayer>
    </Stage>
  );
};

/** fabless: the design office, and the factory Nvidia does not own */
const NoFab: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, x: -40}, {z: 1.08, x: 40});
  const k = kk(t, 10, 26);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a1220" />
        <rect x={-400} y={820} width={2720} height={600} fill="#101826" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(520 820)">
          <path d="M -260 0 L -260 -420 L 0 -500 L 260 -420 L 260 0 Z" fill="#14281c" stroke={INK} strokeWidth={7} />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={-220} y={-400 + i * 54} width={440} height={30} fill={NV} opacity={0.35 + 0.25 * Math.sin(t * 0.1 + i)} />
          ))}
          <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NV} letterSpacing={4}>
            NVIDIA · DESIGNS
          </text>
        </g>
        <g transform="translate(1400 820)" opacity={k}>
          <rect x={-300} y={-300} width={600} height={300} fill="none" stroke="#8a96a4" strokeWidth={6} strokeDasharray="22 16" />
          <path d="M -300 -300 L -200 -380 L -100 -300 L 0 -380 L 100 -300 L 200 -380 L 300 -300" fill="none" stroke="#8a96a4" strokeWidth={6} strokeDasharray="22 16" />
          <path d={`M -200 -340 L 200 40 M 200 -340 L -200 40`} stroke={CN_RED} strokeWidth={18} strokeLinecap="round" opacity={kk(t, 26, 36)} />
          <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#c8d0da" letterSpacing={4}>
            NO FACTORIES OF ITS OWN
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** for years, crates of chips crossed the Pacific to China */
const ChinaMarket: React.FC<{t: number; d: number}> = ({t, d}) => {
  const arcs = [0, 1, 2, 3].map((i) => ({from: [-121.9, 37.4] as [number, number], to: [[116.4, 39.9], [121.5, 31.2], [114.1, 22.5], [104.1, 30.7]][i] as [number, number], p: kk(t, 6 + i * 8, 40 + i * 8), color: NV, width: 4, lift: 0.25}));
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[-178, 32]} zoom={1.9} regions={[{name: 'China', color: CN_RED, a: 0.55 * kk(t, 20, 40)}, {name: 'United States of America', color: US_BLUE, a: 0.4}]} arcs={arcs} cityLights={0.6} borders={0.5} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={520} y={250} text="CHINA · ONE OF NVIDIA'S BIGGEST MARKETS" color={NV} k={kk(t, 30, 44)} size={30} dark />
        <Crate x={1500} y={760} s={0.55 + 0.05 * Math.sin(t * 0.1)} label="CHIPS" color="#3a5a2a" />
      </svg>
    </AbsoluteFill>
  );
};

/** Jensen Huang on a tightrope between an American cliff and a Chinese cliff */
const Tightrope: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, y: 40}, {z: 1.0, y: 0}), t, 0.5, 0, 27);
  const sway = Math.sin(t * 0.12) * 0.12;
  const p = AP.stand(t, 2, 0.6, [0.6, 0.3]);
  reachTo(p, [0.6, 0.38 + sway], 1, 'R');
  reachTo(p, [-0.6, 0.38 - sway], 1, 'L');
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a1020" />
        <circle cx={960} cy={1300} r={900} fill="#3a2a5a" opacity={0.4} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Smoke t={t} x={960} y={1150} n={8} color="#9aa6c8" opacity={0.25} drift={1.5} scale={2.4} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d="M -400 620 L 300 600 L 360 1400 L -400 1400 Z" fill="#1a2438" stroke={INK} strokeWidth={6} />
        <path d="M 2320 620 L 1620 600 L 1560 1400 L 2320 1400 Z" fill="#2a1a1e" stroke={INK} strokeWidth={6} />
        <USFlag t={t} x={110} y={330} w={160} pole={270} />
        <CNFlag t={t} x={1720} y={330} w={160} pole={270} />
        <path d={`M 300 600 Q 960 ${690 + 10 * Math.sin(t * 0.12)} 1620 600`} stroke="#c8ccd4" strokeWidth={6} fill="none" />
        <g transform={`rotate(${sway * 20} 960 690)`}>
          <Lead_ id="tr" pose={p} outfit={JENSEN} x={960} y={690} s={420} t={t} rim={NV} />
        </g>
        <Pill x={960} y={120} text="CAUGHT IN THE MIDDLE" color={GOLD} k={kk(t, 10, 24)} size={36} dark />
      </SvgLayer>
    </Stage>
  );
};

export const nvidiaShots = (): Shot[] => [
  {at: fAt('n1') - 32, tr: 'dip', amb: 'map', hits: [[0, 'whoosh'], [40, 'ping']], render: (t, d) => <Birthplace t={t} d={d} />},
  {at: fAt('n1', 'moved'), tr: 'whip', amb: 'map', hits: [[0, 'jet']], render: (t, d) => <Pacific t={t} d={d} />},
  {at: fAt('n2'), tr: 'dip', amb: 'night', render: (t, d) => <Diner t={t} d={d} sj={18} />},
  {at: fAt('n2', 'he'), tr: 'cut', amb: 'diner', hits: [[fAt('n2', 'co') - fAt('n2', 'he'), 'pen']], render: (t, d) => <Booth t={t} d={d} plan={fAt('n2', 'co') - fAt('n2', 'he')} />},
  {at: fAt('n3'), tr: 'whipL', amb: 'office', hits: [[0, 'typing']], render: (t, d) => <Code t={t} d={d} />},
  {at: fAt('n3', 'scientists'), tr: 'cut', amb: 'lab', render: (t, d) => <Science t={t} d={d} />},
  {at: fAt('n4'), tr: 'dip', amb: 'footsteps', render: (t, d) => <Unnoticed t={t} d={d} />},
  {at: fAt('n5'), tr: 'glitch', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <AlexNet t={t} d={d} />},
  {at: fAt('n5', 'crushed') - 4, tr: 'flash', amb: 'ai', hits: [[14, 'riser'], [40, 'impact']], render: (t, d) => <Contest t={t} d={d} />},
  {at: fAt('n6'), tr: 'zoom', amb: 'hum', hits: [[0, 'title']], render: (t, d) => <Engine t={t} d={d} />},
  {at: fAt('n7'), tr: 'whip', amb: 'city', render: (t, d) => <ChatBoom t={t} d={d} />},
  {at: fAt('n7', 'demand'), tr: 'zoom', amb: 'servers', hits: [[0, 'whoosh']], render: (t, d) => <Boom t={t} d={d} />},
  {at: fAt('n8'), tr: 'whip', amb: 'crowd', hits: [[fAt('n8', 'five') - fAt('n8'), 'cheer']], render: (t, d) => <Keynote t={t} d={d} five={fAt('n8', 'five') - fAt('n8') + 10} />},
  {at: fAt('n9'), tr: 'dip', amb: 'office', render: (t, d) => <Designed t={t} d={d} />},
  {at: fAt('n9', 'it'), tr: 'cut', amb: 'city', hits: [[30, 'crack']], render: (t, d) => <NoFab t={t} d={d} />},
  {at: fAt('n10'), tr: 'whipL', amb: 'fab', render: (t, d) => <MadeTW t={t} d={d} />},
  {at: fAt('n11'), tr: 'zoom', amb: 'map', render: (t, d) => <ChinaMarket t={t} d={d} />},
  {at: fAt('n12'), tr: 'whip', amb: 'wind', hits: [[10, 'riser']], render: (t, d) => <Tightrope t={t} d={d} />},
];

