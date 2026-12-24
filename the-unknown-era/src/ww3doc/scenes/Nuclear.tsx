/**
 * CHAPTER 4 — The Nuclear Question (04:18 – 05:50).
 * Missiles appear ONLY as dark, non-operational silhouettes. Decision time is shown with a
 * symbolic closing ring, never a real countdown. SIPRI research appears as generic report covers
 * (no invented titles) and the caption bar supplies the source + date.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, standPose} from '../../stickdoc/rig';
import {ANALYST, ANALYST3, CIV, COMMANDER, DIPLOMAT_A, P, Person, SCIENTIST, worried} from '../characters/cast';
import {AICore, GlyphRows, NodeGraph, Panel} from '../components/AIInterface';
import {CAM0, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Motes, Rays, Scanlines} from '../components/FX';
import {Globe, GlobeLine, Stars} from '../components/Globe';
import {CITIES} from '../components/geo';
import {CommandRoom, ScreenSvg, analystsRow} from '../components/Interiors';
import {Clouds, Haze, Rain, Ridge, Sky, Skyline} from '../components/Nature';
import {TopDown} from '../components/Places';
import {INK, MissileSymbol, Satellite} from '../components/Props';
import {LeaderOffice, ServerHall} from '../components/Rooms';
import {Shot} from '../components/Shots';
import {CircuitBoard, DecisionPanel, Hand, HexGrid, InfoSort, TimeRing} from '../components/Tech';
import {clamp, easeIn, easeInOut, easeOut, mixColor, noise, prog, rng} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

// ------------------------------------------------------------------ building blocks

/** escalation "ladder": rising steps; ai = steeper + fogged rungs, calm = lowered + braces */
const Ladder: React.FC<{t: number; x: number; y: number; w: number; h: number; ai?: number; calm?: number; reveal?: number}> = ({t, x, y, w, h, ai = 0, calm = 0, reveal = 1}) => {
  const n = 7;
  const sw = w / n;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const k = clamp(reveal * n - i);
        const base = ((i + 1) / n) * h;
        const steep = base * (1 + 0.5 * ai * (i / n)) * (1 - 0.55 * calm * (i / n));
        const hh = Math.min(h * 1.3, steep) * easeOut(k);
        const c = mixColor(mixColor('#ffcf5a', '#ff3a2a', i / (n - 1)), '#5ab8ff', calm);
        const fog = ai * clamp((i - 2) / 4) * (0.5 + 0.5 * noise(t * 0.03 + i, 4));
        const sx = x + i * sw;
        return (
          <g key={i} opacity={k}>
            <rect x={sx + 4} y={y - hh} width={sw - 8} height={hh} fill={mixColor(c, '#000', 0.65)} stroke={c} strokeWidth={4} />
            <rect x={sx + 4} y={y - hh} width={sw - 8} height={10} fill={c} />
            <circle cx={sx + sw / 2} cy={y - hh - 26} r={12 + 3 * Math.sin(t * 0.15 + i)} fill={c} />
            {i > 0 ? <line x1={sx - sw / 2} y1={y - (((i) / n) * h) * (1 + 0.5 * ai * ((i - 1) / n)) * (1 - 0.55 * calm * ((i - 1) / n)) - 26} x2={sx + sw / 2} y2={y - hh - 26} stroke={c} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-t * 2} /> : null}
            {fog > 0.02 ? <rect x={sx - 10} y={y - hh - 70} width={sw + 20} height={hh + 70} fill="#8a96a8" opacity={0.45 * fog} rx={30} /> : null}
            {calm > 0.05 ? <rect x={sx + sw * 0.15} y={y - hh - 60} width={sw * 0.7} height={12} rx={6} fill="#5ab8ff" opacity={easeOut(clamp(calm * 2 - i * 0.15))} /> : null}
          </g>
        );
      })}
      <line x1={x - 20} y1={y} x2={x + w + 20} y2={y} stroke="#ffffff" strokeOpacity={0.3} strokeWidth={3} />
    </g>
  );
};

/** a generic research-report cover: no invented title, only abstract rows + a year chip */
const Report: React.FC<{x: number; y: number; w: number; year: string; color: string; rot?: number}> = ({x, y, w, year, color, rot = 0}) => {
  const h = w * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3efe6" stroke={INK} strokeWidth={5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.42} fill={color} />
      {Array.from({length: 3}).map((_, i) => (
        <rect key={i} x={-w / 2 + w * 0.1} y={-h / 2 + h * 0.1 + i * h * 0.08} width={w * (i === 2 ? 0.45 : 0.75)} height={h * 0.035} fill="#ffffff" opacity={0.85} />
      ))}
      {Array.from({length: 6}).map((_, i) => (
        <rect key={`b${i}`} x={-w / 2 + w * 0.1} y={-h / 2 + h * 0.52 + i * h * 0.06} width={w * (i % 3 === 2 ? 0.5 : 0.8)} height={h * 0.022} fill="#9a9488" />
      ))}
      <rect x={w / 2 - w * 0.42} y={h / 2 - h * 0.12} width={w * 0.34} height={h * 0.08} rx={6} fill={INK} />
      <text x={w / 2 - w * 0.25} y={h / 2 - h * 0.058} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={800} fontSize={w * 0.1} fill="#fff">
        {year}
      </text>
    </g>
  );
};

const Pawn: React.FC<{x: number; y: number; s: number; c: string; king?: boolean}> = ({x, y, s, c, king}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={14} fill="#000" opacity={0.35} />
    <path d="M -40 0 L -34 -18 L -20 -24 C -22 -60 -14 -80 -18 -92 L 18 -92 C 14 -80 22 -60 20 -24 L 34 -18 L 40 0 Z" fill={c} stroke={INK} strokeWidth={5} />
    {king ? (
      <g>
        <path d="M -24 -92 L -30 -130 L 30 -130 L 24 -92 Z" fill={c} stroke={INK} strokeWidth={5} />
        <path d="M 0 -134 L 0 -170 M -14 -156 L 14 -156" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
    ) : (
      <circle cx={0} cy={-114} r={26} fill={c} stroke={INK} strokeWidth={5} />
    )}
    <path d="M -12 -86 C -14 -60 -12 -40 -14 -26" stroke="#fff" strokeOpacity={0.25} strokeWidth={6} fill="none" />
  </g>
);

// ------------------------------------------------------------------ shots

const BunkerDoor: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: -10}, {z: 1.18, y: 30}), t, 0.4, 0, 91);
  const beacon = 0.5 + 0.5 * Math.sin(t * 0.25);
  return (
    <Stage cam={cam}>
      <Sky mood="storm" sunX={300} sunY={200} id="bunk" />
      <SvgLayer depth={0.15}>
        <Clouds t={t} seed={41} n={9} y0={60} y1={360} color="#2a2f3a" shade="#1a1e26" speed={0.4} opacity={0.9} />
      </SvgLayer>
      <SvgLayer depth={0.35}>
        <Ridge seed={402} base={640} amp={260} color="#1c2028" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <Ridge seed={404} base={760} amp={300} rough={0.4} color="#242830" />
        {/* concrete portal */}
        <path d="M 560 900 L 620 420 L 1300 420 L 1360 900 Z" fill="#4a4e56" stroke={INK} strokeWidth={8} />
        <path d="M 640 900 L 680 480 L 1240 480 L 1280 900 Z" fill="#2a2d33" stroke={INK} strokeWidth={6} />
        {/* blast door */}
        <rect x={720} y={520} width={480} height={380} fill="#5a5f68" stroke={INK} strokeWidth={8} />
        <line x1={960} y1={520} x2={960} y2={900} stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={740} y={560 + i * 86} width={440} height={14} fill="#3a3e46" />
        ))}
        <path d="M 720 880 L 1200 880" stroke="#e8c25a" strokeWidth={18} strokeDasharray="34 34" />
        {/* warning beacons */}
        {[650, 1270].map((bx, i) => (
          <g key={i}>
            <circle cx={bx} cy={460} r={18} fill="#ff3a2a" opacity={0.3 + 0.7 * (i ? 1 - beacon : beacon)} />
            <circle cx={bx} cy={460} r={70} fill="#ff3a2a" opacity={0.15 * (i ? 1 - beacon : beacon)} />
          </g>
        ))}
        <rect x={-600} y={890} width={W + 1200} height={400} fill="#1a1c20" />
        <path d={`M 560 900 L 260 ${H + 60} L 1660 ${H + 60} L 1360 900 Z`} fill="#2a2c30" />
      </SvgLayer>
      <SvgLayer depth={1.1}>
        <Rays t={t} x={-200} y={-100} color="#cfe0ff" opacity={0.08} n={3} angle={35 + 10 * Math.sin(t * 0.02)} len={2400} id="bkr" />
        <Rain t={t} n={220} opacity={0.35} />
      </SvgLayer>
      <ChapterTag num={4} title="The Nuclear Question" t={t} d={Math.min(d, 150)} />
    </Stage>
  );
};

const AIWakes: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H}>
      <HexGrid opacity={0.05 * easeOut(prog(t, 10, 50))} />
      <g transform={`translate(960 540) scale(${0.9 + 0.25 * easeInOut(t / d)}) translate(-960 -540)`}>
        <AICore t={t} cx={960} cy={540} r={230} open={easeOut(prog(t, 4, 40))} dilate={0.3 + 0.2 * Math.sin(t * 0.05)} />
      </g>
    </svg>
  </AbsoluteFill>
);

/** a vast dark hall of non-operational missile silhouettes in fog; the AI glow reflects on them */
const SiloHall: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: 160 - (t / d) * 320, z: 1.05}, t, 0.3, 0, 93);
  const row = (depth: number, n: number, s: number, y: number, c: string, gap: number, off: number) => (
    <SvgLayer depth={depth}>
      {Array.from({length: n}).map((_, i) => (
        <MissileSymbol key={i} x={off + i * gap} y={y} s={s} color={c} />
      ))}
    </SvgLayer>
  );
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-800} y={-400} width={W + 1600} height={H + 800} fill="#16212e" />
        {Array.from({length: 14}).map((_, i) => (
          <line key={i} x1={-600 + i * 230} y1={-100} x2={-600 + i * 230} y2={H + 100} stroke="#0e1620" strokeWidth={30} />
        ))}
        <circle cx={960} cy={260} r={620} fill="#46e2ff" opacity={0.12} />
        {Array.from({length: 7}).map((_, i) => (
          <path key={`l${i}`} d={`M ${-400 + i * 420} -60 L ${-480 + i * 420} 700 L ${-320 + i * 420} 700 Z`} fill="#bfe8ff" opacity={0.05} />
        ))}
      </SvgLayer>
      {row(0.4, 12, 1.3, 640, '#1e2a38', 260, -500)}
      <SvgLayer depth={0.5}>
        <Haze y={620} color="#4a6a84" h={320} opacity={0.7} />
      </SvgLayer>
      {row(0.65, 9, 2.0, 760, '#121a24', 380, -600)}
      <SvgLayer depth={0.75}>
        <Haze y={780} color="#3a5670" h={320} opacity={0.6} />
        {/* catwalk */}
        <rect x={-800} y={430} width={W + 1600} height={16} fill="#121820" />
        {Array.from({length: 30}).map((_, i) => (
          <line key={i} x1={-800 + i * 120} y1={430} x2={-800 + i * 120} y2={470} stroke="#121820" strokeWidth={6} />
        ))}
      </SvgLayer>
      {row(1.0, 6, 3.2, 1000, '#06080c', 640, -700)}
      <SvgLayer depth={1.0}>
        {/* cold AI reflection along the edges */}
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={`M ${-700 + i * 640 - 18} ${1000 - 3.2 * 150} L ${-700 + i * 640 - 18} ${1000 + 3.2 * 80}`} stroke="#46e2ff" strokeOpacity={0.18 + 0.08 * Math.sin(t * 0.1 + i)} strokeWidth={6} />
        ))}
        <Motes t={t} n={70} color="#9fdcff" opacity={0.35} />
      </SvgLayer>
    </Stage>
  );
};

const LeaderWindow: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.18, x: 40, y: -20}), t, 0.4, 0, 95);
  const pose = P.idle(t, 6, 0);
  pose.face.back = true;
  return (
    <Stage cam={cam}>
      <LeaderOffice t={t} night phoneGlow={0.5 + 0.5 * Math.sin(t * 0.2)}>
        <Person id="lw" pose={pose} outfit={DIPLOMAT_A} x={1180} y={830} s={560} t={t} light={{tint: '#1a2a4a', amount: 0.5, rim: '#9fc8ff', rimAmount: 0.8, side: 1}} shadow={0} />
      </LeaderOffice>
    </Stage>
  );
};

/** bunker corridor in one-point perspective, a commander walking toward camera */
const Corridor: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const vx = 960;
  const vy = 470;
  const flick = noise(t * 0.8, 5) > 0.75 ? 0.6 : 1;
  const walker = (id: string, x: number, s: number, seed: number, outfit = COMMANDER) => {
    const pose = P.walk(t, 0.02, seed, 0);
    EXPR.focus(pose.face, 0.6);
    return <Person id={id} pose={pose} outfit={outfit} x={x} y={vy + s * 0.5 + 40} s={s} t={t} light={{tint: '#e8eef8', amount: 0.2}} shadow={0.25} />;
  };
  const sCmd = 420 + 160 * p;
  return (
    <AbsoluteFill style={{background: '#0a0c10', filter: `brightness(${flick})`}}>
      <svg width={W} height={H}>
        {/* walls/floor/ceiling */}
        <path d={`M 0 0 L ${vx - 120} ${vy - 90} L ${vx - 120} ${vy + 90} L 0 ${H} Z`} fill="#2a2e34" />
        <path d={`M ${W} 0 L ${vx + 120} ${vy - 90} L ${vx + 120} ${vy + 90} L ${W} ${H} Z`} fill="#24282e" />
        <path d={`M 0 0 L ${W} 0 L ${vx + 120} ${vy - 90} L ${vx - 120} ${vy - 90} Z`} fill="#1a1d22" />
        <path d={`M 0 ${H} L ${W} ${H} L ${vx + 120} ${vy + 90} L ${vx - 120} ${vy + 90} Z`} fill="#30343a" />
        <rect x={vx - 120} y={vy - 90} width={240} height={180} fill="#3a3e46" stroke={INK} strokeWidth={4} />
        <line x1={vx} y1={vy - 90} x2={vx} y2={vy + 90} stroke={INK} strokeWidth={4} />
        {/* ceiling light panels moving toward camera */}
        {Array.from({length: 8}).map((_, i) => {
          const z = ((i / 8 + t * 0.004) % 1);
          const k = Math.pow(z, 2.2);
          const hw = 60 + 700 * k;
          const yy = vy - 90 - (vy - 90 + 40) * k;
          return <rect key={i} x={vx - hw} y={yy} width={hw * 2} height={6 + 40 * k} fill="#e8f0ff" opacity={0.5 + 0.4 * k} />;
        })}
        {/* side pipes */}
        {[0.25, 0.32].map((f, i) => (
          <line key={i} x1={0} y1={H * f} x2={vx - 120} y2={vy - 90 + 180 * f} stroke="#3a4048" strokeWidth={10 - i * 3} />
        ))}
        <path d={`M ${vx - 120} ${vy + 90} L 0 ${H}`} stroke="#e8c25a" strokeOpacity={0.6} strokeWidth={8} strokeDasharray="30 30" />
        <path d={`M ${vx + 120} ${vy + 90} L ${W} ${H}`} stroke="#e8c25a" strokeOpacity={0.6} strokeWidth={8} strokeDasharray="30 30" />
        {walker('cw1', 780, 300 + 120 * p, 3, ANALYST)}
        {walker('cw2', 1140, 300 + 120 * p, 7, ANALYST3)}
        {walker('cw0', 960, sCmd, 1)}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

const Survival: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: -(t / d) * 200, z: 1.06}, t, 0.3, 0, 97);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1500} sunY={640} id="surv" />
      <SvgLayer depth={0.3}>
        <Skyline seed={77} base={820} hMin={140} hMax={420} color="#3a2a40" lit={0.4} t={t} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        {/* a civic dome building, generic */}
        <g transform="translate(960 860)">
          <rect x={-380} y={-200} width={760} height={200} fill="#5a4a58" stroke={INK} strokeWidth={6} />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={-350 + i * 84} y={-180} width={26} height={170} fill="#6e5e6a" stroke={INK} strokeWidth={3} />
          ))}
          <rect x={-200} y={-250} width={400} height={50} fill="#5a4a58" stroke={INK} strokeWidth={6} />
          <path d="M -170 -250 C -170 -430 170 -430 170 -250 Z" fill="#6a5a66" stroke={INK} strokeWidth={6} />
          <rect x={-8} y={-470} width={16} height={60} fill={INK} />
          {Array.from({length: 12}).map((_, i) => (
            <rect key={`w${i}`} x={-330 + i * 56} y={-130} width={20} height={28} fill="#ffcf6a" opacity={0.3 + 0.5 * ((i * 7) % 3 === 0 ? 1 : 0.3)} />
          ))}
        </g>
        <Skyline seed={78} base={900} hMin={80} hMax={240} color="#2a1e30" lit={0.6} t={t} />
      </SvgLayer>
      <SvgLayer depth={1.0}>
        <rect x={-600} y={880} width={W + 1200} height={400} fill="#1e1624" />
        <Haze y={860} color="#ff9a6a" h={120} opacity={0.25} />
      </SvgLayer>
    </Stage>
  );
};

const Stability: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lines: GlobeLine[] = CITIES.slice(0, 30).map((c, i) => ({from: c, to: CITIES[(i * 7 + 5) % 30], p: easeOut(prog(t, i * 1.2, i * 1.2 + 26)), color: i % 3 ? '#8fd2ff' : '#ffe2a0', width: 2.5}));
  return (
    <AbsoluteFill style={{background: '#01040a'}}>
      <svg width={W} height={H}>
        <Stars t={t} n={220} />
        <Globe t={t} cx={960} cy={560} r={430 + 30 * (t / d)} lon={-20 + t * 0.2} lat={20} mood="night" lines={lines} cityLights={1} graticule={0.3} />
      </svg>
    </AbsoluteFill>
  );
};

/** millions of lives: a busy plaza with families walking in layered rows */
const Millions: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.25, y: 60}, {z: 1.0, y: 0}), t, 0.4, 0, 99);
  const r = rng(12);
  const outfits = [...CIV, ANALYST, SCIENTIST, ANALYST3, DIPLOMAT_A];
  const row = (n: number, y: number, s: number, dir: 1 | -1, seed: number, depth: number) => (
    <SvgLayer depth={depth}>
      {Array.from({length: n}).map((_, i) => {
        const speed = 0.6 + r() * 0.5;
        const span = W + 1400;
        const x = ((((i / n) * span + dir * t * speed * 2.2 + seed * 97) % span) + span) % span - 700;
        const kid = i % 4 === 1;
        return <Person key={i} id={`ml${seed}-${i}`} pose={P.walk(t, 0.02 * speed, seed + i, 0.5)} outfit={outfits[(i + seed) % outfits.length]} x={x} y={y} s={kid ? s * 0.62 : s} facing={dir} t={t} light={{tint: '#ffb07a', amount: 0.2}} />;
      })}
    </SvgLayer>
  );
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={400} sunY={520} id="mil" />
      <SvgLayer depth={0.3}>
        <Skyline seed={91} base={700} hMin={160} hMax={420} color="#5a3a4a" lit={0.3} t={t} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <rect x={-800} y={690} width={W + 1600} height={600} fill="#6a4a48" />
        <rect x={-800} y={690} width={W + 1600} height={10} fill="#ffcf9a" opacity={0.3} />
      </SvgLayer>
      {row(16, 760, 130, 1, 3, 0.55)}
      {row(12, 860, 190, -1, 5, 0.7)}
      {row(8, 1010, 290, 1, 9, 0.85)}
      {row(5, 1190, 430, -1, 13, 1.05)}
    </Stage>
  );
};

const Institute: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: -40}, {z: 1.14, x: 40, y: -10}), t, 0.3, 0, 101);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1600} sunY={560} id="inst" />
      <SvgLayer depth={0.3}>
        <Ridge seed={88} base={640} amp={80} color="#3a4a5a" outline={false} />
        <Skyline seed={61} base={660} hMin={60} hMax={160} color="#2e3a4a" lit={0.5} t={t} />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        {/* research building: modern glass block */}
        <g transform="translate(960 760)">
          <rect x={-460} y={-330} width={920} height={330} fill="#3a4a5e" stroke={INK} strokeWidth={6} />
          {Array.from({length: 5}).map((_, row) =>
            Array.from({length: 12}).map((_, c) => {
              const lit = noise(row * 3.1 + c * 1.7, 9) > -0.1;
              return <rect key={`${row}-${c}`} x={-430 + c * 72} y={-305 + row * 60} width={56} height={40} fill={lit ? '#ffd98a' : '#1e2a38'} opacity={lit ? 0.85 : 1} />;
            }),
          )}
          <rect x={-480} y={-345} width={960} height={20} fill="#2a3644" stroke={INK} strokeWidth={4} />
          <rect x={-60} y={-90} width={120} height={90} fill="#ffe2a0" opacity={0.7} stroke={INK} strokeWidth={4} />
        </g>
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {/* waterfront */}
        <rect x={-800} y={770} width={W + 1600} height={500} fill="#1e3448" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={560 + i * 70 + Math.sin(t * 0.05 + i) * 10} y={800 + i * 18} width={40 + (i % 3) * 20} height={4} fill="#ffd98a" opacity={0.45 - i * 0.03} />
        ))}
        <rect x={-800} y={760} width={W + 1600} height={14} fill="#2a2e36" />
      </SvgLayer>
      <SvgLayer depth={1.1}>
        <Motes t={t} n={30} color="#ffe2a0" opacity={0.3} />
      </SvgLayer>
    </Stage>
  );
};

/** researchers studying an escalation ladder on a wall screen; AI chip makes it steeper */
const Researchers: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12, x: -30}), t, 0.4, 0, 103);
  const ai = easeInOut(prog(t, d * 0.3, d * 0.8));
  const s1 = P.point(t, [0.9, -0.2], 1, 2);
  EXPR.focus(s1.face, 0.5);
  const s2 = P.idle(t, 4, 0.5);
  s2.face.look = [0.4, -0.4];
  const s3 = P.typing(t, 8, 0.2, 0.6);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#1a2230" />
        <rect x={420} y={110} width={1180} height={560} rx={12} fill="#060a12" stroke={INK} strokeWidth={10} />
        <rect x={440} y={130} width={1140} height={520} fill="#0a1220" />
        <Ladder t={t} x={540} y={600} w={940} h={360} ai={ai} reveal={easeOut(prog(t, 0, 40))} />
        {/* AI chip slides into the ladder */}
        <g transform={`translate(${1500 - 520 * ai} ${190 + 40 * ai})`} opacity={prog(t, d * 0.25, d * 0.35)}>
          <rect x={-40} y={-40} width={80} height={80} rx={10} fill="#0b1626" stroke="#46e2ff" strokeWidth={5} />
          <rect x={-18} y={-18} width={36} height={36} fill="#46e2ff" opacity={0.7} />
          {[-24, 0, 24].map((o) => (
            <g key={o}>
              <line x1={o} y1={-40} x2={o} y2={-54} stroke="#46e2ff" strokeWidth={4} />
              <line x1={o} y1={40} x2={o} y2={54} stroke="#46e2ff" strokeWidth={4} />
            </g>
          ))}
        </g>
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#232a36" />
      </SvgLayer>
      <SvgLayer depth={0.85}>
        <rect x={200} y={860} width={1520} height={40} fill="#4a3a2e" stroke={INK} strokeWidth={6} />
        <g transform="translate(0 0) scale(1 0.45) translate(0 1040)">
          <Report x={720} y={850} w={150} year="2025" color="#2f5f8a" rot={-8} />
          <Report x={1210} y={850} w={140} year="2025" color="#2f5f8a" rot={10} />
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="r1" pose={s1} outfit={SCIENTIST} x={300} y={1080} s={560} t={t} light={{tint: '#46a8ff', amount: 0.2, rim: '#46e2ff', rimAmount: 0.6, side: 1}} />
        <Person id="r2" pose={s2} outfit={ANALYST3} x={1520} y={1100} s={600} facing={-1} t={t} light={{tint: '#46a8ff', amount: 0.2, rim: '#46e2ff', rimAmount: 0.6, side: -1}} />
        <Person id="r3" pose={s3} outfit={ANALYST} x={960} y={1260} s={520} t={t} light={{tint: '#46a8ff', amount: 0.25}} />
      </SvgLayer>
    </Stage>
  );
};

/** AI recommendation cards multiply over a command-room wall */
const Recommends: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15}), t, 0.3, 0, 105);
  return (
    <Stage cam={cam}>
      <CommandRoom
        t={t}
        tone="dark"
        rows={[analystsRow([260, 620, 1300, 1660], 31)]}
        screen={(b) => (
          <g>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#05101c" />
            {Array.from({length: 18}).map((_, i) => {
              const k = easeOut(prog(t, i * 4, i * 4 + 14));
              const cx = b.x + 60 + (i % 6) * (b.w - 120) / 5;
              const cy = b.y + 80 + Math.floor(i / 6) * 150;
              return (
                <g key={i} opacity={k} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * k})`}>
                  <rect x={-80} y={-55} width={160} height={110} rx={8} fill="#1a1408" stroke="#ffb84a" strokeWidth={4} />
                  <path d="M -50 0 L -30 22 L 10 -24" fill="none" stroke="#ffb84a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  <rect x={20} y={-20} width={44} height={8} fill="#ffb84a" />
                  <rect x={20} y={0} width={34} height={8} fill="#ffb84a" opacity={0.6} />
                </g>
              );
            })}
          </g>
        )}
      />
    </Stage>
  );
};

/** top-down war table: human paper notes get buried under glowing AI cards */
const Dominate: React.FC<{t: number; d: number}> = ({t, d}) => {
  const r = rng(17);
  const human = Array.from({length: 7}).map(() => ({x: 360 + r() * 1200, y: 200 + r() * 640, rot: r() * 30 - 15}));
  const cards = Array.from({length: 26}).map((_, i) => ({x: 300 + r() * 1320, y: 160 + r() * 760, rot: r() * 20 - 10, at: 6 + i * 2.6}));
  return (
    <AbsoluteFill style={{background: '#1a120c'}}>
      <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * (t / d)}) rotate(${-2 + 2 * (t / d)}deg)`}}>
        <svg width={W} height={H}>
          <rect x={0} y={0} width={W} height={H} fill="#2e4030" />
          <TopDown t={t} seed={5} tint="#2e4030" tintK={0.55} />
          {human.map((h, i) => (
            <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.rot})`}>
              <rect x={-90} y={-60} width={180} height={120} fill="#efe6cf" stroke={INK} strokeWidth={4} />
              {[0, 1, 2].map((l) => (
                <path key={l} d={`M -70 ${-30 + l * 26} q 30 -8 60 0 t 60 0`} fill="none" stroke="#3a4a7a" strokeWidth={4} />
              ))}
            </g>
          ))}
          {cards.map((c, i) => {
            const k = easeOut(prog(t, c.at, c.at + 10));
            return (
              <g key={`c${i}`} opacity={k} transform={`translate(${c.x} ${c.y - (1 - k) * 60}) rotate(${c.rot}) scale(${1.3 - 0.3 * k})`}>
                <rect x={-100} y={-66} width={200} height={132} rx={10} fill="#0b1626" stroke="#46e2ff" strokeWidth={4} />
                <rect x={-100} y={-66} width={200} height={132} rx={10} fill="#46e2ff" opacity={0.08} />
                <path d="M -60 6 L -36 30 L 10 -24" fill="none" stroke="#46e2ff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                <rect x={26} y={-20} width={54} height={8} fill="#46e2ff" />
                <rect x={26} y={0} width={40} height={8} fill="#46e2ff" opacity={0.6} />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.7) 100%)'}} />
    </AbsoluteFill>
  );
};

/** branching paths disappearing into fog; a small human figure at the bottom */
const FogPaths: React.FC<{t: number; d: number}> = ({t, d}) => {
  const r = rng(23);
  type Seg = {x1: number; y1: number; x2: number; y2: number; lvl: number; hot: boolean};
  const segs: Seg[] = [];
  const grow = (x: number, y: number, ang: number, lvl: number, hot: boolean) => {
    if (lvl > 5) return;
    const len = 190 - lvl * 18;
    const x2 = x + Math.sin(ang) * len;
    const y2 = y - Math.cos(ang) * len;
    segs.push({x1: x, y1: y, x2, y2, lvl, hot});
    const spread = 0.45 + r() * 0.2;
    const pick = r() > 0.5;
    grow(x2, y2, ang - spread, lvl + 1, hot && pick);
    grow(x2, y2, ang + spread, lvl + 1, hot && !pick);
  };
  grow(960, 1000, 0, 0, true);
  const fog = easeInOut(prog(t, 0, d));
  return (
    <AbsoluteFill style={{background: '#0a0e14'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + 0.12 * (t / d)}) translateY(${20 * (t / d)}px)`}}>
        <svg width={W} height={H}>
          {segs.map((s, i) => {
            const k = clamp(prog(t, s.lvl * 7, s.lvl * 7 + 12));
            return <line key={i} x1={s.x1} y1={s.y1} x2={s.x1 + (s.x2 - s.x1) * k} y2={s.y1 + (s.y2 - s.y1) * k} stroke={s.hot ? '#ff5a4a' : '#8fa4bc'} strokeWidth={s.hot ? 9 - s.lvl : 6 - s.lvl * 0.7} strokeLinecap="round" opacity={s.hot ? 1 : 0.55} />;
          })}
          {/* fog banks rolling down over the upper branches */}
          {Array.from({length: 14}).map((_, i) => {
            const x = ((i * 173 + t * (0.6 + (i % 3) * 0.3)) % 2300) - 200;
            const y = 120 + (i % 5) * 90 + 200 * (1 - fog) * -1 + fog * 120;
            return <ellipse key={i} cx={x} cy={y} rx={260 + (i % 4) * 60} ry={90 + (i % 3) * 30} fill="#9aa8b8" opacity={0.12 + 0.18 * fog} style={{filter: 'blur(18px)'}} />;
          })}
          <rect x={0} y={0} width={W} height={520} fill="url(#fogg)" />
          <defs>
            <linearGradient id="fogg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#aeb8c6" stopOpacity={0.35 + 0.35 * fog} />
              <stop offset="1" stopColor="#aeb8c6" stopOpacity={0} />
            </linearGradient>
          </defs>
        </svg>
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Person id="fp" pose={(() => { const p = P.idle(t, 2, 0); p.face.back = true; return p; })()} outfit={COMMANDER} x={960} y={1110} s={230} t={t} light={{tint: '#1a2230', amount: 0.6}} shadow={0} />
      </svg>
    </AbsoluteFill>
  );
};

/** unintended consequences: a curving line of dominoes topples */
const Dominoes: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = 22;
  const cam = handheld({...CAM0, x: 200 - (t / d) * 900, z: 1.05}, t, 0.3, 0, 107);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-800} y={-400} width={W + 2400} height={H + 800} fill="#0c0e14" />
        <ellipse cx={1400} cy={760} rx={1600} ry={120} fill="#ff5a4a" opacity={0.06} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-800} y={820} width={W + 3000} height={500} fill="#15181f" />
        {Array.from({length: n}).map((_, i) => {
          const x = 260 + i * 120;
          const start = 6 + i * 4.2;
          const fall = easeIn(prog(t, start, start + 7));
          const ang = fall * (i === n - 1 ? 88 : 64);
          const hot = i > n * 0.55;
          const c = hot ? mixColor('#e8e2d4', '#ff5a4a', (i - n * 0.55) / (n * 0.45)) : '#e8e2d4';
          return (
            <g key={i} transform={`translate(${x + 32} 820) rotate(${ang}) translate(${-32} 0)`}>
              <rect x={0} y={-220} width={32} height={220} rx={4} fill={c} stroke={INK} strokeWidth={5} />
              <circle cx={16} cy={-170} r={6} fill={INK} />
              <circle cx={16} cy={-60} r={6} fill={INK} />
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={1.2}>
        <Motes t={t} n={30} color="#ffb08a" opacity={0.25} />
      </SvgLayer>
    </Stage>
  );
};

/** December 2026: a new report is placed beside the 2025 one */
const NewReport: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 8, 34));
  return (
    <AbsoluteFill style={{background: '#2a1e16'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + 0.08 * (t / d)})`}}>
        <svg width={W} height={H}>
          <rect x={0} y={0} width={W} height={H} fill="#3a2a1e" />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={0} y={i * 130} width={W} height={3} fill="#2a1e14" opacity={0.6} />
          ))}
          <circle cx={300} cy={180} r={420} fill="#ffd28a" opacity={0.12} />
          <Report x={680} y={540} w={420} year="2025" color="#2f5f8a" rot={-6} />
          <g transform={`translate(${(1 - k) * 900} ${(1 - k) * -120})`}>
            <Report x={1240} y={560} w={420} year="2026" color="#3a7a6a" rot={4} />
            <Hand x={1520} y={980} s={0.9} rot={-30} sleeve="#2a3a5a" t={t} />
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 45%, transparent 35%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

const ReduceRisk: React.FC<{t: number; d: number}> = ({t, d}) => {
  const calm = easeInOut(prog(t, 10, d * 0.8));
  const sci = P.point(t, [0.8, -0.3], 1, 5);
  return (
    <AbsoluteFill style={{background: '#06101a'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.05} color="#5ab8ff" />
        <g transform={`translate(${-40 * (t / d)} 0)`}>
          <Ladder t={t} x={620} y={800} w={1000} h={480} ai={1 - calm} calm={calm} />
        </g>
        <Person id="rr" pose={sci} outfit={SCIENTIST} x={330} y={1150} s={620} t={t} light={{tint: '#5ab8ff', amount: 0.25, rim: '#9fd2ff', rimAmount: 0.8, side: 1}} />
      </svg>
    </AbsoluteFill>
  );
};

/** the movie version: audience watching a sci-fi film of an all-powerful AI */
const Cinema: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 0}, {z: 1.1, y: -20}), t, 0.2, 0, 109);
  const flick = 0.85 + 0.15 * noise(t * 1.2, 3);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#0a0608" />
        {/* the screen shows the cliché, deliberately theatrical */}
        <g opacity={flick}>
          <rect x={360} y={90} width={1200} height={560} fill="#2a0608" />
          <rect x={360} y={90} width={1200} height={560} fill="url(#cinsky)" />
          <defs>
            <linearGradient id="cinsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a0a0a" />
              <stop offset="1" stopColor="#120204" />
            </linearGradient>
          </defs>
          <AICore t={t} cx={960} cy={250} r={110} alert={1} />
          {[-4, -2, 0, 2, 4].map((o, i) => (
            <g key={i}>
              <line x1={960} y1={300} x2={960 + o * 110} y2={520} stroke="#ff6a5a" strokeOpacity={0.6} strokeWidth={2} />
              <MissileSymbol x={960 + o * 110} y={600} s={0.5} color="#0a0204" />
            </g>
          ))}
          {/* film frame + sprockets to underline "this is fiction" */}
          <rect x={360} y={90} width={1200} height={560} fill="none" stroke="#000" strokeWidth={16} />
        </g>
        <path d={`M 960 1100 L 330 80 L 1590 80 Z`} fill="#ffeedd" opacity={0.04 * flick} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <Motes t={t} n={60} color="#fff2e0" opacity={0.3} area={[500, 100, 900, 700]} />
        {/* back rows of seats + heads */}
        {Array.from({length: 13}).map((_, i) => (
          <g key={i}>
            <circle cx={140 + i * 140} cy={820 + (i % 2) * 6} r={44} fill="#050304" />
            <rect x={90 + i * 140} y={850} width={100} height={140} rx={30} fill="#050304" />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1.1}>
        {Array.from({length: 7}).map((_, i) => (
          <g key={i}>
            <circle cx={100 + i * 290} cy={960} r={80} fill="#020102" />
            <rect x={10 + i * 290} y={1010} width={180} height={200} rx={50} fill="#020102" />
          </g>
        ))}
      </SvgLayer>
    </Stage>
  );
};

const Intel: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.1 + 0.1 * (t / d)})`}}>
      <svg width={W} height={H}>
        <TopDown t={t} seed={9} tint="#0a2a3a" tintK={0.4} />
        {Array.from({length: 8}).map((_, i) => {
          const r = rng(40 + i);
          const x = 200 + r() * 1500;
          const y = 150 + r() * 750;
          const k = easeOut(prog(t, 6 + i * 6, 16 + i * 6));
          return (
            <g key={i} opacity={k}>
              <rect x={x - 60} y={y - 40} width={120} height={80} fill="none" stroke={i % 3 ? '#46e2ff' : '#ffcf5a'} strokeWidth={4} />
              <rect x={x - 60} y={y - 62} width={70} height={18} fill={i % 3 ? '#46e2ff' : '#ffcf5a'} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Satellite t={t} x={1620} y={160} s={0.6} rot={12} beam={0.6} />
    </svg>
    <Scanlines opacity={0.12} t={t} />
  </AbsoluteFill>
);

const Cyber: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.25 - 0.1 * (t / d)}) rotate(3deg)`}}>
      <svg width={W} height={H}>
        <CircuitBoard t={t} color={mixColor('#46e2ff', '#ff4a3a', easeInOut(prog(t, 10, d * 0.7)))} seed={9} />
      </svg>
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Panel x={1180} y={180} w={560} h={330} color="#ff5a4a">
        <GlyphRows x={1210} y={210} w={500} h={270} t={t} color="#ff7a5a" />
      </Panel>
      <NodeGraph x={160} y={560} w={700} h={400} t={t} n={14} p={easeOut(prog(t, 0, 50))} color="#46e2ff" hot="#ff5a4a" seed={12} />
    </svg>
  </AbsoluteFill>
);

const DSS: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, y: -20}), t, 0.4, 0, 111);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#03060c" />
        <Bokeh t={t} n={24} opacity={0.25} size={80} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <DecisionPanel t={t} x={260} y={560} w={1400} h={440} alert={0.3 + 0.2 * Math.sin(t * 0.05)} />
        <Hand x={1180} y={600 - 80 * easeOut(prog(t, 0, 40)) + Math.sin(t * 0.05) * 8} s={1.2} rot={-12} tremble={0.5} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** a dangerous crisis becomes harder to understand: screens blur into fog around the commander */
const HarderToSee: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fog = easeInOut(prog(t, 0, d));
  const pose = P.idle(t, 9, 0.1);
  worried(pose, 0.7, t);
  return (
    <AbsoluteFill style={{background: '#04070d'}}>
      <AbsoluteFill style={{filter: `blur(${2 + 8 * fog}px)`, transform: `scale(${1.05 + 0.08 * (t / d)})`}}>
        <svg width={W} height={H}>
          {[
            [120, 120, '#ff5a4a'],
            [700, 80, '#46e2ff'],
            [1300, 140, '#ffcf5a'],
            [260, 560, '#46e2ff'],
            [1380, 560, '#ff5a4a'],
          ].map(([x, y, c], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={480} height={300} rx={8} fill="#02060c" stroke={c as string} strokeWidth={5} />
              <GlyphRows x={(x as number) + 24} y={(y as number) + 24} w={432} h={250} t={t + i * 20} color={c as string} />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(140,150,165,${0.08 + 0.22 * fog})`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Person id="hts" pose={pose} outfit={COMMANDER} x={960} y={1300} s={900} t={t} light={{tint: '#203040', amount: 0.55, rim: '#ff7a5a', rimAmount: 0.7, side: 1}} shadow={0} />
      </svg>
    </AbsoluteFill>
  );
};

const Speed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.3}), t, 0.2, 0, 113);
  return (
    <Stage cam={cam}>
      <ServerHall t={t * 3}>
        <g />
      </ServerHall>
      <SvgLayer depth={1.2}>
        {Array.from({length: 40}).map((_, i) => {
          const r = rng(i + 3);
          const y = r() * H;
          const len = 200 + r() * 600;
          const x = ((r() * 3000 + t * (40 + r() * 40)) % (W + 1600)) - 800;
          return <rect key={i} x={x} y={y} width={len} height={3 + r() * 4} fill={i % 4 ? '#46e2ff' : '#ffffff'} opacity={0.35} />;
        })}
      </SvgLayer>
      <SvgLayer depth={1.4}>
        <InfoSort t={t * 2.5} x={560} y={300} w={800} h={480} speed={2.5} />
      </SvgLayer>
    </Stage>
  );
};

/** speed is not wisdom: a human hand pauses above a chess piece */
const Wisdom: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const hover = Math.sin(t * 0.04) * 6;
  const sq = (c: number, r: number) => {
    // simple perspective board
    const y0 = 520 + r * 70 + r * r * 4;
    const y1 = 520 + (r + 1) * 70 + (r + 1) * (r + 1) * 4;
    const sx = (rr: number) => 420 + rr * 18;
    const wx = (rr: number) => 1080 - rr * 36;
    const x = (cc: number, rr: number, yy: number) => 960 - wx(rr) / 2 + (cc / 8) * wx(rr) + (yy - yy);
    void sx;
    return `M ${x(c, -r, y0)} ${y0} L ${x(c + 1, -r, y0)} ${y0} L ${x(c + 1, -(r + 1), y1)} ${y1} L ${x(c, -(r + 1), y1)} ${y1} Z`;
  };
  return (
    <AbsoluteFill style={{background: '#120c08'}}>
      <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * p}) translateY(${-20 * p}px)`}}>
        <svg width={W} height={H}>
          <circle cx={960} cy={300} r={700} fill="#ffcf8a" opacity={0.1} />
          {Array.from({length: 8}).map((_, r) => Array.from({length: 8}).map((_, c) => <path key={`${r}-${c}`} d={sq(c, r)} fill={(r + c) % 2 ? '#3a2616' : '#c8a47a'} />))}
          <Pawn x={760} y={760} s={1.1} c="#efe6d0" />
          <Pawn x={1120} y={700} s={1.0} c="#2a1e16" />
          <Pawn x={1240} y={820} s={1.25} c="#2a1e16" king />
          <Pawn x={940} y={900} s={1.35} c="#efe6d0" king />
          <Hand x={820} y={250 + hover} s={1.0} rot={180} sleeve="#3a3a48" t={t} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.8) 100%)'}} />
    </AbsoluteFill>
  );
};

/** symbolic closing window of decision time around an ambiguous screen */
const TimeScreen: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeIn(prog(t, 0, d * 1.1));
  return (
    <AbsoluteFill style={{background: '#050208'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={18} colors={['#ff5a4a', '#ffcf5a']} opacity={0.15} />
        <g transform={`translate(960 540) scale(${1 + 0.12 * (t / d)}) translate(-960 -540)`}>
          <rect x={640} y={300} width={640} height={420} rx={14} fill="#02060a" stroke="#2a3a4a" strokeWidth={8} />
          <ScreenSvg x={660} y={320} w={600} h={380}>
            <rect x={0} y={0} width={W} height={H} fill="#081420" />
            <HexGrid opacity={0.1} />
            {Array.from({length: 5}).map((_, i) => (
              <circle key={i} cx={960 + Math.cos(i * 1.3) * 120 + noise(t * 0.03 + i, 3) * 60} cy={540 + Math.sin(i * 1.7) * 80} r={90 + i * 20} fill={mixColor('#ffcf5a', '#ff5a4a', (Math.sin(t * 0.06) + 1) / 2)} opacity={0.14} />
            ))}
          </ScreenSvg>
          <TimeRing t={t} cx={960} cy={510} r={420} k={k} />
        </g>
        <Hand x={1500} y={1080 - 140 * easeOut(prog(t, 0, 30))} s={0.9} rot={-24} tremble={0.8} t={t} />
      </svg>
    </AbsoluteFill>
  );
};

/** far beyond the screen: pull back from a monitor to the city, then to the night Earth */
const BeyondScreen: React.FC<{t: number; d: number}> = ({t, d}) => {
  const a = easeInOut(prog(t, 0, d * 0.45));
  const b = easeInOut(prog(t, d * 0.4, d * 0.85));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {b > 0 ? (
        <AbsoluteFill style={{opacity: b}}>
          <svg width={W} height={H}>
            <Stars t={t} n={260} />
            <Globe t={t} cx={960} cy={560} r={520 - 120 * b} lon={-60 + t * 0.12} lat={25} mood="night" cityLights={1} graticule={0} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {b < 1 ? (
        <AbsoluteFill style={{opacity: 1 - b, transform: `scale(${2.6 - 1.6 * a})`}}>
          <svg width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="#0a0e18" />
            <Skyline seed={55} base={800} hMin={200} hMax={560} color="#141a28" lit={0.8} t={t} />
            <rect x={0} y={800} width={W} height={300} fill="#0a0c12" />
            {/* the room + monitor seen against the window */}
            <rect x={760} y={480} width={400} height={260} rx={8} fill="#02060a" stroke="#2a3a4a" strokeWidth={6} />
            <rect x={776} y={496} width={368} height={228} fill="#3a0c10" />
            <circle cx={960} cy={610} r={40} fill="#ff5a4a" opacity={0.5 + 0.3 * Math.sin(t * 0.3)} />
            <rect x={940} y={740} width={40} height={60} fill="#1a1e26" />
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ timeline
export const ch4Shots = (): Shot[] => [
  {at: fEnd('c20') + 24, tr: 'dip', amb: 'rain', hits: [[0, 'boom']], render: (t, d) => <BunkerDoor t={t} d={d} />},
  {at: fAt('d2') - 3, tr: 'cut', amb: 'ai', render: (t, d) => <AIWakes t={t} d={d} />},
  {at: fAt('d2', 'nuclear') - 3, tr: 'dip', amb: 'servers', hits: [[0, 'impact']], render: (t, d) => <SiloHall t={t} d={d} />},
  {at: fAt('d3') - 3, tr: 'cut', amb: 'office', render: (t, d) => <LeaderWindow t={t} d={d} />},
  {at: fAt('d4') - 3, tr: 'whip', amb: 'room', render: (t, d) => <Corridor t={t} d={d} />},
  {at: fAt('d5') - 3, tr: 'cut', amb: 'city', render: (t, d) => <Survival t={t} d={d} />},
  {at: fAt('d5', 'international') - 3, tr: 'zoom', amb: 'space', render: (t, d) => <Stability t={t} d={d} />},
  {at: fAt('d5', 'lives') - 3, tr: 'whip', amb: 'city', render: (t, d) => <Millions t={t} d={d} />},
  {at: fAt('sipri1a') - 3, tr: 'dip', amb: 'peace', render: (t, d) => <Institute t={t} d={d} />},
  {at: fAt('sipri1a', 'examined') - 3, tr: 'cut', amb: 'lab', render: (t, d) => <Researchers t={t} d={d} />},
  {at: fAt('sipri1b') - 3, tr: 'cut', amb: 'room', render: (t, d) => <Recommends t={t} d={d} />},
  {at: fAt('sipri1b', 'dominate') - 3, tr: 'whip', amb: 'map', render: (t, d) => <Dominate t={t} d={d} />},
  {at: fAt('sipri1b', 'paths') - 3, tr: 'dip', amb: 'wind', render: (t, d) => <FogPaths t={t} d={d} />},
  {at: fAt('sipri1b', 'unintended') - 3, tr: 'cut', amb: 'black', hits: [[30, 'impact']], render: (t, d) => <Dominoes t={t} d={d} />},
  {at: fAt('sipri2') - 3, tr: 'dip', amb: 'office', render: (t, d) => <NewReport t={t} d={d} />},
  {at: fAt('sipri2', 'reducing') - 3, tr: 'cut', amb: 'lab', render: (t, d) => <ReduceRisk t={t} d={d} />},
  {at: fAt('d6') - 3, tr: 'dip', amb: 'crowd', render: (t, d) => <Cinema t={t} d={d} />},
  {at: fAt('d7') - 3, tr: 'cut', amb: 'space', render: (t, d) => <Intel t={t} d={d} />},
  {at: fAt('d7', 'cyber') - 3, tr: 'glitch', amb: 'circuit', render: (t, d) => <Cyber t={t} d={d} />},
  {at: fAt('d7', 'decision') - 3, tr: 'cut', amb: 'room', render: (t, d) => <DSS t={t} d={d} />},
  {at: fAt('d7', 'already') - 3, tr: 'cut', amb: 'alarm', render: (t, d) => <HarderToSee t={t} d={d} />},
  {at: fAt('d8') - 3, tr: 'zoom', amb: 'servers', hits: [[0, 'riser']], render: (t, d) => <Speed t={t} d={d} />},
  {at: fAt('d9') - 3, tr: 'cut', amb: 'silence', render: (t, d) => <Wisdom t={t} d={d} />},
  {at: fAt('d10') - 3, tr: 'cut', amb: 'black', hits: [[0, 'heartbeat'], [26, 'heartbeat'], [52, 'heartbeat']], render: (t, d) => <TimeScreen t={t} d={d} />},
  {at: fAt('d10', 'consequences') - 3, tr: 'cut', amb: 'space', hits: [[20, 'riser'], [80, 'boom']], render: (t, d) => <BeyondScreen t={t} d={d} />},
];

export {Haze, standPose, Rays};
