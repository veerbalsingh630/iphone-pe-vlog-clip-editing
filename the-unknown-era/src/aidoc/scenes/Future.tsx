/**
 * CHAPTER 5 — The Battle for the Future (5:27 – 6:30). Three kinds of power (hardware, the stack, the
 * state), where they overlap and collide, and the two readings: critics vs supporters (both labelled).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {ChapterTag, Glow, Rays} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, mixColor, prog} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {AP, JENSEN, MUSK, STAFF, TRUMP} from '../cast';
import {Crate, DataHall, GpuCard, GpuDie} from '../components/Chips';
import {BLUE, Doc, FONT, GOLD, NV, Pill, RED} from '../components/Kit';
import {USFlag} from '../components/Sets';
import {Humanoid, Rocket} from '../components/Vehicles';
import {fAt} from '../lib/time';
import {Lead, NightSky, SpotCone, kk} from './common';

const LEADS = [
  {o: JENSEN, c: NV, w: 'HARDWARE'},
  {o: MUSK, c: BLUE, w: 'AI DEVELOPMENT'},
  {o: TRUMP, c: GOLD, w: 'GOVERNMENT POLICY'},
];

/** pull back: three plateaus, one figure on each */
export const Plateaus: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(easeInOut(t / d), {z: 1.7, y: -120}, {z: 1.0, y: 0});
  return (
    <Stage cam={cam} background="#04060c">
      <SvgLayer depth={0.3}>
        <NightSky t={t} glow="#1a2a4a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {LEADS.map((L, i) => {
          const x = 420 + i * 540;
          const top = 640 - (i === 1 ? 60 : 0);
          return (
            <g key={i}>
              <path d={`M ${x - 230} 1200 L ${x - 170} ${top} L ${x + 170} ${top} L ${x + 230} 1200 Z`} fill={mixColor('#10141c', L.c, 0.12)} stroke={L.c} strokeOpacity={0.5} strokeWidth={4} />
              <ellipse cx={x} cy={top} rx={170} ry={18} fill={L.c} opacity={0.35} />
              <SpotCone x={x} y={top} k={0.8} color={L.c} w={180} />
              <Lead id={`pl${i}`} pose={AP.stand(t, i * 2, [0.3, 0.1, -0.3][i], [0, 0.15])} outfit={L.o} x={x} y={top} s={300} t={t} rim={L.c} />
            </g>
          );
        })}
      </SvgLayer>
      <ChapterTag num={5} title="The Battle for the Future" t={t} d={Math.min(d, 140)} />
    </Stage>
  );
};

/** Jensen atop a tower of GPU cards */
export const ChipTower: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 80}, {z: 1.12, y: -40}), t, 0.3, 0, 91);
  const p = AP.crossed(t, 2, 0.3);
  EXPR.smile(p.face, 0.4);
  return (
    <Stage cam={cam} background="#030806">
      <SvgLayer depth={0.5}>
        <Rays t={t} x={960} y={-100} color={NV} opacity={0.15} />
        <Glow x={960} y={600} r={700} color={NV} opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 6}).map((_, i) => (
          <g key={i} transform={`translate(0 ${-i * 96 * kk(t, i * 4, i * 4 + 16)})`}>
            <GpuCard t={t + i * 7} x={960 + (i % 2 ? 14 : -14)} y={1000} s={0.9} glow={0.6} />
          </g>
        ))}
        <Lead id="towJ" pose={p} outfit={JENSEN} x={960} y={1000 - 5 * 96 - 70} s={330} t={t} rim={NV} />
      </SvgLayer>
    </Stage>
  );
};

/** a grid of chips in training clusters: most of them green */
export const MostChips: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cols = 10;
  const rows = 5;
  const other = new Set([7, 18, 29, 34, 46, 49]);
  return (
    <AbsoluteFill style={{background: '#04080a', transform: `scale(${1.05 - 0.05 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        {Array.from({length: cols * rows}).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const on = kk(t, 4 + (c + r) * 2.4, 16 + (c + r) * 2.4);
          const col = other.has(i) ? '#8a96a6' : NV;
          return <GpuDie key={i} t={t + i * 3} cx={330 + c * 140} cy={180 + r * 140} s={110} color={col} on={on} cols={6} />;
        })}
        <Pill x={960} y={900} text="MOST AI TRAINING CHIPS · NVIDIA" color={NV} k={kk(t, 30, 44)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** others are building their own: three custom chips rise beside the green one */
export const OwnChips: React.FC<{t: number; d: number}> = ({t, d}) => {
  const items: [string, string][] = [
    ['GOOGLE TPU', '#4a8cff'],
    ['AMAZON TRAINIUM', '#ff9a3a'],
    ['OTHERS', '#b88aff'],
  ];
  return (
    <AbsoluteFill style={{background: '#06080e', transform: `scale(${1 + 0.05 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <GpuDie t={t} cx={360} cy={460} s={360} color={NV} on={1} />
        <text x={360} y={770} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={6} fill={NV}>
          NVIDIA
        </text>
        {items.map(([name, c], i) => {
          const k = kk(t, 10 + i * 16, 34 + i * 16);
          const cx = 900 + i * 400;
          return (
            <g key={name} transform={`translate(0 ${(1 - k) * 500})`} opacity={k}>
              <GpuDie t={t + i * 11} cx={cx} cy={460} s={260} color={c} on={k} />
              <text x={cx} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} letterSpacing={4} fill={c}>
                {name}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Musk's stack: blocks drop in, one per word, and he rides the top */
const STACK: {label: string; word: string; c: string}[] = [
  {label: 'DATA CENTERS', word: 'data', c: '#3a6fa8'},
  {label: 'AI MODELS', word: 'models', c: '#46b8ff'},
  {label: 'CARS', word: 'cars', c: '#c8ccd4'},
  {label: 'ROBOTS', word: 'robots', c: '#9aa8b8'},
  {label: 'ROCKETS', word: 'rockets', c: '#e8eef4'},
  {label: 'SATELLITES', word: 'satellites', c: '#7a8aa8'},
  {label: 'SOCIAL NETWORK', word: 'social', c: '#1a1e26'},
];
export const Stack: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => {
  const H = 96;
  const p = AP.stand(t, 3, 0.3, [0.2, 0.2]);
  EXPR.smile(p.face, 0.3);
  const lift = at.reduce((acc, a) => acc + H * easeOut(prog(t, a, a + 10)), 0);
  const camLift = at.reduce((acc, a) => acc + H * easeInOut(prog(t, a, a + 24)), 0);
  const cam = camMove(0, {z: 1.0, y: 240 - camLift}, {z: 1.0, y: 240 - camLift});
  return (
    <Stage cam={cam} background="#05070c">
      <SvgLayer depth={0.4}>
        <NightSky t={t} glow="#14223a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={1040} width={2720} height={600} fill="#0a0c12" />
        {STACK.map((b, i) => {
          const k = easeOut(prog(t, at[i], at[i] + 10));
          if (k <= 0) return null;
          const y = 1040 - (i + 1) * H;
          const slide = (1 - k) * (i % 2 ? 1400 : -1400);
          const w = 640 - i * 30;
          return (
            <g key={b.label} transform={`translate(${slide} 0)`}>
              <rect x={960 - w / 2} y={y} width={w} height={H - 6} rx={10} fill={b.c} stroke={INK} strokeWidth={6} />
              <text x={960} y={y + H / 2 + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={6} fill={b.c === '#1a1e26' || b.c === '#3a6fa8' ? '#fff' : '#14161c'}>
                {b.label}
              </text>
            </g>
          );
        })}
        <Lead id="stM" pose={p} outfit={MUSK} x={960} y={1040 - lift - 6} s={300} t={t} rim={BLUE} />
      </SvgLayer>
    </Stage>
  );
};

/** "a social network that feeds his chatbot": posts flow from a phone feed into an AI core */
export const FeedsBot: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#04060c', transform: `scale(${1 + 0.05 * (t / d)})`}}>
    <svg width={1920} height={1080}>
      <rect x={620} y={120} width={420} height={780} rx={50} fill="#0c0e14" stroke="#3a4250" strokeWidth={10} />
      {Array.from({length: 7}).map((_, i) => {
        const y = 200 + ((i * 120 - t * 3) % 840 + 840) % 840;
        return y < 900 ? (
          <g key={i} transform={`translate(650 ${y - 20})`}>
            <circle cx={30} cy={30} r={22} fill="#3a4250" />
            <rect x={66} y={14} width={260} height={14} rx={6} fill="#8a96a6" />
            <rect x={66} y={38} width={200} height={12} rx={6} fill="#5a6270" />
          </g>
        ) : null;
      })}
      {Array.from({length: 10}).map((_, i) => {
        const u = (t * 0.02 + i / 10) % 1;
        const x = 1060 + u * 380;
        const y = 540 - Math.sin(u * Math.PI) * 120 + (i % 3 - 1) * 40;
        return <rect key={i} x={x} y={y} width={40} height={14} rx={6} fill={BLUE} opacity={Math.sin(u * Math.PI)} />;
      })}
      <AICore t={t} cx={1620} cy={520} r={190} color={BLUE} open={1} id="fb" />
      <text x={830} y={960} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={6} fill="#c8d0dc">
        X
      </text>
      <text x={1620} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={6} fill={BLUE}>
        GROK
      </text>
    </svg>
  </AbsoluteFill>
);

/** the power of the state: four stamps come down, one per word */
export const Stamps: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => {
  const words = ['EXPORT LICENSES', 'TARIFFS', 'CONTRACTS', 'REGULATION'];
  const p = AP.stand(t, 3, 0.4, [0.3, 0.2]);
  return (
    <AbsoluteFill style={{background: '#0e1220'}}>
      <svg width={1920} height={1080}>
        <Glow x={960} y={300} r={700} color={GOLD} opacity={0.08} />
        <USFlag t={t} x={60} y={90} w={160} pole={640} />
        <Lead id="stT" pose={p} outfit={TRUMP} x={260} y={1120} s={560} t={t} rim={GOLD} />
        {words.map((w, i) => {
          const a = at[i];
          const k = easeOut(prog(t, a - 8, a));
          const bump = t >= a && t < a + 6 ? 6 - (t - a) : 0;
          return (
            <g key={w} transform={`translate(${560 + i * 330} ${300 + bump * 3})`}>
              <Doc x={0} y={60} w={290} h={380} t={t} title={w} lines={6} stamp={t >= a ? 'OFFICIAL' : undefined} stampAt={a} stampColor={i % 2 ? RED : GOLD} />
              <g transform={`translate(145 ${-520 + 580 * k - (t > a + 10 ? (t - a - 10) * 14 : 0)})`} opacity={t > a + 40 ? 0 : 1}>
                <rect x={-50} y={-120} width={100} height={110} rx={10} fill="#5a3a2a" stroke={INK} strokeWidth={5} />
                <rect x={-80} y={-14} width={160} height={40} rx={6} fill="#3a2a20" stroke={INK} strokeWidth={5} />
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** overlapping interests: three circles slide together, then collide */
export const Venn: React.FC<{t: number; d: number; hit: number}> = ({t, d, hit}) => {
  const come = easeInOut(prog(t, 0, hit - 4));
  const c = clamp(prog(t, hit, hit + 6)) * (1 - clamp(prog(t, hit + 6, hit + 40)));
  const shake = c * 10 * Math.sin(t * 2.3);
  const R = 260;
  const pos: [number, number][] = [
    [960 - 160, 470],
    [960 + 160, 470],
    [960, 470 + 230],
  ];
  return (
    <AbsoluteFill style={{background: '#05060a'}}>
      <svg width={1920} height={1080}>
        <g transform={`translate(${shake} ${-shake * 0.6})`}>
          {LEADS.map((L, i) => {
            const [x, y] = pos[i];
            const dx = (x - 960) * (2.4 - 1.4 * come);
            const dy = (y - 560) * (2.4 - 1.4 * come);
            return (
              <g key={i}>
                <circle cx={960 + dx} cy={560 + dy} r={R} fill={L.c} opacity={0.22} stroke={L.c} strokeWidth={6} />
                <text x={960 + dx * 1.45} y={560 + dy * 1.45 + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={4} fill={L.c}>
                  {['HUANG', 'MUSK', 'TRUMP'][i]}
                </text>
              </g>
            );
          })}
          <circle cx={960} cy={560} r={90 + 80 * c} fill={RED} opacity={0.6 * c} style={{filter: `blur(${10 * c}px)`}} />
          {Array.from({length: 14}).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const L = 60 + 200 * c;
            return <line key={i} x1={960 + Math.cos(a) * 60} y1={560 + Math.sin(a) * 60} x2={960 + Math.cos(a) * L} y2={560 + Math.sin(a) * L} stroke="#fff" strokeWidth={4} opacity={c} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** sell everywhere: arcs from the US to many markets; the China arc in red */
export const SellEverywhere: React.FC<{t: number; d: number; china: number}> = ({t, d, china}) => {
  const us: [number, number] = [-121.9, 37.4];
  const dests: [number, number][] = [
    [139.7, 35.7],
    [127, 37.5],
    [103.8, 1.35],
    [151.2, -33.9],
    [121, 14.6],
    [-99.1, 19.4],
    [-46.6, -23.5],
    [-79.4, 43.7],
    [174.8, -36.8],
  ];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap
        t={t}
        style="night"
        center={[-165, 18]}
        zoom={1.3}
        regions={[{name: 'United States of America', color: NV, a: 0.6}, {name: 'China', color: RED, a: 0.6 * kk(t, china, china + 10)}]}
        arcs={[
          ...dests.map((p, i) => ({from: us, to: p, p: easeOut(prog(t, 4 + i * 4, 30 + i * 4)), color: NV, width: 3, lift: 0.1})),
          {from: us, to: [116.4, 39.9] as [number, number], p: easeOut(prog(t, china, china + 24)), color: RED, width: 6, lift: 0.14},
        ]}
        markers={dests.map((p, i) => ({lon: p[0], lat: p[1], color: NV, r: 6, at: 26 + i * 4}))}
        cityLights={0.5}
        borders={0.5}
        detail="110m"
      />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={100} text="HUANG: SELL EVERYWHERE" color={NV} k={kk(t, 6, 18)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** security hawks: officials at a dais, a red slash across the China arrow */
export const Hawks: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.08, y: 20}), t, 0.3, 0, 93);
  const slash = easeOut(prog(t, 16, 30));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#2a2018" />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-300 + i * 340} y={-300} width={20} height={1000} fill="#3a2c20" />
        ))}
        <rect x={660} y={80} width={600} height={340} rx={10} fill="#0a1220" stroke="#4a3a2a" strokeWidth={8} />
        <path d="M 760 250 L 1100 250" stroke={NV} strokeWidth={14} />
        <path d="M 1080 220 L 1140 250 L 1080 280 Z" fill={NV} />
        <text x={760} y={210} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#9aa8b8" letterSpacing={4}>
          CHIPS
        </text>
        <text x={1160} y={262} fontFamily={FONT} fontWeight={900} fontSize={30} fill={RED} letterSpacing={4}>
          CN
        </text>
        <line x1={860} y1={360} x2={860 + 220 * slash} y2={360 - 220 * slash} stroke={RED} strokeWidth={22} strokeLinecap="round" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2, 3].map((i) => {
          const p = AP.sitListen(t, i * 3, 0.1 * (i - 1.5));
          if (i === 1) reachTo(p, [0.3, 0.95], kk(t, 10, 20), 'R');
          EXPR.focus(p.face, 0.5);
          return <Lead key={i} id={`hk${i}`} pose={p} outfit={STAFF[i]} x={420 + i * 360} y={840} s={360} t={t} />;
        })}
        <rect x={180} y={700} width={1560} height={260} fill="#5a3a24" stroke={INK} strokeWidth={8} />
        <rect x={180} y={700} width={1560} height={30} fill="#7a5034" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={360 + i * 360} y={760} width={120} height={36} rx={4} fill="#f2ead0" stroke={INK} strokeWidth={3} />
        ))}
        <Pill x={960} y={1000} text="SECURITY HAWKS: FEWER CHIPS TO CHINA" color={RED} k={kk(t, 6, 18)} size={28} dark />
      </SvgLayer>
    </Stage>
  );
};

/** Musk competes with Nvidia's biggest customers while depending on Nvidia: green crates feed all halls */
export const Depends: React.FC<{t: number; d: number; dep: number}> = ({t, d, dep}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.08, y: 20});
  const halls: [number, string, string][] = [
    [380, 'RIVAL LAB', '#8a96a6'],
    [960, 'xAI', BLUE],
    [1540, 'RIVAL LAB', '#8a96a6'],
  ];
  const hot = kk(t, dep, dep + 12);
  return (
    <Stage cam={cam} background="#05070c">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#06080e" />
        <g transform="translate(960 150)">
          <rect x={-200} y={-70} width={400} height={130} rx={14} fill="#0a1a0e" stroke={NV} strokeWidth={6} />
          <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={10} fill={NV}>
            NVIDIA
          </text>
        </g>
        {halls.map(([x, name, c], i) => {
          const isX = i === 1;
          return (
            <g key={i}>
              <path d={`M 960 220 Q ${(960 + x) / 2} 300 ${x} 520`} stroke={NV} strokeWidth={isX ? 6 + 10 * hot : 6} strokeOpacity={isX ? 0.4 + 0.6 * hot : 0.4} fill="none" strokeDasharray="16 12" strokeDashoffset={-t * 3} />
              {Array.from({length: 3}).map((_, j) => {
                const u = (t * 0.012 + j / 3 + i * 0.1) % 1;
                const bx = 960 + (x - 960) * u;
                const by = 220 + (520 - 220) * u - Math.sin(u * Math.PI) * 40;
                return <Crate key={j} x={bx} y={by} s={0.28} label="" color="#7ac85a" />;
              })}
              <rect x={x - 220} y={560} width={440} height={300} rx={12} fill={mixColor('#0c1018', c, 0.15)} stroke={c} strokeWidth={6} />
              {Array.from({length: 4}).map((_, j) => (
                <rect key={j} x={x - 190 + j * 100} y={600} width={80} height={220} rx={6} fill="#10141c" stroke={c} strokeOpacity={0.5} strokeWidth={3} />
              ))}
              <text x={x} y={920} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={6} fill={c}>
                {name}
              </text>
            </g>
          );
        })}
        {[670, 1250].map((x, i) => (
          <g key={x} opacity={kk(t, 10 + i * 6, 22 + i * 6) * (0.6 + 0.4 * Math.sin(t * 0.5 + i))}>
            <path d={`M ${x - 30} 640 L ${x + 10} 690 L ${x - 14} 700 L ${x + 30} 760`} stroke={GOLD} strokeWidth={8} fill="none" />
          </g>
        ))}
        <Pill x={960} y={1010} text="COMPETITOR AND CUSTOMER" color={BLUE} k={kk(t, dep, dep + 12)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** critics: a magnifier sweeps over three small figures on a map table */
export const Critics: React.FC<{t: number; d: number}> = ({t, d}) => {
  const u = easeInOut(prog(t, 0, d));
  const mx = 500 + 920 * u;
  const my = 560 + Math.sin(u * Math.PI * 2) * 40;
  return (
    <AbsoluteFill style={{background: '#1a140e'}}>
      <svg width={1920} height={1080}>
        <defs>
          <clipPath id="lensC">
            <circle cx={mx} cy={my} r={200} />
          </clipPath>
        </defs>
        <rect x={120} y={260} width={1680} height={560} rx={20} fill="#2a2016" stroke="#4a3a28" strokeWidth={8} />
        {LEADS.map((L, i) => (
          <Lead key={i} id={`crS${i}`} pose={AP.stand(t, i * 2, 0.2)} outfit={L.o} x={560 + i * 400} y={760} s={360} t={t} rim={L.c} />
        ))}
        <g clipPath="url(#lensC)">
          <rect x={0} y={0} width={1920} height={1080} fill="#2a2016" />
          <g transform={`translate(${mx} ${my}) scale(1.5) translate(${-mx} ${-my})`}>
            {LEADS.map((L, i) => (
              <Lead key={i} id={`crB${i}`} pose={AP.stand(t, i * 2, 0.2)} outfit={L.o} x={560 + i * 400} y={760} s={360} t={t} rim={L.c} />
            ))}
          </g>
        </g>
        <circle cx={mx} cy={my} r={200} fill="none" stroke="#c8ccd4" strokeWidth={22} />
        <circle cx={mx} cy={my} r={200} fill="#ffffff" opacity={0.06} />
        <line x1={mx + 140} y1={my + 140} x2={mx + 300} y2={my + 300} stroke="#5a3a24" strokeWidth={40} strokeLinecap="round" />
        <Pill x={960} y={140} text="CRITICS" color={RED} k={kk(t, 4, 16)} size={36} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** supporters: speed and scale, a time-lapse of racks lighting, rockets, robots */
export const SpeedScale: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.2}), t, 0.4, 0, 95);
  const fill = easeInOut(prog(t, 0, d * 0.8));
  return (
    <Stage cam={cam} background="#04080c">
      <SvgLayer depth={0.6}>
        <DataHall t={t * 3} color={BLUE} fill={fill} rows={9} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 24}).map((_, i) => {
          const y = (i * 53) % 1080;
          const x = ((i * 337 - t * 40) % 2400 + 2400) % 2400 - 240;
          return <rect key={i} x={x} y={y} width={240} height={3} fill="#ffffff" opacity={0.2} />;
        })}
        <Rocket t={t} x={1640} y={980 - 400 * easeOut(prog(t, 20, d))} s={0.5} launch={1} />
        <Humanoid t={t} x={300} y={1000} s={0.9} walk={1} />
        <USFlag t={t} x={760} y={70} w={400} pole={0} />
        <Pill x={960} y={360} text="SUPPORTERS" color={GOLD} k={kk(t, 4, 16)} size={36} dark />
      </SvgLayer>
    </Stage>
  );
};

export const ch5Shots = (): Shot[] => {
  const stackAt = STACK.map((b) => fAt('b3', b.word) - 4);
  const stampAt = ['export', 'tariffs', 'contracts', 'regulation'].map((w) => fAt('b4', w) + 4);
  return [
    {at: fAt('b1') - 8, tr: 'dip', amb: 'wind', hits: [[0, 'whoosh'], [10, 'riser']], render: (t, d) => <Plateaus t={t} d={d} />},
    {at: fAt('b2'), tr: 'whip', amb: 'servers', hits: [[0, 'impact']], render: (t, d) => <ChipTower t={t} d={d} />},
    {at: fAt('b2', 'nvidia'), tr: 'cut', amb: 'servers', render: (t, d) => <MostChips t={t} d={d} />},
    {at: fAt('b2', 'though'), tr: 'whipL', amb: 'lab', hits: [[10, 'ping'], [26, 'ping'], [42, 'ping']], render: (t, d) => <OwnChips t={t} d={d} />},
    {at: fAt('b3'), tr: 'whip', amb: 'wind', hits: stackAt.map((a) => [a - fAt('b3') + 8, 'thud'] as [number, string]), render: (t, d) => <Stack t={t} d={d} at={stackAt.map((a) => a - fAt('b3'))} />},
    {at: fAt('b3', 'that'), tr: 'cut', amb: 'ai', render: (t, d) => <FeedsBot t={t} d={d} />},
    {at: fAt('b4'), tr: 'whip', amb: 'room', hits: stampAt.map((a) => [a - fAt('b4'), 'stamp'] as [number, string]), render: (t, d) => <Stamps t={t} d={d} at={stampAt.map((a) => a - fAt('b4'))} />},
    {at: fAt('b5'), tr: 'dip', amb: 'tension', hits: [[fAt('b5', 'collide') - fAt('b5'), 'impact']], render: (t, d) => <Venn t={t} d={d} hit={fAt('b5', 'collide') - fAt('b5')} />},
    {at: fAt('b6'), tr: 'zoom', amb: 'map', render: (t, d) => <SellEverywhere t={t} d={d} china={fAt('b6', 'including') - fAt('b6')} />},
    {at: fAt('b6', 'security'), tr: 'whip', amb: 'meeting', hits: [[16, 'slam']], render: (t, d) => <Hawks t={t} d={d} />},
    {at: fAt('b6', 'and'), tr: 'whipL', amb: 'servers', render: (t, d) => <Depends t={t} d={d} dep={fAt('b6', 'depending') - fAt('b6', 'and')} />},
    {at: fAt('b7'), tr: 'dip', amb: 'tension', render: (t, d) => <Critics t={t} d={d} />},
    {at: fAt('b8'), tr: 'whip', amb: 'servers', hits: [[0, 'riser']], render: (t, d) => <SpeedScale t={t} d={d} />},
  ];
};

