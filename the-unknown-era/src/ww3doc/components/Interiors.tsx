/**
 * Interiors: the command centre (dark / alert / future / hopeful), console rows with seated
 * analysts, plus helper pieces (nested screen viewport, monitors, chairs).
 * Rooms are built from parallax <SvgLayer>s, so they must sit inside a <Stage>.
 */
import React from 'react';
import {Outfit} from '../../stickdoc/Stickman';
import {Person, P} from '../characters/cast';
import {clamp, mixColor, noise, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {Bars, Box, GlyphRows, Panel, Scope, Wave} from './AIInterface';
import {SvgLayer} from './Camera';
import {INK} from './Props';

export type Tone = 'dark' | 'alert' | 'future' | 'hopeful';
export const TONE: Record<Tone, {wall0: string; wall1: string; floor: string; accent: string; light: string; desk: string; deskTop: string; panel: string}> = {
  dark: {wall0: '#0e1a2e', wall1: '#050a14', floor: '#08101c', accent: '#46e2ff', light: '#3a8ad8', desk: '#101a2a', deskTop: '#22344e', panel: '#0c1626'},
  alert: {wall0: '#2a0c14', wall1: '#0c0306', floor: '#12060a', accent: '#ff4a3a', light: '#ff3a2a', desk: '#1c0c10', deskTop: '#3a1a20', panel: '#1a080c'},
  future: {wall0: '#0a2030', wall1: '#03101a', floor: '#061420', accent: '#5af0ff', light: '#46c8ff', desk: '#0e2232', deskTop: '#1e4258', panel: '#0a1a28'},
  hopeful: {wall0: '#2a3a58', wall1: '#141f36', floor: '#1a2338', accent: '#ffd27a', light: '#ffd8a0', desk: '#2a3450', deskTop: '#46587a', panel: '#24304a'},
};

/** nest any 1920×1080 drawing (e.g. <WorldMap/>) into a box, cropped to fill */
export const ScreenSvg: React.FC<Box & {children: React.ReactNode; fit?: 'slice' | 'meet'}> = ({x, y, w, h, children, fit = 'slice'}) => (
  <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={`xMidYMid ${fit}`} overflow="hidden">
    {children}
  </svg>
);

export const Monitor: React.FC<Box & {t: number; color: string; seed?: number; back?: boolean; kind?: number; alarm?: number}> = ({x, y, w, h, t, color, seed = 1, back, kind = 0, alarm = 0}) => {
  if (back)
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} rx={6} fill="#0a0e16" stroke={INK} strokeWidth={3} />
        <rect x={x + w * 0.42} y={y + h} width={w * 0.16} height={h * 0.25} fill="#0a0e16" />
        <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={8} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={2} />
      </g>
    );
  const c = alarm > 0 && Math.floor(t / 8) % 2 ? '#ff4a3a' : color;
  return (
    <g>
      <rect x={x + w * 0.42} y={y + h} width={w * 0.16} height={h * 0.25} fill="#0a0e16" />
      <rect x={x} y={y} width={w} height={h} rx={5} fill="#050a12" stroke="#2a3446" strokeWidth={4} />
      <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill={mixColor(c, '#000', 0.82)} />
      {kind % 3 === 0 ? <Bars x={x + 10} y={y + 10} w={w - 20} h={h - 20} t={t} n={8} color={c} seed={seed} /> : null}
      {kind % 3 === 1 ? <Wave x={x + 8} y={y + 8} w={w - 16} h={h - 16} t={t} color={c} seed={seed} /> : null}
      {kind % 3 === 2 ? <GlyphRows x={x + 10} y={y + 10} w={w - 20} h={h - 20} t={t} color={c} seed={seed} rows={5} /> : null}
      <rect x={x + 5} y={y + 5} width={w - 10} height={(h - 10) * 0.35} fill="#ffffff" opacity={0.05} />
    </g>
  );
};

const ChairBack: React.FC<{x: number; y: number; s: number; color?: string}> = ({x, y, s, color = '#1a2232'}) => (
  <g>
    <rect x={x - s * 0.14} y={y - s * 0.62} width={s * 0.28} height={s * 0.42} rx={s * 0.06} fill={color} stroke={INK} strokeWidth={4} />
    <rect x={x - s * 0.02} y={y - s * 0.22} width={s * 0.04} height={s * 0.14} fill={color} stroke={INK} strokeWidth={3} />
  </g>
);

export type Seat = {outfit: Outfit; x: number; seed?: number; turn?: number; pose?: 'typing' | 'look' | 'stand'};

/**
 * A row of consoles with analysts.
 * view 'back': analysts face the big screen (we see their backs over chair backs, monitors facing us).
 * view 'front': analysts face the camera behind monitor backs, faces lit by their screens.
 */
export const ConsoleRow: React.FC<{t: number; tone: Tone; y: number; s: number; seats: Seat[]; view?: 'back' | 'front'; x0?: number; x1?: number; alarm?: number; worry?: number; lookAt?: number}> = ({
  t,
  tone,
  y,
  s,
  seats,
  view = 'back',
  x0 = -300,
  x1 = W + 300,
  alarm = 0,
  worry = 0,
}) => {
  const T = TONE[tone];
  const deskTop = y - s * 0.4;
  const desk = (
    <g>
      <path d={`M ${x0} ${deskTop} L ${x1} ${deskTop} L ${x1 + 30} ${deskTop + 26} L ${x0 - 30} ${deskTop + 26} Z`} fill={T.deskTop} stroke={INK} strokeWidth={4} />
      <rect x={x0 - 30} y={deskTop + 26} width={x1 - x0 + 60} height={s * 0.42} fill={T.desk} stroke={INK} strokeWidth={4} />
      <line x1={x0 - 30} y1={deskTop + 30} x2={x1 + 30} y2={deskTop + 30} stroke={T.accent} strokeOpacity={0.45} strokeWidth={3} />
      {Array.from({length: Math.floor((x1 - x0) / 90)}).map((_, i) => (
        <circle key={i} cx={x0 + 40 + i * 90} cy={deskTop + 60} r={4} fill={i % 3 === 0 ? T.accent : '#5aff9a'} opacity={0.4 + 0.6 * (noise(t * 0.05 + i, 4) > 0 ? 1 : 0.3)} />
      ))}
    </g>
  );
  const mons = seats.map((st, i) => {
    const mw = s * 0.34;
    const mh = s * 0.22;
    return <Monitor key={i} x={st.x - mw / 2 + (view === 'back' ? 0 : 0)} y={deskTop - mh - s * 0.06} w={mw} h={mh} t={t} color={T.accent} seed={i + 3} back={view === 'front'} kind={i} alarm={alarm} />;
  });
  const people = seats.map((st, i) => {
    const pose = st.pose === 'look' ? P.seatedLook(t, st.seed ?? i, st.turn ?? 0.3) : st.pose === 'stand' ? P.idle(t, st.seed ?? i, st.turn ?? 0.3) : P.typing(t, st.seed ?? i, st.turn ?? 0.4, 1);
    if (view === 'back') {
      pose.face.back = true;
      pose.face.turn = 0;
    } else if (worry > 0) {
      pose.face.browAng = -0.5 * worry;
      pose.face.browUp = 0.5 * worry;
    }
    const light = view === 'front' ? {tint: T.accent, amount: 0.35, rim: T.accent, rimAmount: 0.6, side: 0} : {tint: '#101830', amount: 0.55, rim: T.accent, rimAmount: 0.9, side: 0};
    return (
      <g key={i}>
        <Person id={`row${y}-${i}`} pose={pose} outfit={st.outfit} x={st.x} y={y} s={s} t={t} light={light} shadow={0} facing={i % 2 ? -1 : 1} />
        {view === 'back' ? <ChairBack x={st.x} y={y} s={s} color={mixColor(T.desk, '#000', 0.2)} /> : null}
      </g>
    );
  });
  return view === 'back' ? (
    <g>
      {desk}
      {mons}
      {people}
    </g>
  ) : (
    <g>
      {people}
      {mons}
      {desk}
    </g>
  );
};

export type CommandRoomProps = {
  t: number;
  tone?: Tone;
  screen?: (b: Box) => React.ReactNode;
  alarm?: number; // red alarm pulse 0..1
  rows?: Seat[][]; // [backRow, frontRow]
  rowView?: 'back' | 'front';
  worry?: number;
  children?: React.ReactNode; // depth-1 actors
  fg?: boolean;
  screenGlow?: number;
};

export const BIG: Box = {x: 380, y: 110, w: 1160, h: 480};

const defaultRows = (): Seat[][] => [
  [
    {outfit: {body: '#2f6f9f', bodyShade: '#225478', sleeve: true, shoes: '#111', headset: '#3d4350', hair: '#3a2a22'}, x: 300},
    {outfit: {body: '#8a5bc2', bodyShade: '#6c45a0', sleeve: true, shoes: '#111', headset: '#3d4350', hair: '#7a4a22'}, x: 640},
    {outfit: {body: '#2f9f8a', bodyShade: '#227a6a', sleeve: true, shoes: '#111', headset: '#3d4350', hair: '#1f1a1a'}, x: 1280},
    {outfit: {body: '#4f6b3a', bodyShade: '#3b5229', sleeve: true, shoes: '#111', headset: '#3d4350', hair: '#2b2230'}, x: 1620},
  ],
];

/** the full command centre; characters passed as children sit on the depth-1 floor plane */
export const CommandRoom: React.FC<CommandRoomProps> = ({t, tone = 'dark', screen, alarm = 0, rows, rowView = 'back', worry = 0, children, fg = true, screenGlow = 1}) => {
  const T = TONE[tone];
  const pulse = alarm * (0.5 + 0.5 * Math.sin(t * 0.25));
  const beacon = t * 0.12;
  const rr = rows ?? defaultRows();
  return (
    <>
      {/* back wall + big screen */}
      <SvgLayer depth={0.5}>
        <defs>
          <linearGradient id={`wall-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={T.wall1} />
            <stop offset="0.55" stopColor={T.wall0} />
            <stop offset="1" stopColor={T.wall1} />
          </linearGradient>
          <radialGradient id={`spill-${tone}`} cx="50%" cy="40%" r="60%">
            <stop offset="0" stopColor={T.light} stopOpacity={0.45 * screenGlow} />
            <stop offset="1" stopColor={T.light} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={`url(#wall-${tone})`} />
        {/* ceiling light strips converging */}
        {Array.from({length: 9}).map((_, i) => {
          const x = -400 + i * 340;
          return <path key={i} d={`M ${x} -60 L ${x + 120} -60 L ${W / 2 + (x - W / 2) * 0.55 + 40} 60 L ${W / 2 + (x - W / 2) * 0.55} 60 Z`} fill={T.light} opacity={0.12} />;
        })}
        {/* wall panels */}
        {Array.from({length: 16}).map((_, i) => (
          <line key={i} x1={-500 + i * 190} y1={70} x2={-500 + i * 190} y2={760} stroke="#000" strokeOpacity={0.35} strokeWidth={3} />
        ))}
        <rect x={-600} y={640} width={W + 1200} height={14} fill={T.accent} opacity={0.18} />
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={`url(#spill-${tone})`} />
        {/* side screens */}
        {[
          {x: -230, y: 180, w: 520, h: 340},
          {x: 1630, y: 180, w: 520, h: 340},
        ].map((b, i) => (
          <g key={i}>
            <rect x={b.x - 14} y={b.y - 14} width={b.w + 28} height={b.h + 28} fill="#03060b" stroke={INK} strokeWidth={5} />
            <Panel {...b} color={T.accent} fill={mixColor(T.panel, '#000', 0.2)}>
              {i === 0 ? (
                <g>
                  <Scope t={t} cx={b.x + 170} cy={b.y + 170} r={130} color={tone === 'alert' ? '#ff7a5a' : '#5aff9a'} />
                  <Bars x={b.x + 330} y={b.y + 40} w={160} h={260} t={t} n={6} color={T.accent} seed={7} />
                </g>
              ) : (
                <g>
                  <Wave x={b.x + 20} y={b.y + 30} w={b.w - 40} h={120} t={t} color={T.accent} seed={3} />
                  <Wave x={b.x + 20} y={b.y + 150} w={b.w - 40} h={80} t={t + 40} color={tone === 'alert' ? '#ffcf5a' : '#5aff9a'} seed={8} amp={0.6} />
                  <GlyphRows x={b.x + 20} y={b.y + 250} w={b.w - 40} h={70} t={t} color={T.accent} rows={3} />
                </g>
              )}
            </Panel>
          </g>
        ))}
        {/* main screen */}
        <rect x={BIG.x - 26} y={BIG.y - 26} width={BIG.w + 52} height={BIG.h + 52} rx={6} fill="#02040a" stroke={INK} strokeWidth={6} />
        <rect x={BIG.x - 26} y={BIG.y - 26} width={BIG.w + 52} height={BIG.h + 52} rx={6} fill="none" stroke={T.accent} strokeOpacity={0.5} strokeWidth={3} />
        <rect x={BIG.x} y={BIG.y} width={BIG.w} height={BIG.h} fill={mixColor(T.panel, '#000', 0.4)} />
        {screen ? screen(BIG) : null}
        <rect x={BIG.x} y={BIG.y} width={BIG.w} height={BIG.h * 0.3} fill="#ffffff" opacity={0.035} />
        {/* alarm beacons */}
        {alarm > 0
          ? [160, 1760].map((bx, i) => (
              <g key={i}>
                <rect x={bx - 22} y={40} width={44} height={40} rx={8} fill="#5a0a0a" stroke={INK} strokeWidth={4} />
                <circle cx={bx} cy={60} r={16} fill="#ff3a2a" opacity={0.6 + 0.4 * Math.abs(Math.sin(beacon + i))} />
                <path d={`M ${bx} 60 L ${bx + Math.cos(beacon + i * 2) * 900} ${60 + Math.abs(Math.sin(beacon + i * 2)) * 500} L ${bx + Math.cos(beacon + i * 2 + 0.25) * 900} ${60 + Math.abs(Math.sin(beacon + i * 2 + 0.25)) * 500} Z`} fill="#ff3a2a" opacity={0.12 * alarm} />
              </g>
            ))
          : null}
      </SvgLayer>
      {/* floor */}
      <SvgLayer depth={0.75}>
        <defs>
          <linearGradient id={`floor-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mixColor(T.floor, T.light, 0.18)} />
            <stop offset="1" stopColor={T.floor} />
          </linearGradient>
        </defs>
        <rect x={-700} y={760} width={W + 1400} height={700} fill={`url(#floor-${tone})`} />
        {Array.from({length: 13}).map((_, i) => (
          <line key={i} x1={W / 2 + (i - 6) * 120} y1={760} x2={W / 2 + (i - 6) * 520} y2={H + 300} stroke="#ffffff" strokeOpacity={0.04} strokeWidth={3} />
        ))}
        <ellipse cx={W / 2} cy={790} rx={760} ry={40} fill={T.light} opacity={0.12 * screenGlow} />
        {rr[0] ? <ConsoleRow t={t} tone={tone} y={900} s={330} seats={rr[0]} view={rowView} alarm={alarm} worry={worry} /> : null}
      </SvgLayer>
      {rr[1] ? (
        <SvgLayer depth={0.9}>
          <ConsoleRow t={t} tone={tone} y={1060} s={420} seats={rr[1]} view={rowView} alarm={alarm} worry={worry} />
        </SvgLayer>
      ) : null}
      {children ? <SvgLayer depth={1}>{children}</SvgLayer> : null}
      {fg ? (
        <SvgLayer depth={1.5}>
          <path d={`M -600 ${H + 10} L -600 ${H - 70} L 380 ${H - 90} L 520 ${H - 40} L 1400 ${H - 40} L 1540 ${H - 90} L ${W + 600} ${H - 70} L ${W + 600} ${H + 10} Z`} fill="#020408" stroke={INK} strokeWidth={4} />
          {Array.from({length: 26}).map((_, i) => (
            <rect key={i} x={-500 + i * 110} y={H - 60} width={26} height={8} rx={3} fill={i % 4 === 0 ? (alarm > 0 ? '#ff3a2a' : T.accent) : '#5aff9a'} opacity={0.35 + 0.5 * (noise(t * 0.03 + i * 2, 6) > -0.2 ? 1 : 0)} />
          ))}
        </SvgLayer>
      ) : null}
      {/* alarm wash */}
      {alarm > 0 ? (
        <SvgLayer depth={0}>
          <rect x={0} y={0} width={W} height={H} fill="#ff1a1a" opacity={0.14 * pulse} style={{mixBlendMode: 'screen'}} />
        </SvgLayer>
      ) : null}
    </>
  );
};

/** helper: a pseudo-random rows set of analysts in different outfits */
export const analystsRow = (xs: number[], seed = 1, pose?: Seat['pose']): Seat[] => {
  const OUT: Outfit[] = [
    {body: '#2f6f9f', bodyShade: '#225478', sleeve: true, shirt: '#eef3f6', shoes: '#111', headset: '#3d4350', hair: '#3a2a22'},
    {body: '#8a5bc2', bodyShade: '#6c45a0', sleeve: true, shirt: '#f3ead6', shoes: '#111', headset: '#3d4350', hair: '#7a4a22', glasses: true},
    {body: '#2f9f8a', bodyShade: '#227a6a', sleeve: true, shirt: '#f3ead6', shoes: '#111', headset: '#3d4350', hair: '#1f1a1a'},
    {body: '#4f6b3a', bodyShade: '#3b5229', sleeve: true, shirt: '#e8e2cf', shoes: '#111', hair: '#2b2230', pockets: true},
    {body: '#b5523a', bodyShade: '#8f3f2c', sleeve: true, shirt: '#f3ead6', shoes: '#111', headset: '#3d4350', hair: '#5a3a22'},
  ];
  const r = rng(seed);
  return xs.map((x, i) => ({outfit: OUT[(i + Math.floor(r() * 5)) % OUT.length], x, seed: seed * 10 + i, turn: 0.2 + r() * 0.5, pose}));
};

export const clampTone = (k: number): Tone => (k < 0.5 ? 'dark' : 'alert');
export {clamp};
