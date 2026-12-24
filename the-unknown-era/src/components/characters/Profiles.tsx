import React from 'react';
import {smoothPath, Pt} from '../../lib/shapes';

/**
 * Side profiles for the face-to-face confrontation (Scene 4).
 * Both are drawn facing RIGHT in a 600 x 900 box; flip the robot with
 * scale(-1, 1) so the two face each other. Backlit, with rim light
 * tracing the profile edge.
 */

const HUMAN_PROFILE: Pt[] = [
  {x: 170, y: 900}, {x: 178, y: 760}, {x: 182, y: 640}, {x: 160, y: 560}, {x: 138, y: 460}, {x: 150, y: 340},
  {x: 200, y: 230}, {x: 290, y: 168}, {x: 380, y: 165}, {x: 445, y: 215}, {x: 470, y: 285}, {x: 474, y: 330},
  {x: 462, y: 362}, {x: 478, y: 400}, {x: 500, y: 444}, {x: 506, y: 462}, {x: 490, y: 478}, {x: 468, y: 486},
  {x: 470, y: 505}, {x: 482, y: 522}, {x: 468, y: 538}, {x: 478, y: 552}, {x: 462, y: 572}, {x: 474, y: 606},
  {x: 462, y: 642}, {x: 420, y: 664}, {x: 392, y: 672}, {x: 402, y: 740}, {x: 412, y: 900},
];
const HUMAN_HAIR: Pt[] = [
  {x: 140, y: 470}, {x: 146, y: 340}, {x: 198, y: 222}, {x: 290, y: 158}, {x: 382, y: 154}, {x: 450, y: 204},
  {x: 468, y: 252}, {x: 440, y: 246}, {x: 398, y: 230}, {x: 340, y: 234}, {x: 292, y: 262}, {x: 264, y: 304},
  {x: 250, y: 346}, {x: 228, y: 336}, {x: 212, y: 392}, {x: 196, y: 452}, {x: 168, y: 498},
];
const HUMAN_D = smoothPath(HUMAN_PROFILE, false, 0.5) + ' L 170 900 Z';
const HAIR_D = smoothPath(HUMAN_HAIR, true, 0.5);

export const HumanProfile: React.FC<{id: string; rim?: string; blink?: number; eyeGlint?: number; jaw?: number}> = ({id, rim = '#ffcf9a', blink = 0, eyeGlint = 1}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#05070b" />
        <stop offset="0.7" stopColor="#151012" />
        <stop offset="1" stopColor="#3b2823" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0.7" stopColor={rim} stopOpacity="0" />
        <stop offset="0.86" stopColor={rim} stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
      </linearGradient>
    </defs>
    {/* jacket shoulder */}
    <path d="M 40 900 L 120 792 Q 260 760 420 788 L 500 900 Z" fill="#080b11" />
    <path d="M 420 788 L 500 900" stroke={rim} strokeWidth="3" opacity="0.5" />
    <path d={HUMAN_D} fill={`url(#${id}-fill)`} />
    <path d={HAIR_D} fill="#07080b" />
    {/* ear */}
    <path d="M 238 372 C 226 392 228 432 250 448 C 272 452 280 420 274 392 C 268 368 250 360 238 372 Z" fill="#1d1416" />
    <path d="M 248 384 C 242 402 246 424 258 432" stroke="#3a2723" strokeWidth="3" fill="none" />
    {/* eye */}
    <path d={`M 422 362 Q 438 ${356 + blink * 8} 452 366 Q 438 372 422 366 Z`} fill="#d9d2cc" opacity={0.85 * (1 - blink)} />
    <circle cx="446" cy="366" r="4" fill="#120c08" opacity={1 - blink} />
    <circle cx="448" cy="364" r="1.6" fill="#fff" opacity={eyeGlint * (1 - blink)} />
    <path d="M 418 346 Q 440 336 466 342" stroke="#0a0708" strokeWidth="6" strokeLinecap="round" fill="none" />
    {/* rim */}
    <path d={smoothPath(HUMAN_PROFILE, false, 0.5)} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="5" strokeLinecap="round" />
    <path d={smoothPath(HUMAN_HAIR.slice(3, 8), false, 0.5)} fill="none" stroke={rim} strokeWidth="3" opacity="0.6" />
  </g>
);

const ROBOT_PROFILE: Pt[] = [
  {x: 210, y: 900}, {x: 230, y: 700}, {x: 200, y: 560}, {x: 172, y: 440}, {x: 186, y: 320}, {x: 250, y: 215},
  {x: 350, y: 172}, {x: 440, y: 198}, {x: 492, y: 278}, {x: 500, y: 330}, {x: 488, y: 352}, {x: 512, y: 366},
  {x: 518, y: 412}, {x: 490, y: 430}, {x: 494, y: 470}, {x: 508, y: 500}, {x: 502, y: 542}, {x: 488, y: 580},
  {x: 430, y: 612}, {x: 382, y: 632}, {x: 374, y: 900},
];
const ROBOT_D = smoothPath(ROBOT_PROFILE, false, 0.22) + ' Z';

export const RobotProfile: React.FC<{id: string; eye?: string; glow?: number; rim?: string}> = ({id, eye = '#3fe3ff', glow = 1, rim = '#9fe9ff'}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0" stopColor="#07090d" />
        <stop offset="0.65" stopColor="#1c232d" />
        <stop offset="1" stopColor="#56616f" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0.72" stopColor={rim} stopOpacity="0" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.35" stopColor={eye} />
        <stop offset="1" stopColor={eye} stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* shoulder armour */}
    <path d="M 60 900 L 140 790 Q 280 752 430 784 L 510 900 Z" fill="#0b0f15" />
    <path d="M 140 790 Q 280 752 430 784" stroke="#3c4858" strokeWidth="4" fill="none" />
    {/* neck pistons */}
    {[260, 300, 340].map((x, i) => (
      <g key={i}>
        <rect x={x - 14} y={560} width={28} height={260} rx={12} fill={i === 1 ? '#2a323d' : '#151a22'} />
        <rect x={x - 5} y={600} width={10} height={200} rx={5} fill={i === 1 ? eye : '#3c4858'} opacity={i === 1 ? 0.5 * glow : 1} />
      </g>
    ))}
    <path d={ROBOT_D} fill={`url(#${id}-metal)`} />
    {/* seams */}
    <path d="M 250 215 C 300 260 360 270 470 250" stroke="#2f3946" strokeWidth="3" fill="none" />
    <path d="M 360 430 L 470 440 L 488 540" stroke="#2f3946" strokeWidth="3" fill="none" />
    <path d="M 190 470 C 240 500 300 520 380 520" stroke="#2f3946" strokeWidth="3" fill="none" />
    {/* audio receptor */}
    <circle cx="300" cy="392" r="54" fill="#0c1016" stroke="#4c5765" strokeWidth="4" />
    <circle cx="300" cy="392" r="36" fill="none" stroke={eye} strokeWidth="3" opacity={0.6 * glow} />
    <circle cx="300" cy="392" r="14" fill={eye} opacity={0.5 * glow} />
    {/* visor & eye */}
    <path d="M 430 360 L 512 368 L 516 412 L 430 420 Z" fill="#020305" />
    <circle cx="492" cy="388" r={90} fill={`url(#${id}-glow)`} opacity={0.6 * glow} />
    <rect x="452" y="380" width="60" height="14" rx="7" fill={eye} opacity={glow} />
    <rect x="470" y="384" width="34" height="6" rx="3" fill="#fff" opacity={glow} />
    {/* mouth grille */}
    {[492, 506, 520].map((y) => (
      <line key={y} x1={470} y1={y} x2={502} y2={y} stroke="#3c4858" strokeWidth={4} />
    ))}
    <path d={smoothPath(ROBOT_PROFILE, false, 0.22)} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="5" />
  </g>
);
