/**
 * CHAPTER 5 — The Global AI Power Race (05:52 – 07:09).
 * Countries named in the narration are highlighted in one neutral colour on a map (a changing
 * landscape, not an accusation). No national flag is ever used as "proof" of military activity;
 * labs, satellites and facilities are generic and unlabelled.
 */
import React from 'react';
import {geoDistance, geoOrthographic} from 'd3-geo';
import {AbsoluteFill} from 'remotion';
import {EXPR} from '../../stickdoc/rig';
import {ANALYST, ANALYST2, ANALYST3, COMMANDER, DIPLOMAT_A, DIPLOMAT_B, P, Person, SCIENTIST, worried} from '../characters/cast';
import {GlyphRows, NodeGraph} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Motes, Scanlines} from '../components/FX';
import {Globe, GlobeLine, Stars} from '../components/Globe';
import {CITIES} from '../components/geo';
import {CommandRoom, ScreenSvg, analystsRow} from '../components/Interiors';
import {Clouds, Haze, Ridge, Sky, Skyline} from '../components/Nature';
import {INK, Jet, Robot, Satellite} from '../components/Props';
import {ServerHall} from '../components/Rooms';
import {Shot} from '../components/Shots';
import {HexGrid} from '../components/Tech';
import {WorldMap} from '../components/WorldMap';
import {clamp, easeIn, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

const TEAL = '#46e2ff';
const AMBER = '#ffb84a';

// ------------------------------------------------------------------ shots

const ManyNations: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const markers = CITIES.slice(0, 40).map(([lon, lat], i) => ({lon, lat, at: i === 0 ? 4 : 22 + i * 1.6, color: i === 0 ? AMBER : TEAL, r: i === 0 ? 12 : 8}));
  return (
    <AbsoluteFill style={{background: '#01060c'}}>
      <AbsoluteFill style={{transform: `scale(${1.25 - 0.2 * easeInOut(p)})`}}>
        <WorldMap t={t} style="digital" center={[10, 22]} zoom={1} markers={markers} cityLights={0.4} detail="110m" />
      </AbsoluteFill>
      <ChapterTag num={5} title="The Global AI Power Race" t={t} d={Math.min(d, 150)} />
    </AbsoluteFill>
  );
};

/** computing: a data centre being filled with racks, a technician walking the aisle */
const Computing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, y: -10}), t, 0.3, 0, 121);
  const tech = P.walk(t, 0.02, 3, 0.6);
  return (
    <Stage cam={cam}>
      <ServerHall t={t}>
        <Person id="tc" pose={tech} outfit={ANALYST3} x={700 + t * 2.4} y={900} s={300} t={t} light={{tint: TEAL, amount: 0.2, rim: TEAL, rimAmount: 0.6, side: -1}} />
      </ServerHall>
    </Stage>
  );
};

/** robotics lab: a quadruped walks on a treadmill under test while a scientist takes notes */
const RoboLab: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, x: 40}, {z: 1.15, x: -40}), t, 0.3, 0, 123);
  const sci = P.idle(t, 5, -0.5);
  EXPR.focus(sci.face, 0.5);
  sci.face.look = [-0.6, 0.2];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#d8dee6" />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a3a4e" opacity={0.75} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-300 + i * 340} y={80} width={260} height={420} fill="#3a4c62" stroke={INK} strokeWidth={4} />
        ))}
        {Array.from({length: 8}).map((_, i) => (
          <rect key={`l${i}`} x={-260 + i * 340} y={30} width={180} height={12} fill="#e8f4ff" opacity={0.8} />
        ))}
        <rect x={-600} y={700} width={W + 1200} height={600} fill="#3a4656" />
        {Array.from({length: 20}).map((_, i) => (
          <line key={`f${i}`} x1={-600 + i * 160} y1={700} x2={-1400 + i * 260} y2={1200} stroke="#2e3846" strokeWidth={3} />
        ))}
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {/* treadmill */}
        <rect x={560} y={810} width={760} height={60} rx={30} fill="#1a1e24" stroke={INK} strokeWidth={6} />
        {Array.from({length: 18}).map((_, i) => (
          <line key={i} x1={580 + ((i * 44 - t * 4) % 720 + 720) % 720} y1={816} x2={580 + ((i * 44 - t * 4) % 720 + 720) % 720} y2={864} stroke="#3a4048" strokeWidth={6} />
        ))}
        <Robot t={t} x={940} y={816} s={1.5} />
        {/* sensor arch */}
        <path d="M 600 810 L 600 420 L 1280 420 L 1280 810" fill="none" stroke="#c8d2de" strokeWidth={14} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={700 + i * 160} cy={430} r={10} fill={TEAL} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + i)} />
        ))}
        <path d={`M ${700 + 40 * Math.sin(t * 0.08)} 440 L 860 800 L 1020 800 Z`} fill={TEAL} opacity={0.08} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="rl" pose={sci} outfit={SCIENTIST} x={1560} y={1080} s={560} facing={-1} t={t} light={{tint: '#dfe8f4', amount: 0.15}} />
      </SvgLayer>
    </Stage>
  );
};

const SatOrbit: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={300} />
        <Globe t={t} cx={960} cy={1900} r={1300} lon={-30 + t * 0.05} lat={10} mood="day" sun={[-30, 20]} clouds={1} graticule={0} />
        <Satellite t={t} x={300 + 1300 * p} y={420 - 80 * p} s={1.2} rot={-6} />
        <Satellite t={t + 30} x={1500 - 500 * p} y={200} s={0.4} rot={14} />
        <path d={`M -100 ${560} Q 960 ${360} 2020 ${560}`} fill="none" stroke={TEAL} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="8 12" strokeDashoffset={-t * 2} />
      </svg>
    </AbsoluteFill>
  );
};

/** cyber operations floor: analysts watch a live network graph */
const CyberFloor: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, y: -60}, {z: 1.3, y: -80}), t, 0.4, 0, 125);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="future"
        rows={[analystsRow([260, 620, 1300, 1660], 41)]}
        fg={false}
        screen={(b) => (
          <g>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#02101a" />
            <NodeGraph x={b.x + 20} y={b.y + 20} w={b.w * 0.6} h={b.h - 40} t={t} n={30} p={easeOut(prog(t, 0, 30))} color={TEAL} hot={AMBER} seed={33} />
            <GlyphRows x={b.x + b.w * 0.66} y={b.y + 30} w={b.w * 0.3} h={b.h - 60} t={t} color={TEAL} rows={10} />
          </g>
        )}
      />
    </Stage>
  );
};

/** military research: a wireframe aircraft model scanned over a lab table */
const MilLab: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 30}, {z: 1.12, x: -30}), t, 0.3, 0, 127);
  const scan = (t * 6) % 700;
  const a = P.idle(t, 2, 0.4);
  a.face.look = [0.6, -0.3];
  const b = P.point(t, [-0.8, -0.3], 1, 6);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#060c14" />
        <HexGrid opacity={0.05} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <ellipse cx={960} cy={820} rx={520} ry={70} fill="#0b1626" stroke={TEAL} strokeWidth={4} />
        <ellipse cx={960} cy={820} rx={520} ry={70} fill={TEAL} opacity={0.08} />
        <path d="M 440 820 L 960 300 L 1480 820" fill={TEAL} opacity={0.05} />
        <g opacity={0.85}>
          <Jet t={0} x={960} y={560} s={2.3} silhouette="none" trail={0} burner={false} />
        </g>
        <g style={{mixBlendMode: 'screen'}}>
          <Jet t={0} x={960} y={560} s={2.3} silhouette="#0e2a3a" trail={0} burner={false} />
        </g>
        <rect x={420} y={250 + scan} width={1080} height={4} fill={TEAL} opacity={0.6} />
        <rect x={420} y={250 + scan - 60} width={1080} height={60} fill={TEAL} opacity={0.06} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="ml1" pose={a} outfit={SCIENTIST} x={260} y={1100} s={600} t={t} light={{tint: TEAL, amount: 0.25, rim: TEAL, rimAmount: 0.8, side: 1}} />
        <Person id="ml2" pose={b} outfit={COMMANDER} x={1680} y={1100} s={600} facing={-1} t={t} light={{tint: TEAL, amount: 0.25, rim: TEAL, rimAmount: 0.8, side: -1}} />
      </SvgLayer>
    </Stage>
  );
};

/** neutral highlight of the countries the narration names, then "other major powers" */
const POWERS3 = ['United States of America', 'China', 'Russia'];
const OTHERS = ['United Kingdom', 'France', 'Germany', 'India', 'Japan', 'South Korea', 'Canada', 'Australia', 'Brazil', 'Turkey'];
const PowersMap: React.FC<{t: number; d: number; cues: number[]; wide?: boolean}> = ({t, d, cues, wide}) => {
  const regions = wide
    ? [...POWERS3.map((name) => ({name, color: TEAL, a: 0.85})), ...OTHERS.map((name, i) => ({name, color: TEAL, a: 0.85 * easeOut(prog(t, 4 + i * 3, 14 + i * 3))}))]
    : POWERS3.map((name, i) => ({name, color: TEAL, a: easeOut(prog(t, cues[i], cues[i] + 10))}));
  // camera follows the highlights (narrow) or pulls out to the whole world (wide)
  const k1 = easeInOut(prog(t, cues[1] - 6, cues[1] + 14));
  const k2 = easeInOut(prog(t, cues[2] - 6, cues[2] + 14));
  const center: [number, number] = wide ? [20, 25] : [-100 + 205 * k1 + (-5) * k2, 40 + 0 * k1 + 15 * k2];
  const zoom = wide ? 1.25 - 0.25 * easeInOut(t / d) : 1.9 - 0.4 * k2;
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={center} zoom={zoom} regions={regions} cityLights={0.8} borders={0.6} detail="110m" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

/** two towers of chips race upward side by side */
const ChipTowers: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 80}, {z: 1.08, y: -60}), t, 0.3, 0, 129);
  const tower = (x: number, c: string, rate: number, seed: number) => {
    const n = Math.floor(4 + t * rate);
    return (
      <g>
        {Array.from({length: Math.min(n, 16)}).map((_, i) => {
          const drop = i === n - 1 ? easeOut(clamp(((t * rate) % 1) * 2)) : 1;
          return (
            <g key={i} transform={`translate(${x + noise(i, seed) * 8} ${900 - i * 52 - (1 - drop) * 120})`} opacity={drop}>
              <rect x={-110} y={-44} width={220} height={44} rx={6} fill={mixColor(c, '#000', 0.55)} stroke={c} strokeWidth={4} />
              {[-70, -35, 0, 35, 70].map((o) => (
                <rect key={o} x={o - 6} y={-50} width={12} height={8} fill={c} opacity={0.7} />
              ))}
              <rect x={-30} y={-32} width={60} height={20} fill={c} opacity={0.5} />
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="#070a12" />
        <Bokeh t={t} n={20} colors={[TEAL, AMBER]} opacity={0.15} size={90} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-600} y={900} width={W + 1200} height={600} fill="#10141c" />
        {tower(620, TEAL, 0.16, 1)}
        {tower(1300, AMBER, 0.17, 2)}
        <line x1={960} y1={-300} x2={960} y2={900} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={3} strokeDasharray="12 14" />
      </SvgLayer>
    </Stage>
  );
};

/** information + influence: broadcast towers pulse signals over many cities */
const Influence: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, x: -40}), t, 0.3, 0, 131);
  const r = rng(51);
  const cities = Array.from({length: 9}).map(() => ({x: 120 + r() * 1680, y: 520 + r() * 420}));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#0a0f1c" />
        <Stars t={t} n={120} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <rect x={-600} y={500} width={W + 1200} height={800} fill="#121a2a" />
        {cities.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y})`}>
            {Array.from({length: 5}).map((_, j) => (
              <g key={j}>
                <rect x={-60 + j * 26} y={-40 - ((i + j) % 3) * 28} width={22} height={40 + ((i + j) % 3) * 28} fill="#2a3c5a" stroke={INK} strokeWidth={2} />
                <rect x={-55 + j * 26} y={-32 - ((i + j) % 3) * 28} width={5} height={6} fill="#ffd98a" opacity={0.8} />
                <rect x={-47 + j * 26} y={-20 - ((i + j) % 3) * 14} width={5} height={6} fill="#ffd98a" opacity={0.6} />
              </g>
            ))}
            <circle cx={0} cy={-20} r={60} fill={i % 2 ? TEAL : AMBER} opacity={0.08 + 0.08 * Math.sin(t * 0.1 + i)} />
          </g>
        ))}
        {[460, 1460].map((x, i) => {
          const c = i ? AMBER : TEAL;
          return (
            <g key={i}>
              <path d={`M ${x - 40} 560 L ${x} 180 L ${x + 40} 560 Z`} fill="none" stroke="#8a96a8" strokeWidth={6} />
              <path d={`M ${x - 26} 440 L ${x + 26} 440 M ${x - 16} 320 L ${x + 16} 320`} stroke="#8a96a8" strokeWidth={5} />
              <circle cx={x} cy={180} r={12} fill={c} />
              {Array.from({length: 4}).map((_, j) => {
                const ph = ((t * 0.012 + j * 0.25 + i * 0.12) % 1);
                return <ellipse key={j} cx={x} cy={180 + ph * 200} rx={80 + ph * 900} ry={30 + ph * 300} fill="none" stroke={c} strokeWidth={3} opacity={(1 - ph) * 0.6} />;
              })}
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** security + strategic advantage: a shielded city, a lookout on the high ground */
const HighGround: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: -30}, {z: 1.12, x: 50}), t, 0.3, 0, 133);
  const look = P.idle(t, 7, -0.3);
  look.face.back = true;
  const shield = easeOut(prog(t, 6, 30));
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1500} sunY={500} id="hg" />
      <SvgLayer depth={0.3}>
        <Clouds t={t} seed={7} n={6} y0={80} y1={300} color="#8a6a8a" shade="#6a4a6a" opacity={0.5} />
        <Ridge seed={31} base={700} amp={120} color="#4a3a5a" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.55}>
        <Skyline seed={14} base={820} hMin={60} hMax={220} color="#2e2440" lit={0.6} t={t} />
        <path d={`M 360 820 A 600 520 0 0 1 1560 820`} fill={TEAL} opacity={0.12 * shield} />
        <path d={`M 360 820 A 600 520 0 0 1 1560 820`} fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray={`${1800 * shield} 2000`} opacity={0.8} />
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={`M ${460 + i * 200} 820 Q ${560 + i * 200} ${420 + (i % 2) * 40} ${660 + i * 200} 820`} fill="none" stroke={TEAL} strokeOpacity={0.15 * shield} strokeWidth={2} />
        ))}
        <rect x={-600} y={820} width={W + 1200} height={500} fill="#1e1828" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 760 C -100 720 200 700 420 800 C 520 860 560 960 600 ${H + 100} Z`} fill="#120e18" />
        <Person id="hg" pose={look} outfit={COMMANDER} x={140} y={760} s={300} t={t} light={{tint: '#2a2040', amount: 0.6, rim: '#ffb07a', rimAmount: 0.8, side: 1}} shadow={0} />
        <Haze y={980} color="#ff9a6a" h={140} opacity={0.15} />
      </SvgLayer>
    </Stage>
  );
};

/** imagine a digital globe → research centres light up → networks → satellites */
const DigitalGlobe: React.FC<{t: number; d: number; phase: 'globe' | 'net' | 'sats'; lightAt?: number}> = ({t, d, phase, lightAt = 0}) => {
  const p = t / d;
  const lon = phase === 'globe' ? 20 + t * 0.15 : phase === 'net' ? 80 + t * 0.2 : -150 + t * 0.15;
  const pts = CITIES.slice(0, 44).map(([lo, la], i) => ({lon: lo, lat: la, k: phase === 'globe' ? easeOut(prog(t, lightAt + i * 0.9, lightAt + i * 0.9 + 10)) : 1, color: i % 3 ? TEAL : AMBER, ring: i % 4 === 0}));
  const lines: GlobeLine[] =
    phase === 'globe'
      ? []
      : CITIES.slice(0, 32).map((c, i) => ({from: c, to: CITIES[(i * 11 + 7) % 32], p: phase === 'net' ? easeOut(prog(t, i * 1.2, i * 1.2 + 24)) : 1, color: i % 3 ? TEAL : AMBER, width: 2}));
  const r = phase === 'sats' ? 620 : 400 + 40 * p;
  const cy = phase === 'sats' ? 760 : 540;
  const proj = geoOrthographic().scale(r * 1.25).translate([960, cy]).rotate([-lon, -10]).clipAngle(90);
  const orbits = [0, 1, 2, 3, 4].map((i) => {
    const olon = lon - 40 + ((t * (0.5 + i * 0.12) + i * 60) % 120);
    const olat = -30 + i * 14;
    const q = geoDistance([olon, olat], [lon, 10]) < Math.PI / 2 - 0.05 ? proj([olon, olat]) : null;
    return q;
  });
  return (
    <AbsoluteFill style={{background: '#01040a', opacity: phase === 'globe' ? easeOut(prog(t, 0, 20)) : 1}}>
      <svg width={W} height={H}>
        <Stars t={t} n={260} />
        <Globe t={t} cx={960} cy={cy} r={r} lon={lon} lat={10} mood="digital" lines={lines} points={pts} cityLights={0.3} graticule={0.5} />
        {phase === 'sats'
          ? orbits.map((q, i) =>
              q ? (
                <g key={i}>
                  <Satellite t={t + i * 20} x={q[0]} y={q[1]} s={0.42} rot={-10 + i * 6} />
                </g>
              ) : null,
            )
          : null}
        {phase === 'sats' ? <ellipse cx={960} cy={cy} rx={r * 1.25} ry={r * 0.35} fill="none" stroke={TEAL} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="10 14" strokeDashoffset={-t * 3} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** facilities expand: an isometric campus grows building by building */
const Facilities: React.FC<{t: number; d: number}> = ({t, d}) => {
  const r = rng(63);
  const blocks = Array.from({length: 22}).map((_, i) => ({gx: Math.floor(i % 6), gy: Math.floor(i / 6), h: 40 + r() * 120, at: 4 + i * 2.6}));
  const iso = (gx: number, gy: number): [number, number] => [840 + (gx - gy) * 120, 330 + (gx + gy) * 66];
  return (
    <AbsoluteFill style={{background: '#06101a'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + 0.12 * (t / d)}) translateY(${-20 * (t / d)}px)`}}>
        <svg width={W} height={H}>
          <HexGrid opacity={0.06} />
          {[...blocks].sort((a, b) => a.gx + a.gy - (b.gx + b.gy)).map((b, i) => {
            const k = easeOut(prog(t, b.at, b.at + 12));
            if (k <= 0) return null;
            const [x, y] = iso(b.gx, b.gy);
            const h = b.h * k;
            const top = `M ${x} ${y - 66 - h} L ${x + 120} ${y - h} L ${x} ${y + 66 - h} L ${x - 120} ${y - h} Z`;
            return (
              <g key={i}>
                <path d={`M ${x - 120} ${y} L ${x} ${y + 66} L ${x} ${y + 66 - h} L ${x - 120} ${y - h} Z`} fill="#16324a" stroke={TEAL} strokeWidth={2} />
                <path d={`M ${x + 120} ${y} L ${x} ${y + 66} L ${x} ${y + 66 - h} L ${x + 120} ${y - h} Z`} fill="#0e2436" stroke={TEAL} strokeWidth={2} />
                <path d={top} fill="#1e4a6a" stroke={TEAL} strokeWidth={2} />
                {Array.from({length: Math.floor(h / 26)}).map((_, j) => (
                  <line key={j} x1={x - 100} y1={y - 14 - j * 26 + 11} x2={x - 20} y2={y + 30 - j * 26 + 11} stroke={AMBER} strokeOpacity={0.5} strokeWidth={4} strokeDasharray="10 8" />
                ))}
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** split screen: each side studies the other */
const Watching: React.FC<{t: number; d: number}> = ({t, d}) => {
  const side = (left: boolean) => {
    const c = left ? TEAL : AMBER;
    const o = left ? AMBER : TEAL;
    const pose = P.seatedLook(t, left ? 3 : 8, 0);
    pose.face.back = true;
    const ox = left ? 0 : 960;
    return (
      <g>
        <rect x={ox} y={0} width={960} height={H} fill={left ? '#06121c' : '#1a1006'} />
        <rect x={ox + 120} y={140} width={720} height={440} rx={10} fill="#02060a" stroke={c} strokeWidth={5} />
        <g>
          {/* the other side's lab, seen on this side's screen */}
          <rect x={ox + 140} y={160} width={680} height={400} fill={left ? '#1a1006' : '#06121c'} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={ox + 180 + i * 104} y={300 + ((i * 37) % 3) * 30 - (t * 0.6 + i * 10) % 40} width={70} height={200} fill={mixColor(o, '#000', 0.6)} stroke={o} strokeWidth={3} />
          ))}
          <rect x={ox + 140} y={160 + ((t * 3) % 400)} width={680} height={3} fill={c} opacity={0.6} />
          <rect x={ox + 300 + 120 * Math.sin(t * 0.04)} y={260} width={160} height={120} fill="none" stroke={c} strokeWidth={4} />
        </g>
        <Person id={left ? 'wl' : 'wr'} pose={pose} outfit={left ? ANALYST : ANALYST2} x={ox + 480} y={1180} s={560} t={t} light={{tint: c, amount: 0.3, rim: c, rimAmount: 1, side: left ? 1 : -1}} shadow={0} />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.02 + 0.06 * (t / d)})`}}>
        <svg width={W} height={H}>
          {side(true)}
          {side(false)}
          <rect x={955} y={0} width={10} height={H} fill="#000" />
        </svg>
      </AbsoluteFill>
      <Scanlines opacity={0.08} t={t} />
    </AbsoluteFill>
  );
};

/** suspicion: two delegations across a long table, the room darkens */
const Suspicion: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const cam = handheld(camMove(p, {z: 1.0}, {z: 1.22, y: -20}), t, 0.3, 0, 135);
  const sus = (seed: number, look: number) => {
    const s = P.idle(t, seed, look * 0.6);
    EXPR.focus(s.face, 0.8);
    s.face.look = [look, 0];
    s.face.browAng = 0.45;
    s.face.eyes = 'squint';
    return s;
  };
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={mixColor('#3a3040', '#2a0a10', easeInOut(p))} />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={-300 + i * 420} y={80} width={300} height={520} fill="#000" opacity={0.18} />
        ))}
        <circle cx={960} cy={120} r={500} fill="#ffe2a0" opacity={0.12 * (1 - p)} />
      </SvgLayer>
      <SvgLayer depth={0.85}>
        <path d="M 300 760 L 1620 760 L 1760 900 L 160 900 Z" fill="#4a3426" stroke={INK} strokeWidth={6} />
        <rect x={160} y={900} width={1600} height={40} fill="#3a281c" stroke={INK} strokeWidth={6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="su1" pose={sus(2, 0.8)} outfit={DIPLOMAT_A} x={330} y={1060} s={520} t={t} light={{tint: '#ffcf8a', amount: 0.25, rim: '#ff6a5a', rimAmount: p, side: 1}} />
        <Person id="su2" pose={sus(4, 0.8)} outfit={COMMANDER} x={640} y={1100} s={520} t={t} light={{tint: '#ffcf8a', amount: 0.25}} />
        <Person id="su3" pose={sus(6, -0.8)} outfit={DIPLOMAT_B} x={1290} y={1100} s={520} facing={-1} t={t} light={{tint: '#ffcf8a', amount: 0.25}} />
        <Person id="su4" pose={sus(8, -0.8)} outfit={ANALYST3} x={1600} y={1060} s={520} facing={-1} t={t} light={{tint: '#ffcf8a', amount: 0.25, rim: '#ff6a5a', rimAmount: p, side: -1}} />
      </SvgLayer>
    </Stage>
  );
};

/** perception: a defensive shield (left, as built) looks like spikes through the other side's lens (right) */
const Perception: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 10, d * 0.7));
  const dome = (cx: number, spiky: number, c: string) => {
    const n = 26;
    const pts = Array.from({length: n + 1}).map((_, i) => {
      const a = Math.PI + (i / n) * Math.PI;
      const rr = 300 + (i % 2 ? 90 * spiky : 0);
      return `${cx + Math.cos(a) * rr * 1.25} ${760 + Math.sin(a) * rr}`;
    });
    return (
      <g>
        <path d={`M ${pts.join(' L ')} Z`} fill={c} opacity={0.14} />
        <path d={`M ${pts.join(' L ')}`} fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H}>
        <rect x={0} y={0} width={960} height={H} fill="#081624" />
        <rect x={960} y={0} width={960} height={H} fill="#1c0608" />
        <g transform={`translate(${-10 * (t / d)} 0)`}>
          <Skyline seed={21} base={760} hMin={60} hMax={200} color="#16283a" lit={0.5} t={t} />
        </g>
        {dome(480, 0, TEAL)}
        <g>
          <rect x={960} y={0} width={960} height={H} fill="#1c0608" />
          <Skyline seed={21} base={760} hMin={60} hMax={200} color="#2a0e12" lit={0.3} t={t} />
          {dome(1440, k, mixColor(TEAL, '#ff4a3a', k))}
          {/* lens/viewfinder corners */}
          {[
            [1010, 60, 1, 1],
            [1870, 60, -1, 1],
            [1010, 1020, 1, -1],
            [1870, 1020, -1, -1],
          ].map(([x, y, sx, sy], i) => (
            <path key={i} d={`M ${x} ${y + 60 * sy} L ${x} ${y} L ${x + 60 * sx} ${y}`} fill="none" stroke="#ff7a5a" strokeWidth={5} />
          ))}
        </g>
        <rect x={0} y={760} width={W} height={320} fill="#05070a" />
        <rect x={955} y={0} width={10} height={H} fill="#000" />
      </svg>
      <Scanlines opacity={0.1} t={t} />
    </AbsoluteFill>
  );
};

/** the dangerous cycle: uncertainty → investment → competition → (back to) uncertainty */
const Cycle: React.FC<{t: number; d: number; focus: 0 | 1 | 2 | -1}> = ({t, d, focus}) => {
  const nodes = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    return [960 + Math.cos(a) * 330, 560 + Math.sin(a) * 330] as [number, number];
  });
  const spin = t * (focus === -1 ? 0.6 : 1.2);
  const zoomTo = focus >= 0 ? nodes[focus] : [960, 560];
  const z = focus >= 0 ? 1.0 + 0.35 * easeInOut(prog(t, 0, d * 0.5)) : 1.0 + 0.05 * (t / d);
  const icon = (i: number) => {
    const [x, y] = nodes[i];
    const c = [AMBER, TEAL, '#ff6a5a'][i];
    const hot = focus === i || focus === -1 ? 1 : 0.5;
    return (
      <g key={i} opacity={hot}>
        <circle cx={x} cy={y} r={120} fill={mixColor(c, '#000', 0.75)} stroke={c} strokeWidth={6} />
        {i === 0 ? (
          // uncertainty: fog + question-like spiral (no text)
          <g>
            {[0, 1, 2].map((j) => (
              <ellipse key={j} cx={x - 30 + j * 30} cy={y + Math.sin(t * 0.05 + j) * 10} rx={50} ry={24} fill={c} opacity={0.35} />
            ))}
            <path d={`M ${x - 22} ${y - 34} C ${x - 22} ${y - 70} ${x + 34} ${y - 70} ${x + 30} ${y - 34} C ${x + 28} ${y - 10} ${x} ${y - 8} ${x} ${y + 14}`} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" />
            <circle cx={x} cy={y + 44} r={8} fill={c} />
          </g>
        ) : i === 1 ? (
          // investment: bars growing
          <g>
            {[0, 1, 2, 3].map((j) => {
              const hh = 30 + j * 22 + (focus === 1 ? 20 * Math.sin(t * 0.1 + j) : 0);
              return <rect key={j} x={x - 60 + j * 32} y={y + 50 - hh} width={22} height={hh} fill={c} />;
            })}
          </g>
        ) : (
          // competition: two arrows racing
          <g>
            <path d={`M ${x - 70} ${y - 20} L ${x + 40 + 10 * Math.sin(t * 0.2)} ${y - 20}`} stroke={TEAL} strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${x + 40 + 10 * Math.sin(t * 0.2)} ${y - 40} L ${x + 70 + 10 * Math.sin(t * 0.2)} ${y - 20} L ${x + 40 + 10 * Math.sin(t * 0.2)} ${y}`} fill={TEAL} />
            <path d={`M ${x - 70} ${y + 30} L ${x + 40 + 10 * Math.sin(t * 0.2 + 1.5)} ${y + 30}`} stroke={AMBER} strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${x + 40 + 10 * Math.sin(t * 0.2 + 1.5)} ${y + 10} L ${x + 70 + 10 * Math.sin(t * 0.2 + 1.5)} ${y + 30} L ${x + 40 + 10 * Math.sin(t * 0.2 + 1.5)} ${y + 50}`} fill={AMBER} />
          </g>
        )}
      </g>
    );
  };
  return (
    <AbsoluteFill style={{background: '#06070c'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${zoomTo[0]}px ${zoomTo[1]}px`}}>
        <svg width={W} height={H}>
          <Bokeh t={t} n={16} colors={['#ff6a5a', AMBER]} opacity={0.12} />
          {/* rotating arrows around the loop */}
          {[0, 1, 2].map((i) => {
            const a0 = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.42;
            const a1 = a0 + (Math.PI * 2) / 3 - 0.84;
            const R = 330;
            const k = focus === -1 ? easeOut(prog(t, i * 10, i * 10 + 20)) : 1;
            const ae = a0 + (a1 - a0) * k;
            return (
              <g key={i}>
                <path d={`M ${960 + Math.cos(a0) * R} ${560 + Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${960 + Math.cos(ae) * R} ${560 + Math.sin(ae) * R}`} fill="none" stroke="#ff6a5a" strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={-spin * 4} />
                <circle cx={960 + Math.cos(ae) * R} cy={560 + Math.sin(ae) * R} r={14} fill="#ff6a5a" />
              </g>
            );
          })}
          {[0, 1, 2].map((i) => icon(i))}
          <circle cx={960} cy={560} r={70} fill="#ff6a5a" opacity={0.1 + 0.05 * Math.sin(t * 0.2)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** trust is harder to maintain: a rope bridge between two cliffs frays */
const TrustBridge: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 0}, {z: 1.12, y: 20}), t, 0.4, 0, 137);
  const fray = easeIn(prog(t, d * 0.25, d * 0.95));
  const a = P.idle(t, 2, 0.6);
  worried(a, 0.6, t);
  const b = P.idle(t, 4, 0.6);
  worried(b, 0.6, t);
  const plank = (i: number, n: number) => {
    const x = 520 + (i / n) * 880;
    const sag = Math.sin((i / n) * Math.PI) * 120;
    const missing = noise(i * 3.3, 2) < -0.2 + fray * 0.8 && i > 2 && i < n - 2;
    const drop = missing ? easeIn(clamp(fray * 2 - 0.5)) * 400 : 0;
    return (
      <rect key={i} x={x - 18} y={560 + sag + drop} width={36} height={16} rx={3} fill="#7a5a3a" stroke={INK} strokeWidth={3} opacity={missing ? 1 - clamp(fray * 1.5 - 0.4) : 1} transform={missing ? `rotate(${drop * 0.2} ${x} ${560 + sag + drop})` : undefined} />
    );
  };
  return (
    <Stage cam={cam}>
      <Sky mood="storm" sunX={960} sunY={300} id="trust" />
      <SvgLayer depth={0.3}>
        <Ridge seed={5} base={760} amp={160} color="#2a2a38" outline={false} />
        <Haze y={760} color="#4a4a5a" h={260} opacity={0.6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d={`M -400 ${H + 100} L -400 540 L 520 560 L 580 ${H + 100} Z`} fill="#1e1a22" stroke={INK} strokeWidth={6} />
        <path d={`M ${W + 400} ${H + 100} L ${W + 400} 540 L 1400 560 L 1340 ${H + 100} Z`} fill="#1e1a22" stroke={INK} strokeWidth={6} />
        <path d={`M 520 520 Q 960 ${640 + 40 * fray} 1400 520`} fill="none" stroke="#a88a5a" strokeWidth={5} strokeDasharray={fray > 0.6 ? '30 12' : '0'} />
        <path d={`M 520 560 Q 960 680 1400 560`} fill="none" stroke="#a88a5a" strokeWidth={5} />
        {Array.from({length: 26}).map((_, i) => plank(i, 26))}
        <Person id="tb1" pose={a} outfit={DIPLOMAT_A} x={360} y={560} s={260} t={t} light={{tint: '#3a3a5a', amount: 0.4}} />
        <Person id="tb2" pose={b} outfit={DIPLOMAT_B} x={1560} y={560} s={260} facing={-1} t={t} light={{tint: '#3a3a5a', amount: 0.4}} />
      </SvgLayer>
      <SvgLayer depth={1.2}>
        <Motes t={t} n={30} color="#c8c8d8" opacity={0.25} />
      </SvgLayer>
    </Stage>
  );
};

// ------------------------------------------------------------------ timeline
export const ch5Shots = (): Shot[] => {
  const e3 = fAt('e3');
  const cues = [fAt('e3', 'united') - e3 + 3, fAt('e3', 'china') - e3 + 3, fAt('e3', 'russia') - e3 + 3];
  const e7 = fAt('e7') - (fAt('e6') - 3);
  return [
    {at: fEnd('d10') + 24, tr: 'dip', amb: 'map', hits: [[0, 'impact']], render: (t, d) => <ManyNations t={t} d={d} />},
    {at: fAt('e2') - 3, tr: 'whip', amb: 'servers', render: (t, d) => <Computing t={t} d={d} />},
    {at: fAt('e2', 'robotics') - 3, tr: 'whip', amb: 'lab', render: (t, d) => <RoboLab t={t} d={d} />},
    {at: fAt('e2', 'satellites') - 3, tr: 'whipL', amb: 'space', render: (t, d) => <SatOrbit t={t} d={d} />},
    {at: fAt('e2', 'cyber') - 3, tr: 'glitch', amb: 'room', render: (t, d) => <CyberFloor t={t} d={d} />},
    {at: fAt('e2', 'military') - 3, tr: 'whip', amb: 'lab', render: (t, d) => <MilLab t={t} d={d} />},
    {at: e3 - 3, tr: 'zoom', amb: 'map', render: (t, d) => <PowersMap t={t} d={d} cues={cues} />},
    {at: fAt('e3', 'other') - 3, tr: 'cut', amb: 'map', render: (t, d) => <PowersMap t={t} d={d} cues={cues} wide />},
    {at: fAt('e4') - 3, tr: 'cut', amb: 'lab', render: (t, d) => <ChipTowers t={t} d={d} />},
    {at: fAt('e5') - 3, tr: 'whip', amb: 'city', render: (t, d) => <Influence t={t} d={d} />},
    {at: fAt('e5', 'security') - 3, tr: 'cut', amb: 'wind', render: (t, d) => <HighGround t={t} d={d} />},
    {at: fAt('e6') - 3, tr: 'dip', amb: 'space', hits: [[0, 'riser']], render: (t, d) => <DigitalGlobe t={t} d={d} phase="globe" lightAt={e7} />},
    {at: fAt('e8') - 3, tr: 'zoom', amb: 'space', render: (t, d) => <DigitalGlobe t={t} d={d} phase="net" />},
    {at: fAt('e9') - 3, tr: 'cut', amb: 'space', render: (t, d) => <DigitalGlobe t={t} d={d} phase="sats" />},
    {at: fAt('e10') - 3, tr: 'cut', amb: 'servers', render: (t, d) => <Facilities t={t} d={d} />},
    {at: fAt('e11') - 3, tr: 'wipe', amb: 'room', render: (t, d) => <Watching t={t} d={d} />},
    {at: fAt('e12') - 3, tr: 'cut', amb: 'meeting', render: (t, d) => <Suspicion t={t} d={d} />},
    {at: fAt('e13') - 3, tr: 'wipe', amb: 'ai', render: (t, d) => <Perception t={t} d={d} />},
    {at: fAt('e14') - 3, tr: 'dip', amb: 'black', hits: [[0, 'impact'], [6, 'heartbeat'], [34, 'heartbeat']], render: (t, d) => <Cycle t={t} d={d} focus={-1} />},
    {at: fAt('e15') - 3, tr: 'cut', amb: 'black', render: (t, d) => <Cycle t={t} d={d} focus={1} />},
    {at: fAt('e16') - 3, tr: 'cut', amb: 'black', render: (t, d) => <Cycle t={t} d={d} focus={2} />},
    {at: fAt('e17') - 3, tr: 'whip', amb: 'wind', hits: [[60, 'impact']], render: (t, d) => <TrustBridge t={t} d={d} />},
  ];
};

export {CAM0, ScreenSvg, easeIn};
