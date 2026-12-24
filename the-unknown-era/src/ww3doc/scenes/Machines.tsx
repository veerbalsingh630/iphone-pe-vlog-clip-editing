/**
 * CHAPTER 2 — When Machines Help Make War Decisions (01:33 – 02:53)
 * information overload → satellites, sensors, reports, news → AI organises it → holographic
 * recommendation → automation bias (the scale tips) → green→amber→red map, incomplete data,
 * the ground truth beside the map → fear, confusion, movement, intentions → a recommendation
 * hardens into "fact" → everyone nods.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR, reachTo, standPose} from '../../stickdoc/rig';
import {ANALYST, ANALYST2, ANALYST3, CIV, COMMANDER, DIPLOMAT_A, DIPLOMAT_B, P, Person, worried} from '../characters/cast';
import {AICore, Bars, DataStreams, GlyphRows, NodeGraph, Panel, Wave} from '../components/AIInterface';
import {CAM0, Layer, Stage, SvgLayer, camMove, handheld} from '../components/Camera';
import {Bokeh, ChapterTag, Glow, Motes, Scanlines} from '../components/FX';
import {Stars} from '../components/Globe';
import {CommandRoom, Monitor, TONE, analystsRow} from '../components/Interiors';
import {Clouds, Ridge, Sky} from '../components/Nature';
import {BalanceScale, InfoRain, PhoneStreet, TopDown, VerdictCard, Village} from '../components/Places';
import {INK, Radar, Satellite} from '../components/Props';
import {Shot} from '../components/Shots';
import {HexGrid, InfoSort} from '../components/Tech';
import {clamp, easeInOut, easeOut, expoOut, mixColor, noise, prog} from '../lib/math';
import {H, W, fAt, fEnd} from '../lib/time';

// ------------------------------------------------------------------ helpers
/** a 3D-tilted holographic tabletop; children are drawn in a flat 1920×1080 map space */
const HoloTop: React.FC<{children: React.ReactNode; tilt?: number; color?: string; y?: number; scale?: number}> = ({children, tilt = 58, color = '#46e2ff', y = 560, scale = 0.62}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, perspective: 1400, perspectiveOrigin: `50% ${y - 300}px`}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `50% ${y}px`, transform: `translateY(${y - 540}px) rotateX(${tilt}deg) scale(${scale})`, boxShadow: `0 0 80px ${color}`, border: `4px solid ${color}`}}>
      <svg width={W} height={H}>{children}</svg>
    </div>
  </div>
);

// ------------------------------------------------------------------ shots
const Overload: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const cam = handheld(camMove(p, {z: 1.5, y: 60}, {z: 1.0, y: 0}, easeOut), t, 0.6, 0, 31);
  const pose = P.typing(t, 2, 0.3, 1.4);
  worried(pose, 0.6, t);
  pose.face.back = false;
  return (
    <AbsoluteFill>
      <Stage cam={cam} background="#050a14">
        <SvgLayer depth={0.3}>
          <HexGrid opacity={0.06} />
          <InfoRain t={t} n={70} seed={3} speed={0.8} />
        </SvgLayer>
        <SvgLayer depth={1}>
          {/* stacks of papers around the desk */}
          {[-1, 1].map((sd) =>
            Array.from({length: 7}).map((_, i) => (
              <rect key={`${sd}-${i}`} x={960 + sd * (330 + (i % 2) * 30) - 70} y={820 - i * 26 - (sd > 0 ? 40 : 0)} width={140} height={24} fill={i % 3 ? '#f2ead8' : '#e0d8c4'} stroke={INK} strokeWidth={3} transform={`rotate(${(i % 3) - 1} ${960 + sd * 330} ${820 - i * 26})`} />
            )),
          )}
          <Person id="ovl" pose={pose} outfit={ANALYST} x={960} y={1000} s={460} t={t} light={{tint: '#46a8ff', amount: 0.3, rim: '#46e2ff', rimAmount: 0.7}} shadow={0} />
          <rect x={560} y={840} width={800} height={40} fill="#22344e" stroke={INK} strokeWidth={5} />
          <rect x={600} y={880} width={720} height={220} fill="#101a2a" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <Monitor key={i} x={640 + i * 230} y={720} w={180} h={110} t={t} color="#46e2ff" seed={i} back kind={i} />
          ))}
        </SvgLayer>
        <SvgLayer depth={1.5}>
          <InfoRain t={t + 30} n={16} seed={9} speed={1.6} />
        </SvgLayer>
      </Stage>
      <ChapterTag num={2} title="When Machines Help Make War Decisions" t={t} d={Math.min(d, 160)} />
    </AbsoluteFill>
  );
};

const SatImages: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const fx = 300 + 1100 * easeInOut(p);
  const snaps = [0.25, 0.55, 0.85].filter((k) => p > k);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.15 + 0.1 * p}) translate(${-60 * p}px, ${-20 * p}px)`}}>
        <svg width={W} height={H}>
          <TopDown t={t} seed={7} />
          <Clouds t={t} seed={2} n={5} y0={100} y1={900} opacity={0.55} speed={1.2} />
        </svg>
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* capture reticle */}
        <rect x={fx - 170} y={330} width={340} height={260} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="40 220 40 0" />
        {snaps.map((k, i) => (
          <g key={i} opacity={Math.max(0, 1 - (p - k) * 6)}>
            <rect x={300 + 1100 * easeInOut(k) - 170} y={330} width={340} height={260} fill="#ffffff" opacity={0.35} />
          </g>
        ))}
        <Satellite t={t} x={1700 - 200 * p} y={140} s={0.7} rot={14} />
      </svg>
      <Scanlines opacity={0.08} t={t} />
    </AbsoluteFill>
  );
};

const Sensors: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -40, z: 1.1}, {x: 40, z: 1.2}), t, 0.6, 0, 33);
  return (
    <Stage cam={cam}>
      <Sky mood="night" id="sens" />
      <SvgLayer depth={0}>
        <Stars t={t} n={140} />
      </SvgLayer>
      <SvgLayer depth={0.4}>
        <Ridge seed={101} base={820} amp={180} color="#14223e" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <Ridge seed={104} base={960} amp={80} color="#0d1830" />
        <Radar t={t} x={760} y={840} s={2.2} />
        <Radar t={t + 37} x={1380} y={880} s={1.4} />
        {/* data emanating as rings + waveforms */}
        {[0, 1, 2, 3].map((k) => {
          const ph = ((t * 0.012 + k / 4) % 1);
          return <circle key={k} cx={760} cy={600} r={60 + ph * 900} fill="none" stroke="#5aff9a" strokeWidth={3} opacity={(1 - ph) * 0.6} />;
        })}
        <Wave x={1000} y={200} w={760} h={180} t={t} color="#5aff9a" />
        <Wave x={1000} y={300} w={760} h={120} t={t + 50} color="#46e2ff" seed={6} amp={0.7} />
      </SvgLayer>
    </Stage>
  );
};

const Reports: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05, x: 30}, {z: 1.2, x: -30}), t, 0.5, 0, 35);
  const a = P.typing(t, 4, -0.3, 0.6);
  a.face.look = [0.3, 0.6];
  // folders sliding in on the desk
  const folders = [0, 1, 2, 3, 4].map((i) => {
    const k = easeOut(prog(t, i * 9, i * 9 + 14));
    return <rect key={i} x={260 + (1 - k) * -500 + i * 8} y={820 - i * 18} width={300} height={34} rx={4} fill={['#e0b84f', '#c8a24a', '#d8c08a', '#b8903a', '#e8c86a'][i]} stroke={INK} strokeWidth={4} />;
  });
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a3040" />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="url(#none)" />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-300 + i * 320} y={80} width={260} height={520} fill="#3a4256" stroke="#1a1e2a" strokeWidth={5} />
        ))}
        <rect x={1260} y={140} width={420} height={300} fill="#1a2232" stroke={INK} strokeWidth={6} />
        <GlyphRows x={1290} y={170} w={360} h={240} t={t} color="#9ab8e8" rows={7} />
        <rect x={-600} y={760} width={W + 1200} height={600} fill="#1e2230" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="rep" pose={a} outfit={ANALYST3} x={1060} y={1000} s={480} facing={-1} t={t} light={{tint: '#ffe2b0', amount: 0.2}} shadow={0} />
        <rect x={180} y={850} width={1300} height={40} fill="#4a3a2e" stroke={INK} strokeWidth={5} />
        <rect x={220} y={890} width={1220} height={240} fill="#3a2c22" stroke={INK} strokeWidth={5} />
        {folders}
        <g transform="translate(760 700)">
          <rect x={0} y={0} width={260} height={150} rx={8} fill="#0a0e16" stroke={INK} strokeWidth={5} />
          <InfoSort t={t} x={8} y={8} w={244} h={134} speed={2} />
        </g>
      </SvgLayer>
    </Stage>
  );
};

const NewsSpreads: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -80, z: 1.08}, {x: 80, z: 1.12}), t, 0.6, 0, 37);
  return (
    <Stage cam={cam}>
      <PhoneStreet t={t} n={6} />
    </Stage>
  );
};

const Overwhelmed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t / d;
  const pose = standPose();
  pose.face.turn = 0.1;
  worried(pose, 1, t);
  pose.face.look = [Math.sin(t * 0.5) > 0 ? 0.7 : -0.7, 0.1];
  pose.face.eyes = 'wide';
  const s = 1500 + 300 * p;
  return (
    <AbsoluteFill style={{background: '#04080f'}}>
      <AbsoluteFill style={{transform: `rotate(${p * 6 - 3}deg) scale(${1.05 + p * 0.1})`}}>
        <svg width={W} height={H}>
          {Array.from({length: 14}).map((_, i) => {
            const a = (i / 14) * Math.PI * 2 + t * 0.01;
            const rr = 620 + (i % 3) * 120;
            const x = 960 + Math.cos(a) * rr - 120;
            const y = 540 + Math.sin(a) * rr * 0.6 - 70;
            return (
              <g key={i} opacity={0.85}>
                <rect x={x} y={y} width={240} height={140} fill="#08121e" stroke={i % 4 === 0 ? '#ff7a5a' : '#46e2ff'} strokeWidth={4} />
                {i % 2 ? <Wave x={x + 10} y={y + 10} w={220} h={120} t={t + i * 20} color={i % 4 === 0 ? '#ff7a5a' : '#46e2ff'} /> : <Bars x={x + 12} y={y + 12} w={216} h={116} t={t + i * 9} n={8} color={i % 4 === 0 ? '#ff7a5a' : '#46e2ff'} />}
              </g>
            );
          })}
          <Person id="ovw" pose={pose} outfit={ANALYST} x={960} y={560 + 0.79 * s} s={s} t={t} light={{tint: '#46a8ff', amount: 0.3, rim: '#46e2ff', rimAmount: 0.8}} shadow={0} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const AIOrganises: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 6, d * 0.8));
  return (
    <AbsoluteFill style={{background: '#02060c'}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.08} />
        {/* chaos → ordered grid */}
        {Array.from({length: 48}).map((_, i) => {
          const cx = 360 + (i % 12) * 110;
          const cy = 260 + Math.floor(i / 12) * 160;
          const rx = 960 + noise(i * 3.1, 2) * 900 + Math.sin(t * 0.05 + i) * 30;
          const ry = 540 + noise(i * 1.7, 5) * 500;
          const x = rx + (cx - rx) * k;
          const y = ry + (cy - ry) * k;
          const col = ['#46e2ff', '#5aff9a', '#ffcf5a', '#f2ead8'][Math.floor(i / 12)];
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(1 - k) * noise(i, 9) * 90})`}>
              <rect x={-44} y={-30} width={88} height={60} rx={6} fill="#0c1a2a" stroke={col} strokeWidth={3} />
              <rect x={-30} y={-10} width={50} height={6} fill={col} />
              <rect x={-30} y={4} width={34} height={6} fill={col} opacity={0.6} />
            </g>
          );
        })}
        <AICore t={t} cx={960} cy={540} r={110 * (1 - 0.4 * k)} open={expoOut(prog(t, 0, 18))} />
      </svg>
    </AbsoluteFill>
  );
};

const HoloSwipe: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: 60, z: 1.05}, {x: -40, z: 1.15}), t, 0.5, 0, 39);
  const k = (Math.sin(t * 0.07) + 1) / 2;
  return (
    <Stage cam={cam}>
      <CommandRoom t={t} tone="future" rows={[analystsRow([260, 620, 1300, 1660], 13)]} screen={(b) => <NodeGraph {...b} t={t} p={1} n={40} />}>
        {/* transparent display */}
        <g opacity={0.9}>
          <rect x={560} y={420} width={620} height={380} fill="#46e2ff" fillOpacity={0.08} stroke="#5af0ff" strokeWidth={3} />
          <Wave x={580} y={440} w={280} h={110} t={t} color="#5af0ff" />
          <Bars x={900} y={440} w={260} h={110} t={t} color="#5af0ff" n={8} />
          <GlyphRows x={580} y={580} w={580} h={190} t={t} color="#5af0ff" rows={6} />
        </g>
        <Person id="swp" pose={P.swipe(t, k, 3)} outfit={ANALYST2} x={1340} y={1080} s={600} facing={-1} t={t} light={{tint: '#46c8ff', amount: 0.3, rim: '#5af0ff', rimAmount: 0.9, side: -1}} shadow={0} />
      </CommandRoom>
    </Stage>
  );
};

const PatternsOnImagery: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${1.3 - 0.1 * (t / d)})`, filter: 'saturate(0.4) brightness(0.55) hue-rotate(160deg)'}}>
      <svg width={W} height={H}>
        <TopDown t={t} seed={11} />
      </svg>
    </AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <NodeGraph x={200} y={120} w={1500} h={840} t={t} n={36} p={easeOut(prog(t, 0, d * 0.8))} seed={14} />
    </svg>
    <Scanlines opacity={0.12} t={t} />
  </AbsoluteFill>
);

const Recommendation: React.FC<{t: number; d: number; amber?: number; orbit?: boolean}> = ({t, d, amber = 0, orbit}) => {
  const p = t / d;
  const cam = orbit ? handheld(camMove(p, {x: -140, z: 1.05, r: -1}, {x: 140, z: 1.25, r: 1}), t, 0.3, 0, 41) : handheld(camMove(p, {z: 1.0}, {z: 1.1}), t, 0.4, 0, 41);
  const c = mixColor('#46e2ff', '#ffb02e', amber);
  const cmd = P.idle(t, 6, 0.2);
  cmd.face.look = [0.3, -0.2];
  if (!orbit) cmd.headNod = Math.max(0, Math.sin((t - 40) * 0.25)) * 0.05 * (t > 40 ? 1 : 0);
  else EXPR.focus(cmd.face, 0.6);
  return (
    <Stage cam={cam}>
      <CommandRoom t={t} tone={amber > 0.5 ? 'dark' : 'future'} rows={[analystsRow([280, 640, 1280, 1640], 17)]} screenGlow={0.6} screen={(b) => <GlyphRows {...b} t={t} rows={10} color={c} />}>
        <Person id="rec" pose={cmd} outfit={COMMANDER} x={640} y={1090} s={650} t={t} light={{tint: c, amount: 0.3, rim: c, rimAmount: 0.9, side: 1}} shadow={0} />
        <g transform={`translate(0 ${Math.sin(t * 0.05) * 6})`}>
          <rect x={980} y={330} width={620} height={420} rx={16} fill={c} fillOpacity={0.1} stroke={c} strokeWidth={4} />
          <rect x={1010} y={360} width={300} height={200} fill="#061220" stroke={c} strokeWidth={2} />
          <path d="M 1040 520 C 1100 430 1160 480 1200 420 S 1270 400 1290 380" fill="none" stroke={c} strokeWidth={4} />
          <circle cx={1200} cy={430} r={18 + 6 * Math.sin(t * 0.2)} fill="none" stroke={amber > 0.5 ? '#ff5a3a' : '#ffcf5a'} strokeWidth={5} />
          <Bars x={1340} y={370} w={230} h={180} t={t} n={6} color={c} />
          <rect x={1010} y={590} width={560} height={130} rx={10} fill={c} fillOpacity={0.18} stroke={c} strokeWidth={3} />
          <path d="M 1050 655 L 1090 690 L 1150 620" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={1190} y={630} width={330} height={16} fill={c} />
          <rect x={1190} y={660} width={240} height={12} fill="#fff" opacity={0.6} />
        </g>
      </CommandRoom>
      {orbit ? <SvgLayer depth={0}><rect x={0} y={0} width={W} height={H} fill="#000" opacity={0.25 * p} /></SvgLayer> : null}
    </Stage>
  );
};

const Bias: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 10, d * 0.8));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #18263e 0%, #05080f 70%)'}}>
      <svg width={W} height={H}>
        <Motes t={t} n={40} color="#9ab8e8" size={2} opacity={0.4} />
        <BalanceScale t={t} x={960} y={330} s={1.05} k={-0.3 + 1.3 * k} />
      </svg>
    </AbsoluteFill>
  );
};

/** analyst glances at own notes, then sets them aside and trusts the screen */
const TrustScreen: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {x: -40, z: 1.15}, {x: 20, z: 1.25}), t, 0.4, 0, 43);
  const pose = P.idle(t, 9, 0.5);
  const lookNotes = t < d * 0.45;
  pose.face.look = lookNotes ? [-0.2, 0.7] : [0.8, -0.1];
  pose.face.turn = lookNotes ? -0.3 : 0.6;
  if (lookNotes) EXPR.focus(pose.face, 0.6);
  else EXPR.smile(pose.face, 0.4);
  const push = easeInOut(prog(t, d * 0.45, d * 0.7));
  reachTo(pose, [-0.25 - 0.2 * push, 0.5], 1, 'L');
  pose.headNod = !lookNotes ? Math.max(0, Math.sin(t * 0.3)) * 0.04 : 0;
  return (
    <Stage cam={cam}>
      <CommandRoom t={t} tone="dark" fg={false} rows={[analystsRow([300, 1600], 19)]} screen={(b) => <GlyphRows {...b} t={t} rows={9} />}>
        <Person id="trust" pose={pose} outfit={ANALYST} x={760} y={1090} s={620} t={t} light={{tint: '#46a8ff', amount: 0.3, rim: '#46e2ff', rimAmount: 0.8, side: 1}} shadow={0} />
        <rect x={300} y={860} width={1400} height={40} fill="#22344e" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${430 - 260 * push} ${820}) rotate(${-8 - 10 * push})`}>
          <rect x={0} y={0} width={180} height={46} fill="#f2ead8" stroke={INK} strokeWidth={4} />
          <rect x={14} y={12} width={120} height={6} fill="#8a8070" />
          <rect x={14} y={26} width={90} height={6} fill="#8a8070" />
        </g>
        <g>
          <rect x={1080} y={560} width={460} height={290} rx={8} fill="#050a12" stroke="#2a3446" strokeWidth={6} />
          <rect x={1095} y={575} width={430} height={260} fill="#0a2238" />
          <path d="M 1130 780 L 1180 790 L 1250 700" fill="none" stroke="#5aff9a" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={1290} y={680} width={200} height={20} fill="#46e2ff" />
          <rect x={1290} y={716} width={150} height={14} fill="#fff" opacity={0.6} />
          <rect x={1095} y={575} width={430} height={260} fill="#46e2ff" opacity={0.06 + 0.04 * Math.sin(t * 0.2)} />
        </g>
      </CommandRoom>
    </Stage>
  );
};

const EyesReflect: React.FC<{t: number; d: number}> = ({t, d}) => {
  const pose = standPose();
  pose.face.turn = 0.05;
  pose.face.look = [0, 0];
  pose.face.blink = 0;
  pose.face.browUp = 0.15;
  const s = 3400 + 500 * (t / d);
  return (
    <AbsoluteFill style={{background: '#04070d'}}>
      <svg width={W} height={H}>
        <Person id="eyesr" pose={pose} outfit={ANALYST} x={960} y={540 + 0.79 * s} s={s} t={t} light={{tint: '#46a8ff', amount: 0.35, rim: '#46e2ff', rimAmount: 1}} shadow={0} />
        {/* screen reflection in both pupils */}
        {[-1, 1].map((sd) => {
          const ex = 960 + sd * 0.38 * 0.19 * s * 0.98;
          return (
            <g key={sd} opacity={0.85}>
              <rect x={ex - 30} y={520} width={60} height={38} fill="none" stroke="#5aff9a" strokeWidth={4} />
              <path d={`M ${ex - 18} 540 L ${ex - 6} 550 L ${ex + 18} 528`} fill="none" stroke="#5aff9a" strokeWidth={5} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,0.85) 100%)'}} />
    </AbsoluteFill>
  );
};

/** commander at a holographic map table; map goes green → amber → red, then has gaps */
const MapTable: React.FC<{t: number; d: number; phase: 'look' | 'threat' | 'gaps'; t0: number}> = ({t, d, phase, t0}) => {
  const tt = t + t0;
  const cam = handheld(
    phase === 'look' ? camMove(t / d, {z: 1.0, y: 40}, {z: 1.08, y: 0}) : phase === 'threat' ? camMove(t / d, {z: 1.15, y: 60}, {z: 1.3, y: 80}) : camMove(t / d, {z: 1.3, y: 80, x: 40}, {z: 1.4, y: 100, x: -20}),
    tt,
    0.4,
    0,
    45,
  );
  const threat = phase === 'look' ? 0 : phase === 'threat' ? easeInOut(prog(t, 6, d * 0.8)) : 1;
  const col = threat < 0.5 ? mixColor('#5aff9a', '#ffb02e', threat * 2) : mixColor('#ffb02e', '#ff4a3a', threat * 2 - 1);
  const gaps = phase === 'gaps' ? easeOut(prog(t, 4, 30)) : 0;
  const cmd = P.idle(tt, 8, 0.4);
  cmd.lean = 0.18;
  cmd.face.look = [0.4, 0.8];
  reachTo(cmd, [0.3, 0.5], 1, 'R');
  if (phase !== 'look') worried(cmd, 0.4 + threat * 0.4, tt);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#050b16" />
        <Glow x={960} y={600} r={10} color={col} opacity={0} />
        <circle cx={960} cy={560} r={700} fill={col} opacity={0.08} />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-400 + i * 300} y={140} width={220} height={140} fill="#0a1626" stroke="#1a2a40" strokeWidth={4} />
        ))}
      </SvgLayer>
      <Layer depth={0.85}>
        <HoloTop color={col} y={640} tilt={60} scale={0.7}>
          <rect x={0} y={0} width={W} height={H} fill="#02101a" />
          <g opacity={0.95}>
            <TopDown t={tt} seed={21} tint="#0a3a4a" tintK={0.75} />
          </g>
          <rect x={0} y={0} width={W} height={H} fill={col} opacity={0.12} />
          <HexGrid color={col} opacity={0.15} id="tblhex" />
          {/* highlighted region */}
          <g opacity={phase === 'look' ? 0.4 : 1}>
            <path d="M 820 300 L 1160 260 L 1260 520 L 1040 700 L 780 600 Z" fill={col} fillOpacity={0.25 + 0.15 * Math.sin(tt * 0.2) * threat} stroke={col} strokeWidth={8} strokeDasharray={phase === 'look' ? '20 14' : '0'} />
          </g>
          {/* missing data tiles */}
          {gaps > 0
            ? [
                [300, 200], [1300, 640], [560, 760], [1460, 220], [980, 820], [200, 560], [1640, 480], [700, 120],
              ].map(([gx, gy], i) => (
                <g key={i} opacity={clamp(gaps * 1.5 - i * 0.08)}>
                  <rect x={gx} y={gy} width={220} height={170} fill="#000" />
                  <rect x={gx} y={gy} width={220} height={170} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={4} strokeDasharray="14 10" />
                  {[0, 1, 2, 3, 4].map((k) => (
                    <rect key={k} x={gx + noise(tt * 0.5 + k + i, 3) * 80 + 100} y={gy + 20 + k * 30} width={30 + k * 8} height={6} fill="#ffffff" opacity={0.3} />
                  ))}
                </g>
              ))
            : null}
        </HoloTop>
      </Layer>
      <SvgLayer depth={1}>
        <path d="M 360 760 L 1560 760 L 1700 880 L 220 880 Z" fill="none" />
        <rect x={360} y={880} width={1200} height={50} fill="#070d18" stroke={INK} strokeWidth={6} />
        <Person id="tbl" pose={cmd} outfit={COMMANDER} x={330} y={1100} s={640} t={tt} light={{tint: col, amount: 0.3, rim: col, rimAmount: 0.9, side: 1}} shadow={0} />
      </SvgLayer>
    </Stage>
  );
};

/** split: the map's abstraction vs the ground's reality */
const MapVsGround: React.FC<{t: number; d: number}> = ({t, d}) => {
  const split = 960 + Math.sin(t * 0.02) * 10;
  const k = easeOut(prog(t, 0, 16));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{clipPath: `inset(0 ${W - split}px 0 0)`}}>
        <AbsoluteFill style={{transform: `scale(1.4) translateX(${-60 + 30 * (t / d)}px)`, filter: 'saturate(0.3) brightness(0.5) hue-rotate(160deg)'}}>
          <svg width={W} height={H}>
            <TopDown t={t} seed={21} tint="#0a3a4a" tintK={0.6} />
            <rect x={0} y={0} width={W} height={H} fill="#ff4a3a" opacity={0.1} />
            <path d="M 820 300 L 1160 260 L 1260 520 L 1040 700 L 780 600 Z" fill="#ff4a3a" fillOpacity={0.3} stroke="#ff4a3a" strokeWidth={8} />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${split}px)`, transform: `translateX(${(1 - k) * 200}px)`}}>
        <Stage cam={handheld({...CAM0, x: 300 + t * 0.8, z: 1.05}, t, 0.5, 0, 47)}>
          <Village t={t} people={8} seed={3} />
        </Stage>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: split - 3, top: 0, width: 6, height: H, background: '#fff', boxShadow: '0 0 24px #fff'}} />
    </AbsoluteFill>
  );
};

const Fear: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.2, y: 60}, {z: 1.35, y: 80}), t, 0.8, 0, 49);
  const mom = P.idle(t, 2, 0.3);
  worried(mom, 1, t);
  reachTo(mom, [0.22, 0.48], 1, 'R');
  const kid = P.idle(t, 5, -0.3);
  worried(kid, 0.8, t);
  kid.face.look = [-0.5, -0.4];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a2430" />
        <rect x={760} y={180} width={400} height={300} fill="#5a6a8a" stroke={INK} strokeWidth={10} />
        <line x1={960} y1={180} x2={960} y2={480} stroke={INK} strokeWidth={8} />
        <line x1={760} y1={330} x2={1160} y2={330} stroke={INK} strokeWidth={8} />
        <rect x={-600} y={800} width={W + 1200} height={600} fill="#3a2e2a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="mom" pose={mom} outfit={CIV[4]} x={860} y={1000} s={560} t={t} light={{tint: '#8090c0', amount: 0.3}} />
        <Person id="kid" pose={kid} outfit={CIV[2]} x={1060} y={1000} s={330} facing={-1} t={t} light={{tint: '#8090c0', amount: 0.3}} />
      </SvgLayer>
    </Stage>
  );
};

const Confusion: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {r: -2, z: 1.1}, {r: 2, z: 1.15}), t, 1, 0.05, 51);
  const people = [0, 1, 2, 3, 4].map((i) => {
    const p = P.idle(t, i, i % 2 ? 0.6 : -0.6);
    p.face.look = [Math.sin(t * 0.08 + i * 2) * 0.9, 0];
    p.face.turn = Math.sin(t * 0.05 + i) * 0.7;
    p.face.browUp = 0.7;
    p.face.browAng = -0.3;
    if (i % 2) reachTo(p, [0.32, 0.88], 1, 'R');
    return p;
  });
  return (
    <Stage cam={cam}>
      <PhoneStreetBg t={t} />
      <SvgLayer depth={1}>
        {people.map((p, i) => (
          <Person key={i} id={`cf${i}`} pose={p} outfit={CIV[(i + 2) % 5]} x={260 + i * 350} y={1030 - (i % 2) * 20} s={430} facing={i % 2 ? 1 : -1} t={t} light={{tint: '#30405a', amount: 0.4, rim: '#bfe6ff', rimAmount: 0.4}} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

const PhoneStreetBg: React.FC<{t: number}> = ({t}) => (
  <SvgLayer depth={0.3}>
    <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#1a2438" />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-400 + i * 330} y={160 + (i % 3) * 60} width={260} height={700} fill={['#26324c', '#2e3a56', '#222c44'][i % 3]} stroke={INK} strokeWidth={4} />
    ))}
    {Array.from({length: 30}).map((_, i) => (
      <rect key={`w${i}`} x={-360 + (i % 8) * 330 + (i % 2) * 90} y={220 + Math.floor(i / 8) * 150} width={50} height={60} fill="#ffd98a" opacity={0.25 + 0.2 * Math.sin(t * 0.02 + i)} />
    ))}
    <rect x={-600} y={860} width={W + 1200} height={600} fill="#2a2e38" />
  </SvgLayer>
);

const Movement: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld({...CAM0, x: t * 2.5, z: 1.1}, t, 0.6, 0, 53);
  return (
    <Stage cam={cam}>
      <Sky mood="dusk" sunX={1500} sunY={500} id="mv" />
      <SvgLayer depth={0.3}>
        <Ridge seed={121} base={700} amp={140} color="#6a4a5a" outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <rect x={-600} y={820} width={W + 1200} height={500} fill="#8a6a4a" />
        <path d="M -600 900 L 2520 900" stroke="#b89a6a" strokeWidth={70} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 9}).map((_, i) => {
          const pose = P.walk(t + i * 13, 0.007, i, 0.5);
          pose.face.browAng = -0.3;
          const bag = (hand: [number, number]) => <rect x={hand[0] - 0.05} y={hand[1]} width={0.1} height={0.08} rx={0.01} fill="#8a5a3a" stroke="#1b1620" strokeWidth={0.008} />;
          return <Person key={i} id={`mv${i}`} pose={pose} outfit={CIV[i % 5]} x={-200 + i * 260 + t * 2.4} y={930 + (i % 2) * 14} s={i % 4 === 3 ? 240 : 330} t={t} light={{tint: '#ff9a6a', amount: 0.2}} heldR={i % 2 ? bag : undefined} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

const Intentions: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, x: 0}, {z: 1.3, x: 40}), t, 0.4, 0, 55);
  const a = P.idle(t, 1, 0.6);
  reachTo(a, [0.3, 0.55], 1, 'R');
  a.face.look = [0.8, 0];
  EXPR.focus(a.face, 0.4);
  const b = P.idle(t, 2, 0.6);
  reachTo(b, [0.3, 0.55], 1, 'R');
  b.face.look = [0.8, 0];
  b.face.mouth.smile = 0.3;
  const glanceA = Math.sin(t * 0.04) > 0.3;
  if (glanceA) a.face.look = [-0.9, 0.1];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#2a2220" />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#e8c28a" opacity={0.08} />
        {[...Array(6)].map((_, i) => (
          <rect key={i} x={-300 + i * 420} y={120} width={300} height={560} fill="#3a2e28" stroke="#1a1210" strokeWidth={6} />
        ))}
        <rect x={-600} y={800} width={W + 1200} height={600} fill="#4a2a22" />
        <rect x={-600} y={800} width={W + 1200} height={14} fill="#000" opacity={0.3} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Person id="ia" pose={a} outfit={DIPLOMAT_A} x={780} y={1040} s={580} t={t} light={{tint: '#ffcf8a', amount: 0.2}} />
        <Person id="ib" pose={b} outfit={DIPLOMAT_B} x={1150} y={1040} s={580} facing={-1} t={t} light={{tint: '#ffcf8a', amount: 0.2}} />
        <circle cx={965} cy={735} r={34} fill="#f7f3ec" stroke={INK} strokeWidth={6} />
      </SvgLayer>
    </Stage>
  );
};

const Hardens: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 10, d * 0.85));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1a2a40 0%, #04070d 75%)'}}>
      <svg width={W} height={H}>
        <Bokeh t={t} n={20} opacity={0.2} />
        <g transform={`translate(0 ${-20 * k})`}>
          <VerdictCard t={t} x={560} y={260} w={800} h={500} k={k} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const AIGlitch: React.FC<{t: number; d: number}> = ({t, d}) => {
  const err = t > d * 0.35 && t < d * 0.6 && Math.floor(t / 2) % 2 === 0;
  return (
    <AbsoluteFill style={{background: '#02050b', transform: `scale(${1 + 0.08 * (t / d)}) translateX(${err ? 14 : 0}px)`}}>
      <svg width={W} height={H}>
        <HexGrid opacity={0.07} />
        <AICore t={t} cx={960} cy={540} r={260} alert={err ? 1 : 0.15} look={[noise(t * 0.05, 2) * 0.5, 0]} />
      </svg>
      {err ? <AbsoluteFill style={{background: 'rgba(255,40,40,0.15)', mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

/** everyone nods along with the wrong recommendation */
const EveryoneNods: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 0}, {z: 1.12, y: -20}), t, 0.4, 0, 57);
  const nod = Math.max(0, Math.sin(t * 0.18)) * 0.06;
  const mk = (seed: number, turn: number) => {
    const p = P.idle(t, seed, turn);
    p.headNod = nod;
    p.face.look = [0, -0.4];
    p.face.mouth.smile = 0.2;
    return p;
  };
  const people: [typeof COMMANDER, number][] = [
    [ANALYST, 360],
    [ANALYST3, 700],
    [COMMANDER, 1040],
    [ANALYST2, 1380],
    [DIPLOMAT_A, 1700],
  ];
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#1a0e10" />
        <rect x={360} y={60} width={1200} height={380} fill="#2a0e12" stroke="#ff4a3a" strokeWidth={4} />
        <path d="M 860 250 L 920 300 L 1040 170" fill="none" stroke="#ff7a5a" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={-600} y={820} width={W + 1200} height={600} fill="#120808" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {people.map(([o, x], i) => {
          const p = mk(i * 3, 0);
          p.face.back = true;
          return <Person key={i} id={`nod${i}`} pose={p} outfit={o} x={x} y={1120} s={620} t={t} light={{tint: '#2a0a0a', amount: 0.6, rim: '#ff5a4a', rimAmount: 1, side: 0}} shadow={0} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

// ------------------------------------------------------------------ timeline
export const ch2Shots = (): Shot[] => {
  const tb12 = fAt('b12');
  return [
    {at: fEnd('a16') + 20, tr: 'dip', amb: 'room', render: (t, d) => <Overload t={t} d={d} />},
    {at: fAt('b2') - 3, tr: 'whip', amb: 'space', render: (t, d) => <SatImages t={t} d={d} />},
    {at: fAt('b3') - 3, tr: 'cut', amb: 'wind', hits: [[10, 'beep'], [40, 'beep']], render: (t, d) => <Sensors t={t} d={d} />},
    {at: fAt('b4') - 3, tr: 'cut', amb: 'office', render: (t, d) => <Reports t={t} d={d} />},
    {at: fAt('b5') - 3, tr: 'whip', amb: 'city', render: (t, d) => <NewsSpreads t={t} d={d} />},
    {at: fAt('b6') - 3, tr: 'cut', amb: 'black', hits: [[0, 'heartbeat'], [26, 'heartbeat'], [52, 'heartbeat']], render: (t, d) => <Overwhelmed t={t} d={d} />},
    {at: fAt('b7') - 3, tr: 'glitch', amb: 'ai', render: (t, d) => <AIOrganises t={t} d={d} />},
    {at: fAt('b8') - 3, tr: 'whip', amb: 'room', render: (t, d) => <HoloSwipe t={t} d={d} />},
    {at: fAt('b8', 'identify') - 3, tr: 'cut', amb: 'map', render: (t, d) => <PatternsOnImagery t={t} d={d} />},
    {at: fAt('b8', 'present') - 3, tr: 'cut', amb: 'room', render: (t, d) => <Recommendation t={t} d={d} />},
    {at: fAt('b9') - 3, tr: 'fade', amb: 'room', hits: [[0, 'impact']], render: (t, d) => <Recommendation t={t} d={d} amber={1} orbit />},
    {at: fAt('b10') - 3, tr: 'dip', amb: 'black', render: (t, d) => <Bias t={t} d={d} />},
    {at: fAt('b11') - 3, tr: 'cut', amb: 'room', render: (t, d) => <TrustScreen t={t} d={d} />},
    {at: fAt('b11', 'trusting') - 3, tr: 'cut', amb: 'black', render: (t, d) => <EyesReflect t={t} d={d} />},
    {at: tb12 - 3, tr: 'fade', amb: 'room', render: (t, d) => <MapTable t={t} d={d} phase="look" t0={0} />},
    {at: fAt('b13') - 3, tr: 'cut', amb: 'alarm', hits: [[10, 'beep'], [24, 'beep']], render: (t, d) => <MapTable t={t} d={d} phase="threat" t0={fAt('b13') - 3 - tb12} />},
    {at: fAt('b14') - 3, tr: 'glitch', amb: 'map', render: (t, d) => <MapTable t={t} d={d} phase="gaps" t0={fAt('b14') - 3 - tb12} />},
    {at: fAt('b15') - 3, tr: 'wipe', amb: 'peace', render: (t, d) => <MapVsGround t={t} d={d} />},
    {at: fAt('b16') - 2, tr: 'cut', amb: 'wind', render: (t, d) => <Fear t={t} d={d} />},
    {at: fAt('b16', 'confusion') - 2, tr: 'whip', amb: 'crowd', render: (t, d) => <Confusion t={t} d={d} />},
    {at: fAt('b16', 'civilian') - 2, tr: 'cut', amb: 'wind', render: (t, d) => <Movement t={t} d={d} />},
    {at: fAt('b16', 'political') - 2, tr: 'cut', amb: 'meeting', render: (t, d) => <Intentions t={t} d={d} />},
    {at: fAt('b17') - 3, tr: 'fade', amb: 'black', render: (t, d) => <Hardens t={t} d={d} />},
    {at: fAt('b18') - 3, tr: 'glitch', amb: 'ai', hits: [[40, 'glitch']], render: (t, d) => <AIGlitch t={t} d={d} />},
    {at: fAt('b19') - 3, tr: 'cut', amb: 'black', hits: [[0, 'impact']], render: (t, d) => <EveryoneNods t={t} d={d} />},
  ];
};

export {DIPLOMAT_B, DataStreams, Panel, TONE};
