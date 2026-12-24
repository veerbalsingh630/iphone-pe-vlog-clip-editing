import React from 'react';
import {capsule, limb, Pt} from '../../lib/shapes';

/**
 * "The Machine": a sleek humanoid robot, front view, fully articulated.
 * Origin = between the feet. Height ~ 470 units at scale 1.
 * Pearl-white armour plates over graphite joints, cyan (or red) optics.
 */
export type RobotPose = {
  armL?: [number, number]; // [shoulder, elbow] absolute angles (rad, 0 = down, + = towards +x)
  armR?: [number, number];
  headTilt?: number; // degrees
  headTurn?: number; // -1..1 (shifts visor)
  march?: number; // walk phase (rad); undefined = standing
  torsoTwist?: number; // degrees
};

export const RobotBody: React.FC<{
  id: string;
  pose?: RobotPose;
  eye?: string;
  glow?: number;
  dark?: boolean;
  t?: number;
}> = ({id, pose = {}, eye = '#3fe3ff', glow = 1, dark = false}) => {
  const {armL = [0.12, 0.05], armR = [-0.12, -0.05], headTilt = 0, headTurn = 0, march, torsoTwist = 0} = pose;
  const plate = `url(#${id}-plate)`;
  const joint = '#151a21';
  const liftL = march !== undefined ? Math.max(0, Math.sin(march)) * 26 : 0;
  const liftR = march !== undefined ? Math.max(0, Math.sin(march + Math.PI)) * 26 : 0;
  const bob = march !== undefined ? Math.abs(Math.cos(march)) * 5 : 0;

  const leg = (side: -1 | 1, lift: number) => {
    const hip: Pt = {x: side * 34, y: -200 - bob};
    const knee: Pt = {x: side * 38, y: -108 - lift};
    const ankle: Pt = {x: side * 36, y: -16 - lift * 1.5};
    return (
      <g>
        <path d={capsule(hip.x, hip.y, knee.x, knee.y, 20, 15)} fill={joint} />
        <path d={capsule(hip.x, hip.y + 6, knee.x, knee.y - 14, 23, 17)} fill={plate} />
        <path d={`M ${hip.x - side * 4} ${hip.y + 14} L ${knee.x - side * 6} ${knee.y - 18}`} stroke="#8994a1" strokeWidth={2} />
        <circle cx={knee.x} cy={knee.y} r={14} fill={plate} stroke="#56616f" strokeWidth={2} />
        <path d={capsule(knee.x, knee.y + 8, ankle.x, ankle.y, 17, 12)} fill={plate} />
        <rect x={knee.x - 3} y={knee.y + 26} width={6} height={44} rx={3} fill={eye} opacity={0.55 * glow} />
        <path d={`M ${ankle.x - 20} ${ankle.y + 4} L ${ankle.x + 20} ${ankle.y + 4} L ${ankle.x + 24 + side * 4} ${ankle.y + 18} L ${ankle.x - 24 + side * 4} ${ankle.y + 18} Z`} fill={joint} />
      </g>
    );
  };

  const arm = (side: -1 | 1, [sa, ea]: [number, number]) => {
    const sh: Pt = {x: side * 94, y: -356 - bob};
    const el = limb(sh, sa, 84);
    const wr = limb(el, ea, 76);
    const handDir = ea;
    const fingers = [-0.35, 0, 0.35].map((o, i) => {
      const base = limb(wr, handDir + o * 0.6, 16);
      const tip = limb(base, handDir + o * 0.4 + 0.15 * side, 20 - Math.abs(i - 1) * 2);
      return <path key={i} d={capsule(base.x, base.y, tip.x, tip.y, 4.2, 3.4)} fill="#c9d1db" />;
    });
    return (
      <g>
        <path d={capsule(sh.x, sh.y, el.x, el.y, 15, 12)} fill={joint} />
        <path d={capsule(sh.x + (el.x - sh.x) * 0.12, sh.y + (el.y - sh.y) * 0.12, el.x - (el.x - sh.x) * 0.1, el.y - (el.y - sh.y) * 0.1, 18, 14)} fill={plate} />
        <circle cx={el.x} cy={el.y} r={12} fill={joint} stroke={eye} strokeWidth={2} strokeOpacity={0.6 * glow} />
        <path d={capsule(el.x, el.y, wr.x, wr.y, 14, 11)} fill={plate} />
        <circle cx={wr.x} cy={wr.y} r={12} fill="#8f9aa7" />
        {fingers}
        <circle cx={sh.x} cy={sh.y} r={28} fill={plate} stroke="#56616f" strokeWidth={2} />
        <path d={`M ${sh.x - 20} ${sh.y - 8} Q ${sh.x} ${sh.y - 26} ${sh.x + 20} ${sh.y - 8}`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={3} fill="none" />
      </g>
    );
  };

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dark ? '#5c6672' : '#f2f5f8'} />
          <stop offset="0.5" stopColor={dark ? '#2c333d' : '#aab4c0'} />
          <stop offset="1" stopColor={dark ? '#10141a' : '#4a5562'} />
        </linearGradient>
        <radialGradient id={`${id}-core`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor={eye} />
          <stop offset="1" stopColor={eye} stopOpacity="0" />
        </radialGradient>
      </defs>
      {leg(-1, liftL)}
      {leg(1, liftR)}
      {/* pelvis + abdomen */}
      <path d={`M -54 ${-226 - bob} L 54 ${-226 - bob} L 42 ${-176 - bob} L 0 ${-162 - bob} L -42 ${-176 - bob} Z`} fill={plate} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-34 + i * 2} y={-262 - bob + i * 12} width={68 - i * 4} height={10} rx={5} fill={joint} />
      ))}
      <g transform={`rotate(${torsoTwist} 0 ${-300 - bob})`}>
        {/* torso */}
        <path
          d={`M -84 ${-368 - bob} C -62 ${-384 - bob} 62 ${-384 - bob} 84 ${-368 - bob} L 72 ${-306 - bob} C 60 ${-276 - bob} 30 ${-258 - bob} 0 ${-256 - bob} C -30 ${-258 - bob} -60 ${-276 - bob} -72 ${-306 - bob} Z`}
          fill={plate}
        />
        <path d={`M 0 ${-378 - bob} L 0 ${-262 - bob}`} stroke="#56616f" strokeWidth={2} />
        <path d={`M -64 ${-340 - bob} Q -30 ${-322 - bob} -12 ${-334 - bob} M 64 ${-340 - bob} Q 30 ${-322 - bob} 12 ${-334 - bob}`} stroke="#6b7684" strokeWidth={2} fill="none" />
        <circle cx={0} cy={-314 - bob} r={34} fill={`url(#${id}-core)`} opacity={0.75 * glow} />
        <circle cx={0} cy={-314 - bob} r={11} fill="#0d1117" stroke={eye} strokeWidth={3} />
        <circle cx={0} cy={-314 - bob} r={5} fill="#fff" opacity={glow} />
        {arm(-1, armL)}
        {arm(1, armR)}
        {/* neck + head */}
        <rect x={-14} y={-398 - bob} width={28} height={30} rx={8} fill={joint} />
        <g transform={`rotate(${headTilt} 0 ${-392 - bob})`}>
          <path
            d={`M -36 ${-404 - bob} C -42 ${-448 - bob} -30 ${-474 - bob} 0 ${-476 - bob} C 30 ${-474 - bob} 42 ${-448 - bob} 36 ${-404 - bob} C 32 ${-388 - bob} 14 ${-380 - bob} 0 ${-380 - bob} C -14 ${-380 - bob} -32 ${-388 - bob} -36 ${-404 - bob} Z`}
            fill={plate}
          />
          <path d={`M -30 ${-440 - bob} Q 0 ${-450 - bob} 30 ${-440 - bob} L 28 ${-420 - bob} Q 0 ${-412 - bob} -28 ${-420 - bob} Z`} fill="#03050a" transform={`translate(${headTurn * 6} 0)`} />
          <rect x={-22 + headTurn * 8} y={-436 - bob} width={44} height={7} rx={3.5} fill={eye} opacity={glow} />
          <circle cx={headTurn * 8} cy={-432 - bob} r={26} fill={`url(#${id}-core)`} opacity={0.45 * glow} />
          <circle cx={-38} cy={-424 - bob} r={7} fill={joint} stroke="#8994a1" strokeWidth={2} />
          <circle cx={38} cy={-424 - bob} r={7} fill={joint} stroke="#8994a1" strokeWidth={2} />
        </g>
      </g>
    </g>
  );
};

/** Macro mechanical eye: rotating aperture blades, glowing core, HUD rings. */
export const RobotEye: React.FC<{id: string; t: number; aperture: number; color?: string; r?: number}> = ({id, t, aperture, color = '#ff2a3a', r = 380}) => {
  const R = r * 0.68;
  const ap = R * (0.18 + aperture * 0.42);
  const blades = new Array(9).fill(0).map((_, i) => {
    const a = (i / 9) * Math.PI * 2 + t * 0.35 + aperture * 0.6;
    const p = {x: Math.cos(a) * ap, y: Math.sin(a) * ap};
    const d = {x: -Math.sin(a), y: Math.cos(a)};
    const p2 = {x: p.x + d.x * R * 1.7, y: p.y + d.y * R * 1.7};
    const o1 = {x: Math.cos(a + 0.9) * R * 1.3, y: Math.sin(a + 0.9) * R * 1.3};
    const o2 = {x: Math.cos(a - 0.15) * R * 1.3, y: Math.sin(a - 0.15) * R * 1.3};
    return <path key={i} d={`M ${p.x} ${p.y} L ${p2.x} ${p2.y} L ${o1.x} ${o1.y} L ${o2.x} ${o2.y} Z`} fill={`url(#${id}-blade)`} stroke="#0a0c10" strokeWidth={3} />;
  });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-housing`}>
          <stop offset="0.6" stopColor="#1a2029" />
          <stop offset="0.85" stopColor="#56616f" />
          <stop offset="0.93" stopColor="#c7d0da" />
          <stop offset="1" stopColor="#1a2029" />
        </radialGradient>
        <linearGradient id={`${id}-blade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a434f" />
          <stop offset="1" stopColor="#0d1117" />
        </linearGradient>
        <radialGradient id={`${id}-core`}>
          <stop offset="0" stopColor="#fff6f0" />
          <stop offset="0.25" stopColor={color} />
          <stop offset="0.7" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-iris`}>
          <circle r={R} />
        </clipPath>
      </defs>
      <circle r={r * 1.6} fill={`url(#${id}-core)`} opacity={0.28} />
      <circle r={r} fill={`url(#${id}-housing)`} />
      {/* rotating tick ring */}
      <g transform={`rotate(${t * 22})`}>
        {new Array(90).fill(0).map((_, i) => (
          <rect key={i} x={r * 0.84} y={-2} width={i % 5 === 0 ? 26 : 12} height={i % 5 === 0 ? 5 : 3} fill={i % 15 === 0 ? color : '#8f9aa7'} transform={`rotate(${i * 4})`} opacity={0.8} />
        ))}
      </g>
      <g transform={`rotate(${-t * 40})`}>
        <circle r={r * 0.76} fill="none" stroke={color} strokeWidth={3} strokeDasharray="40 18 6 18" opacity={0.7} />
      </g>
      <circle r={R + 8} fill="#06080b" />
      <circle r={R} fill={`url(#${id}-core)`} />
      <g clipPath={`url(#${id}-iris)`}>{blades}</g>
      <circle r={ap * 0.55} fill="#fff" opacity={0.85} />
      {/* glass reflections */}
      <path d={`M ${-R * 0.7} ${-R * 0.3} A ${R * 0.8} ${R * 0.8} 0 0 1 ${-R * 0.1} ${-R * 0.78}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={R * 0.35} cy={-R * 0.45} rx={R * 0.12} ry={R * 0.06} fill="#fff" opacity={0.45} transform={`rotate(-35 ${R * 0.35} ${-R * 0.45})`} />
      <circle r={R} fill="none" stroke="#c7d0da" strokeWidth={4} />
    </g>
  );
};
