import React from 'react';
import {random} from 'remotion';
import {capsule} from '../../lib/shapes';

/**
 * Industrial robotic arm (6-axis look). Angles in radians:
 * a1 = shoulder from vertical (+ leans right), a2/a3 relative bends.
 */
export const RobotArm: React.FC<{
  id: string;
  x: number;
  y: number;
  scale?: number;
  a1: number;
  a2: number;
  a3: number;
  tool?: 'welder' | 'gripper';
  grip?: number;
  accent?: string;
  flip?: boolean;
  dark?: boolean;
}> = ({id, x, y, scale = 1, a1, a2, a3, tool = 'welder', grip = 0.5, accent = '#ffb347', flip = false, dark = false}) => {
  const L1 = 270;
  const L2 = 230;
  const L3 = 70;
  const sh = {x: 0, y: -120};
  const th1 = a1;
  const el = {x: sh.x + Math.sin(th1) * L1, y: sh.y - Math.cos(th1) * L1};
  const th2 = th1 + a2;
  const wr = {x: el.x + Math.sin(th2) * L2, y: el.y - Math.cos(th2) * L2};
  const th3 = th2 + a3;
  const tip = {x: wr.x + Math.sin(th3) * L3, y: wr.y - Math.cos(th3) * L3};
  const body = dark ? '#151b23' : `url(#${id}-metal)`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5c6775" />
          <stop offset="0.5" stopColor="#2a323d" />
          <stop offset="1" stopColor="#11161c" />
        </linearGradient>
      </defs>
      {/* pedestal */}
      <path d="M -90 0 L 90 0 L 70 -70 L -70 -70 Z" fill="#11161c" />
      <rect x={-70} y={-110} width={140} height={44} rx={10} fill={body} />
      <rect x={-70} y={-92} width={140} height={6} fill={accent} opacity={0.85} />
      <ellipse cx={0} cy={-112} rx={78} ry={16} fill="#3a4350" />
      {/* hydraulic piston */}
      <line x1={-40} y1={-100} x2={(sh.x + el.x) / 2 - 20} y2={(sh.y + el.y) / 2} stroke="#8994a1" strokeWidth={10} strokeLinecap="round" />
      <line x1={-40} y1={-100} x2={(sh.x * 2 + el.x) / 3 - 20} y2={(sh.y * 2 + el.y) / 3} stroke="#2a323d" strokeWidth={18} strokeLinecap="round" />
      {/* link 1 */}
      <path d={capsule(sh.x, sh.y, el.x, el.y, 42, 34)} fill={body} />
      <path d={capsule(sh.x, sh.y, el.x, el.y, 42, 34)} fill="none" stroke="#6b7684" strokeWidth={2} />
      <line x1={sh.x + (el.x - sh.x) * 0.2} y1={sh.y + (el.y - sh.y) * 0.2} x2={sh.x + (el.x - sh.x) * 0.8} y2={sh.y + (el.y - sh.y) * 0.8} stroke={accent} strokeWidth={5} opacity={0.8} />
      <circle cx={sh.x} cy={sh.y} r={48} fill="#1a2029" stroke="#6b7684" strokeWidth={3} />
      <circle cx={sh.x} cy={sh.y} r={18} fill={accent} opacity={0.9} />
      {/* link 2 */}
      <path d={capsule(el.x, el.y, wr.x, wr.y, 32, 24)} fill={body} />
      <path d={capsule(el.x, el.y, wr.x, wr.y, 32, 24)} fill="none" stroke="#6b7684" strokeWidth={2} />
      <circle cx={el.x} cy={el.y} r={38} fill="#1a2029" stroke="#6b7684" strokeWidth={3} />
      <circle cx={el.x} cy={el.y} r={12} fill="#3fe3ff" opacity={0.9} />
      <circle cx={wr.x} cy={wr.y} r={24} fill="#1a2029" stroke="#6b7684" strokeWidth={3} />
      {/* tool */}
      {tool === 'welder' ? (
        <g>
          <path d={capsule(wr.x, wr.y, tip.x, tip.y, 16, 7)} fill="#3a4350" />
          <circle cx={tip.x} cy={tip.y} r={6} fill="#fff4d6" />
        </g>
      ) : (
        <g>
          <path d={capsule(wr.x, wr.y, (wr.x + tip.x) / 2, (wr.y + tip.y) / 2, 18, 16)} fill="#3a4350" />
          {[-1, 1].map((s) => {
            const nx = Math.cos(th3) * s * (10 + grip * 18);
            const ny = Math.sin(th3) * s * (10 + grip * 18);
            const mx = (wr.x + tip.x) / 2;
            const my = (wr.y + tip.y) / 2;
            return <path key={s} d={capsule(mx + nx, my + ny, tip.x + nx * 0.8 + Math.sin(th3) * 18, tip.y + ny * 0.8 - Math.cos(th3) * 18, 7, 5)} fill="#8994a1" />;
          })}
        </g>
      )}
    </g>
  );
};

/** World-space tip of an arm with the same parameters (for sparks / items). */
export const armTip = (x: number, y: number, scale: number, a1: number, a2: number, a3: number, flip = false) => {
  const L1 = 270;
  const L2 = 230;
  const L3 = 70;
  const th1 = a1;
  const th2 = th1 + a2;
  const th3 = th2 + a3;
  const lx = Math.sin(th1) * L1 + Math.sin(th2) * L2 + Math.sin(th3) * (L3 + 6);
  const ly = -120 - Math.cos(th1) * L1 - Math.cos(th2) * L2 - Math.cos(th3) * (L3 + 6);
  return {x: x + (flip ? -lx : lx) * scale, y: y + ly * scale};
};

/** Welding sparks: ballistic streaks emitted from (x, y). */
export const Sparks: React.FC<{x: number; y: number; frame: number; seed: string; rate?: number; spread?: number; scale?: number; on?: boolean}> = ({x, y, frame, seed, rate = 3, spread = 1, scale = 1, on = true}) => {
  if (!on) return null;
  const out: React.ReactNode[] = [];
  const life = 22;
  for (let age = 0; age < life; age++) {
    const birth = frame - age;
    for (let k = 0; k < rate; k++) {
      const s = `${seed}-${birth}-${k}`;
      const ang = -Math.PI / 2 + (random(s + 'a') - 0.5) * Math.PI * 1.6 * spread;
      const v = (6 + random(s + 'v') * 14) * scale;
      const vx = Math.cos(ang) * v;
      const vy = Math.sin(ang) * v;
      const g = 0.9 * scale;
      const px = x + vx * age;
      const py = y + vy * age + 0.5 * g * age * age;
      const tx = vx;
      const ty = vy + g * age;
      const fade = 1 - age / life;
      out.push(
        <line
          key={s}
          x1={px}
          y1={py}
          x2={px - tx * 0.9}
          y2={py - ty * 0.9}
          stroke={fade > 0.6 ? '#fff6dc' : '#ffb347'}
          strokeWidth={2.2 * scale}
          strokeOpacity={fade}
          strokeLinecap="round"
        />,
      );
    }
  }
  return (
    <g>
      <circle cx={x} cy={y} r={70 * scale} fill="#ffb347" opacity={0.18 + 0.1 * Math.sin(frame * 1.7)} />
      <circle cx={x} cy={y} r={22 * scale} fill="#fff6dc" opacity={0.65 + 0.3 * Math.sin(frame * 2.3)} />
      {out}
    </g>
  );
};

/** Conveyor belt with rollers and moving items. */
export const Conveyor: React.FC<{x: number; y: number; w: number; frame: number; speed?: number; item?: 'chip' | 'box' | 'torso'; spacing?: number}> = ({x, y, w, frame, speed = 4, item = 'box', spacing = 220}) => {
  const off = (frame * speed) % spacing;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={w} height={34} rx={17} fill="#0d1218" stroke="#2f3946" strokeWidth={3} />
      {new Array(Math.ceil(w / 40)).fill(0).map((_, i) => (
        <rect key={i} x={((i * 40 + frame * speed) % w)} y={4} width={3} height={26} fill="#2a323d" />
      ))}
      {new Array(Math.ceil(w / 90)).fill(0).map((_, i) => (
        <circle key={'r' + i} cx={i * 90 + 30} cy={17} r={11} fill="#1a2029" stroke="#3c4858" strokeWidth={2} />
      ))}
      <rect x={0} y={34} width={w} height={90} fill="#0a0e13" />
      <rect x={0} y={34} width={w} height={6} fill="#ffb347" opacity={0.6} />
      {new Array(Math.ceil(w / spacing) + 1).fill(0).map((_, i) => {
        const ix = i * spacing + off - spacing;
        if (ix < -60 || ix > w) return null;
        if (item === 'chip')
          return (
            <g key={'it' + i} transform={`translate(${ix} -22)`}>
              <rect x={0} y={0} width={70} height={22} rx={3} fill="#1b222c" stroke="#3fe3ff" strokeWidth={2} />
              <rect x={22} y={5} width={26} height={12} fill="#3fe3ff" opacity={0.7} />
            </g>
          );
        if (item === 'torso')
          return (
            <g key={'it' + i} transform={`translate(${ix} -70)`}>
              <path d="M 0 0 C 10 -8 70 -8 80 0 L 72 50 C 60 68 20 68 8 50 Z" fill="#c9d1db" stroke="#56616f" strokeWidth={2} />
              <circle cx={40} cy={22} r={7} fill="#3fe3ff" />
            </g>
          );
        return <rect key={'it' + i} x={ix} y={-56} width={84} height={56} rx={4} fill="#3a2f22" stroke="#6b5640" strokeWidth={2} />;
      })}
    </g>
  );
};

/** Factory hall backdrop: columns, trusses, windows with light shafts. */
export const FactoryHall: React.FC<{id: string; t: number; warm?: string}> = ({id, t, warm = '#ffb347'}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1119" />
        <stop offset="0.6" stopColor="#141c27" />
        <stop offset="1" stopColor="#070a0f" />
      </linearGradient>
      <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfe9ff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#3fa6d9" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id={`${id}-shaft`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfe9ff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#bfe9ff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-600} width={2400} height={3200} fill={`url(#${id}-wall)`} />
    {/* high windows */}
    {new Array(9).fill(0).map((_, i) => {
      const x = -420 + i * 230;
      return (
        <g key={i}>
          <rect x={x} y={180} width={150} height={420} fill={`url(#${id}-win)`} />
          {[0, 1, 2, 3].map((r) => (
            <line key={r} x1={x} y1={180 + r * 105} x2={x + 150} y2={180 + r * 105} stroke="#0b1119" strokeWidth={8} />
          ))}
          <line x1={x + 75} y1={180} x2={x + 75} y2={600} stroke="#0b1119" strokeWidth={8} />
          <polygon points={`${x},${180} ${x + 150},${180} ${x + 520},${1700} ${x + 220},${1700}`} fill={`url(#${id}-shaft)`} opacity={0.55 + 0.1 * Math.sin(t + i)} />
        </g>
      );
    })}
    {/* columns & trusses */}
    {new Array(7).fill(0).map((_, i) => (
      <rect key={'c' + i} x={-480 + i * 330} y={60} width={46} height={2200} fill="#0a0f15" />
    ))}
    {new Array(16).fill(0).map((_, i) => (
      <line key={'tr' + i} x1={-600 + i * 150} y1={70} x2={-525 + i * 150} y2={160} stroke="#1c2633" strokeWidth={6} />
    ))}
    <rect x={-600} y={60} width={2400} height={16} fill="#1c2633" />
    <rect x={-600} y={156} width={2400} height={12} fill="#1c2633" />
    {/* hanging lamps */}
    {new Array(6).fill(0).map((_, i) => {
      const x = -300 + i * 330;
      return (
        <g key={'l' + i}>
          <line x1={x} y1={168} x2={x} y2={760} stroke="#1c2633" strokeWidth={3} />
          <path d={`M ${x - 40} 790 L ${x + 40} 790 L ${x + 24} 760 L ${x - 24} 760 Z`} fill="#1a2029" />
          <polygon points={`${x - 38},790 ${x + 38},790 ${x + 260},1500 ${x - 260},1500`} fill={warm} opacity={0.07} />
          <ellipse cx={x} cy={792} rx={34} ry={6} fill="#fff1d0" />
        </g>
      );
    })}
    {/* floor */}
    <rect x={-600} y={1500} width={2400} height={1000} fill="#06090d" />
    {new Array(14).fill(0).map((_, i) => (
      <line key={'f' + i} x1={-600} y1={1500 + i * i * 6} x2={1680} y2={1500 + i * i * 6} stroke="#111821" strokeWidth={2} />
    ))}
    <rect x={-600} y={1520} width={2400} height={10} fill="#ffb347" opacity={0.25} />
  </g>
);
