/**
 * Silhouette people for the recreations. Faces are never drawn: miners, rescuers and families are dark shapes
 * rim-lit by lamps, which keeps the film serious and avoids inventing anyone's likeness.
 *
 * Coordinates: feet at (0,0), a standing adult is about 180 units tall. Place with x, y (feet) and s (scale).
 */
import React from 'react';
import {AMBER, COLD} from './Atmos';

export type Pose = 'walk' | 'stand' | 'dig' | 'push' | 'carry' | 'sit' | 'crouch' | 'shovel' | 'look';

type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const from = (p: Pt, len: number, deg: number): Pt => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len];
const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

type Rig = {hip: Pt; neck: Pt; head: Pt; legs: [Pt, Pt, Pt][]; arms: [Pt, Pt, Pt][]; tool?: React.ReactNode; lean: number};

/** forward kinematics for a pose at phase p (radians) */
const rig = (pose: Pose, p: number, tool: Tool | undefined, ink: string): Rig => {
  let lean = 0;
  let hipY = -92;
  let legA: [number, number] = [0, 0];
  let kneeA: [number, number] = [0, 0];
  let armA: [number, number] = [8, -8];
  let elbA: [number, number] = [-10, -10];
  let bob = 0;
  let headTilt = 0;
  const sw = Math.sin(p);
  switch (pose) {
    case 'walk':
      legA = [sw * 24, -sw * 24];
      kneeA = [Math.max(0, -sw) * 34, Math.max(0, sw) * 34];
      armA = [-sw * 20, sw * 20];
      elbA = [-18, -18];
      bob = Math.abs(Math.cos(p)) * 3;
      lean = 4;
      break;
    case 'push':
      lean = 34;
      legA = [sw * 18 - 6, -sw * 18 - 6];
      kneeA = [18 + Math.max(0, -sw) * 20, 18 + Math.max(0, sw) * 20];
      armA = [-80 - lean, -76 - lean];
      elbA = [6, 6];
      bob = Math.abs(Math.cos(p)) * 2;
      break;
    case 'carry':
      legA = [sw * 18, -sw * 18];
      kneeA = [Math.max(0, -sw) * 26, Math.max(0, sw) * 26];
      armA = [-160, 160];
      elbA = [40, -40];
      bob = Math.abs(Math.cos(p)) * 2;
      break;
    case 'dig': {
      const k = (Math.sin(p) + 1) / 2; // 0 = struck, 1 = raised
      lean = 22 + (1 - k) * 18;
      legA = [-14, 16];
      kneeA = [22, 8];
      armA = [-110 - k * 60, -100 - k * 60];
      elbA = [20 - k * 30, 24 - k * 30];
      headTilt = 8;
      break;
    }
    case 'shovel': {
      const k = (Math.sin(p) + 1) / 2;
      lean = 30 + k * 12;
      legA = [-18, 20];
      kneeA = [30, 16];
      armA = [-70 + k * 30, -55 + k * 30];
      elbA = [10, 14];
      break;
    }
    case 'sit':
      hipY = -26;
      legA = [-80, -70];
      kneeA = [-110, -100];
      armA = [-40, -30];
      elbA = [-60, -64];
      lean = 18;
      headTilt = 24;
      break;
    case 'crouch':
      hipY = -52;
      legA = [-70, 20];
      kneeA = [-40, 120];
      armA = [-50, -30];
      elbA = [-20, -30];
      lean = 26;
      break;
    case 'look':
      armA = [-150, 6];
      elbA = [30, -6];
      lean = -2;
      headTilt = -14;
      break;
    case 'stand':
    default:
      legA = [3, -3];
      armA = [6 + sw * 2, -6 - sw * 2];
      elbA = [-6, -6];
      lean = 1 + sw;
      break;
  }
  const hip: Pt = [0, hipY - bob];
  const neck = from(hip, -58, -lean); // up, leaning forward (+x)
  const head = from(neck, -17, -(lean + headTilt));
  let legs: [Pt, Pt, Pt][] = [0, 1].map((i) => {
    const knee = from(hip, 46, -legA[i]);
    const foot = from(knee, 46, -legA[i] - kneeA[i]); // shin folds back
    return [hip, knee, foot];
  });
  if (pose === 'sit') {
    // sitting on the floor, knees drawn up
    legs = [0, 1].map((i) => [hip, [hip[0] + 34 + i * 6, hip[1] - 26], [hip[0] + 50 + i * 6, 0]] as [Pt, Pt, Pt]);
  } else if (pose === 'crouch') {
    // one knee down
    legs = [
      [hip, [hip[0] + 30, hip[1] + 12], [hip[0] + 30, 0]],
      [hip, [hip[0] - 8, -6], [hip[0] - 44, -4]],
    ];
  }
  const shoulder = from(neck, 6, lean);
  const arms: [Pt, Pt, Pt][] = [0, 1].map((i) => {
    const elbow = from(shoulder, 30, -armA[i] + lean * 0.3);
    const hand = from(elbow, 28, -armA[i] - elbA[i] + lean * 0.3);
    return [shoulder, elbow, hand];
  });
  let toolNode: React.ReactNode = null;
  const hand = arms[0][2];
  if (tool === 'pick') {
    const ang = Math.atan2(hand[1] - arms[0][1][1], hand[0] - arms[0][1][0]);
    const end: Pt = [hand[0] + Math.cos(ang) * 46, hand[1] + Math.sin(ang) * 46];
    const perp = ang + Math.PI / 2;
    toolNode = (
      <g>
        <path d={line([[hand[0] - Math.cos(ang) * 14, hand[1] - Math.sin(ang) * 14], end])} stroke={ink} strokeWidth={5} strokeLinecap="round" />
        <path
          d={`M${end[0] + Math.cos(perp) * 26},${end[1] + Math.sin(perp) * 26} Q${end[0] + Math.cos(ang) * 8},${end[1] + Math.sin(ang) * 8} ${end[0] - Math.cos(perp) * 26},${end[1] - Math.sin(perp) * 26}`}
          stroke={ink}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  } else if (tool === 'shovel') {
    const ang = Math.atan2(hand[1] - arms[0][1][1], hand[0] - arms[0][1][0]);
    const end: Pt = [hand[0] + Math.cos(ang) * 60, hand[1] + Math.sin(ang) * 60];
    toolNode = (
      <g>
        <path d={line([[hand[0] - Math.cos(ang) * 20, hand[1] - Math.sin(ang) * 20], end])} stroke={ink} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={end[0]} cy={end[1]} rx={13} ry={9} transform={`rotate(${(ang * 180) / Math.PI} ${end[0]} ${end[1]})`} fill={ink} />
      </g>
    );
  } else if (tool === 'lantern') {
    toolNode = (
      <g>
        <line x1={hand[0]} y1={hand[1]} x2={hand[0]} y2={hand[1] + 10} stroke={ink} strokeWidth={2} />
        <rect x={hand[0] - 7} y={hand[1] + 10} width={14} height={18} rx={3} fill="#ffcf7a" />
        <rect x={hand[0] - 8} y={hand[1] + 8} width={16} height={4} fill={ink} />
      </g>
    );
  } else if (tool === 'basket') {
    toolNode = <path d={`M${head[0] - 30},${head[1] - 14} Q${head[0]},${head[1] - 2} ${head[0] + 30},${head[1] - 14} L${head[0] + 24},${head[1] - 36} L${head[0] - 24},${head[1] - 36} Z`} fill={ink} />;
  }
  return {hip, neck, head, legs, arms, tool: toolNode, lean};
};

export type Tool = 'pick' | 'shovel' | 'lantern' | 'basket';

export const Miner: React.FC<{
  x: number;
  y: number;
  s?: number;
  t: number;
  pose?: Pose;
  speed?: number;
  phase?: number;
  facing?: 1 | -1;
  tool?: Tool;
  lamp?: boolean;
  lampColor?: string;
  ink?: string;
  rim?: string;
  rimO?: number;
  rescuer?: boolean;
  o?: number;
}> = ({x, y, s = 1, t, pose = 'walk', speed = 0.16, phase = 0, facing = 1, tool, lamp = true, lampColor = AMBER, ink = '#08090b', rim = AMBER, rimO = 0.45, rescuer = false, o = 1}) => {
  const p = t * speed + phase;
  const r = rig(pose, p, tool, ink);
  const helmet = (
    <g transform={`rotate(${r.lean * 0.6} ${r.head[0]} ${r.head[1]})`}>
      <circle cx={r.head[0]} cy={r.head[1]} r={12} fill={ink} />
      <path d={`M${r.head[0] - 15},${r.head[1] - 3} Q${r.head[0]},${r.head[1] - 26} ${r.head[0] + 15},${r.head[1] - 3} Z`} fill={ink} />
      <rect x={r.head[0] - 17} y={r.head[1] - 5} width={36} height={4} rx={2} fill={ink} />
      {rescuer ? <rect x={r.head[0] + 4} y={r.head[1] + 2} width={11} height={11} rx={4} fill={ink} /> : null}
    </g>
  );
  const body = (col: string, dx = 0, dy = 0) => (
    <g transform={`translate(${dx} ${dy})`} stroke={col} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {r.legs.map((l, i) => (
        <path key={`l${i}`} d={line(l)} strokeWidth={15} />
      ))}
      <path d={line([r.hip, r.neck])} strokeWidth={30} />
      {rescuer ? <rect x={r.neck[0] - 30} y={r.neck[1] + 4} width={18} height={44} rx={7} fill={col} stroke="none" transform={`rotate(${r.lean} ${r.neck[0]} ${r.neck[1]})`} /> : null}
      {r.arms.map((a, i) => (
        <path key={`a${i}`} d={line(a)} strokeWidth={11} />
      ))}
    </g>
  );
  const lampPos: [number, number] = [r.head[0] + 13, r.head[1] - 5];
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} opacity={o}>
      {rimO > 0 ? (
        <g opacity={rimO}>
          {body(rim, -2.5, -1.5)}
          <circle cx={r.head[0] - 2} cy={r.head[1] - 2} r={13} fill={rim} />
        </g>
      ) : null}
      {body(ink)}
      {helmet}
      {r.tool}
      {lamp ? (
        <g>
          {[16, 10, 6].map((rr, j) => (
            <circle key={rr} cx={lampPos[0]} cy={lampPos[1]} r={rr} fill={rescuer ? COLD : lampColor} opacity={[0.07, 0.14, 0.3][j]} />
          ))}
          <circle cx={lampPos[0]} cy={lampPos[1]} r={2.6} fill="#fff6e0" />
        </g>
      ) : null}
    </g>
  );
};

/** head-lamp position in screen space (for beams), matching Miner's rig */
export const lampAt = (x: number, y: number, s: number, t: number, pose: Pose = 'walk', speed = 0.16, phase = 0, facing: 1 | -1 = 1): [number, number] => {
  const r = rig(pose, t * speed + phase, undefined, '#000');
  return [x + (r.head[0] + 13) * s * facing, y + (r.head[1] - 5) * s];
};

/** a woman in a sari with the end drawn over her head; hands folded or holding a child's hand */
export const Woman: React.FC<{x: number; y: number; s?: number; t: number; phase?: number; facing?: 1 | -1; ink?: string; rim?: string; rimO?: number; pose?: 'stand' | 'walk' | 'grieve'}> = ({
  x,
  y,
  s = 1,
  t,
  phase = 0,
  facing = 1,
  ink = '#07080a',
  rim = AMBER,
  rimO = 0.35,
  pose = 'stand',
}) => {
  const sway = Math.sin(t * 0.04 + phase) * (pose === 'walk' ? 3 : 1.2);
  const bow = pose === 'grieve' ? 14 : 0;
  const shape = (col: string, dx = 0, dy = 0) => (
    <g transform={`translate(${dx} ${dy})`} fill={col}>
      <path d={`M${-30 + sway},0 L${30 + sway},0 L${20 + sway * 0.6},-86 Q${18},-126 ${10 + bow * 0.4},-138 L${-12 + bow * 0.2},-138 Q${-20},-120 ${-22 + sway * 0.6},-86 Z`} />
      <path d={`M${-12 + bow},-138 Q${-16 + bow},-170 ${2 + bow},-172 Q${18 + bow},-170 ${16 + bow},-150 L${24 + bow * 0.6},-104 L${-16 + bow * 0.4},-112 Z`} />
      <ellipse cx={8 + bow * 0.4} cy={-114} rx={12} ry={8} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      {rimO > 0 ? <g opacity={rimO}>{shape(rim, -2.5, -2)}</g> : null}
      {shape(ink)}
    </g>
  );
};

/** a small child standing close (pairs with Woman) */
export const Child: React.FC<{x: number; y: number; s?: number; t: number; ink?: string; rim?: string; rimO?: number}> = ({x, y, s = 1, t, ink = '#07080a', rim = AMBER, rimO = 0.35}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[rimO > 0 ? [rim, -2, -1.5, rimO] : null, [ink, 0, 0, 1]].filter(Boolean).map((v, i) => {
      const [col, dx, dy, o] = v as [string, number, number, number];
      return (
        <g key={i} transform={`translate(${dx} ${dy})`} opacity={o} fill={col} stroke={col} strokeLinecap="round">
          <path d="M-14,0 L14,0 L10,-58 L-10,-58 Z" stroke="none" />
          <circle cx={0} cy={-70 + Math.sin(t * 0.05) * 0.8} r={11} stroke="none" />
          <path d="M-9,-52 L-20,-26" strokeWidth={7} fill="none" />
        </g>
      );
    })}
  </g>
);
