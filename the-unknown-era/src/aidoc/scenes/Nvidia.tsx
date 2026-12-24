/**
 * CHAPTER 1 — Jensen Huang and Nvidia (0:38 – 1:52). Taiwan to America; the diner; video games; the GPU;
 * CUDA; AlexNet; the AI boom and the $5 trillion mark; November 2026: resignation, reinstatement and the
 * investigations that continue. Only reported facts are shown; no motives or private scenes are invented.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {ChapterTag, Glow, Motes} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap, useProjection} from '../../ww3doc/components/WorldMap';
import {geoInterpolate} from 'd3-geo';
import {clamp, easeIn, easeInOut, easeOut, prog, rng} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {AP, COOK, ENGINEER, JENSEN, JENSEN_1993, P, STAFF, TRUMP, heldChip, talking} from '../cast';
import {CoresCompare, DataHall, GpuCard, NeuralNet} from '../components/Chips';
import {CalendarFlip, Counter, Doc, FONT, GOLD, NV, Pill, StockChart, Ticker} from '../components/Kit';
import {Boardroom, Chair, DinerBooth, DinerExterior, DishSink, KeynoteStage, Lectern, RetroPC, Table, USFlag} from '../components/Sets';
import {Airliner} from '../components/Vehicles';
import {fAt} from '../lib/time';
import {Lead, kk} from './common';

const TW: [number, number] = [121, 23.7];

/** Taiwan glows on a night map */
export const TaiwanMap: React.FC<{t: number; d: number}> = ({t, d}) => {
  const zoom = 7 - 2.2 * easeInOut(t / d);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[118, 24]} zoom={zoom} regions={[{name: 'Taiwan', color: NV, a: kk(t, 10, 30)}]} markers={[{lon: 121.5, lat: 25, color: NV, r: 10, at: 20, ring: true}]} cityLights={0.6} borders={0.7} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={1240} y={420} text="TAIWAN · 1963" color={NV} k={kk(t, 50, 64)} size={34} dark />
      </svg>
      <ChapterTag num={1} title="Jensen Huang & Nvidia" t={t} d={Math.min(d, 140)} />
    </AbsoluteFill>
  );
};

/** across the Pacific to America */
export const Pacific: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 0, d - 6));
  const center: [number, number] = [-178, 32];
  const proj = useProjection(center, 1.9);
  const to: [number, number] = [-118, 34];
  const a0 = proj(TW);
  const a1 = proj(to);
  const q = proj(geoInterpolate(TW, to)(p));
  const dist = a0 && a1 ? Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) : 0;
  const plane = q ? [q[0], q[1] - Math.sin(p * Math.PI) * dist * 0.3] : [0, 0];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={center} zoom={1.9} arcs={[{from: TW, to, p, color: NV, width: 5, lift: 0.3}]} markers={[{lon: TW[0], lat: TW[1], color: NV, r: 8}, {lon: to[0], lat: to[1], color: GOLD, r: 8, at: d - 20, ring: true}]} regions={[{name: 'Taiwan', color: NV, a: 0.8}, {name: 'United States of America', color: GOLD, a: 0.6 * kk(t, d - 30, d)}]} cityLights={0.6} borders={0.6} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {p > 0.02 && p < 0.98 ? <Airliner x={plane[0]} y={plane[1] - 30} s={0.32} t={t} /> : null}
        <Pill x={960} y={140} text="TO AMERICA" color={GOLD} k={kk(t, 6, 18)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** a teenager washing dishes, plates stacking up */
export const Dishes: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 0}, {z: 1.12, x: -60}), t, 0.4, 0, 21);
  const p = AP.stand(t, 3, 0.55, [0.6, 0.7]);
  const scrub = Math.sin(t * 0.5) * 0.04;
  reachTo(p, [0.32 + scrub, 0.45], 1, 'R');
  reachTo(p, [0.26 - scrub, 0.44], 1, 'L');
  EXPR.focus(p.face, 0.4);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <g transform="translate(0 175)">
          <DishSink t={t} plates={3 + t / 14} />
        </g>
        <rect x={-400} y={-300} width={2720} height={175} fill="#cfd8d4" />
        <Lead id="teen" pose={p} outfit={COOK} x={760} y={1060} s={560} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** the diner at night, San Jose */
export const Diner: React.FC<{t: number; d: number; sj: number}> = ({t, d, sj}) => {
  const cam = camMove(t / d, {z: 1.0, y: 20}, {z: 1.15, x: 60, y: 40});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <DinerExterior t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Pill x={960} y={180} text="SAN JOSE, CALIFORNIA" color={GOLD} k={kk(t, sj, sj + 12)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** three engineers in a booth: one sketches on a napkin */
export const Booth: React.FC<{t: number; d: number; plan: number}> = ({t, d, plan}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.18, y: 60}), t, 0.3, 0, 23);
  const a = P.seatedLook(t, 1, 0.4);
  talking(a, t, 1);
  reachTo(a, [0.32, 0.5 + 0.03 * Math.sin(t * 0.1)], 1, 'R');
  a.face.look = [0.6, 0.3];
  const b = P.seatedLook(t, 4, -0.4);
  const c = P.seatedLook(t, 7, -0.6);
  EXPR.smile(b.face, kk(t, plan + 10, plan + 30));
  EXPR.smile(c.face, kk(t, plan + 16, plan + 36));
  b.face.look = [-0.6, 0.4];
  c.face.look = [-0.7, 0.4];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <DinerBooth t={t} sketch={prog(t, plan - 10, plan + 30)}>
          <Lead id="bA" pose={a} outfit={JENSEN_1993} x={560} y={985} s={620} t={t} />
          <Lead id="bB" pose={b} outfit={ENGINEER[1]} x={1270} y={985} s={600} t={t} facing={-1} />
          <Lead id="bC" pose={c} outfit={ENGINEER[2]} x={1560} y={985} s={580} t={t} facing={-1} />
        </DinerBooth>
      </SvgLayer>
    </Stage>
  );
};

/** a kid plays a 3D game on a 1990s PC */
export const Gamer: React.FC<{t: number; d: number}> = ({t, d}) => {
  const z = 1 + 0.5 * easeIn(t / d);
  const p = P.seatedLook(t, 2, 0.7);
  p.face.look = [0.9, -0.1];
  EXPR.smile(p.face, 0.8);
  reachTo(p, [0.32, 0.45 + 0.02 * Math.sin(t * 0.8)], 1, 'R');
  return (
    <AbsoluteFill style={{background: '#1a1420', transform: `scale(${z})`, transformOrigin: '62% 42%'}}>
      <svg width={1920} height={1080}>
        <rect width={1920} height={1080} fill="#2a2030" />
        <rect y={760} width={1920} height={320} fill="#4a3a2a" />
        <RetroPC t={t} x={1200} y={460} s={1} />
        <ellipse cx={1200} cy={420} rx={500} ry={300} fill="#ff4ad8" opacity={0.06 + 0.03 * Math.sin(t * 0.4)} />
        <Lead id="kid" pose={p} outfit={{body: '#e0583c', bodyShade: '#bb4429', sleeve: true, shoes: '#2b2222', hair: '#3a2a22'}} x={560} y={1060} s={460} t={t} />
      </svg>
    </AbsoluteFill>
  );
};

/** the graphics card floats in, lifts apart to reveal its chip */
export const CardReveal: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 0.9, y: 40}, {z: 1.15, y: -20});
  const ex = kk(t, d * 0.45, d * 0.8);
  return (
    <Stage cam={cam} background="#020604">
      <SvgLayer depth={0.3}>
        <Motes t={t} n={60} color={NV} opacity={0.4} />
        <Glow x={960} y={560} r={700} color={NV} opacity={0.18} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(0 ${(1 - kk(t, 0, 24)) * 300}) rotate(${-6 + 6 * kk(t, 0, 40)} 960 560)`}>
          <GpuCard t={t} x={960} y={620} s={1.9} explode={ex} />
        </g>
        <Pill x={960} y={180} text="1999" color={NV} k={kk(t, 4, 16)} size={44} dark />
      </SvgLayer>
    </Stage>
  );
};

/** CPU vs GPU cores */
export const Cores: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#04070a', transform: `scale(${1.08 - 0.08 * easeOut(t / d)})`}}>
    <svg width={1920} height={1080}>
      <CoresCompare t={t} k={kk(t, 20, 40)} />
    </svg>
  </AbsoluteFill>
);

/** CUDA: code typed on a monitor, an engineer at the keyboard */
export const Code: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, x: 40}), t, 0.3, 0, 27);
  const p = P.typing(t, 3, 0.6, 1.2);
  return (
    <Stage cam={cam} background="#05080c">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#070b10" />
        <rect x={720} y={140} width={980} height={580} rx={14} fill="#0a1410" stroke="#3a4a40" strokeWidth={10} />
        {Array.from({length: 14}).map((_, i) => {
          const w = 200 + ((i * 137) % 600);
          const vis = clamp(t / 4 - i);
          return <rect key={i} x={770 + (i % 4 === 0 ? 0 : 50)} y={180 + i * 36} width={w * vis} height={16} rx={4} fill={i % 4 === 0 ? NV : i % 3 ? '#9ab8c8' : GOLD} opacity={0.85} />;
        })}
        <rect x={1180} y={760} width={40} height={60} fill="#3a4a40" />
        <rect x={640} y={820} width={1180} height={40} fill="#22302a" stroke={INK} strokeWidth={5} />
        <Lead id="code" pose={p} outfit={ENGINEER[0]} x={740} y={1060} s={480} t={t} rim={NV} />
      </SvgLayer>
    </Stage>
  );
};

/** scientists watch simulations: weather, molecules, a galaxy */
export const Science: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.12, x: -80}, {z: 1.0, x: 60});
  const r = rng(3);
  return (
    <Stage cam={cam} background="#04060a">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#06090e" />
        {[0, 1, 2].map((i) => {
          const x = 140 + i * 580;
          return (
            <g key={i}>
              <rect x={x} y={120} width={520} height={380} rx={10} fill="#03070c" stroke="#2a3a4a" strokeWidth={8} />
              <clipPath id={`sci${i}`}>
                <rect x={x + 6} y={126} width={508} height={368} />
              </clipPath>
              <g clipPath={`url(#sci${i})`}>
                {i === 0
                  ? Array.from({length: 7}).map((_, k) => <circle key={k} cx={x + 260} cy={310} r={30 + k * 28} fill="none" stroke={k % 2 ? '#5ab8ff' : '#ffffff'} strokeOpacity={0.6} strokeWidth={10} strokeDasharray={`${60 + k * 30} ${30 + k * 10}`} transform={`rotate(${t * (2 + k * 0.6)} ${x + 260} 310)`} />)
                  : null}
                {i === 1 ? (
                  <g transform={`translate(${x + 260} 310) rotate(${t * 1.2})`}>
                    {Array.from({length: 9}).map((_, k) => {
                      const a = (k / 9) * Math.PI * 2;
                      const rr = 60 + (k % 3) * 50;
                      return (
                        <g key={k}>
                          <line x1={0} y1={0} x2={Math.cos(a) * rr} y2={Math.sin(a) * rr} stroke="#c8d8e8" strokeWidth={8} />
                          <circle cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r={22} fill={['#ff5a4a', '#5ab8ff', '#ffffff'][k % 3]} stroke={INK} strokeWidth={4} />
                        </g>
                      );
                    })}
                    <circle r={34} fill={NV} stroke={INK} strokeWidth={4} />
                  </g>
                ) : null}
                {i === 2
                  ? Array.from({length: 160}).map((_, k) => {
                      const a = r() * Math.PI * 4 + t * 0.01;
                      const rr = r() * 170;
                      const arm = a + rr * 0.02;
                      return <circle key={k} cx={x + 260 + Math.cos(arm) * rr} cy={310 + Math.sin(arm) * rr * 0.55} r={1.5 + r() * 2.5} fill={k % 4 ? '#e8e0ff' : '#ffd27a'} opacity={0.8} />;
                    })
                  : null}
              </g>
            </g>
          );
        })}
        {[400, 980, 1540].map((x, i) => (
          <Lead key={i} id={`sc${i}`} pose={(() => { const p = AP.stand(t, i * 3, 0.4); p.face.back = true; return p; })()} outfit={i === 1 ? ENGINEER[1] : {body: '#f4f6f8', bodyShade: '#cfd6dc', sleeve: true, pockets: true, shoes: '#2b2222', hair: ['#3a2a22', '#1a1a1a', '#9a9a9a'][i]}} x={x} y={1120} s={520} t={t} tint="#04060a" amount={0.3} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** AlexNet: two gaming cards power a neural network */
export const AlexNet: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, y: 60}, {z: 1.08, y: -20});
  return (
    <Stage cam={cam} background="#020604">
      <SvgLayer depth={0.4}>
        <Glow x={960} y={360} r={600} color={NV} opacity={0.15} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <NeuralNet t={t} x={420} y={80} w={1080} h={430} layers={[6, 9, 9, 9, 7, 4]} build={kk(t, 10, d * 0.7)} />
        <GpuCard t={t} x={620} y={850} s={0.85} glow={0.5 + 0.5 * Math.sin(t * 0.2)} />
        <GpuCard t={t} x={1300} y={850} s={0.85} glow={0.5 + 0.5 * Math.sin(t * 0.2 + 1)} />
        {[620, 1300].map((x) => (
          <path key={x} d={`M ${x} 780 C ${x} 650 960 650 960 520`} stroke={NV} strokeWidth={6} fill="none" strokeDasharray="14 12" strokeDashoffset={-t * 3} opacity={0.8} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** image contest: a grid of pictures recognised; one bar leaps ahead */
export const Contest: React.FC<{t: number; d: number}> = ({t, d}) => {
  const icons = ['cat', 'car', 'dog', 'boat', 'bird', 'cup', 'tree', 'plane'];
  const jump = kk(t, 10, 40);
  const bars = [0.42, 0.45, 0.47, 0.44];
  return (
    <AbsoluteFill style={{background: '#05080c', transform: `scale(${1 + 0.05 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        {icons.map((ic, i) => {
          const x = 120 + (i % 4) * 190;
          const y = 160 + Math.floor(i / 4) * 230;
          const ok = t > 14 + i * 4;
          return (
            <g key={ic}>
              <rect x={x} y={y} width={160} height={160} rx={12} fill="#141c26" stroke={ok ? NV : '#2a3a4a'} strokeWidth={6} />
              <IconGlyph kind={ic} x={x + 80} y={y + 80} />
              {ok ? <path d={`M ${x + 120} ${y + 140} l 14 14 l 26 -30`} stroke={NV} strokeWidth={10} fill="none" /> : null}
            </g>
          );
        })}
        <text x={1440} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} letterSpacing={6} fill="#9ab8c8">
          ACCURACY
        </text>
        {[...bars, 0.47 + 0.4 * jump].map((v, i) => {
          const me = i === 4;
          const h = v * 600;
          return <rect key={i} x={1000 + i * 180} y={900 - h} width={120} height={h} rx={10} fill={me ? NV : '#3a4a5a'} stroke={INK} strokeWidth={5} style={me ? {filter: `drop-shadow(0 0 20px ${NV})`} : undefined} />;
        })}
        <line x1={960} x2={1880} y1={900} y2={900} stroke="#8a9aa8" strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};

export const IconGlyph: React.FC<{kind: string; x: number; y: number}> = ({kind, x, y}) => {
  const c = '#dfe6ee';
  switch (kind) {
    case 'cat':
      return <path transform={`translate(${x} ${y})`} d="M -40 40 L -40 -20 L -30 -50 L -10 -25 L 10 -25 L 30 -50 L 40 -20 L 40 40 Z" fill={c} />;
    case 'car':
      return <path transform={`translate(${x} ${y})`} d="M -55 20 L -50 -5 L -25 -10 L -10 -30 L 25 -30 L 40 -10 L 55 -5 L 55 20 Z M -30 20 a 12 12 0 1 0 0.1 0 M 30 20 a 12 12 0 1 0 0.1 0" fill={c} />;
    case 'dog':
      return <path transform={`translate(${x} ${y})`} d="M -50 30 L -40 -10 L -50 -40 L -25 -30 L 25 -30 L 50 -40 L 40 -10 L 50 30 Z" fill={c} />;
    case 'boat':
      return <path transform={`translate(${x} ${y})`} d="M -55 10 L 55 10 L 35 40 L -35 40 Z M 0 10 L 0 -50 L 40 0 Z" fill={c} />;
    case 'bird':
      return <path transform={`translate(${x} ${y})`} d="M -50 0 Q -20 -40 0 0 Q 20 -40 50 0 Q 20 -15 0 10 Q -20 -15 -50 0 Z" fill={c} />;
    case 'cup':
      return <path transform={`translate(${x} ${y})`} d="M -35 -35 L 35 -35 L 28 40 L -28 40 Z M 35 -20 q 25 0 25 20 q 0 20 -27 20" fill={c} stroke={c} strokeWidth={4} />;
    case 'tree':
      return <path transform={`translate(${x} ${y})`} d="M 0 -55 L 40 10 L 15 10 L 15 45 L -15 45 L -15 10 L -40 10 Z" fill={c} />;
    default:
      return <path transform={`translate(${x} ${y})`} d="M -55 0 L 55 0 L 60 8 L -50 8 Z M -10 0 L -30 -35 L -15 -35 L 15 0 Z M -10 8 L -30 40 L -15 40 L 15 8 Z" fill={c} />;
  }
};

/** the AI boom: a long green data hall, chat bubbles flying */
export const Boom: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.35, y: -20}), t, 0.4, 0, 29);
  const r = rng(9);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <DataHall t={t} color={NV} />
      </SvgLayer>
      <SvgLayer depth={1.3}>
        {Array.from({length: 14}).map((_, i) => {
          const x = r() * 1920;
          const u = (t * 0.012 + r()) % 1;
          return (
            <g key={i} transform={`translate(${x} ${1000 - u * 1100}) scale(${0.6 + r() * 0.6})`} opacity={Math.sin(u * Math.PI)}>
              <rect x={-60} y={-34} width={120} height={68} rx={20} fill={i % 2 ? '#ffffff' : NV} opacity={0.85} />
              <path d="M -30 34 l -10 22 l 26 -22 Z" fill={i % 2 ? '#ffffff' : NV} opacity={0.85} />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={-24 + k * 24} cy={0} r={7} fill="#0a1410" />
              ))}
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** keynote: Jensen on stage holds up a chip; the screen shows the market value climbing to $5T */
export const Keynote: React.FC<{t: number; d: number; five: number}> = ({t, d, five}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 20}, {z: 1.12, y: -10}), t, 0.3, 0, 31);
  const vals = [0.04, 0.05, 0.06, 0.09, 0.14, 0.22, 0.3, 0.42, 0.55, 0.66, 0.8, 1.0];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <KeynoteStage
          t={t}
          cheer={kk(t, five, five + 10)}
          screen={
            <g>
              <StockChart t={t} x={340} y={140} w={1240} h={420} values={vals} p={kk(t, 6, five)} color={NV} />
              <Counter t={t} from={0.5} to={5} a={6} b={five} x={480} y={260} size={110} prefix="$" suffix="T" decimals={1} anchor="start" glow={NV} />
              <text x={480} y={310} fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing={6} fill="#9ad88a">
                MARKET VALUE
              </text>
            </g>
          }
        />
        <Lead id="kn" pose={AP.holdUp(t, kk(t, 10, 30), 4, 0.2)} outfit={JENSEN} x={960} y={790} s={300} t={t} rim={NV} heldR={heldChip()} />
      </SvgLayer>
    </Stage>
  );
};

/** night boardroom in the rain; Huang walks out of frame */
export const Leaving: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.1, x: 40}, {z: 1.0, x: -40}), t, 0.3, 0, 33);
  const walk = prog(t, d * 0.3, d);
  const p = walk > 0.01 ? AP.walk(t, 0.016, 2, 0.6) : AP.stand(t, 2, 0.6, [0.6, 0]);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Boardroom t={t}>
          <Table y={800} />
          {[360, 640, 1280, 1560].map((x, i) => (
            <Chair key={x} x={x} y={1000} s={0.55} />
          ))}
          <Chair x={960} y={1000} s={0.7} color="#1a1a20" />
          <Lead id="lv" pose={p} outfit={JENSEN} x={820 + walk * 1100} y={1020} s={480} t={t} tint="#0a0e18" amount={0.35} rim="#9ab8e8" />
        </Boardroom>
      </SvgLayer>
    </Stage>
  );
};

/** close on the empty chair */
export const EmptyChair: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.2, y: 30});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Boardroom t={t} rain={1.2}>
          <Chair x={960} y={1180} s={1.3} color="#1a1a20" spin={Math.max(0, 1 - t / 40) * 0.6 * Math.sin(t * 0.3)} />
          <Table y={980} w={1900} />
          <g transform="translate(960 950)">
            <rect x={-130} y={-40} width={260} height={56} rx={6} fill="#c8b07a" stroke={INK} strokeWidth={5} />
            <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={8} fill="#2a2216">
              CEO
            </text>
          </g>
        </Boardroom>
      </SvgLayer>
    </Stage>
  );
};

/** eleven days: November 12 → 23 */
export const ElevenDays: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#0a0e16'}}>
    <svg width={1920} height={1080}>
      <Glow x={960} y={520} r={600} color="#ff5a4a" opacity={0.08} />
      <CalendarFlip t={t} x={960} y={540} s={1.3 + 0.1 * (t / d)} month="NOV 2026" from={12} to={23} a={4} b={d - 6} />
    </svg>
  </AbsoluteFill>
);

/** a TV in the boardroom: the President at a lectern; news ticker (paraphrase of the reported event) */
export const TVUrges: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15}), t, 0.3, 0, 35);
  return (
    <Stage cam={cam} background="#06080c">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a0c12" />
        <rect x={300} y={110} width={1320} height={760} rx={16} fill="#0c0c10" stroke="#2a2a30" strokeWidth={14} />
        <clipPath id="tvu">
          <rect x={316} y={126} width={1288} height={728} />
        </clipPath>
        <g clipPath="url(#tvu)">
          <rect x={316} y={126} width={1288} height={728} fill="#1a2a5a" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={360 + i * 320} y={126} width={10} height={728} fill="#d8b04a" opacity={0.3} />
          ))}
          <USFlag t={t} x={360} y={200} w={200} pole={600} />
          <Lead id="tvt" pose={AP.lectern(t, 5, 0.6 + 0.4 * Math.sin(t * 0.05))} outfit={TRUMP} x={960} y={1150} s={680} t={t} />
          <Lectern x={960} y={1130} s={0.9} />
          <Ticker t={t} x={316} y={760} w={1288} text="PRESIDENT PUBLICLY URGES HUANG'S RETURN TO NVIDIA" />
        </g>
        <rect x={300} y={110} width={1320} height={760} rx={16} fill="#ffffff" opacity={0.04} />
      </SvgLayer>
    </Stage>
  );
};

/** the return: Huang walks back to the chair; the board applauds */
export const Return: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.15, y: 30}, {z: 1.0, y: 0});
  const k = kk(t, 0, d * 0.7);
  const p = k < 0.98 ? AP.walk(t, 0.016, 4, -0.6) : AP.stand(t, 4, 0.1, [0, 0]);
  EXPR.smile(p.face, 0.4);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Boardroom t={t} night={false} rain={0}>
          <Table y={800} />
          {[300, 560, 1360, 1620].map((x, i) => {
            const c = AP.stand(t, i * 5, i < 2 ? 0.6 : -0.6, [i < 2 ? 0.6 : -0.6, 0]);
            const clap = Math.abs(Math.sin(t * 0.5 + i));
            reachTo(c, [0.2, 0.55 + clap * 0.03], 1, 'R');
            reachTo(c, [0.08, 0.55 - clap * 0.03], 1, 'L');
            EXPR.smile(c.face, 0.5);
            return <Lead key={x} id={`bd${i}`} pose={c} outfit={STAFF[i]} x={x} y={1000} s={420} t={t} facing={i < 2 ? 1 : -1} />;
          })}
          <Chair x={960} y={1000} s={0.7} color="#1a1a20" />
          <Lead id="rt" pose={p} outfit={JENSEN} x={1900 - 940 * easeOut(k)} y={1030} s={470} t={t} facing={-1} />
        </Boardroom>
      </SvgLayer>
    </Stage>
  );
};

/** investigations continue: a magnifier sweeps over a case file */
export const Ongoing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const mx = 760 + Math.sin(t * 0.04) * 260;
  const my = 520 + Math.cos(t * 0.05) * 140;
  return (
    <AbsoluteFill style={{background: '#14100c', transform: `scale(${1.05 - 0.05 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <rect width={1920} height={1080} fill="#2a1e14" />
        <Doc x={320} y={140} w={560} h={760} t={t} title="CASE FILE" lines={12} rot={-6} />
        <Doc x={1000} y={160} w={560} h={760} t={t} title="INVESTIGATION" sub="STATUS" lines={10} rot={5} stamp="ONGOING" stampAt={24} stampColor="#e8a020" />
        <g transform={`translate(${mx} ${my})`}>
          <circle r={140} fill="#bfe6ff" opacity={0.12} stroke="#2a2a30" strokeWidth={22} />
          <rect x={90} y={90} width={60} height={220} rx={20} fill="#3a2a20" stroke={INK} strokeWidth={6} transform="rotate(-45 90 90)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const ch1Shots = (): Shot[] => [
  {at: fAt('j1') - 11, tr: 'dip', amb: 'map', hits: [[0, 'whoosh'], [20, 'ping']], render: (t, d) => <TaiwanMap t={t} d={d} />},
  {at: fAt('j1', 'moved'), tr: 'whip', amb: 'map', hits: [[0, 'jet']], render: (t, d) => <Pacific t={t} d={d} />},
  {at: fAt('j2'), tr: 'fade', amb: 'kitchen', render: (t, d) => <Dishes t={t} d={d} />},
  {at: fAt('j3'), tr: 'dip', amb: 'night', render: (t, d) => <Diner t={t} d={d} sj={fAt('j3', 'san') - fAt('j3')} />},
  {at: fAt('j3', 'he'), tr: 'cut', amb: 'diner', hits: [[fAt('j3', 'planned') - fAt('j3', 'he'), 'pen']], render: (t, d) => <Booth t={t} d={d} plan={fAt('j3', 'planned') - fAt('j3', 'he')} />},
  {at: fAt('j4'), tr: 'whip', amb: 'arcade', render: (t, d) => <Gamer t={t} d={d} />},
  {at: fAt('j5'), tr: 'flash', amb: 'hum', hits: [[0, 'impact']], render: (t, d) => <CardReveal t={t} d={d} />},
  {at: fAt('j5', 'a'), tr: 'zoom', amb: 'ai', render: (t, d) => <Cores t={t} d={d} />},
  {at: fAt('j6'), tr: 'whipL', amb: 'office', hits: [[0, 'typing']], render: (t, d) => <Code t={t} d={d} />},
  {at: fAt('j6', 'scientists'), tr: 'cut', amb: 'lab', render: (t, d) => <Science t={t} d={d} />},
  {at: fAt('j7'), tr: 'glitch', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <AlexNet t={t} d={d} />},
  {at: fAt('j7', 'crushed') - 4, tr: 'flash', amb: 'ai', hits: [[14, 'riser'], [40, 'impact']], render: (t, d) => <Contest t={t} d={d} />},
  {at: fAt('j9'), tr: 'zoom', amb: 'servers', hits: [[0, 'whoosh']], render: (t, d) => <Boom t={t} d={d} />},
  {at: fAt('j10'), tr: 'whip', amb: 'crowd', hits: [[fAt('j10', 'five') - fAt('j10'), 'cheer']], render: (t, d) => <Keynote t={t} d={d} five={fAt('j10', 'five') - fAt('j10') + 10} />},
  {at: fAt('j11'), tr: 'dip', amb: 'rain', hits: [[0, 'thunder']], render: (t, d) => <Leaving t={t} d={d} />},
  {at: fAt('j11', 'huang'), tr: 'cut', amb: 'rain', hits: [[0, 'impact']], render: (t, d) => <EmptyChair t={t} d={d} />},
  {at: fAt('j12'), tr: 'whip', amb: 'clock', hits: [[0, 'flip']], render: (t, d) => <ElevenDays t={t} d={d} />},
  {at: fAt('j12', 'after'), tr: 'glitch', amb: 'tv', render: (t, d) => <TVUrges t={t} d={d} />},
  {at: fAt('j12', 'the'), tr: 'whipL', amb: 'room', hits: [[20, 'applause']], render: (t, d) => <Return t={t} d={d} />},
  {at: fAt('j13'), tr: 'fade', amb: 'tension', hits: [[24, 'stamp']], render: (t, d) => <Ongoing t={t} d={d} />},
];

