/**
 * Stickman renderer (SVG). Draws a rig Pose in a consistent documentary-stickman
 * style: round white head with a shade crescent, big expressive eyes and brows,
 * phoneme-driven mouth, colourful bean torso with outfit details, thin ink limbs.
 *
 * Everything is drawn in character units (1 unit ≈ full height) inside one
 * transformed <g>, so line widths and proportions stay identical at every size.
 */
import React from 'react';
import {DIM, Face, Limb, Mouth, Pose, Vec, add, bodyPoints, dir, limbJoints} from './rig';

export const INK = '#211b24';
export const SKIN = '#f7f3ec';
export const SKIN_SHADE = '#dcd4c8';

export type Hat =
  | {kind: 'officer'; crown: string; band: string; visor: string; badge: string}
  | {kind: 'helmet'; color: string; strap?: string}
  | {kind: 'beret'; color: string}
  | {kind: 'grad'; color: string; tassel: string}
  | {kind: 'chef'; color: string}
  | {kind: 'kepi'; color: string; band: string; plume?: string}
  | {kind: 'none'};

export type Outfit = {
  body: string;
  bodyShade: string;
  sleeve?: boolean;
  lapels?: string; // jacket lapels
  shirt?: string; // visible shirt collar
  tie?: string;
  scarf?: string;
  belt?: string;
  buckle?: string;
  boards?: string; // shoulder boards
  boardStar?: string;
  buttons?: string;
  pockets?: boolean;
  badge?: string; // small chest badge
  shoes: string;
  hat?: Hat;
  hair?: string;
  /** hair shape: default is a small cap; documentary portraits use bigger, recognisable shapes */
  hairStyle?: 'swept' | 'short' | 'swoop' | 'bun' | 'bob';
  glasses?: boolean;
  headset?: string;
  /** glossy highlight on the jacket (leather) 0..1 */
  sheen?: number;
  /** tie runs down to the belt instead of a short knot */
  tieLong?: boolean;
};

export type Light = {
  /** multiplicative tint (scene light colour) and how much of it */
  tint?: string;
  amount?: number;
  /** world-space light side: -1 left … 1 right */
  side?: number;
  /** coloured rim along the outline on the light side */
  rim?: string;
  rimAmount?: number;
};

export type HeldProp = (hand: Vec, foreArmAngle: number) => React.ReactNode;

export type StickmanProps = {
  id: string;
  pose: Pose;
  outfit: Outfit;
  x: number; // screen px of the feet anchor
  y: number;
  scale: number; // px per unit
  facing?: 1 | -1;
  rotate?: number; // degrees (camera roll)
  light?: Light;
  t?: number; // frame, for secondary motion
  shadow?: number;
  heldR?: HeldProp;
  heldL?: HeldProp;
  clipPath?: string; // e.g. url(#holdout)
  opacity?: number;
};

// ---------------------------------------------------------------------------
// colour helpers
const hex = (c: string): [number, number, number] => {
  const h = c.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
/** light a surface colour: multiply by the light tint, with a little bounce */
export const lit = (c: string, light?: Light) => {
  if (!light?.tint || !light.amount) return c;
  const C = hex(c);
  const L = hex(light.tint);
  const k = light.amount;
  const out = C.map((v, i) => {
    const mul = (v * L[i]) / 255;
    return v + (mul * 1.18 + L[i] * 0.05 - v) * k;
  });
  return toHex(out[0], out[1], out[2]);
};

const P = (v: Vec): Vec => [v[0], -v[1]]; // rig (y up) → svg (y down)
const deg = (r: number) => (r * 180) / Math.PI;
const fmt = (n: number) => Math.round(n * 10000) / 10000;
const pts = (...ps: Vec[]) => ps.map((p) => `${fmt(p[0])},${fmt(p[1])}`).join(' ');

// line widths (units)
const W_OUT = 0.013;
const W_LIMB = 0.024;

// ---------------------------------------------------------------------------
// limbs

const LimbPath: React.FC<{j: [Vec, Vec, Vec]; color?: string; width?: number}> = ({j, color = INK, width = W_LIMB}) => {
  const [a, b, c] = j.map(P);
  return (
    <polyline
      points={pts(a, b, c)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

const Sleeve: React.FC<{s: Vec; a: number; fill: string}> = ({s, a, fill}) => {
  const e = add(s, dir(a), 0.035);
  const [p, q] = [P(s), P(e)];
  return (
    <g>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={0.05 + W_OUT * 2} strokeLinecap="round" />
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={fill} strokeWidth={0.05} strokeLinecap="round" />
    </g>
  );
};

const Shoe: React.FC<{ankle: Vec; shinAbs: number; color: string; onGround: boolean}> = ({ankle, shinAbs, color, onGround}) => {
  const a = P(ankle);
  // feet stay flat when planted, follow the shin when lifted
  const tilt = onGround ? 0 : Math.max(-0.5, Math.min(0.6, shinAbs * 0.5));
  return (
    <ellipse
      cx={0}
      cy={0}
      rx={0.044}
      ry={0.021}
      transform={`translate(${fmt(a[0] + 0.018)} ${fmt(a[1] + 0.004)}) rotate(${fmt(deg(tilt))})`}
      fill={color}
      stroke={INK}
      strokeWidth={W_OUT}
    />
  );
};

// ---------------------------------------------------------------------------
// torso

const torsoPath = () => {
  // bean: slightly narrower shoulders, rounded hips (hip-local, y down)
  const top = -(DIM.torsoTop - DIM.hipY);
  const bot = DIM.hipY - DIM.torsoBot;
  const w = DIM.torsoW / 2;
  const wt = w * 0.9;
  const r = 0.085;
  return [
    `M ${-wt + r} ${top}`,
    `L ${wt - r} ${top}`,
    `Q ${wt} ${top} ${wt + 0.004} ${top + r}`,
    `C ${w + 0.012} ${top + 0.16} ${w + 0.006} ${bot - r * 0.6} ${w - r * 0.7} ${bot}`,
    `Q ${0} ${bot + 0.018} ${-w + r * 0.7} ${bot}`,
    `C ${-w - 0.006} ${bot - r * 0.6} ${-w - 0.012} ${top + 0.16} ${-wt - 0.004} ${top + r}`,
    `Q ${-wt} ${top} ${-wt + r} ${top}`,
    'Z',
  ].join(' ');
};
const TORSO = torsoPath();
const T_TOP = -(DIM.torsoTop - DIM.hipY);

const Torso: React.FC<{id: string; outfit: Outfit; turn: number; light?: Light; lightSide: number; t: number; moving: number}> = ({
  id,
  outfit,
  turn,
  light,
  lightSide,
  t,
  moving,
}) => {
  const c = (x: string) => lit(x, light);
  const tx = turn * 0.035; // details slide toward the facing side
  const clip = `${id}-torso`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={TORSO} />
        </clipPath>
      </defs>
      <path d={TORSO} fill={c(outfit.bodyShade)} />
      <g clipPath={`url(#${clip})`}>
        <path d={TORSO} fill={c(outfit.body)} transform={`translate(${fmt(lightSide * 0.04)} -0.012)`} />
        {outfit.sheen ? (
          <g fill="none" stroke="#ffffff" strokeLinecap="round">
            <path d={`M ${fmt(lightSide * 0.1)} ${T_TOP + 0.03} C ${fmt(lightSide * 0.13)} ${T_TOP + 0.12} ${fmt(lightSide * 0.12)} 0.08 ${fmt(lightSide * 0.1)} 0.02`} strokeWidth={0.022} strokeOpacity={0.16 * outfit.sheen} />
            <path d={`M ${fmt(lightSide * 0.06)} ${T_TOP + 0.08} C ${fmt(lightSide * 0.075)} ${T_TOP + 0.14} ${fmt(lightSide * 0.07)} 0.1 ${fmt(lightSide * 0.06)} 0.06`} strokeWidth={0.008} strokeOpacity={0.28 * outfit.sheen} />
          </g>
        ) : null}
        {outfit.lapels ? (
          <g>
            <polygon points={pts([tx - 0.05, T_TOP - 0.01], [tx, T_TOP + 0.14], [tx + 0.05, T_TOP - 0.01])} fill={c(outfit.shirt ?? '#efe9dc')} />
            <polygon points={pts([tx - 0.075, T_TOP], [tx - 0.005, T_TOP + 0.15], [tx - 0.03, T_TOP + 0.04])} fill={c(outfit.lapels)} stroke={INK} strokeWidth={W_OUT * 0.7} strokeLinejoin="round" />
            <polygon points={pts([tx + 0.075, T_TOP], [tx + 0.005, T_TOP + 0.15], [tx + 0.03, T_TOP + 0.04])} fill={c(outfit.lapels)} stroke={INK} strokeWidth={W_OUT * 0.7} strokeLinejoin="round" />
          </g>
        ) : outfit.shirt ? (
          <polygon points={pts([tx - 0.045, T_TOP - 0.01], [tx, T_TOP + 0.07], [tx + 0.045, T_TOP - 0.01])} fill={c(outfit.shirt)} stroke={INK} strokeWidth={W_OUT * 0.6} />
        ) : null}
        {outfit.tie ? (
          <polygon
            points={
              outfit.tieLong
                ? pts([tx - 0.012, T_TOP + 0.035], [tx + 0.012, T_TOP + 0.035], [tx + 0.026, T_TOP + 0.3], [tx, T_TOP + 0.335], [tx - 0.026, T_TOP + 0.3])
                : pts([tx - 0.012, T_TOP + 0.035], [tx + 0.012, T_TOP + 0.035], [tx + 0.02, T_TOP + 0.15], [tx, T_TOP + 0.175], [tx - 0.02, T_TOP + 0.15])
            }
            fill={c(outfit.tie)}
            stroke={INK}
            strokeWidth={W_OUT * 0.6}
            strokeLinejoin="round"
          />
        ) : null}
        {outfit.pockets
          ? [-1, 1].map((s) => {
              const px = s * 0.058 + tx * 1.2;
              return (
                <g key={s}>
                  <rect x={px - 0.027} y={T_TOP + 0.115} width={0.054} height={0.05} rx={0.008} fill={c(outfit.body)} stroke={INK} strokeWidth={W_OUT * 0.6} />
                  <path d={`M ${px - 0.029} ${T_TOP + 0.115} L ${px + 0.029} ${T_TOP + 0.115} L ${px + 0.026} ${T_TOP + 0.133} L ${px - 0.026} ${T_TOP + 0.133} Z`} fill={c(outfit.bodyShade)} stroke={INK} strokeWidth={W_OUT * 0.6} />
                  {outfit.buttons ? <circle cx={px} cy={T_TOP + 0.131} r={0.007} fill={c(outfit.buttons)} /> : null}
                </g>
              );
            })
          : null}
        {outfit.buttons
          ? [0, 1, 2, 3].map((i) => (
              <circle key={i} cx={tx * 1.3} cy={T_TOP + 0.19 + i * 0.045} r={0.0085} fill={c(outfit.buttons!)} stroke={INK} strokeWidth={W_OUT * 0.35} />
            ))
          : null}
        {outfit.badge ? (
          <g transform={`translate(${fmt(-0.06 + tx * 1.2)} ${T_TOP + 0.085})`}>
            <rect x={-0.022} y={-0.009} width={0.044} height={0.018} rx={0.004} fill={c(outfit.badge)} stroke={INK} strokeWidth={W_OUT * 0.45} />
          </g>
        ) : null}
        {outfit.belt ? (
          <g>
            <rect x={-0.2} y={-0.035} width={0.4} height={0.04} fill={c(outfit.belt)} stroke={INK} strokeWidth={W_OUT * 0.7} />
            <rect x={tx * 1.3 - 0.022} y={-0.039} width={0.044} height={0.048} rx={0.006} fill={c(outfit.buckle ?? '#d8b04a')} stroke={INK} strokeWidth={W_OUT * 0.6} />
          </g>
        ) : null}
      </g>
      <path d={TORSO} fill="none" stroke={INK} strokeWidth={W_OUT} strokeLinejoin="round" />
      {outfit.boards
        ? [-1, 1].map((s) => {
            const bx = s * 0.085 + tx * 0.6;
            const far = s === -Math.sign(turn || 1);
            return (
              <g key={s} transform={`translate(${fmt(bx)} ${T_TOP + 0.012}) rotate(${s * 8})`} opacity={far ? 0.9 : 1}>
                <rect x={-0.038} y={-0.011} width={0.076} height={0.022} rx={0.009} fill={c(outfit.boards!)} stroke={INK} strokeWidth={W_OUT * 0.7} />
                <line x1={-0.03} y1={-0.002} x2={0.03} y2={-0.002} stroke={c('#3b5aa8')} strokeWidth={0.004} />
                <line x1={-0.03} y1={0.004} x2={0.03} y2={0.004} stroke={c('#3b5aa8')} strokeWidth={0.004} />
                {outfit.boardStar ? <circle cx={0.012} cy={0.001} r={0.0065} fill={c(outfit.boardStar)} stroke={INK} strokeWidth={0.002} /> : null}
              </g>
            );
          })
        : null}
      {outfit.scarf ? <ScarfFront scarf={c(outfit.scarf)} shade={c(mix(outfit.scarf, '#7a2b10', 0.35))} turn={turn} t={t} moving={moving} /> : null}
    </g>
  );
};

const ScarfFront: React.FC<{scarf: string; shade: string; turn: number; t: number; moving: number}> = ({scarf, shade, turn, t, moving}) => {
  const tx = turn * 0.03;
  const flap = Math.sin(t * 0.45) * 0.012 * moving;
  return (
    <g>
      {/* trailing end flutters behind when moving */}
      <path
        d={`M ${-0.07} ${T_TOP + 0.02} Q ${-0.16 - moving * 0.06} ${T_TOP + 0.03 + flap} ${-0.2 - moving * 0.1} ${T_TOP + 0.07 - moving * 0.04 + flap * 2} L ${-0.18 - moving * 0.1} ${T_TOP + 0.1 - moving * 0.03 + flap * 2} Q ${-0.13 - moving * 0.04} ${T_TOP + 0.07} ${-0.06} ${T_TOP + 0.06} Z`}
        fill={shade}
        stroke={INK}
        strokeWidth={W_OUT * 0.8}
        strokeLinejoin="round"
        opacity={moving > 0.05 ? 1 : 0}
      />
      <rect x={-0.105} y={T_TOP - 0.018} width={0.21} height={0.052} rx={0.024} fill={scarf} stroke={INK} strokeWidth={W_OUT * 0.8} />
      <path
        d={`M ${tx + 0.02} ${T_TOP + 0.02} L ${tx + 0.06} ${T_TOP + 0.02} L ${tx + 0.07 + flap} ${T_TOP + 0.15} L ${tx + 0.025 + flap} ${T_TOP + 0.155} Z`}
        fill={scarf}
        stroke={INK}
        strokeWidth={W_OUT * 0.8}
        strokeLinejoin="round"
      />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={tx + 0.028 + i * 0.016 + flap} y1={T_TOP + 0.155} x2={tx + 0.028 + i * 0.016 + flap} y2={T_TOP + 0.172} stroke={INK} strokeWidth={0.005} strokeLinecap="round" />
      ))}
      <line x1={tx + 0.025} y1={T_TOP + 0.07} x2={tx + 0.064} y2={T_TOP + 0.068} stroke={shade} strokeWidth={0.008} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// head & face (head-local units: radius = 1, y down)

const Eye: React.FC<{
  id: string;
  cx: number;
  cy: number;
  sx: number;
  face: Face;
  skin: string;
  lidTilt: number;
}> = ({id, cx, cy, sx, face, skin, lidTilt}) => {
  const kind = face.blink > 0.82 ? 'shut' : face.eyes;
  const r = kind === 'wide' ? 0.25 : 0.215;
  const pr = kind === 'wide' ? 0.085 : 0.112;
  const lx = face.look[0] * 0.085;
  const ly = face.look[1] * 0.075;
  const sw = 0.058;
  if (kind === 'happy') {
    return (
      <path d={`M ${cx - r * 0.9 * sx} ${cy + 0.06} Q ${cx} ${cy - r * 0.95} ${cx + r * 0.9 * sx} ${cy + 0.06}`} fill="none" stroke={INK} strokeWidth={0.075} strokeLinecap="round" />
    );
  }
  if (kind === 'shut') {
    return (
      <path d={`M ${cx - r * 0.95 * sx} ${cy - 0.01} Q ${cx} ${cy + r * 0.55} ${cx + r * 0.95 * sx} ${cy - 0.01}`} fill="none" stroke={INK} strokeWidth={0.075} strokeLinecap="round" />
    );
  }
  const clip = `${id}`;
  const lid = kind === 'squint' ? Math.max(0.42, face.blink) : face.blink;
  const lidY = cy - r + 2 * r * lid;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <ellipse cx={cx} cy={cy} rx={r * sx} ry={r} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={r * sx} ry={r} fill="#ffffff" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={cx + lx * sx} cy={cy + ly} r={pr} fill={INK} />
        <circle cx={cx + lx * sx + pr * 0.38} cy={cy + ly - pr * 0.42} r={pr * 0.34} fill="#ffffff" />
        {lid > 0.01 || Math.abs(lidTilt) > 0.01 ? (
          <g transform={`rotate(${fmt(lidTilt)} ${cx} ${cy})`}>
            <rect x={cx - r * 1.6} y={cy - r * 1.8} width={r * 3.2} height={Math.max(0, lidY - (cy - r * 1.8))} fill={skin} />
            {lid > 0.01 ? <line x1={cx - r * 1.4} y1={lidY} x2={cx + r * 1.4} y2={lidY} stroke={INK} strokeWidth={0.05} /> : null}
          </g>
        ) : null}
        {kind === 'squint' ? <rect x={cx - r * 1.4} y={cy + r * 0.62} width={r * 2.8} height={r} fill={skin} /> : null}
      </g>
      <ellipse cx={cx} cy={cy} rx={r * sx} ry={r} fill="none" stroke={INK} strokeWidth={sw} />
    </g>
  );
};

const MouthShape: React.FC<{id: string; m: Mouth; x: number; y: number; light?: Light}> = ({id, m, x, y, light}) => {
  const w = (0.22 + 0.24 * m.wide) * (1 - 0.42 * m.round);
  const h = m.open * 0.36 * (1 + 0.2 * m.round);
  const cornerY = y - m.smile * 0.075;
  const midY = y + m.smile * 0.06;
  if (h < 0.035) {
    const ww = w * (1 - 0.18 * m.lipIn);
    return (
      <path
        d={`M ${x - ww / 2} ${cornerY} Q ${x} ${midY + m.smile * 0.05} ${x + ww / 2} ${cornerY}`}
        fill="none"
        stroke={INK}
        strokeWidth={0.068 + m.lipIn * 0.02}
        strokeLinecap="round"
      />
    );
  }
  const k = 0.28 + 0.24 * m.round;
  const top = midY - h * (0.22 + 0.38 * m.round);
  const bot = midY + h * (0.95 - 0.1 * m.round);
  const d = [
    `M ${x - w / 2} ${cornerY}`,
    `C ${x - w * k} ${top} ${x + w * k} ${top} ${x + w / 2} ${cornerY}`,
    `C ${x + w * (k + 0.06)} ${bot} ${x - w * (k + 0.06)} ${bot} ${x - w / 2} ${cornerY}`,
    'Z',
  ].join(' ');
  const clip = `${id}`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={lit('#5b1d2c', light)} />
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={x} cy={bot + h * 0.05} rx={w * 0.38} ry={h * 0.42} fill={lit('#e86a74', light)} />
        {m.teeth > 0.05 ? <rect x={x - w} y={top - 0.1} width={w * 2} height={0.1 + h * 0.26 * m.teeth + 0.02} fill="#ffffff" /> : null}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={0.06} strokeLinejoin="round" />
    </g>
  );
};

const Brow: React.FC<{cx: number; cy: number; side: number; up: number; ang: number; sx: number}> = ({cx, cy, side, up, ang, sx}) => {
  const by = cy - 0.37 - up * 0.13;
  const half = 0.19 * sx;
  const outer: Vec = [cx + side * half, by - ang * 0.035 + 0.015];
  const inner: Vec = [cx - side * half, by + ang * 0.15];
  const ctrl: Vec = [cx, by - 0.07 - up * 0.02];
  return (
    <path
      d={`M ${fmt(outer[0])} ${fmt(outer[1])} Q ${fmt(ctrl[0])} ${fmt(ctrl[1])} ${fmt(inner[0])} ${fmt(inner[1])}`}
      fill="none"
      stroke={INK}
      strokeWidth={0.085}
      strokeLinecap="round"
    />
  );
};

const Sweat: React.FC<{x: number; t: number; amount: number}> = ({x, t, amount}) => {
  if (amount <= 0.01) return null;
  const cyc = (t % 36) / 36;
  const y = -0.35 + cyc * 0.55;
  const o = amount * Math.min(1, (1 - cyc) * 3) * Math.min(1, cyc * 8);
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <path d="M 0 -0.14 C 0.04 -0.06 0.075 -0.01 0.075 0.03 A 0.075 0.075 0 0 1 -0.075 0.03 C -0.075 -0.01 -0.04 -0.06 0 -0.14 Z" fill="#8fd8ff" stroke={INK} strokeWidth={0.035} />
      <ellipse cx={-0.025} cy={0.02} rx={0.017} ry={0.03} fill="#ffffff" />
    </g>
  );
};

const OfficerCap: React.FC<{hat: Extract<Hat, {kind: 'officer'}>; turn: number; back: boolean; light?: Light}> = ({hat, turn, back, light}) => {
  const c = (x: string) => lit(x, light);
  const tx = turn * 0.32;
  return (
    <g>
      {/* crown: the wide, flat Soviet service cap top */}
      <path
        d={`M ${-1.18 + tx * 0.25} -0.92 C ${-1.25 + tx * 0.2} -1.18 ${1.25 + tx * 0.2} -1.2 ${1.2 + tx * 0.25} -0.92 C ${1.0} -0.8 ${-1.0} -0.8 ${-1.18 + tx * 0.25} -0.92 Z`}
        fill={c(hat.crown)}
        stroke={INK}
        strokeWidth={0.06}
        strokeLinejoin="round"
      />
      <path d={`M -0.88 -0.88 C -0.5 -1.0 0.6 -1.02 0.95 -0.9`} fill="none" stroke={c(mix(hat.crown, '#000000', 0.25))} strokeWidth={0.05} strokeLinecap="round" />
      <path d={`M -0.9 -0.6 L -0.86 -0.86 C -0.4 -0.93 0.4 -0.93 0.86 -0.86 L 0.9 -0.6 C 0.4 -0.66 -0.4 -0.66 -0.9 -0.6 Z`} fill={c(hat.band)} stroke={INK} strokeWidth={0.06} strokeLinejoin="round" />
      {!back ? (
        <g>
          <path d={`M ${-0.62 + tx} -0.6 C ${-0.4 + tx} -0.66 ${0.4 + tx} -0.66 ${0.62 + tx} -0.6`} fill="none" stroke={c('#d9b24c')} strokeWidth={0.045} />
          {/* cockade */}
          <g transform={`translate(${tx} -0.77)`}>
            <circle r={0.11} fill={c('#d9b24c')} stroke={INK} strokeWidth={0.035} />
            <path d={star(0.075)} fill={c(hat.badge)} stroke={INK} strokeWidth={0.02} />
          </g>
          {/* visor sweeps toward the facing side */}
          <path
            d={`M ${-0.78 + tx * 0.6} -0.6 C ${-0.5 + tx} -0.66 ${0.6 + tx} -0.66 ${0.92 + tx * 0.9} -0.58 C ${0.98 + tx} -0.44 ${0.3 + tx} -0.44 ${-0.2 + tx} -0.5 C ${-0.5 + tx * 0.6} -0.52 ${-0.7 + tx * 0.6} -0.55 ${-0.78 + tx * 0.6} -0.6 Z`}
            fill={c(hat.visor)}
            stroke={INK}
            strokeWidth={0.055}
            strokeLinejoin="round"
          />
          <path d={`M ${0.0 + tx} -0.55 C ${0.3 + tx} -0.57 ${0.6 + tx} -0.56 ${0.8 + tx} -0.53`} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.03} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const star = (r: number) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    p.push(`${fmt(Math.cos(a) * rr)},${fmt(Math.sin(a) * rr)}`);
  }
  return `M ${p.join(' L ')} Z`;
};

/** recognisable hair silhouettes, head units (r = 1, y down, facing +x) */
const HairShape: React.FC<{style: 'swept' | 'short' | 'swoop' | 'bun' | 'bob'; color: string; fx: number}> = ({style, color, fx}) => {
  const f = (x: number) => fmt(x + fx * 0.45);
  const dark = mix(color, '#000000', 0.3);
  const light = mix(color, '#ffffff', 0.35);
  if (style === 'bun')
    // neat cap of hair with a round bun on top (grandmothers, mothers, teachers)
    return (
      <g strokeLinejoin="round">
        <circle cx={f(-0.12)} cy={-1.12} r={0.34} fill={color} stroke={INK} strokeWidth={0.06} />
        <path d={`M ${f(0.7)} -0.6 C ${f(0.66)} -1.0 ${f(0.2)} -1.16 ${f(-0.3)} -1.12 C ${f(-0.8)} -1.06 ${f(-1.04)} -0.72 ${f(-1.02)} -0.3 L ${f(-0.9)} -0.28 C ${f(-0.86)} -0.62 ${f(-0.6)} -0.86 ${f(-0.2)} -0.9 C ${f(0.2)} -0.94 ${f(0.5)} -0.82 ${f(0.7)} -0.6 Z`} fill={color} stroke={INK} strokeWidth={0.06} />
        <path d={`M ${f(0.35)} -0.97 C ${f(0.1)} -1.07 ${f(-0.25)} -1.08 ${f(-0.55)} -1.0`} fill="none" stroke={light} strokeWidth={0.03} strokeLinecap="round" />
      </g>
    );
  if (style === 'bob')
    // chin-length bob framing the face
    return (
      <g strokeLinejoin="round">
        <path d={`M ${f(0.98)} 0.32 C ${f(1.16)} -0.4 ${f(0.92)} -1.2 ${f(0.0)} -1.22 C ${f(-0.92)} -1.2 ${f(-1.16)} -0.4 ${f(-0.98)} 0.32 L ${f(-0.8)} 0.32 C ${f(-0.86)} -0.3 ${f(-0.72)} -0.76 ${f(-0.22)} -0.86 C ${f(0.3)} -0.92 ${f(0.76)} -0.72 ${f(0.8)} 0.32 Z`} fill={color} stroke={INK} strokeWidth={0.06} />
        <path d={`M ${f(0.5)} -1.0 C ${f(0.2)} -1.14 ${f(-0.2)} -1.14 ${f(-0.5)} -1.02`} fill="none" stroke={light} strokeWidth={0.035} strokeLinecap="round" />
        <path d={`M ${f(0.92)} -0.2 C ${f(0.95)} 0.0 ${f(0.92)} 0.15 ${f(0.88)} 0.28`} fill="none" stroke={dark} strokeWidth={0.03} strokeLinecap="round" />
      </g>
    );
  if (style === 'swept')
    // full, silver, brushed straight back with a few points at the crown
    return (
      <g strokeLinejoin="round">
        <path
          d={`M ${f(0.64)} -0.72 C ${f(0.6)} -1.06 ${f(0.22)} -1.27 ${f(-0.22)} -1.24 L ${f(-0.42)} -1.34 L ${f(-0.5)} -1.2 L ${f(-0.8)} -1.24 L ${f(-0.8)} -1.05 L ${f(-1.1)} -1.0 L ${f(-1.0)} -0.8 C ${f(-1.07)} -0.62 ${f(-1.06)} -0.46 ${f(-0.99)} -0.3 C ${f(-0.9)} -0.52 ${f(-0.72)} -0.82 ${f(-0.3)} -0.93 C ${f(0.05)} -0.99 ${f(0.38)} -0.91 ${f(0.64)} -0.72 Z`}
          fill={color}
          stroke={INK}
          strokeWidth={0.06}
        />
        <g fill="none" stroke={dark} strokeWidth={0.035} strokeLinecap="round">
          <path d={`M ${f(0.45)} -0.92 C ${f(0.2)} -1.1 ${f(-0.2)} -1.12 ${f(-0.55)} -1.08`} />
          <path d={`M ${f(0.25)} -0.98 C ${f(-0.05)} -1.0 ${f(-0.45)} -0.96 ${f(-0.82)} -0.86`} />
        </g>
        <path d={`M ${f(0.5)} -1.0 C ${f(0.25)} -1.16 ${f(-0.1)} -1.2 ${f(-0.35)} -1.17`} fill="none" stroke={light} strokeWidth={0.04} strokeLinecap="round" />
      </g>
    );
  if (style === 'short')
    // short, dark, neat, slightly higher on the forehead
    return (
      <g strokeLinejoin="round">
        <path
          d={`M ${f(0.62)} -0.68 C ${f(0.55)} -0.98 ${f(0.15)} -1.13 ${f(-0.32)} -1.1 C ${f(-0.76)} -1.04 ${f(-1.0)} -0.76 ${f(-1.02)} -0.4 L ${f(-0.93)} -0.34 C ${f(-0.86)} -0.62 ${f(-0.62)} -0.87 ${f(-0.25)} -0.92 C ${f(0.08)} -0.95 ${f(0.38)} -0.86 ${f(0.62)} -0.68 Z`}
          fill={color}
          stroke={INK}
          strokeWidth={0.06}
        />
        <path d={`M ${f(0.15)} -1.06 C ${f(0.05)} -0.98 ${f(0.0)} -0.95 ${f(-0.05)} -0.93`} fill="none" stroke={dark} strokeWidth={0.03} strokeLinecap="round" />
        <path d={`M ${f(0.35)} -0.97 C ${f(0.1)} -1.07 ${f(-0.25)} -1.08 ${f(-0.55)} -1.0`} fill="none" stroke={light} strokeWidth={0.03} strokeLinecap="round" />
      </g>
    );
  // swoop: voluminous golden hair swept forward over the brow
  return (
    <g strokeLinejoin="round">
      <path
        d={`M ${f(0.8)} -0.5 C ${f(0.98)} -0.82 ${f(0.72)} -1.2 ${f(0.15)} -1.28 C ${f(-0.42)} -1.34 ${f(-0.98)} -1.12 ${f(-1.12)} -0.72 C ${f(-1.18)} -0.5 ${f(-1.12)} -0.3 ${f(-1.0)} -0.16 L ${f(-0.9)} -0.3 C ${f(-0.92)} -0.6 ${f(-0.7)} -0.86 ${f(-0.3)} -0.9 C ${f(0.1)} -0.92 ${f(0.45)} -0.82 ${f(0.62)} -0.66 C ${f(0.7)} -0.6 ${f(0.74)} -0.55 ${f(0.8)} -0.5 Z`}
        fill={color}
        stroke={INK}
        strokeWidth={0.06}
      />
      <path d={`M ${f(-0.2)} -1.0 C ${f(0.3)} -1.08 ${f(0.72)} -0.92 ${f(0.8)} -0.52 C ${f(0.62)} -0.74 ${f(0.3)} -0.86 ${f(-0.2)} -0.9 Z`} fill={light} opacity={0.55} />
      <g fill="none" stroke={dark} strokeWidth={0.035} strokeLinecap="round">
        <path d={`M ${f(-0.7)} -1.06 C ${f(-0.2)} -1.2 ${f(0.4)} -1.12 ${f(0.75)} -0.8`} />
        <path d={`M ${f(-0.95)} -0.72 C ${f(-0.5)} -1.0 ${f(0.1)} -1.04 ${f(0.55)} -0.86`} />
      </g>
    </g>
  );
};

const Head: React.FC<{id: string; face: Face; outfit: Outfit; light?: Light; lightSide: number; t: number}> = ({id, face, outfit, light, lightSide, t}) => {
  const skin = lit(SKIN, light);
  const shade = lit(SKIN_SHADE, light);
  const turn = face.turn;
  const fx = turn * 0.3;
  const clip = `${id}-head`;
  const eyeY = -0.06;
  const back = !!face.back;
  const eyes = [-1, 1].map((s) => {
    const compress = Math.sign(turn) === s ? 1 - 0.28 * Math.abs(turn) : 1;
    const x = s * 0.38 * (1 - 0.22 * Math.abs(turn)) + fx;
    return {s, x, sx: compress};
  });
  // angry brows also pull the upper lids down at the inner corner
  const lidTilt = (s: number) => -s * Math.max(0, face.browAng) * 14 + s * Math.max(0, -face.browAng) * 6;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <circle r={1} />
        </clipPath>
      </defs>
      {outfit.headset && !back ? (
        <path d={`M ${-0.95 + fx * 0.5} 0.05 C ${-1.12} -1.25 ${1.12} -1.25 ${0.95 + fx * 0.5} 0.05`} fill="none" stroke={INK} strokeWidth={0.1} strokeLinecap="round" />
      ) : null}
      <circle r={1} fill={shade} />
      <g clipPath={`url(#${clip})`}>
        <circle r={1} cx={lightSide * 0.16} cy={-0.13} fill={skin} />
      </g>
      <circle r={1} fill="none" stroke={INK} strokeWidth={0.07} />
      {back && outfit.hair && !(outfit.hat && outfit.hat.kind !== 'none') ? (
        <g clipPath={`url(#${clip})`}>
          <path d="M -1.1 0.62 C -0.8 0.5 -0.45 0.74 0 0.7 C 0.45 0.74 0.8 0.5 1.1 0.62 L 1.1 -1.2 L -1.1 -1.2 Z" fill={lit(outfit.hair, light)} />
          <path d="M -0.55 -0.55 C -0.3 -0.75 0.2 -0.78 0.5 -0.6" fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={0.08} strokeLinecap="round" />
        </g>
      ) : null}
      {outfit.hair && outfit.hairStyle && !back && !(outfit.hat && outfit.hat.kind !== 'none') ? (
        <HairShape style={outfit.hairStyle} color={lit(outfit.hair, light)} fx={fx} />
      ) : null}
      {outfit.hair && !outfit.hairStyle && !(outfit.hat && outfit.hat.kind !== 'none') ? (
        <path
          d={`M ${-0.55 + fx * 0.4} -0.83 C ${-0.35} -1.12 ${0.25} -1.16 ${0.55 + fx * 0.6} -0.86 C ${0.4} -0.98 ${0.1} -0.96 ${0.05 + fx * 0.3} -0.9 C ${-0.1} -0.98 ${-0.35} -0.95 ${-0.55 + fx * 0.4} -0.83 Z`}
          fill={lit(outfit.hair, light)}
          stroke={INK}
          strokeWidth={0.06}
          strokeLinejoin="round"
        />
      ) : null}
      {!back ? (
        <g>
          {eyes.map((e) => (
            <Eye key={e.s} id={`${id}-eye${e.s}`} cx={e.x} cy={eyeY} sx={e.sx} face={face} skin={skin} lidTilt={lidTilt(e.s)} />
          ))}
          {outfit.glasses
            ? (
                <g fill="none" stroke={INK} strokeWidth={0.055}>
                  {eyes.map((e) => (
                    <ellipse key={e.s} cx={e.x} cy={eyeY} rx={0.3 * e.sx} ry={0.29} fill="#bfe6ff" fillOpacity={0.18} />
                  ))}
                  <path d={`M ${eyes[0].x + 0.3 * eyes[0].sx} ${eyeY - 0.04} Q ${(eyes[0].x + eyes[1].x) / 2} ${eyeY - 0.1} ${eyes[1].x - 0.3 * eyes[1].sx} ${eyeY - 0.04}`} />
                </g>
              )
            : null}
          {eyes.map((e) => (
            <Brow key={e.s} cx={e.x} cy={eyeY - (outfit.glasses ? 0.05 : 0)} side={e.s} up={face.browUp} ang={face.browAng} sx={e.sx} />
          ))}
          <MouthShape id={`${id}-mouth`} m={face.mouth} x={fx * 1.05} y={0.47} light={light} />
          <Sweat x={-Math.sign(turn || 1) * 0.72 + fx * 0.3} t={t} amount={face.sweat} />
        </g>
      ) : null}
      {outfit.headset ? (
        <g>
          <ellipse cx={-0.86 + fx * 0.25} cy={0.02} rx={0.17} ry={0.24} fill={lit(outfit.headset, light)} stroke={INK} strokeWidth={0.06} />
          {!back ? <path d={`M ${-0.86 + fx * 0.25} 0.2 C ${-0.7} 0.62 ${-0.2 + fx} 0.66 ${0.05 + fx} 0.58`} fill="none" stroke={INK} strokeWidth={0.06} strokeLinecap="round" /> : null}
          {!back ? <circle cx={0.07 + fx} cy={0.58} r={0.07} fill={INK} /> : null}
        </g>
      ) : null}
      {outfit.hat && outfit.hat.kind === 'officer' ? <OfficerCap hat={outfit.hat} turn={turn} back={back} light={light} /> : null}
      {outfit.hat && outfit.hat.kind === 'helmet' ? (
        <g>
          <path
            d={`M -1.12 -0.28 C -1.2 -1.25 1.2 -1.25 1.12 -0.28 C 0.6 -0.36 -0.6 -0.36 -1.12 -0.28 Z`}
            fill={lit(outfit.hat.color, light)}
            stroke={INK}
            strokeWidth={0.07}
            strokeLinejoin="round"
          />
          <path d="M -0.7 -0.85 C -0.4 -1.02 0.3 -1.05 0.62 -0.9" fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={0.06} strokeLinecap="round" />
          <path d={`M -1.2 -0.27 C -0.6 -0.2 0.6 -0.2 1.2 -0.27`} fill="none" stroke={INK} strokeWidth={0.09} strokeLinecap="round" />
          {!back && outfit.hat.strap ? <path d="M -0.95 -0.25 C -0.8 0.55 0.8 0.55 0.95 -0.25" fill="none" stroke={lit(outfit.hat.strap, light)} strokeWidth={0.05} /> : null}
        </g>
      ) : null}
      {outfit.hat && outfit.hat.kind === 'kepi' ? (
        <g>
          <path d={`M -0.82 -0.55 L -0.7 -1.45 C -0.2 -1.55 0.3 -1.55 0.76 -1.42 L 0.86 -0.55 Z`} fill={lit(outfit.hat.color, light)} stroke={INK} strokeWidth={0.07} strokeLinejoin="round" />
          <path d="M -0.84 -0.72 L 0.88 -0.72 L 0.86 -0.55 L -0.82 -0.55 Z" fill={lit(outfit.hat.band, light)} stroke={INK} strokeWidth={0.05} />
          {!back ? <path d={`M ${0.1 + turn * 0.4} -0.56 C ${0.5 + turn * 0.4} -0.5 ${0.95 + turn * 0.3} -0.44 ${1.15 + turn * 0.3} -0.5 C ${0.9} -0.6 ${0.5} -0.62 ${0.1 + turn * 0.4} -0.56 Z`} fill={INK} /> : null}
          {outfit.hat.plume ? <path d="M 0 -1.5 C -0.1 -1.9 0.2 -2.1 0.12 -2.3 C 0.35 -2.0 0.25 -1.7 0.12 -1.5 Z" fill={lit(outfit.hat.plume, light)} stroke={INK} strokeWidth={0.05} /> : null}
        </g>
      ) : null}
      {outfit.hat && outfit.hat.kind === 'grad' ? (
        <g strokeLinejoin="round">
          <path d="M -0.9 -0.5 C -0.96 -1.06 0.96 -1.06 0.9 -0.5 C 0.5 -0.58 -0.5 -0.58 -0.9 -0.5 Z" fill={lit(outfit.hat.color, light)} stroke={INK} strokeWidth={0.07} />
          <path d="M -1.42 -0.98 L 0.06 -1.3 L 1.46 -1.0 L 0.0 -0.74 Z" fill={lit(outfit.hat.color, light)} stroke={INK} strokeWidth={0.07} />
          <path d="M -1.1 -0.98 L 0.05 -1.22 L 1.1 -1.0" fill="none" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={0.05} strokeLinecap="round" />
          <path d={`M 0.03 -1.02 L ${1.18 + turn * 0.1} -0.98 L ${1.2 + turn * 0.1} -0.52`} fill="none" stroke={lit(outfit.hat.tassel, light)} strokeWidth={0.06} strokeLinecap="round" />
          <rect x={1.12 + turn * 0.1} y={-0.56} width={0.16} height={0.26} rx={0.04} fill={lit(outfit.hat.tassel, light)} stroke={INK} strokeWidth={0.04} />
          <circle cx={0.03} cy={-1.02} r={0.07} fill={lit(outfit.hat.tassel, light)} stroke={INK} strokeWidth={0.03} />
        </g>
      ) : null}
      {outfit.hat && outfit.hat.kind === 'chef' ? (
        <g strokeLinejoin="round">
          <path d="M -0.78 -0.62 L -0.82 -1.02 L 0.82 -1.02 L 0.78 -0.62 C 0.3 -0.68 -0.3 -0.68 -0.78 -0.62 Z" fill={lit(outfit.hat.color, light)} stroke={INK} strokeWidth={0.07} />
          <path d="M -0.82 -1.0 C -1.3 -1.1 -1.2 -1.75 -0.7 -1.65 C -0.6 -2.1 0.1 -2.15 0.2 -1.75 C 0.5 -2.05 1.25 -1.85 1.0 -1.4 C 1.3 -1.2 1.05 -0.92 0.82 -1.0 Z" fill={lit(outfit.hat.color, light)} stroke={INK} strokeWidth={0.07} />
          <path d="M -0.3 -1.3 C -0.2 -1.5 0.1 -1.55 0.25 -1.4" fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={0.05} strokeLinecap="round" />
        </g>
      ) : null}
      {outfit.hat && outfit.hat.kind === 'beret' ? (
        <path
          d={`M -0.95 -0.62 C -1.1 -1.15 0.3 -1.3 1.05 -0.95 C 1.15 -0.85 1.0 -0.72 0.85 -0.68 C 0.3 -0.6 -0.5 -0.58 -0.95 -0.62 Z`}
          fill={lit(outfit.hat.color, light)}
          stroke={INK}
          strokeWidth={0.07}
          strokeLinejoin="round"
        />
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------------------

export const Stickman: React.FC<StickmanProps> = ({
  id,
  pose,
  outfit,
  x,
  y,
  scale,
  facing = 1,
  rotate = 0,
  light,
  t = 0,
  shadow = 0.28,
  heldR,
  heldL,
  clipPath,
  opacity = 1,
}) => {
  const bp = bodyPoints(pose);
  const lightSide = (light?.side ?? -0.6) * facing;
  const base = pose.lean;
  const armL = limbJoints(bp.shoulderL, pose.armL, DIM.upperArm, DIM.foreArm, base);
  const armR = limbJoints(bp.shoulderR, pose.armR, DIM.upperArm, DIM.foreArm, base);
  const legL = limbJoints(bp.hipL, pose.legL, DIM.thigh, DIM.shin);
  const legR = limbJoints(bp.hipR, pose.legR, DIM.thigh, DIM.shin);
  const foreAng = (l: Limb) => base + l.a1 + l.a2;
  const footY = Math.min(legL[2][1], legR[2][1]);
  const moving = Math.min(1, Math.abs(pose.lean - 0.02) * 6);
  const headP = P(bp.head);
  const hipP = P(bp.hip);
  const leanDeg = deg(pose.lean);
  const c = (s: string) => lit(s, light);

  const drawArm = (j: [Vec, Vec, Vec], limb: Limb, held?: HeldProp) => (
    <g>
      <LimbPath j={j} />
      {outfit.sleeve ? <Sleeve s={j[0]} a={base + limb.a1} fill={c(outfit.body)} /> : null}
      {held ? held(P(j[2]), foreAng(limb)) : null}
      <circle cx={P(j[2])[0]} cy={P(j[2])[1]} r={0.021} fill={INK} />
    </g>
  );

  return (
    <g transform={`translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(rotate)}) scale(${fmt(scale * facing)} ${fmt(scale)})`} clipPath={clipPath} opacity={opacity}>
      {shadow > 0 ? (
        <ellipse cx={pose.root[0] + 0.01} cy={0.004} rx={0.2 - Math.min(0.08, footY * 0.5)} ry={0.032} fill="#000" opacity={shadow * (1 - Math.min(0.6, footY * 2))} />
      ) : null}
      {/* far side */}
      <LimbPath j={legL} />
      <Shoe ankle={legL[2]} shinAbs={pose.legL.a1 + pose.legL.a2} color={c(outfit.shoes)} onGround={legL[2][1] < DIM.ankle + 0.006} />
      {drawArm(armL, pose.armL, heldL)}
      <LimbPath j={legR} />
      <Shoe ankle={legR[2]} shinAbs={pose.legR.a1 + pose.legR.a2} color={c(outfit.shoes)} onGround={legR[2][1] < DIM.ankle + 0.006} />
      {/* torso */}
      <g transform={`translate(${fmt(hipP[0])} ${fmt(hipP[1])}) rotate(${fmt(leanDeg)})`}>
        <Torso id={id} outfit={outfit} turn={pose.face.back ? -pose.face.turn : pose.face.turn} light={light} lightSide={lightSide} t={t} moving={moving} />
      </g>
      {/* head */}
      <g transform={`translate(${fmt(headP[0])} ${fmt(headP[1] - pose.headNod)}) rotate(${fmt(leanDeg * 0.4 + deg(pose.headTilt))}) scale(${DIM.headR})`}>
        <Head id={id} face={pose.face} outfit={outfit} light={light} lightSide={lightSide / 1} t={t} />
      </g>
      {/* near side */}
      {drawArm(armR, pose.armR, heldR)}
    </g>
  );
};
