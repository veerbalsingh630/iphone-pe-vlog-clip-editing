import React from 'react';
import {capsule} from '../../lib/shapes';

/**
 * Human hand (left) and robotic hand (right) reaching towards each other.
 * Both drawn pointing RIGHT with the wrist at (0,0); mirror the robot hand.
 */
type Seg = [number, number, number, number, number, number];

const FINGERS: {name: string; segs: Seg[]}[] = [
  {name: 'pinky', segs: [[108, 20, 146, 36, 10, 9], [146, 36, 160, 54, 9, 8], [160, 54, 152, 68, 8, 6.5]]},
  {name: 'ring', segs: [[116, 8, 160, 20, 12, 11], [160, 20, 180, 42, 11, 9.5], [180, 42, 172, 62, 9.5, 7.5]]},
  {name: 'middle', segs: [[120, -6, 170, 2, 13, 12], [170, 2, 200, 22, 12, 10], [200, 22, 198, 46, 10, 8]]},
  {name: 'index', segs: [[120, -24, 176, -28, 13, 12], [176, -28, 216, -25, 12, 10.5], [216, -25, 248, -19, 10.5, 8.5]]},
];
const THUMB: Seg[] = [
  [24, 22, 72, 44, 17, 13],
  [72, 44, 110, 50, 13, 10],
];

export const HumanHand: React.FC<{id: string; rim?: string; reach?: number}> = ({id, rim = '#ffcf9a', reach = 0}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9b493" />
        <stop offset="0.55" stopColor="#bf8061" />
        <stop offset="1" stopColor="#6e3f2d" />
      </linearGradient>
      <linearGradient id={`${id}-sleeve`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a3646" />
        <stop offset="1" stopColor="#0a0e14" />
      </linearGradient>
    </defs>
    {/* forearm & sleeve */}
    <path d={capsule(-700, 40, 0, 0, 48, 36)} fill={`url(#${id}-skin)`} />
    <path d={capsule(-760, 46, -130, 10, 62, 54)} fill={`url(#${id}-sleeve)`} />
    <path d="M -130 -44 C -118 -20 -118 40 -130 64" stroke="#3c4a5c" strokeWidth="5" fill="none" />
    {/* far fingers */}
    {FINGERS.slice(0, 3).map((f) => f.segs.map((s, i) => <path key={f.name + i} d={capsule(...s)} fill="#a86c50" />))}
    {/* back of the hand */}
    <path d="M -12 -36 C 40 -46 94 -42 124 -30 C 136 -16 136 12 122 24 C 92 42 40 46 -12 36 Z" fill={`url(#${id}-skin)`} />
    <path d="M 30 -20 C 60 -22 90 -20 116 -16 M 34 0 C 64 2 96 4 118 2" stroke="#8a5540" strokeWidth="3" opacity="0.35" fill="none" />
    {[[118, -24], [122, -6], [118, 8]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx="8" ry="6" fill="#f2c3a4" opacity="0.5" />
    ))}
    {/* index finger, extended */}
    {FINGERS[3].segs.map((s, i) => (
      <path key={'ix' + i} d={capsule(s[0], s[1], s[2] + reach * (i + 1) * 2, s[3], s[4], s[5])} fill={`url(#${id}-skin)`} />
    ))}
    <ellipse cx={240 + reach * 6} cy={-24} rx="9" ry="4.5" fill="#f6d6c4" opacity="0.8" />
    {/* thumb */}
    {THUMB.map((s, i) => (
      <path key={'th' + i} d={capsule(...s)} fill={`url(#${id}-skin)`} />
    ))}
    {/* rim */}
    <path d="M -700 -8 L -12 -36 C 40 -46 94 -42 124 -30 L 176 -40 L 216 -36 L 250 -28" stroke={rim} strokeWidth="3.5" fill="none" opacity="0.8" />
  </g>
);

export const RobotHand: React.FC<{id: string; eye?: string; glow?: number; reach?: number}> = ({id, eye = '#3fe3ff', glow = 1, reach = 0}) => {
  const joint = (x: number, y: number, r: number, k: number) => (
    <g key={`j${k}`}>
      <circle cx={x} cy={y} r={r} fill="#10151c" />
      <circle cx={x} cy={y} r={r * 0.55} fill={eye} opacity={0.75 * glow} />
    </g>
  );
  const finger = (segs: Seg[], shade: string, key: string, extra = 0) => (
    <g key={key}>
      {segs.map((s, i) => {
        const s2: Seg = [s[0], s[1], s[2] + extra * (i + 1) * 2, s[3], s[4] * 0.92, s[5] * 0.92];
        return <path key={i} d={capsule(...s2)} fill={shade} stroke="#0c1015" strokeWidth={2} />;
      })}
      {segs.map((s, i) => joint(s[0], s[1], s[4] * 0.6, i))}
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f4f8" />
          <stop offset="0.5" stopColor="#9aa5b2" />
          <stop offset="1" stopColor="#2d3540" />
        </linearGradient>
      </defs>
      {/* forearm with pistons */}
      <path d={capsule(-760, 44, -20, 0, 60, 40)} fill="#151a22" />
      <path d={capsule(-700, 22, -60, -8, 40, 28)} fill={`url(#${id}-plate)`} />
      <rect x="-600" y="40" width="440" height="12" rx="6" fill="#56616f" />
      <rect x="-560" y="43" width="300" height="6" rx="3" fill={eye} opacity={0.6 * glow} />
      <path d="M -420 -24 L -420 50 M -260 -18 L -260 46" stroke="#3c4858" strokeWidth="3" />
      {FINGERS.slice(0, 3).map((f) => finger(f.segs, '#7d8896', f.name))}
      {/* palm plate */}
      <path d="M -14 -36 C 40 -46 94 -42 124 -30 C 136 -16 136 12 122 24 C 92 42 40 46 -14 36 Z" fill={`url(#${id}-plate)`} stroke="#0c1015" strokeWidth="2" />
      <path d="M 10 -26 L 100 -30 M 10 26 L 100 28 M 56 -36 L 56 40" stroke="#56616f" strokeWidth="2.5" />
      <circle cx="56" cy="0" r="14" fill="#0c1015" />
      <circle cx="56" cy="0" r="7" fill={eye} opacity={glow} />
      {finger(FINGERS[3].segs, `url(#${id}-plate)`, 'index', reach)}
      {finger(THUMB, `url(#${id}-plate)`, 'thumb')}
      <circle cx={248 + reach * 6} cy={-19} r={7} fill={eye} opacity={glow} />
    </g>
  );
};
