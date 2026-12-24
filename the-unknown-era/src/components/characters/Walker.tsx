import React from 'react';
import {random} from 'remotion';
import {capsule, limb, Pt} from '../../lib/shapes';

/**
 * A pedestrian seen from the side, with a procedural walk cycle
 * (hip/knee/shoulder/elbow kinematics, ground-solved so the planted foot
 * stays on the floor) and rim lighting from the city's screens.
 * Variants: long coat / jacket, hood, hat, umbrella, shoulder bag.
 */
export type WalkerProps = {
  t: number; // seconds
  x: number;
  y: number; // ground line
  scale?: number;
  dir?: 1 | -1;
  seed: string;
  body?: string;
  rim?: string;
  rimWidth?: number;
  cadence?: number; // strides per second
  opacity?: number;
  umbrella?: boolean;
};

const H = {thigh: 84, shin: 82, upper: 64, fore: 58};

export const Walker: React.FC<WalkerProps> = ({
  t,
  x,
  y,
  scale = 1,
  dir = 1,
  seed,
  body = '#0b1019',
  rim = '#5fe6ff',
  rimWidth = 2.6,
  cadence = 0.95,
  opacity = 1,
  umbrella,
}) => {
  const r = (k: string) => random(seed + k);
  const phase = r('p') * Math.PI * 2;
  const phi = t * cadence * Math.PI * 2 + phase;
  const coatLong = r('c') > 0.45;
  const hood = r('h') > 0.78;
  const hat = !hood && r('t') > 0.82;
  const hasUmbrella = umbrella ?? r('u') > 0.72;
  const bag = !hasUmbrella && r('b') > 0.6;
  const heightMul = 0.92 + r('s') * 0.16;
  const lean = 0.05 + r('l') * 0.04;

  // Leg kinematics (angles from vertical, + = forward)
  const leg = (p: number) => {
    const thigh = 0.42 * Math.sin(p);
    const flex = 0.08 + 0.75 * Math.pow(Math.max(0, Math.cos(p)), 1.6);
    return {thigh, shin: thigh - flex};
  };
  const la = leg(phi);
  const lb = leg(phi + Math.PI);
  const extent = (l: {thigh: number; shin: number}) => H.thigh * Math.cos(l.thigh) + H.shin * Math.cos(l.shin);
  const hipY = -Math.max(extent(la), extent(lb)) - 6;
  const hip: Pt = {x: 0, y: hipY};
  const shoulder: Pt = {x: 8 + lean * 60, y: hipY - 108};
  const head: Pt = {x: shoulder.x + 8, y: shoulder.y - 38};

  const legPath = (l: {thigh: number; shin: number}) => {
    const knee = limb(hip, l.thigh, H.thigh);
    const ankle = limb(knee, l.shin, H.shin);
    const toe = {x: ankle.x + 26, y: ankle.y + 4};
    return [capsule(hip.x, hip.y, knee.x, knee.y, 15, 11), capsule(knee.x, knee.y, ankle.x, ankle.y, 11, 7), capsule(ankle.x - 4, ankle.y + 1, toe.x, toe.y, 7, 5)];
  };
  const arm = (p: number, holding: boolean) => {
    if (holding) {
      // elbow forward-down, forearm raised to hold the umbrella shaft
      const elbow = limb(shoulder, 0.75, H.upper * 0.85);
      const hand = limb(elbow, 3.05, H.fore * 0.8);
      return {d: [capsule(shoulder.x, shoulder.y, elbow.x, elbow.y, 10, 8), capsule(elbow.x, elbow.y, hand.x, hand.y, 8, 6)], hand};
    }
    const up = -0.38 * Math.sin(p);
    const fore = up + 0.25 + 0.25 * Math.max(0, Math.sin(p + Math.PI));
    const elbow = limb(shoulder, up, H.upper);
    const hand = limb(elbow, fore, H.fore);
    return {d: [capsule(shoulder.x, shoulder.y, elbow.x, elbow.y, 10, 8), capsule(elbow.x, elbow.y, hand.x, hand.y, 8, 6)], hand};
  };
  const far = arm(phi, false);
  const near = arm(phi + Math.PI, hasUmbrella);

  const sway = 7 * Math.sin(phi);
  const hemY = coatLong ? hipY + 70 : hipY + 18;
  const torso = `M ${shoulder.x - 22} ${shoulder.y + 2}
    C ${shoulder.x - 8} ${shoulder.y - 10} ${shoulder.x + 16} ${shoulder.y - 10} ${shoulder.x + 26} ${shoulder.y + 4}
    C ${shoulder.x + 30} ${shoulder.y + 40} ${hip.x + 26} ${hip.y - 30} ${hip.x + 22} ${hip.y}
    L ${hip.x + 30 + sway} ${hemY} L ${hip.x - 30 + sway * 0.6} ${hemY}
    L ${hip.x - 20} ${hip.y} C ${hip.x - 24} ${hip.y - 40} ${shoulder.x - 30} ${shoulder.y + 40} ${shoulder.x - 22} ${shoulder.y + 2} Z`;
  const neck = capsule(shoulder.x + 2, shoulder.y, head.x - 2, head.y + 14, 8, 8);
  const headShape = `M ${head.x - 17} ${head.y - 4} C ${head.x - 18} ${head.y - 26} ${head.x + 4} ${head.y - 32} ${head.x + 14} ${head.y - 20}
    C ${head.x + 20} ${head.y - 12} ${head.x + 19} ${head.y - 6} ${head.x + 22} ${head.y + 1} L ${head.x + 17} ${head.y + 4}
    C ${head.x + 18} ${head.y + 14} ${head.x + 10} ${head.y + 24} ${head.x - 2} ${head.y + 23} C ${head.x - 14} ${head.y + 22} ${head.x - 18} ${head.y + 10} ${head.x - 17} ${head.y - 4} Z`;
  const hoodShape = hood
    ? `M ${head.x - 26} ${head.y + 20} C ${head.x - 30} ${head.y - 20} ${head.x - 6} ${head.y - 40} ${head.x + 14} ${head.y - 28} C ${head.x + 24} ${head.y - 18} ${head.x + 20} ${head.y} ${head.x + 12} ${head.y + 6} L ${head.x + 6} ${head.y + 26} Z`
    : '';
  const hatShape = hat
    ? `M ${head.x - 30} ${head.y - 12} L ${head.x + 32} ${head.y - 14} L ${head.x + 30} ${head.y - 8} L ${head.x - 28} ${head.y - 6} Z M ${head.x - 15} ${head.y - 12} C ${head.x - 15} ${head.y - 36} ${head.x + 15} ${head.y - 38} ${head.x + 16} ${head.y - 13} Z`
    : '';
  const umbrellaTop: Pt = {x: near.hand.x + 6, y: near.hand.y - 120};
  const umbrellaShape = hasUmbrella
    ? `M ${umbrellaTop.x - 92} ${umbrellaTop.y + 40} C ${umbrellaTop.x - 80} ${umbrellaTop.y - 22} ${umbrellaTop.x + 80} ${umbrellaTop.y - 22} ${umbrellaTop.x + 92} ${umbrellaTop.y + 40}
       Q ${umbrellaTop.x + 69} ${umbrellaTop.y + 30} ${umbrellaTop.x + 46} ${umbrellaTop.y + 40} Q ${umbrellaTop.x + 23} ${umbrellaTop.y + 30} ${umbrellaTop.x} ${umbrellaTop.y + 40}
       Q ${umbrellaTop.x - 23} ${umbrellaTop.y + 30} ${umbrellaTop.x - 46} ${umbrellaTop.y + 40} Q ${umbrellaTop.x - 69} ${umbrellaTop.y + 30} ${umbrellaTop.x - 92} ${umbrellaTop.y + 40} Z`
    : '';
  const bagShape = bag ? `M ${hip.x - 34} ${hip.y - 8} L ${hip.x - 4} ${hip.y - 10} L ${hip.x - 2} ${hip.y + 28} L ${hip.x - 36} ${hip.y + 30} Z` : '';
  const strap = bag ? `M ${shoulder.x + 18} ${shoulder.y + 2} L ${hip.x - 24} ${hip.y - 8}` : '';

  const farLegs = legPath(lb);
  const nearLegs = legPath(la);

  const figure = (fill: string, farFill: string, stroke?: string) => (
    <>
      {farLegs.map((d, i) => (
        <path key={'fl' + i} d={d} fill={farFill} />
      ))}
      {far.d.map((d, i) => (
        <path key={'fa' + i} d={d} fill={farFill} />
      ))}
      <path d={neck} fill={fill} />
      {nearLegs.map((d, i) => (
        <path key={'nl' + i} d={d} fill={fill} />
      ))}
      <path d={torso} fill={fill} />
      {bag ? <path d={strap} stroke={fill} strokeWidth={4} fill="none" /> : null}
      {bag ? <path d={bagShape} fill={fill} /> : null}
      <path d={headShape} fill={fill} />
      {hood ? <path d={hoodShape} fill={fill} /> : null}
      {hat ? <path d={hatShape} fill={fill} /> : null}
      {near.d.map((d, i) => (
        <path key={'na' + i} d={d} fill={fill} />
      ))}
      {hasUmbrella ? (
        <>
          <line x1={near.hand.x} y1={near.hand.y + 10} x2={umbrellaTop.x} y2={umbrellaTop.y - 6} stroke={fill} strokeWidth={4} />
          <path d={umbrellaShape} fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0} />
        </>
      ) : null}
    </>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${dir * scale * heightMul} ${scale * heightMul})`} opacity={opacity}>
      {/* rim light: same figure, offset towards the light, drawn behind */}
      <g transform={`translate(${-rimWidth} ${-rimWidth * 0.6})`}>{figure(rim, rim)}</g>
      {figure(body, shade(body))}
    </g>
  );
};

const shade = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const rr = Math.max(0, ((n >> 16) & 255) - 6);
  const gg = Math.max(0, ((n >> 8) & 255) - 6);
  const bb = Math.max(0, (n & 255) - 6);
  return `rgb(${rr},${gg},${bb})`;
};
