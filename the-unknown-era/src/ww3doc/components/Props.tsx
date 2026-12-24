/**
 * Illustrated military & tech props (generic and fictional — no real insignia, no
 * operational detail). Each is drawn around its own origin and placed with x/y/s.
 */
import React from 'react';

export const INK = '#1b1620';
type Place = {x: number; y: number; s?: number; flip?: boolean; rot?: number; opacity?: number};
const tf = ({x, y, s = 1, flip, rot = 0}: Place) => `translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`;

/** fighter jet, side view, nose → +x. Origin = centre. ~240 px long at s=1 */
export const Jet: React.FC<Place & {t: number; color?: string; trail?: number; burner?: boolean; silhouette?: string}> = ({t, color = '#8a97a6', trail = 1, burner = true, silhouette, ...p}) => {
  const c = silhouette ?? color;
  const dark = silhouette ?? '#5d6a78';
  const fl = 0.8 + 0.2 * Math.sin(t * 1.7);
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      {trail > 0 ? (
        <g opacity={trail}>
          <path d="M -120 -4 L -900 -14" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={9} strokeLinecap="round" />
          <path d="M -120 6 L -700 12" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
      {burner && !silhouette ? <ellipse cx={-132} cy={2} rx={26 * fl} ry={8} fill="#ffb347" opacity={0.85} /> : null}
      <path d="M -60 -6 L -128 -62 L -104 -62 L -30 -8 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -122 -6 C -60 -20 40 -22 92 -12 C 112 -8 128 -2 136 2 C 120 8 80 14 20 14 L -122 12 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 30 -14 C 48 -34 82 -30 96 -12 Z" fill={silhouette ?? '#6ec8ff'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -40 6 L 10 6 L -20 40 L -54 40 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {!silhouette ? <path d="M -100 -2 C -40 -12 40 -14 90 -6" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={4} fill="none" /> : null}
    </g>
  );
};

/** fighter seen from above (for over-the-clouds shots), nose → +x */
export const JetTop: React.FC<Place & {color?: string}> = ({color = '#7d8a99', ...p}) => (
  <g transform={tf(p)} opacity={p.opacity ?? 1}>
    <path d="M 120 0 L 40 -14 L -10 -90 L -40 -90 L -20 -14 L -80 -14 L -110 -46 L -126 -46 L -112 0 L -126 46 L -110 46 L -80 14 L -20 14 L -40 90 L -10 90 L 40 14 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={62} cy={0} rx={22} ry={6} fill="#6ec8ff" stroke={INK} strokeWidth={3} />
  </g>
);

/** tank, side view, gun → +x; origin = ground centre. ~300 px long at s=1 */
export const Tank: React.FC<Place & {t: number; color?: string; dust?: number; turret?: number}> = ({t, color = '#6b7a45', dust = 1, turret = 0, ...p}) => {
  const wheel = (cx: number, i: number) => (
    <g key={i} transform={`translate(${cx} -26) rotate(${t * 9})`}>
      <circle r={17} fill="#3a3a32" stroke={INK} strokeWidth={4} />
      <circle r={6} fill="#8a8a7a" />
      <line x1={-12} x2={12} y1={0} y2={0} stroke="#8a8a7a" strokeWidth={3} />
    </g>
  );
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      {dust > 0
        ? Array.from({length: 6}).map((_, i) => {
            const age = ((t * 0.9 + i * 9) % 54) / 54;
            return <circle key={i} cx={-150 - age * 140} cy={-14 - age * 40} r={14 + age * 40} fill="#c9b38a" opacity={(1 - age) * 0.45 * dust} />;
          })
        : null}
      <rect x={-150} y={-52} width={300} height={52} rx={26} fill="#2f2f2a" stroke={INK} strokeWidth={5} />
      <path d={`M -146 -26 L 146 -26`} stroke="#55554a" strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-t * 6} />
      {[-110, -55, 0, 55, 110].map(wheel)}
      <path d="M -160 -50 L 170 -50 L 150 -86 L -140 -86 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(10 -86) rotate(${turret})`}>
        <path d="M -70 0 L -60 -44 L 60 -44 L 80 0 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={74} y={-32} width={170} height={12} rx={4} fill={color} stroke={INK} strokeWidth={4} />
        <rect x={-30} y={-58} width={36} height={14} rx={4} fill={color} stroke={INK} strokeWidth={4} />
      </g>
      <path d="M -150 -78 L 140 -78" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={4} />
    </g>
  );
};

/** military truck, side view → +x; origin = ground centre */
export const Truck: React.FC<Place & {t: number; color?: string}> = ({t, color = '#5e6b3c', ...p}) => (
  <g transform={tf(p)} opacity={p.opacity ?? 1}>
    <path d="M -150 -40 L -150 -130 C -150 -150 -20 -150 -20 -130 L -20 -40 Z" fill="#7a8458" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-120, -85, -50].map((x) => (
      <line key={x} x1={x} x2={x} y1={-142} y2={-42} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />
    ))}
    <rect x={-160} y={-48} width={250} height={20} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M 0 -40 L 0 -110 L 60 -110 L 100 -70 L 100 -40 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 14 -100 L 52 -100 L 80 -72 L 14 -72 Z" fill="#9ed4ff" stroke={INK} strokeWidth={4} />
    {[-120, -70, 60].map((x, i) => (
      <g key={i} transform={`translate(${x} -22) rotate(${t * 8})`}>
        <circle r={22} fill="#2b2a26" stroke={INK} strokeWidth={4} />
        <circle r={8} fill="#8a8a7a" />
        <line x1={-14} x2={14} stroke="#8a8a7a" strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** naval destroyer (generic), side view → +x; origin = waterline centre. ~520 px at s=1 */
export const Ship: React.FC<Place & {t: number; color?: string; wake?: number; radar?: boolean}> = ({t, color = '#8995a3', wake = 1, radar = true, ...p}) => {
  const bob = Math.sin(t * 0.06) * 3;
  const roll = Math.sin(t * 0.05 + 1) * 1.2;
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      <g transform={`translate(0 ${bob}) rotate(${roll})`}>
        <path d="M -260 -20 L 250 -20 L 280 -46 L 236 6 C 100 18 -120 18 -244 10 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -244 4 C -120 12 100 12 236 0" stroke="#c8302a" strokeWidth={6} fill="none" />
        <path d="M -150 -20 L -150 -60 L -40 -60 L -40 -96 L 40 -96 L 60 -60 L 120 -60 L 130 -20 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-20} y={-90} width={50} height={12} fill="#3a4450" />
        <line x1={0} y1={-96} x2={0} y2={-170} stroke={INK} strokeWidth={6} />
        <line x1={-26} y1={-150} x2={26} y2={-150} stroke={INK} strokeWidth={5} />
        {radar ? (
          <g transform={`translate(0 -177) scale(${0.2 + 0.8 * Math.abs(Math.cos(t * 0.15))} 1)`}>
            <rect x={-22} y={-5} width={44} height={10} rx={3} fill="#5d6a78" stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        <g transform="translate(170 -30)">
          <path d="M -20 0 L -14 -16 L 14 -16 L 20 0 Z" fill={color} stroke={INK} strokeWidth={4} />
          <rect x={12} y={-13} width={46} height={6} fill={color} stroke={INK} strokeWidth={3} />
        </g>
        <rect x={-110} y={-82} width={36} height={22} fill="#6d7886" stroke={INK} strokeWidth={4} />
        {[-130, -100, -70, 80, 100].map((x) => (
          <circle key={x} cx={x} cy={-40} r={4} fill="#2a3440" />
        ))}
      </g>
      {wake > 0 ? (
        <g opacity={wake}>
          <path d={`M 262 2 C 160 26 -100 40 -520 30 L -520 12 C -100 18 160 12 262 -2 Z`} fill="#ffffff" opacity={0.16} />
          <path d={`M 250 8 C 160 28 -100 32 -460 22`} stroke="#ffffff" strokeWidth={7} strokeOpacity={0.5} fill="none" strokeDasharray="70 12 24 16 40 22" strokeDashoffset={t * 6} strokeLinecap="round" />
          <path d={`M 120 18 C 0 30 -200 34 -400 34`} stroke="#ffffff" strokeWidth={4} strokeOpacity={0.35} fill="none" strokeDasharray="20 30 50 18" strokeDashoffset={t * 5} strokeLinecap="round" />
          <path d={`M 270 4 C 300 14 300 24 280 30`} stroke="#ffffff" strokeWidth={8} strokeOpacity={0.7} fill="none" />
        </g>
      ) : null}
    </g>
  );
};

export const Submarine: React.FC<Place & {t: number; color?: string}> = ({t, color = '#3a4450', ...p}) => (
  <g transform={tf(p)} opacity={p.opacity ?? 1}>
    <g transform={`translate(0 ${Math.sin(t * 0.05) * 3})`}>
      <path d="M -260 0 C -260 -34 220 -34 260 0 C 220 30 -260 30 -260 0 Z" fill={color} stroke={INK} strokeWidth={5} />
      <path d="M -40 -26 L -30 -86 L 40 -86 L 50 -26 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -270 -2 L -300 -30 L -300 26 Z" fill={color} stroke={INK} strokeWidth={4} />
      <path d="M -240 -8 C -100 -26 120 -26 240 -8" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={5} fill="none" />
    </g>
  </g>
);

/** radar installation with rotating dish; origin = ground */
export const Radar: React.FC<Place & {t: number; color?: string; sweep?: boolean}> = ({t, color = '#d8dde2', sweep = true, ...p}) => {
  const a = t * 0.06;
  const sx = Math.cos(a);
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      <path d="M -60 0 L -30 -120 L 30 -120 L 60 0 Z" fill="#8a96a3" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -45 -40 L 45 -40 M -38 -80 L 38 -80" stroke={INK} strokeWidth={4} />
      <rect x={-12} y={-150} width={24} height={34} fill="#5d6a78" stroke={INK} strokeWidth={4} />
      <g transform={`translate(0 -170) scale(${0.25 + 0.75 * Math.abs(sx)} 1)`}>
        <path d="M -90 -20 C -60 40 60 40 90 -20 C 60 0 -60 0 -90 -20 Z" fill={sx > 0 ? color : '#a9b2bb'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={0} y1={8} x2={0} y2={-40} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-44} r={7} fill="#ff5a4a" stroke={INK} strokeWidth={3} />
      </g>
      {sweep ? <circle cx={0} cy={-170} r={60 + ((t * 2) % 80) * 3} fill="none" stroke="#46e2ff" strokeOpacity={0.5 * (1 - ((t * 2) % 80) / 80)} strokeWidth={3} /> : null}
    </g>
  );
};

/** satellite: gold-foil bus, blue solar wings, dish */
export const Satellite: React.FC<Place & {t: number; beam?: number}> = ({t, beam = 0, ...p}) => (
  <g transform={tf(p)} opacity={p.opacity ?? 1}>
    {beam > 0 ? <path d="M -20 30 L -260 700 L 260 700 L 20 30 Z" fill="#46e2ff" opacity={0.12 * beam} /> : null}
    <g transform={`rotate(${Math.sin(t * 0.02) * 6})`}>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 120} 0)`}>
          <rect x={-80} y={-34} width={160} height={68} fill="#2a4f9a" stroke={INK} strokeWidth={4} />
          {[-40, 0, 40].map((gx) => (
            <line key={gx} x1={gx} x2={gx} y1={-34} y2={34} stroke="#7fb0ff" strokeWidth={2} />
          ))}
          <line x1={-80} x2={80} y1={0} y2={0} stroke="#7fb0ff" strokeWidth={2} />
        </g>
      ))}
      <line x1={-42} x2={42} y1={0} y2={0} stroke={INK} strokeWidth={6} />
      <rect x={-42} y={-46} width={84} height={92} rx={6} fill="#e0b84f" stroke={INK} strokeWidth={4} />
      <path d="M -42 -10 L 42 -18 M -42 18 L 42 10" stroke="#a67c22" strokeWidth={3} />
      <g transform="translate(0 50)">
        <path d="M -30 0 C -20 26 20 26 30 0 Z" fill="#e9edf2" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={14} r={4} fill={INK} />
      </g>
      <circle cx={30} cy={-36} r={4} fill={Math.floor(t / 10) % 2 ? '#ff5a4a' : '#5a1a16'} />
    </g>
  </g>
);

/** abstract missile silhouette — a non-operational symbol only */
export const MissileSymbol: React.FC<Place & {color?: string}> = ({color = '#2a1418', ...p}) => (
  <g transform={tf(p)} opacity={p.opacity ?? 1}>
    <path d="M 0 -160 C 18 -130 22 -100 22 -70 L 22 90 L 44 130 L 22 130 L 22 140 L -22 140 L -22 130 L -44 130 L -22 90 L -22 -70 C -22 -100 -18 -130 0 -160 Z" fill={color} />
  </g>
);

/** quadruped test robot (walks in place), origin = ground */
export const Robot: React.FC<Place & {t: number; color?: string; eye?: string}> = ({t, color = '#d9dee4', eye = '#46e2ff', ...p}) => {
  const legs = [-70, -35, 35, 70].map((x, i) => {
    const ph = t * 0.18 + (i % 2) * Math.PI;
    const lift = Math.max(0, Math.sin(ph)) * 16;
    const sw = Math.cos(ph) * 14;
    return (
      <g key={i}>
        <path d={`M ${x} -90 L ${x + 18 + sw * 0.5} -48 L ${x + sw} ${-lift}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${x} -90 L ${x + 18 + sw * 0.5} -48 L ${x + sw} ${-lift}`} fill="none" stroke="#5d6a78" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  });
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      {legs}
      <g transform={`translate(0 ${Math.sin(t * 0.36) * 2})`}>
        <rect x={-100} y={-130} width={200} height={50} rx={22} fill={color} stroke={INK} strokeWidth={5} />
        <rect x={86} y={-140} width={44} height={36} rx={10} fill={color} stroke={INK} strokeWidth={5} />
        <circle cx={116} cy={-122} r={7} fill={eye} />
        <path d="M -80 -120 L 60 -120" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={4} />
      </g>
    </g>
  );
};

/** fluttering flag on a pole; colours are FICTIONAL (two-band) */
/** fictional two-band flag; `emblem` adds a canton mark so it never reads as a real national flag */
export const Flag: React.FC<Place & {t: number; a: string; b: string; w?: number; emblem?: 'diamond' | 'ring' | 'star'; ec?: string}> = ({t, a, b, w = 120, emblem, ec = '#1a1a2a', ...p}) => {
  const pts = (yy: number) =>
    Array.from({length: 13})
      .map((_, i) => {
        const x = (i / 12) * w;
        const y = yy + Math.sin(i * 0.7 - t * 0.25) * (i / 12) * 9;
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' L ');
  const top = pts(0);
  const mid = pts(36);
  const bot = pts(72);
  const rev = (s: string) => s.split(' L ').reverse().join(' L ');
  return (
    <g transform={tf(p)} opacity={p.opacity ?? 1}>
      <line x1={0} y1={-10} x2={0} y2={260} stroke={INK} strokeWidth={7} />
      <path d={`M ${top} L ${rev(mid)} Z`} fill={a} />
      <path d={`M ${mid} L ${rev(bot)} Z`} fill={b} />
      {emblem ? (
        <g transform={`translate(${w * 0.25} ${36 + Math.sin(3 * 0.7 - t * 0.25) * 0.25 * 9})`}>
          {emblem === 'diamond' ? <path d="M 0 -24 L 18 0 L 0 24 L -18 0 Z" fill={ec} stroke={INK} strokeWidth={3} /> : null}
          {emblem === 'ring' ? <circle r={17} fill="none" stroke={ec} strokeWidth={8} /> : null}
          {emblem === 'star' ? <path d="M 0 -22 L 6 -7 L 22 -7 L 9 3 L 14 19 L 0 9 L -14 19 L -9 3 L -22 -7 L -6 -7 Z" fill={ec} stroke={INK} strokeWidth={2.5} /> : null}
        </g>
      ) : null}
      <path d={`M ${top} L ${rev(bot)} Z`} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
