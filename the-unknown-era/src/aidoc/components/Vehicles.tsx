/** Vehicles and machines: an electric car with sensor sweeps, a rocket launch, a jet airliner. Generic, no logos. */
import React from 'react';
import {INK} from '../../ww3doc/components/Props';
import {clamp, mixColor, noise, rng} from '../../ww3doc/lib/math';

/** sleek electric sedan in side view; `sense` draws sensor rings and detection boxes */
export const EVCar: React.FC<{t: number; x: number; y: number; s?: number; color?: string; sense?: number; speed?: number}> = ({t, x, y, s = 1, color = '#d8dde4', sense = 0, speed = 1}) => {
  const spin = t * 18 * speed;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {sense > 0
        ? [0, 1, 2].map((i) => {
            const u = ((t * 0.03 + i / 3) % 1) * sense;
            return <ellipse key={i} cx={0} cy={-80} rx={200 + u * 700} ry={60 + u * 200} fill="none" stroke="#46e2ff" strokeOpacity={(1 - u) * 0.6} strokeWidth={4} />;
          })
        : null}
      <ellipse cx={0} cy={10} rx={300} ry={22} fill="#000" opacity={0.35} />
      <path d="M -290 -20 L -280 -80 Q -200 -100 -140 -110 Q -60 -175 60 -170 Q 170 -160 240 -100 L 290 -84 Q 305 -50 296 -20 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -120 -110 Q -50 -160 50 -158 Q 140 -150 200 -104 Z" fill="#1a2638" stroke={INK} strokeWidth={5} />
      <line x1={40} y1={-158} x2={30} y2={-104} stroke={INK} strokeWidth={5} />
      <path d="M -270 -60 L 280 -60" stroke={mixColor(color, '#000', 0.25)} strokeWidth={5} />
      <rect x={276} y={-84} width={20} height={12} rx={5} fill="#fff6d8" />
      <rect x={-290} y={-76} width={18} height={12} rx={5} fill="#ff3a3a" />
      {[-170, 170].map((wx) => (
        <g key={wx} transform={`translate(${wx} -14)`}>
          <circle r={52} fill="#141418" stroke={INK} strokeWidth={6} />
          <circle r={30} fill="#9aa2ac" />
          {[0, 1, 2, 3, 4].map((k) => (
            <line key={k} x1={0} y1={0} x2={0} y2={-28} stroke="#5a626c" strokeWidth={6} transform={`rotate(${spin + k * 72})`} />
          ))}
        </g>
      ))}
    </g>
  );
};

/** road at night with lane markers rushing past */
export const NightRoad: React.FC<{t: number; speed?: number}> = ({t, speed = 1}) => {
  const r = rng(2);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#070b16" />
      {Array.from({length: 18}).map((_, i) => {
        const x = ((r() * 2720 - t * (2 + r() * 2) * speed) % 2720 + 2720) % 2720 - 400;
        const h = 150 + r() * 300;
        return (
          <g key={i}>
            <rect x={x} y={700 - h} width={100 + r() * 80} height={h} fill="#101828" />
            {Array.from({length: 6}).map((_, j) => (
              <rect key={j} x={x + 16 + (j % 2) * 40} y={700 - h + 20 + Math.floor(j / 2) * 46} width={20} height={14} fill="#ffd890" opacity={0.5} />
            ))}
          </g>
        );
      })}
      <rect x={-400} y={700} width={2720} height={700} fill="#1a1c22" />
      {Array.from({length: 12}).map((_, i) => {
        const x = ((i * 300 - t * 40 * speed) % 3600 + 3600) % 3600 - 600;
        return <rect key={i} x={x} y={900} width={160} height={14} fill="#f2e8b0" />;
      })}
    </g>
  );
};

/** rocket on a pad; `launch` 0..1 lifts it with a plume and smoke */
export const Rocket: React.FC<{t: number; x: number; y: number; s?: number; launch?: number}> = ({t, x, y, s = 1, launch = 0}) => {
  const lift = launch * launch * 1400;
  const r = rng(4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* tower */}
      <rect x={-260} y={-900} width={60} height={900} fill="#3a3a40" stroke={INK} strokeWidth={5} />
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d={`M -260 ${-900 + i * 75} L -200 ${-825 + i * 75}`} stroke="#5a5a62" strokeWidth={5} />
      ))}
      {launch > 0
        ? Array.from({length: 26}).map((_, i) => {
            const u = (t * 0.03 + r()) % 1;
            const sx = (r() - 0.5) * 900 * u;
            return <circle key={i} cx={sx} cy={-10 - u * 140} r={60 + u * 160} fill="#d8d4cc" opacity={clamp(launch * 4) * 0.5 * (1 - u)} />;
          })
        : null}
      <g transform={`translate(0 ${-lift})`}>
        {launch > 0 ? (
          <g>
            <path d={`M -44 0 Q 0 ${300 + 60 * Math.sin(t * 0.9)} 44 0 Z`} fill="#ffd27a" opacity={0.95} />
            <path d={`M -24 0 Q 0 ${180 + 40 * Math.sin(t * 1.3)} 24 0 Z`} fill="#ffffff" />
            <ellipse cx={0} cy={60} rx={160} ry={200} fill="#ffb04a" opacity={0.25} />
          </g>
        ) : null}
        <rect x={-50} y={-820} width={100} height={800} fill="#eef0f2" stroke={INK} strokeWidth={6} />
        <path d="M -50 -820 Q 0 -960 50 -820 Z" fill="#eef0f2" stroke={INK} strokeWidth={6} />
        <rect x={-50} y={-120} width={100} height={30} fill="#2a2a30" />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * 50} -120 L ${sd * 90} -20 L ${sd * 50} -20 Z`} fill="#c8ccd2" stroke={INK} strokeWidth={5} />
        ))}
        <rect x={-38} y={-20} width={76} height={24} fill="#3a3a40" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** airliner seen from the side, flying left→right */
export const Airliner: React.FC<{x: number; y: number; s?: number; t?: number}> = ({x, y, s = 1, t = 0}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.05) * 4}) scale(${s})`}>
    <path d="M -200 0 Q -210 -30 -160 -34 L 170 -34 Q 230 -30 240 -6 Q 236 10 200 12 L -170 12 Q -200 10 -200 0 Z" fill="#f2f4f6" stroke={INK} strokeWidth={6} />
    <path d="M -150 -34 L -200 -110 L -160 -110 L -90 -34 Z" fill="#c8262a" stroke={INK} strokeWidth={5} />
    <path d="M -20 0 L -100 70 L -40 70 L 60 0 Z" fill="#dfe2e6" stroke={INK} strokeWidth={5} />
    {Array.from({length: 12}).map((_, i) => (
      <circle key={i} cx={-110 + i * 24} cy={-14} r={5} fill="#3a5a8a" />
    ))}
    <path d="M 200 -20 Q 222 -18 230 -8 L 206 -8 Z" fill="#1a2638" />
  </g>
);

/** a ring of small satellites orbiting (drawn as dots with solar panels) */
export const Swarm: React.FC<{t: number; cx: number; cy: number; rx: number; ry: number; n?: number; color?: string; k?: number}> = ({t, cx, cy, rx, ry, n = 60, color = '#dff6ff', k = 1}) => (
  <g>
    {Array.from({length: Math.round(n * k)}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + t * 0.006 * (1 + (i % 3) * 0.2);
      const ring = i % 3;
      const x = cx + Math.cos(a) * (rx + ring * 40);
      const y = cy + Math.sin(a) * (ry + ring * 16) * (ring === 1 ? -1 : 1);
      const front = Math.sin(a) > 0;
      return (
        <g key={i} transform={`translate(${x} ${y})`} opacity={front ? 1 : 0.35}>
          <rect x={-12} y={-3} width={24} height={6} fill="#4a6ab0" />
          <circle r={4} fill={color} />
          {noise(i + t * 0.05, 3) > 0.6 ? <circle r={10} fill={color} opacity={0.3} /> : null}
        </g>
      );
    })}
  </g>
);

/** a humanoid robot (generic), walking in place or standing at a station */
export const Humanoid: React.FC<{t: number; x: number; y: number; s?: number; walk?: number; color?: string; eye?: string; seed?: number}> = ({t, x, y, s = 1, walk = 1, color = '#e4e8ec', eye = '#46e2ff', seed = 0}) => {
  const ph = t * 0.16 + seed;
  const leg = (side: number) => {
    const a = Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 0.35 * walk;
    const knee = Math.max(0, Math.sin(ph + (side > 0 ? 0 : Math.PI) + 1.2)) * 0.5 * walk;
    return (
      <g transform={`translate(${side * 22} -150) rotate(${(a * 180) / Math.PI})`}>
        <rect x={-14} y={0} width={28} height={78} rx={12} fill={color} stroke={INK} strokeWidth={5} />
        <g transform={`translate(0 74) rotate(${(-knee * 180) / Math.PI})`}>
          <rect x={-12} y={0} width={24} height={74} rx={10} fill={mixColor(color, '#000', 0.12)} stroke={INK} strokeWidth={5} />
          <rect x={-16} y={66} width={40} height={14} rx={6} fill="#2a2e34" stroke={INK} strokeWidth={4} />
        </g>
      </g>
    );
  };
  const arm = (side: number) => {
    const a = -Math.sin(ph + (side > 0 ? 0 : Math.PI)) * 0.4 * walk;
    return (
      <g transform={`translate(${side * 52} -290) rotate(${(a * 180) / Math.PI})`}>
        <rect x={-12} y={0} width={24} height={70} rx={10} fill={color} stroke={INK} strokeWidth={5} />
        <rect x={-11} y={66} width={22} height={64} rx={10} fill={mixColor(color, '#000', 0.12)} stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  const bob = Math.abs(Math.sin(ph)) * 4 * walk;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {leg(-1)}
      {arm(-1)}
      <rect x={-48} y={-300} width={96} height={160} rx={30} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={-30} y={-270} width={60} height={50} rx={12} fill="#2a2e34" />
      <circle cx={0} cy={-245} r={8} fill={eye} opacity={0.8} />
      <rect x={-12} y={-320} width={24} height={24} fill="#3a3e44" stroke={INK} strokeWidth={4} />
      <rect x={-40} y={-400} width={80} height={86} rx={30} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={-30} y={-380} width={60} height={34} rx={14} fill="#14181e" />
      <rect x={-22} y={-370} width={44} height={10} rx={5} fill={eye} opacity={0.6 + 0.4 * Math.sin(t * 0.2 + seed)} />
      {leg(1)}
      {arm(1)}
    </g>
  );
};
