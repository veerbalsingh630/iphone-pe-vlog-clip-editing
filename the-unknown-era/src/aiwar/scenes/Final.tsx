/**
 * CHAPTER 10 — Who Will Control the Future? (12:30 – 13:37). Who is winning: no one, yet. America's strengths;
 * China's strengths; Taiwan in between; the two-sided effects of export controls and of chip sales; decisions
 * in Washington, Beijing, Taipei and a few companies; the most powerful tool; not only who builds it first,
 * but who decides how it is used. Logo and end card over the 10-second tail.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove} from '../../ww3doc/components/Camera';
import {Glow, Motes, Rays} from '../../ww3doc/components/FX';
import {Globe, Stars} from '../../ww3doc/components/Globe';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {easeIn, easeInOut, easeOut, prog} from '../../ww3doc/lib/math';
import {AICore} from '../../ww3doc/components/AIInterface';
import {LogoEnd, NightEarth} from '../../aidoc/scenes/Final';
import {GpuDie} from '../../aidoc/components/Chips';
import {FONT, GOLD, NV, Pill} from '../../aidoc/components/Kit';
import {CapitolDome} from '../../aidoc/components/Sets';
import {fAt, fEnd} from '../lib/time';
import {CN_RED, GreatHall, Scoreboard, SteppedTower, TW_GOLD, US_BLUE} from '../components/World';
import {AP, BigTitle, ENGINEER, Lead_, CN_ENGINEER, kk, Push} from './shared';

const TW: [number, number] = [121, 23.7];

/** the scoreboard: question marks, then dashes */
const Score: React.FC<{t: number; d: number; dash?: boolean}> = ({t, d, dash}) => (
  <Stage cam={camMove(t / d, {z: dash ? 1.0 : 1.12, y: dash ? 0 : 20}, {z: dash ? 1.06 : 1.0})} background="#020306">
    <SvgLayer depth={0.5}>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#04060c" />
      <Glow x={960} y={440} r={700} color={GOLD} opacity={0.06} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <g transform="translate(96 150) scale(0.9)">
        <Scoreboard t={t} left="AMERICA" right="CHINA" ls={dash ? '–' : '?'} rs={dash ? '–' : '?'} lit={kk(t, 2, 14)} />
        </g>
      {dash ? <Pill x={960} y={830} text="NO ONE · YET" color={GOLD} k={kk(t, 10, 22)} size={44} dark /> : null}
    </SvgLayer>
  </Stage>
);

const Icon: React.FC<{t: number; x: number; y: number; k: number; color: string; label: string; children: React.ReactNode}> = ({x, y, k, color, label, children}) => (
  <g transform={`translate(${x} ${y + 40 * (1 - k)})`} opacity={k}>
    <circle r={170} fill="rgba(6,10,18,0.85)" stroke={color} strokeWidth={6} />
    {children}
    <text y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={3}>
      {label}
    </text>
  </g>
);

/** America's strengths: chips, companies, capital */
const USStrengths: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #0e2244 0%, #03060e 75%)'}}>
    <svg width={1920} height={1080}>
      <Motes t={t} n={30} color="#8ab4ff" opacity={0.25} />
      <text x={960} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={US_BLUE} letterSpacing={8} opacity={kk(t, 0, 10)}>
        AMERICA LEADS IN
      </text>
      <Icon t={t} x={440} y={500} k={kk(t, at[0], at[0] + 12)} color={US_BLUE} label="ADVANCED CHIPS">
        <GpuDie t={t} cx={0} cy={0} s={170} />
      </Icon>
      <Icon t={t} x={960} y={500} k={kk(t, at[1], at[1] + 12)} color={US_BLUE} label="TOP AI COMPANIES">
        {[-60, 0, 60].map((x, i) => (
          <rect key={i} x={x - 24} y={-60 - i * 20 + (i === 2 ? 40 : 0)} width={48} height={140 + i * 20 - (i === 2 ? 40 : 0)} fill="#3a5a8a" stroke={INK} strokeWidth={4} />
        ))}
      </Icon>
      <Icon t={t} x={1480} y={500} k={kk(t, at[2], at[2] + 12)} color={US_BLUE} label="INVESTMENT">
        <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={GOLD}>
          $
        </text>
      </Icon>
    </svg>
  </AbsoluteFill>
);

/** China's strengths: manufacturing, electricity, open models */
const CNStrengths: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #3a0e10 0%, #0e0304 75%)'}}>
    <svg width={1920} height={1080}>
      <Motes t={t} n={30} color="#ff9a8a" opacity={0.25} />
      <text x={960} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={CN_RED} letterSpacing={8} opacity={kk(t, 0, 10)}>
        CHINA IS STRONG IN
      </text>
      <Icon t={t} x={440} y={500} k={kk(t, at[0], at[0] + 12)} color={CN_RED} label="MANUFACTURING">
        <path d="M -90 70 L -90 -10 L -40 20 L -40 -10 L 10 20 L 10 -10 L 60 20 L 60 -80 L 90 -80 L 90 70 Z" fill="#8a3a2a" stroke={INK} strokeWidth={5} />
      </Icon>
      <Icon t={t} x={960} y={500} k={kk(t, at[1], at[1] + 12)} color={CN_RED} label="ELECTRICITY">
        <path d="M 20 -90 L -50 10 L 0 10 L -20 90 L 55 -20 L 5 -20 Z" fill="#ffd84a" stroke={INK} strokeWidth={5} />
      </Icon>
      <Icon t={t} x={1480} y={500} k={kk(t, at[2], at[2] + 12)} color={CN_RED} label="OPEN AI MODELS">
        <g>
          <rect x={-70} y={40} width={140} height={20} rx={6} fill="#c8ccd4" />
          <path d="M 0 -80 L 0 20 M -40 -20 L 0 20 L 40 -20" stroke="#c8ccd4" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(0 ${6 * Math.sin(t * 0.2)})`} />
        </g>
      </Icon>
    </svg>
  </AbsoluteFill>
);

/** Taiwan in the middle: arcs from the island to both sides */
const Middle: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#020a14'}}>
    <WorldMap t={t} style="night" center={[-175, 30]} zoom={1.6 + 0.2 * (t / d)} regions={[{name: 'Taiwan', color: TW_GOLD, a: 0.9}, {name: 'United States of America', color: US_BLUE, a: 0.3}, {name: 'China', color: CN_RED, a: 0.3}]} arcs={[{from: TW, to: [-122, 37.4], p: kk(t, 6, 40), color: TW_GOLD, width: 4, lift: 0.05}, {from: TW, to: [105, 34], p: kk(t, 10, 34), color: TW_GOLD, width: 4, lift: 0.4}]} markers={[{lon: TW[0], lat: TW[1], color: TW_GOLD, r: 14, ring: true}]} cityLights={0.6} borders={0.5} detail="110m" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Pill x={960} y={980} text="BOTH SIDES DEPEND ON TAIWAN'S CHIPS" color={TW_GOLD} k={kk(t, 20, 34)} size={30} dark />
    </svg>
  </AbsoluteFill>
);

/** a beam that tips one way, then the other: two possible effects of the same policy */
const TwoWays: React.FC<{t: number; d: number; flip: number; title: string; left: string; right: string}> = ({t, d, flip, title, left, right}) => {
  const k = -0.8 * kk(t, 6, 24) + 1.6 * kk(t, flip, flip + 24);
  const ang = (-14 * k * Math.PI) / 180;
  const arm = 520;
  const lx = 960 - Math.cos(ang) * arm;
  const ly = 520 - Math.sin(ang) * arm;
  const rx = 960 + Math.cos(ang) * arm;
  const ry = 520 + Math.sin(ang) * arm;
  const box = (x: number, y: number, text: string, on: number, color: string) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={0} x2={0} y2={60} stroke="#8a96a4" strokeWidth={5} />
      <rect x={-290} y={60} width={580} height={130} rx={18} fill="rgba(6,10,18,0.92)" stroke={color} strokeWidth={4 + 3 * on} />
      <text y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={on > 0.5 ? '#fff' : '#9aa4b4'} letterSpacing={2}>
        {text}
      </text>
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#05070c'}}>
      <svg width={1920} height={1080}>
        <text x={960} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={GOLD} letterSpacing={6}>
          {title}
        </text>
        <path d="M 900 860 L 1020 860 L 960 540 Z" fill="#3a4a5a" stroke={INK} strokeWidth={6} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#c8ccd4" strokeWidth={14} strokeLinecap="round" />
        <circle cx={960} cy={520} r={20} fill={GOLD} stroke={INK} strokeWidth={5} />
        {box(lx, ly, left, k < 0 ? 1 : 0, US_BLUE)}
        {box(rx, ry, right, k > 0 ? 1 : 0, CN_RED)}
      </svg>
    </AbsoluteFill>
  );
};

/** four rooms where decisions are made */
const FourRooms: React.FC<{t: number; d: number}> = ({t, d}) => {
  const panel = (i: number, label: string, color: string, node: React.ReactNode) => {
    const k = kk(t, i * 10, i * 10 + 14);
    const x = (i % 2) * 960;
    const y = Math.floor(i / 2) * 540;
    return (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: 960, height: 540, overflow: 'hidden', opacity: k, transform: `scale(${1.06 - 0.06 * k})`}}>
        <svg width={960} height={540} viewBox="0 0 1920 1080">
          {node}
          <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#000" strokeWidth={12} />
        </svg>
        <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: FONT, fontWeight: 900, fontSize: 34, color, letterSpacing: 4, textShadow: '0 4px 16px #000'}}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {panel(
        0,
        'WASHINGTON',
        US_BLUE,
        <g>
          <rect width={1920} height={1080} fill="#0a1430" />
          <Stars t={t} n={60} />
          <CapitolDome t={t} x={960} y={860} s={1.1} lit={1} />
          <rect x={0} y={860} width={1920} height={220} fill="#060a18" />
        </g>,
      )}
      {panel(
        1,
        'BEIJING',
        CN_RED,
        <g>
          <rect width={1920} height={1080} fill="#2a0c10" />
          <GreatHall t={t} x={960} y={860} s={0.8} lit={0.8} />
          <rect x={0} y={860} width={1920} height={220} fill="#140608" />
        </g>,
      )}
      {panel(
        2,
        'TAIPEI',
        TW_GOLD,
        <g>
          <rect width={1920} height={1080} fill="#1a1a2a" />
          {[200, 420, 1400, 1640].map((x, i) => (
            <rect key={i} x={x} y={860 - 200 - (i % 2) * 120} width={180} height={200 + (i % 2) * 120} fill="#24243a" stroke="#3a3a5a" strokeWidth={4} />
          ))}
          <SteppedTower x={960} y={860} s={2.2} lit={1} />
          <rect x={0} y={860} width={1920} height={220} fill="#0c0c18" />
        </g>,
      )}
      {panel(
        3,
        'A FEW COMPANIES',
        NV,
        <g>
          <rect width={1920} height={1080} fill="#06100a" />
          <rect x={300} y={420} width={1320} height={60} rx={10} fill="#2a2a24" />
          <Lead_ id="fr1" pose={AP.speak(t, 3, 0.4, true)} outfit={ENGINEER[2]} x={620} y={1060} s={480} t={t} />
          <Lead_ id="fr2" pose={AP.ponder(t, 5, 0.5)} outfit={CN_ENGINEER[1]} x={1300} y={1060} s={480} t={t} facing={-1} />
        </g>,
      )}
    </AbsoluteFill>
  );
};

/** Earth at dawn; a calm AI core of light rises over the limb */
const EarthDawn: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rise = easeOut(prog(t, 0, d * 0.8));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={220} />
        <Globe t={t} cx={960} cy={1500} r={1000} lon={100 + t * 0.1} lat={20} mood="night" cityLights={1} graticule={0} />
        <ellipse cx={960} cy={505} rx={1100} ry={40} fill="#ffcf8a" opacity={0.25 * rise} style={{filter: 'blur(20px)'}} />
        <Rays t={t} x={960} y={520 - 180 * rise} color={GOLD} opacity={0.2 * rise} />
        <AICore t={t} cx={960} cy={520 - 180 * rise} r={110} color="#ffe2a0" open={rise} />
      </svg>
    </AbsoluteFill>
  );
};

/** a race to a finish line, and then the camera looks past it */
const FinishLine: React.FC<{t: number; d: number}> = ({t, d}) => {
  const run = easeInOut(prog(t, 0, d * 0.7));
  return (
    <Stage cam={camMove(t / d, {z: 1.0, x: 0}, {z: 1.08, x: 60})}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a0e1a" />
        <rect x={-400} y={600} width={2720} height={900} fill="#3a2a22" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1].map((i) => (
          <line key={i} x1={-400} y1={760 + i * 180} x2={2320} y2={760 + i * 180} stroke="#f2f2e8" strokeWidth={6} opacity={0.6} />
        ))}
        {Array.from({length: 26}).map((_, i) => (
          <rect key={i} x={1500 + (i % 2) * 34} y={690 + Math.floor(i / 2) * 30} width={34} height={30} fill={(i + Math.floor(i / 2)) % 2 ? '#f2f2f2' : '#111'} />
        ))}
        <rect x={1490} y={300} width={12} height={760} fill="#c8ccd4" />
        <rect x={1558} y={300} width={12} height={760} fill="#c8ccd4" />
        <Lead_ id="fl1" pose={AP.walk(t, 0.03, 1, 1)} outfit={ENGINEER[0]} x={260 + 1020 * run} y={880} s={360} t={t} rim={US_BLUE} />
        <Lead_ id="fl2" pose={AP.walk(t, 0.03, 4, 1)} outfit={CN_ENGINEER[0]} x={80 + 1060 * run} y={1060} s={400} t={t} rim={CN_RED} />
        <Pill x={1520} y={240} text="FIRST?" color="#c8ccd4" k={kk(t, 10, 22) * (1 - kk(t, d - 30, d - 14))} size={36} dark />
      </SvgLayer>
    </Stage>
  );
};

/** the closing question */
const Question: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fade = 1 - easeIn(prog(t, d - 16, d));
  return (
    <AbsoluteFill style={{background: '#020306', opacity: fade}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={160} />
        <circle cx={960} cy={540} r={600} fill={GOLD} opacity={0.05} />
      </svg>
      <BigTitle t={t} y={380} size={96} lines={[['WHO DECIDES', '#ffffff'], ['HOW IT IS USED?', GOLD]]} />
    </AbsoluteFill>
  );
};

export const finalShots = (): Shot[] => {
  const f3 = fAt('f3');
  const f4 = fAt('f4');
  const f6 = fAt('f6');
  const f7 = fAt('f7');
  const qAt = fAt('f11') - 4;
  const qEnd = Math.max(fEnd('f11') + 40, qAt + 130);
  return [
    {at: fAt('f1') - 20, tr: 'dip', amb: 'tension', hits: [[0, 'heartbeat'], [20, 'beep']], render: (t, d) => <Score t={t} d={d} />},
    {at: fAt('f2'), tr: 'cut', amb: 'tension', hits: [[fAt('f2', 'no') - fAt('f2'), 'thud']], render: (t, d) => <Score t={t} d={d} dash />},
    {at: f3, tr: 'whip', amb: 'city', hits: [[fAt('f3', 'most') - f3, 'ping'], [fAt('f3', 'biggest') - f3, 'ping'], [fAt('f3', 'money') - f3, 'ping']], render: (t, d) => <Push t={t} d={d}><USStrengths t={t} d={d} at={[fAt('f3', 'most') - f3, fAt('f3', 'biggest') - f3, fAt('f3', 'money') - f3]} /></Push>},
    {at: f4, tr: 'whipL', amb: 'industrial', hits: [[fAt('f4', 'manufacturing') - f4, 'ping'], [fAt('f4', 'electricity') - f4, 'ping'], [fAt('f4', 'open') - f4, 'ping']], render: (t, d) => <Push t={t} d={d}><CNStrengths t={t} d={d} at={[fAt('f4', 'manufacturing') - f4, fAt('f4', 'electricity') - f4, fAt('f4', 'open') - f4]} /></Push>},
    {at: fAt('f5'), tr: 'zoom', amb: 'map', render: (t, d) => <Middle t={t} d={d} />},
    {at: f6, tr: 'dip', amb: 'clock', hits: [[fAt('f6', 'they') - f6, 'whoosh']], render: (t, d) => <Push t={t} d={d}><TwoWays t={t} d={d} flip={fAt('f6', 'they') - f6} title="EXPORT CONTROLS" left="MAY SLOW CHINA DOWN" right="MAY PUSH IT TO BUILD ITS OWN" /></Push>},
    {at: f7, tr: 'cut', amb: 'clock', hits: [[fAt('f7', 'or') - f7, 'whoosh']], render: (t, d) => <Push t={t} d={d}><TwoWays t={t} d={d} flip={fAt('f7', 'or') - f7} title="SELLING CHIPS" left="MAY KEEP CHINA ON U.S. TECH" right="MAY HELP IT CATCH UP" /></Push>},
    {at: fAt('f8'), tr: 'dip', amb: 'meeting', render: (t, d) => <FourRooms t={t} d={d} />},
    {at: fAt('f8', 'shape'), tr: 'dip', amb: 'space', hits: [[0, 'riser']], render: (t, d) => <NightEarth t={t} d={d} />},
    {at: fAt('f9'), tr: 'dip', amb: 'space', render: (t, d) => <EarthDawn t={t} d={d} />},
    {at: fAt('f10'), tr: 'whip', amb: 'wind', hits: [[0, 'heartbeat']], render: (t, d) => <FinishLine t={t} d={d} />},
    {at: qAt, tr: 'flash', amb: 'black', hits: [[0, 'impact']], render: (t, d) => <Push t={t} d={d}><Question t={t} d={d} /></Push>},
    {at: qEnd, tr: 'dip', amb: 'black', hits: [[0, 'title']], render: (t, d) => <LogoEnd t={t} d={d} />},
  ];
};

