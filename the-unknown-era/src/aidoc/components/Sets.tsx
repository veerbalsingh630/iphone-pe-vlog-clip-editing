/**
 * Sets for the AI-supremacy film. Each draws in the 1920×1080 frame and is meant to sit inside a
 * camera <SvgLayer>. Buildings are generic or simplified (no logos, no real signage).
 */
import React from 'react';
import {INK} from '../../ww3doc/components/Props';
import {clamp, mixColor, noise, rng} from '../../ww3doc/lib/math';
import {FONT, GOLD} from './Kit';


/** a 24-hour roadside diner at night (generic sign: DINER) */
export const DinerExterior: React.FC<{t: number; lit?: number}> = ({t, lit = 1}) => {
  const flick = noise(t * 0.5, 4) > -0.7 ? 1 : 0.4;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1100} fill="#0b1224" />
      {Array.from({length: 60}).map((_, i) => {
        const r = rng(i + 3);
        return <circle key={i} cx={r() * 1920} cy={r() * 380} r={1 + r() * 2} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 0.05 + i))} />;
      })}
      <rect x={-400} y={780} width={2720} height={700} fill="#1a1c24" />
      <rect x={-400} y={780} width={2720} height={14} fill="#2a2c36" />
      {/* building */}
      <rect x={420} y={420} width={1080} height={370} fill="#c8b48a" stroke={INK} strokeWidth={6} />
      <rect x={400} y={400} width={1120} height={50} fill="#8a2a2a" stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}).map((_, i) => (
        <g key={i}>
          <rect x={470 + i * 170} y={490} width={140} height={200} fill={mixColor('#2a2a30', '#ffd890', lit)} stroke={INK} strokeWidth={5} />
          <rect x={470 + i * 170} y={490} width={140} height={200} fill="#fff6d8" opacity={0.12 * lit} />
        </g>
      ))}
      <rect x={880} y={700} width={160} height={90} fill="#4a3a2a" stroke={INK} strokeWidth={5} />
      {/* pylon sign */}
      <rect x={1600} y={300} width={24} height={480} fill="#3a3a44" stroke={INK} strokeWidth={4} />
      <g transform="translate(1612 260)">
        <rect x={-170} y={-70} width={340} height={130} rx={24} fill="#141420" stroke={INK} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#ffd27a" opacity={flick * lit} letterSpacing={8} style={{filter: 'drop-shadow(0 0 14px #ffb04a)'}}>
          DINER
        </text>
        <text x={0} y={-80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#ff6a5a" opacity={lit} letterSpacing={6}>
          OPEN 24 HRS
        </text>
      </g>
      <ellipse cx={960} cy={830} rx={700} ry={50} fill="#ffd890" opacity={0.08 * lit} />
      {/* parked car */}
      <g transform="translate(300 790)">
        <path d="M -150 -10 L -130 -60 L -60 -90 L 70 -90 L 120 -60 L 160 -50 L 160 -10 Z" fill="#5a7ab0" stroke={INK} strokeWidth={5} />
        <circle cx={-80} cy={-8} r={30} fill="#1a1a1e" stroke={INK} strokeWidth={4} />
        <circle cx={100} cy={-8} r={30} fill="#1a1a1e" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** diner booth: table with coffee cups and napkins, red seats, window to the night */
export const DinerBooth: React.FC<{t: number; children?: React.ReactNode; sketch?: number}> = ({t, children, sketch = 0}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1700} fill="#3a2a22" />
    <rect x={-400} y={-300} width={2720} height={420} fill="#e8d8b0" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={180 + i * 560} y={140} width={460} height={330} fill="#0e1428" stroke={INK} strokeWidth={8} />
        <circle cx={300 + i * 560} cy={240} r={12} fill="#ffd27a" opacity={0.6 + 0.4 * Math.sin(t * 0.1 + i)} />
        <rect x={180 + i * 560} y={140} width={460} height={330} fill="#4a6aa8" opacity={0.15} />
      </g>
    ))}
    <rect x={-400} y={470} width={2720} height={40} fill="#c84a3a" stroke={INK} strokeWidth={6} />
    {children}
    <rect x={360} y={760} width={1200} height={50} rx={10} fill="#e8dcc0" stroke={INK} strokeWidth={6} />
    <rect x={920} y={810} width={80} height={300} fill="#7a7a84" stroke={INK} strokeWidth={6} />
    {[560, 960, 1360].map((cx, i) => (
      <g key={cx} transform={`translate(${cx + (i === 1 ? -120 : 0)} 760)`}>
        <path d="M -30 0 L -26 -50 L 26 -50 L 30 0 Z" fill="#f6f2e8" stroke={INK} strokeWidth={5} />
        <path d="M 26 -40 q 22 4 18 22 q -4 10 -20 6" fill="none" stroke={INK} strokeWidth={5} />
        {[0, 1].map((k) => (
          <path key={k} d={`M ${-8 + k * 14} -62 q 10 -20 0 -40`} stroke="#fff" strokeOpacity={0.4 + 0.3 * Math.sin(t * 0.2 + k)} strokeWidth={4} fill="none" transform={`translate(0 ${-((t * 0.6 + k * 20) % 30)})`} />
        ))}
      </g>
    ))}
    {/* napkin with a chip sketch */}
    <g transform="translate(1000 748) scale(1 0.35)">
      <rect x={-120} y={-120} width={240} height={240} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <rect x={-70} y={-70} width={140 * clamp(sketch * 2)} height={140} fill="none" stroke="#2a4aa8" strokeWidth={8} />
      {sketch > 0.5
        ? Array.from({length: 4}).map((_, i) => <line key={i} x1={-70 + i * 46} y1={-90} x2={-70 + i * 46} y2={-70} stroke="#2a4aa8" strokeWidth={8} opacity={clamp((sketch - 0.5) * 4 - i * 0.3)} />)
        : null}
    </g>
  </g>
);

/** restaurant kitchen sink with plates stacking up (teenage dishwasher) */
export const DishSink: React.FC<{t: number; plates: number}> = ({t, plates}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1700} fill="#cfd8d4" />
    {Array.from({length: 18}).map((_, i) => (
      <line key={i} x1={-400 + i * 160} y1={-300} x2={-400 + i * 160} y2={700} stroke="#b8c4c0" strokeWidth={4} />
    ))}
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={-400} y1={-300 + i * 130} x2={2320} y2={-300 + i * 130} stroke="#b8c4c0" strokeWidth={4} />
    ))}
    <rect x={-400} y={700} width={2720} height={700} fill="#8a9aa0" stroke={INK} strokeWidth={6} />
    <rect x={500} y={660} width={900} height={70} fill="#c8d0d4" stroke={INK} strokeWidth={6} />
    <path d="M 640 660 L 680 600 L 1220 600 L 1260 660 Z" fill="#9aa8b0" stroke={INK} strokeWidth={6} />
    <path d="M 960 420 L 960 360 L 1060 360 L 1060 420" fill="none" stroke="#a8b4bc" strokeWidth={18} />
    <path d="M 1060 420 L 1060 470" stroke="#5ab8f0" strokeWidth={10} strokeDasharray="12 10" strokeDashoffset={-t * 3} />
    {Array.from({length: Math.floor(plates)}).map((_, i) => (
      <ellipse key={i} cx={1420} cy={650 - i * 16} rx={110} ry={22} fill="#f6f6f2" stroke={INK} strokeWidth={4} />
    ))}
    {Array.from({length: 14}).map((_, i) => {
      const r = rng(i + 9);
      const u = (t * 0.01 + r()) % 1;
      return <circle key={i} cx={760 + r() * 400} cy={600 - u * 260} r={10 + r() * 18} fill="#ffffff" opacity={0.5 * (1 - u)} stroke="#ffffff" strokeOpacity={0.4} />;
    })}
  </g>
);

/** a 1990s beige PC with a CRT showing a low-poly 3D game (spaceship over a grid) */
export const RetroPC: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => {
  const sx = Math.sin(t * 0.06) * 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-360} y={180} width={720} height={110} rx={10} fill="#d8cfb8" stroke={INK} strokeWidth={8} />
      <rect x={-300} y={220} width={200} height={20} fill="#3a3a40" />
      <rect x={-320} y={-300} width={640} height={480} rx={30} fill="#e0d8c2" stroke={INK} strokeWidth={8} />
      <rect x={-270} y={-250} width={540} height={380} rx={26} fill="#05070e" stroke={INK} strokeWidth={6} />
      <clipPath id="crt">
        <rect x={-260} y={-240} width={520} height={360} rx={22} />
      </clipPath>
      <g clipPath="url(#crt)">
        <rect x={-260} y={-240} width={520} height={360} fill="#0a0a2a" />
        <rect x={-260} y={-240} width={520} height={150} fill="#2a1a5a" />
        {Array.from({length: 10}).map((_, i) => {
          const z = ((i + (t * 0.08) % 1) / 10) ** 2;
          const yy = -90 + z * 220;
          return <line key={i} x1={-260} x2={260} y1={yy} y2={yy} stroke="#ff4ad8" strokeWidth={2 + z * 3} opacity={0.8} />;
        })}
        {Array.from({length: 13}).map((_, i) => (
          <line key={i} x1={(i - 6) * 10} y1={-90} x2={(i - 6) * 110} y2={130} stroke="#ff4ad8" strokeWidth={2} opacity={0.7} />
        ))}
        <g transform={`translate(${sx} 40) rotate(${Math.cos(t * 0.06) * -14})`}>
          <path d="M 0 -40 L 60 30 L 0 14 L -60 30 Z" fill="#6ad8ff" stroke="#fff" strokeWidth={3} />
          <path d="M 0 -40 L 0 14 L -60 30 Z" fill="#3a8ad8" />
          <rect x={-10} y={14} width={20} height={14 + 8 * Math.abs(Math.sin(t))} fill="#ffb04a" />
        </g>
        {Array.from({length: 4}).map((_, i) => {
          const u = (t * 0.02 + i / 4) % 1;
          return <path key={i} d="M 0 -20 L 18 0 L 0 20 L -18 0 Z" fill="#ffd24a" transform={`translate(${(i - 1.5) * 120 * (0.3 + u)} ${-90 + u * 200}) scale(${0.3 + u})`} />;
        })}
        <rect x={-260} y={-240} width={520} height={360} fill="url(#scan)" opacity={0.25} />
      </g>
      <rect x={-270} y={-250} width={540} height={380} rx={26} fill="#ffffff" opacity={0.05} />
      <circle cx={260} cy={150} r={10} fill="#5aff7a" />
    </g>
  );
};

/** keynote stage: dark arena, giant screen behind, audience heads in the foreground */
export const KeynoteStage: React.FC<{t: number; screen?: React.ReactNode; color?: string; crowd?: number; cheer?: number}> = ({t, screen, color = '#76d64a', crowd = 1, cheer = 0}) => {
  const r = rng(11);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#05070a" />
      <rect x={260} y={60} width={1400} height={620} rx={14} fill="#0a1410" stroke="#1a2a20" strokeWidth={8} />
      <g>{screen}</g>
      <rect x={260} y={60} width={1400} height={620} rx={14} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={4} />
      {/* stage */}
      <path d="M -100 860 L 2020 860 L 1800 760 L 120 760 Z" fill="#14181e" stroke={INK} strokeWidth={6} />
      <rect x={120} y={754} width={1680} height={10} fill={color} opacity={0.6} />
      {[-1, 1].map((sd) => (
        <path key={sd} d={`M ${960 + sd * 900} -300 L ${960 + sd * 200} 860 L ${960 + sd * 420} 860 Z`} fill="#ffffff" opacity={0.04} />
      ))}
      {crowd > 0
        ? Array.from({length: 26}).map((_, i) => {
            const x = -60 + i * 80 + r() * 30;
            const h = 1000 + r() * 40;
            const up = cheer * Math.max(0, Math.sin(t * 0.25 + i * 1.7));
            return (
              <g key={i} opacity={crowd}>
                <circle cx={x} cy={h - 40 - up * 14} r={58} fill="#0c0e12" />
                <rect x={x - 70} y={h + 10 - up * 14} width={140} height={200} rx={40} fill="#0c0e12" />
                {up > 0.5 ? <rect x={x + 30} y={h - 160 - up * 40} width={18} height={120} rx={9} fill="#0c0e12" /> : null}
                {i % 5 === 2 ? <rect x={x + 40} y={h - 140} width={26} height={44} rx={4} fill="#dff6ff" opacity={0.5 + 0.4 * Math.sin(t * 0.3 + i)} /> : null}
              </g>
            );
          })
        : null}
    </g>
  );
};

/** long boardroom table, chairs, rain on the window; `ceo` = 0 (empty chair) .. 1 (occupied) */
export const Boardroom: React.FC<{t: number; rain?: number; children?: React.ReactNode; night?: boolean}> = ({t, rain = 1, children, night = true}) => {
  const r = rng(3);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill={night ? '#0e1218' : '#2a3038'} />
      {/* window wall */}
      <rect x={-200} y={40} width={2320} height={560} fill={night ? '#0a1630' : '#5a8ab8'} />
      {Array.from({length: 22}).map((_, i) => {
        const x = -200 + i * 110;
        const h = 120 + ((i * 97) % 260);
        return (
          <g key={i}>
            <rect x={x} y={600 - h} width={90} height={h} fill={night ? '#121e34' : '#4a6a8a'} />
            {Array.from({length: Math.floor(h / 40)}).map((_, j) => (
              <rect key={j} x={x + 16 + (j % 2) * 34} y={600 - h + 14 + j * 40} width={18} height={12} fill="#ffd890" opacity={noise(i * 3 + j, 2) > 0 ? 0.6 : 0.1} />
            ))}
          </g>
        );
      })}
      {rain > 0
        ? Array.from({length: 70}).map((_, i) => {
            const x = r() * 2320 - 200;
            const y = 40 + ((r() * 560 + t * (6 + r() * 4)) % 560);
            return <line key={i} x1={x} y1={y} x2={x - 3} y2={y + 26} stroke="#9ab8e8" strokeOpacity={0.35 * rain} strokeWidth={2} />;
          })
        : null}
      {Array.from({length: 9}).map((_, i) => (
        <rect key={i} x={-200 + i * 290} y={40} width={16} height={560} fill="#1a1e26" />
      ))}
      <rect x={-400} y={600} width={2720} height={900} fill="#1a1c22" />
      {children}
    </g>
  );
};

/** an office chair (high back), facing the camera */
export const Chair: React.FC<{x: number; y: number; s?: number; color?: string; spin?: number}> = ({x, y, s = 1, color = '#26262e', spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 - Math.abs(Math.sin(spin)) * 0.35)} ${s})`}>
    <rect x={-6} y={-150} width={12} height={150} fill="#3a3a44" />
    <path d="M -80 10 L 80 10 M 0 10 L -50 40 M 0 10 L 50 40" stroke="#3a3a44" strokeWidth={10} />
    <rect x={-110} y={-200} width={220} height={60} rx={20} fill={color} stroke={INK} strokeWidth={6} />
    <rect x={-100} y={-520} width={200} height={330} rx={40} fill={color} stroke={INK} strokeWidth={6} />
    <rect x={-70} y={-490} width={140} height={260} rx={30} fill="#ffffff" opacity={0.05} />
  </g>
);

/** the conference table seen front-on (across the frame) */
export const Table: React.FC<{y: number; color?: string; w?: number}> = ({y, color = '#3a2c22', w = 1700}) => (
  <g>
    <path d={`M ${960 - w / 2} ${y} L ${960 + w / 2} ${y} L ${960 + w / 2 + 60} ${y + 50} L ${960 - w / 2 - 60} ${y + 50} Z`} fill={color} stroke={INK} strokeWidth={6} />
    <rect x={960 - w / 2 - 60} y={y + 50} width={w + 120} height={30} fill={mixColor(color, '#000', 0.4)} stroke={INK} strokeWidth={6} />
    <path d={`M ${960 - w / 2 + 40} ${y + 8} L ${960 + w / 2 - 40} ${y + 8}`} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={6} />
  </g>
);

/** a classical white residence front with columns and a lawn (simplified, generic) */
export const WhiteHouseFront: React.FC<{t: number; mood?: 'day' | 'dusk' | 'night'; flag?: boolean}> = ({t, mood = 'day', flag = true}) => {
  const sky = mood === 'day' ? ['#6ab0e8', '#cfe8f8'] : mood === 'dusk' ? ['#2a2a5a', '#f0a070'] : ['#050a1a', '#1a2a4a'];
  const wall = mood === 'night' ? '#c8d0dc' : '#f4f2ec';
  const win = mood === 'day' ? '#4a5a6a' : '#ffd890';
  return (
    <g>
      <defs>
        <linearGradient id={`whsky${mood}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1100} fill={`url(#whsky${mood})`} />
      <rect x={-400} y={760} width={2720} height={700} fill={mood === 'night' ? '#14301c' : '#4a8a3a'} />
      <ellipse cx={960} cy={900} rx={260} ry={60} fill={mood === 'night' ? '#1a3a24' : '#5aa04a'} stroke={INK} strokeWidth={4} />
      {/* wings */}
      <rect x={260} y={420} width={1400} height={340} fill={wall} stroke={INK} strokeWidth={6} />
      <rect x={240} y={400} width={1440} height={30} fill={wall} stroke={INK} strokeWidth={6} />
      {Array.from({length: 11}).map((_, i) =>
        i >= 4 && i <= 6 ? null : (
          <g key={i}>
            <rect x={300 + i * 124} y={470} width={60} height={90} fill={win} stroke={INK} strokeWidth={4} />
            <rect x={300 + i * 124} y={620} width={60} height={100} fill={win} stroke={INK} strokeWidth={4} />
          </g>
        ),
      )}
      {/* portico */}
      <path d="M 700 430 L 1220 430 L 960 330 Z" fill={wall} stroke={INK} strokeWidth={6} />
      <rect x={700} y={430} width={520} height={30} fill={wall} stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={720 + i * 92} y={460} width={34} height={300} fill={mixColor(wall, '#c8c4b8', 0.3)} stroke={INK} strokeWidth={4} />
      ))}
      <rect x={910} y={620} width={100} height={140} fill={win} stroke={INK} strokeWidth={5} />
      <rect x={600} y={392} width={720} height={10} fill="#d8d4c8" />
      {flag ? <USFlag t={t} x={960} y={250} w={130} pole={80} /> : null}
    </g>
  );
};

/** a simplified US flag on a pole (stripes + blue canton, no star detail at small size) */
export const USFlag: React.FC<{t: number; x: number; y: number; w?: number; pole?: number}> = ({t, x, y, w = 160, pole = 200}) => {
  const h = w * 0.53;
  const wave = (u: number) => Math.sin(t * 0.18 - u * 5) * h * 0.06 * u;
  const strip = (i: number) => {
    const y0 = (i / 13) * h;
    const y1 = ((i + 1) / 13) * h;
    const pts: string[] = [];
    for (let u = 0; u <= 1.001; u += 0.1) pts.push(`${x + u * w},${y + y0 + wave(u)}`);
    for (let u = 1; u >= -0.001; u -= 0.1) pts.push(`${x + u * w},${y + y1 + wave(u)}`);
    return <polygon key={i} points={pts.join(' ')} fill={i % 2 ? '#f6f4ee' : '#c8262a'} />;
  };
  return (
    <g>
      <line x1={x} y1={y - 10} x2={x} y2={y + pole} stroke="#8a8a92" strokeWidth={6} />
      {Array.from({length: 13}).map((_, i) => strip(i))}
      <rect x={x} y={y + wave(0.2)} width={w * 0.4} height={h * (7 / 13)} fill="#2a3a7a" />
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={x + 8 + (i % 4) * (w * 0.09)} cy={y + 8 + Math.floor(i / 4) * (h * 0.15) + wave(0.2)} r={2.4} fill="#fff" />
      ))}
    </g>
  );
};

/** simplified Chinese flag (red with yellow stars) */
export const CNFlag: React.FC<{t: number; x: number; y: number; w?: number; pole?: number}> = ({t, x, y, w = 160, pole = 200}) => {
  const h = w * 0.66;
  const wv = Math.sin(t * 0.18) * 4;
  const star = (cx: number, cy: number, r: number) => {
    const p: string[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.4 : r;
      p.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
    }
    return <polygon points={p.join(' ')} fill="#ffd200" />;
  };
  return (
    <g>
      <line x1={x} y1={y - 10} x2={x} y2={y + pole} stroke="#8a8a92" strokeWidth={6} />
      <path d={`M ${x} ${y} Q ${x + w * 0.5} ${y + wv} ${x + w} ${y} L ${x + w} ${y + h} Q ${x + w * 0.5} ${y + h + wv} ${x} ${y + h} Z`} fill="#de2910" />
      {star(x + w * 0.17, y + h * 0.25, w * 0.1)}
      {[
        [0.33, 0.1],
        [0.4, 0.2],
        [0.4, 0.35],
        [0.33, 0.45],
      ].map(([u, v], i) => (
        <g key={i}>{star(x + w * u, y + h * v, w * 0.035)}</g>
      ))}
    </g>
  );
};

/** a domed legislature building (simplified) */
export const CapitolDome: React.FC<{t: number; x?: number; y?: number; s?: number; color?: string; lit?: number}> = ({x = 960, y = 760, s = 1, color = '#f2efe6', lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-620} y={-180} width={1240} height={180} fill={color} stroke={INK} strokeWidth={6} />
    {Array.from({length: 18}).map((_, i) => (
      <rect key={i} x={-590 + i * 66} y={-150} width={22} height={150} fill={mixColor(color, '#b8b4a8', 0.35)} />
    ))}
    <rect x={-260} y={-250} width={520} height={80} fill={color} stroke={INK} strokeWidth={6} />
    <rect x={-180} y={-360} width={360} height={120} fill={color} stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-165 + i * 40} y={-345} width={14} height={100} fill={mixColor(color, '#b8b4a8', 0.4)} />
    ))}
    <path d="M -190 -360 Q -190 -600 0 -620 Q 190 -600 190 -360 Z" fill={color} stroke={INK} strokeWidth={6} />
    {[-120, -60, 0, 60, 120].map((rx) => (
      <path key={rx} d={`M ${rx} -362 Q ${rx * 0.6} -560 0 -616`} stroke={mixColor(color, '#a8a498', 0.5)} strokeWidth={4} fill="none" />
    ))}
    <rect x={-30} y={-690} width={60} height={70} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M -10 -690 L 0 -740 L 10 -690 Z" fill="#b8a46a" stroke={INK} strokeWidth={4} />
    {lit > 0 ? <ellipse cx={0} cy={-400} rx={400} ry={360} fill={GOLD} opacity={0.12 * lit} /> : null}
  </g>
);

/** lectern with a generic seal and two microphones */
export const Lectern: React.FC<{x: number; y: number; s?: number; color?: string; seal?: boolean}> = ({x, y, s = 1, color = '#4a3424', seal = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -130 -300 L 130 -300 L 110 0 L -110 0 Z" fill={color} stroke={INK} strokeWidth={6} />
    <rect x={-150} y={-330} width={300} height={36} rx={6} fill={mixColor(color, '#000', 0.25)} stroke={INK} strokeWidth={6} />
    {seal ? (
      <g transform="translate(0 -170)">
        <circle r={62} fill="#1a2a5a" stroke="#d8b04a" strokeWidth={8} />
        <circle r={38} fill="none" stroke="#d8b04a" strokeWidth={4} />
        <path d="M -20 -6 L 0 -24 L 20 -6 L 12 18 L -12 18 Z" fill="#d8b04a" />
      </g>
    ) : null}
    {[-40, 40].map((mx) => (
      <g key={mx}>
        <path d={`M ${mx * 0.5} -330 Q ${mx} -390 ${mx * 1.1} -420`} stroke="#2a2a30" strokeWidth={6} fill="none" />
        <rect x={mx * 1.1 - 9} y={-446} width={18} height={30} rx={8} fill="#1a1a1e" />
      </g>
    ))}
  </g>
);

/** a heavy wooden desk seen from the front (signing desk) */
export const BigDesk: React.FC<{x?: number; y?: number; s?: number}> = ({x = 960, y = 760, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-520} y={-30} width={1040} height={40} rx={6} fill="#5a3a22" stroke={INK} strokeWidth={6} />
    <rect x={-500} y={10} width={1000} height={300} fill="#4a2e1a" stroke={INK} strokeWidth={6} />
    <rect x={-150} y={50} width={300} height={220} rx={10} fill="none" stroke="#6a4a2e" strokeWidth={8} />
    <circle r={60} cy={160} fill="none" stroke="#b8904a" strokeWidth={6} />
    {[-400, 400].map((px) => (
      <rect key={px} x={px - 60} y={50} width={120} height={220} rx={8} fill="none" stroke="#6a4a2e" strokeWidth={6} />
    ))}
  </g>
);

/** courthouse front: steps, columns, pediment (generic) */
export const Courthouse: React.FC<{t: number; rain?: number; night?: boolean}> = ({t, rain = 0, night = false}) => {
  const r = rng(8);
  const stone = night ? '#8a8e98' : '#e4e0d6';
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1100} fill={night ? '#0a1020' : '#8aa4c0'} />
      <path d="M 380 300 L 1540 300 L 960 120 Z" fill={stone} stroke={INK} strokeWidth={6} />
      <rect x={380} y={300} width={1160} height={50} fill={stone} stroke={INK} strokeWidth={6} />
      {Array.from({length: 8}).map((_, i) => (
        <g key={i}>
          <rect x={430 + i * 146} y={350} width={56} height={400} fill={mixColor(stone, '#000', 0.08)} stroke={INK} strokeWidth={5} />
          <rect x={418 + i * 146} y={350} width={80} height={20} fill={stone} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect x={380} y={350} width={1160} height={400} fill="#000" opacity={0.25} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={340 - i * 30} y={750 + i * 30} width={1240 + i * 60} height={30} fill={mixColor(stone, '#000', 0.05 * i)} stroke={INK} strokeWidth={4} />
      ))}
      <rect x={-400} y={930} width={2720} height={600} fill={night ? '#1a1c22' : '#8a8a86'} />
      {rain > 0
        ? Array.from({length: 120}).map((_, i) => {
            const x = r() * 2400 - 200;
            const y = (r() * 1100 + t * (14 + r() * 6)) % 1100;
            return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 34} stroke="#c8d8f0" strokeOpacity={0.4 * rain} strokeWidth={2} />;
          })
        : null}
    </g>
  );
};

/** courtroom interior: judge's bench centre, jury box left, wood panelling */
export const Courtroom: React.FC<{t: number; children?: React.ReactNode; jury?: number}> = ({t, children, jury = 1}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1700} fill="#3a2618" />
    {Array.from({length: 16}).map((_, i) => (
      <rect key={i} x={-400 + i * 180} y={-300} width={170} height={1000} fill="#4a3220" stroke="#2a1a10" strokeWidth={4} />
    ))}
    <circle cx={960} cy={170} r={90} fill="#2a1a10" stroke="#b8904a" strokeWidth={8} />
    <path d="M 920 150 L 1000 150 M 960 120 L 960 220 M 930 150 L 920 190 M 990 150 L 1000 190" stroke="#d8b04a" strokeWidth={6} />
    <rect x={620} y={360} width={680} height={340} fill="#5a3a22" stroke={INK} strokeWidth={8} />
    <rect x={600} y={340} width={720} height={40} fill="#6a4a2e" stroke={INK} strokeWidth={8} />
    <rect x={-400} y={700} width={2720} height={800} fill="#2a1c12" />
    {/* jury box */}
    <rect x={-120} y={540} width={540} height={240} fill="#5a3a22" stroke={INK} strokeWidth={8} />
    {jury > 0
      ? Array.from({length: 6}).map((_, i) => (
          <g key={i} opacity={jury}>
            <circle cx={-60 + i * 85} cy={500 - (i % 2) * 20} r={36} fill="#1a1410" />
            <rect x={-96 + i * 85} y={530 - (i % 2) * 20} width={72} height={30} rx={14} fill="#1a1410" />
          </g>
        ))
      : null}
    <rect x={-120} y={540} width={540} height={60} fill="#6a4a2e" stroke={INK} strokeWidth={6} />
    {children}
  </g>
);

/** a gavel that strikes at `hit` (frames into the shot) */
export const Gavel: React.FC<{t: number; x: number; y: number; s?: number; hit: number}> = ({t, x, y, s = 1, hit}) => {
  const u = t - hit;
  const a = u < -10 ? -40 : u < 0 ? -40 + (u + 10) * -0.5 : u < 3 ? 0 : -40 * Math.min(1, (u - 3) / 20) * 0.6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={40} cy={20} rx={110} ry={26} fill="#4a2e1a" stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${a} 180 0)`}>
        <rect x={-20} y={-30} width={200} height={20} rx={8} fill="#6a4426" stroke={INK} strokeWidth={5} />
        <rect x={-50} y={-70} width={70} height={100} rx={14} fill="#5a3820" stroke={INK} strokeWidth={6} />
      </g>
      {u >= 0 && u < 8 ? <circle cx={-15} cy={10} r={40 + u * 12} fill="none" stroke="#fff" strokeOpacity={1 - u / 8} strokeWidth={6} /> : null}
    </g>
  );
};

/** large industrial building by a river (data-centre exterior), turbines and trucks */
export const Warehouse: React.FC<{t: number; lit?: number; gens?: number; dusk?: boolean}> = ({t, lit = 1, gens = 1, dusk = true}) => {
  const r = rng(21);
  return (
    <g>
      <defs>
        <linearGradient id="whsk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dusk ? '#1a1a3a' : '#6ab0e8'} />
          <stop offset="1" stopColor={dusk ? '#e08a5a' : '#d8ecf8'} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1000} fill="url(#whsk)" />
      <rect x={-400} y={640} width={2720} height={800} fill={dusk ? '#2a2a26' : '#8a8a7a'} />
      <rect x={-400} y={880} width={2720} height={120} fill={dusk ? '#2a3a5a' : '#4a7ab0'} opacity={0.8} />
      {/* building */}
      <path d="M 200 640 L 200 380 L 1500 380 L 1500 640 Z" fill="#b8b4aa" stroke={INK} strokeWidth={6} />
      <path d="M 180 380 L 1520 380 L 1480 340 L 220 340 Z" fill="#9a968c" stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}).map((_, i) => (
        <rect key={i} x={240 + i * 90} y={420} width={50} height={20} fill="#ffe8b0" opacity={lit * (0.4 + 0.5 * (noise(i * 3 + t * 0.02, 4) > 0 ? 1 : 0.2))} />
      ))}
      {Array.from({length: 13}).map((_, i) => (
        <line key={i} x1={200 + i * 100} y1={460} x2={200 + i * 100} y2={640} stroke="#8a867c" strokeWidth={4} />
      ))}
      {/* power: generators / turbines along the side */}
      {Array.from({length: Math.round(8 * gens)}).map((_, i) => (
        <g key={i} transform={`translate(${1560 + (i % 4) * 90} ${560 + Math.floor(i / 4) * 70})`}>
          <rect x={-36} y={-50} width={72} height={60} rx={6} fill="#d8d8d0" stroke={INK} strokeWidth={4} />
          <rect x={-10} y={-84} width={20} height={36} fill="#8a8a8a" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-96 - ((t * 0.8 + i * 9) % 40)} r={10 + ((t * 0.8 + i * 9) % 40) * 0.4} fill="#c8c8c8" opacity={0.25 * (1 - ((t * 0.8 + i * 9) % 40) / 40)} />
        </g>
      ))}
      {/* trucks */}
      {Array.from({length: 3}).map((_, i) => {
        const x = ((t * 3 + i * 700) % 2600) - 400;
        return (
          <g key={i} transform={`translate(${x} 760)`}>
            <rect x={-150} y={-90} width={220} height={90} fill="#e8e8e0" stroke={INK} strokeWidth={4} />
            <rect x={70} y={-70} width={70} height={70} fill="#3a5a8a" stroke={INK} strokeWidth={4} />
            <circle cx={-110} cy={4} r={20} fill="#1a1a1e" />
            <circle cx={100} cy={4} r={20} fill="#1a1a1e" />
          </g>
        );
      })}
      {Array.from({length: 4}).map((_, i) => (
        <g key={i} transform={`translate(${100 + i * 480} 640)`}>
          <line x1={0} y1={0} x2={0} y2={-200} stroke="#5a5a5a" strokeWidth={6} />
          <path d="M -60 -190 L 60 -190 M -50 -160 L 50 -160" stroke="#5a5a5a" strokeWidth={5} />
        </g>
      ))}
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={r() * 1920} cy={r() * 300} r={1.5} fill="#fff" opacity={dusk ? 0.4 : 0} />
      ))}
    </g>
  );
};

/** outdoor rally stage with flags and a crowd silhouette */
export const RallyStage: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const r = rng(31);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#0e1628" />
      {Array.from({length: 8}).map((_, i) => (
        <path key={i} d={`M ${i * 280 - 100} -300 L ${i * 280 + 40} 700 L ${i * 280 + 120} 700 Z`} fill="#ffffff" opacity={0.035} />
      ))}
      <rect x={160} y={120} width={1600} height={500} fill="#1a2440" stroke={INK} strokeWidth={6} />
      {Array.from({length: 13}).map((_, i) => (
        <rect key={i} x={160} y={120 + (i / 13) * 500} width={1600} height={500 / 13} fill={i % 2 ? '#f2efe8' : '#b8262a'} opacity={0.55} />
      ))}
      <rect x={160} y={120} width={640} height={270} fill="#22305a" opacity={0.9} />
      <rect x={-200} y={720} width={2320} height={80} fill="#2a2a30" stroke={INK} strokeWidth={6} />
      {children}
      {Array.from({length: 30}).map((_, i) => {
        const x = -80 + i * 70 + r() * 20;
        const y = 980 + r() * 40;
        const up = Math.max(0, Math.sin(t * 0.2 + i));
        return (
          <g key={i}>
            <circle cx={x} cy={y - 40} r={46} fill="#0a0c12" />
            <rect x={x - 56} y={y} width={112} height={160} rx={30} fill="#0a0c12" />
            {i % 4 === 0 ? <rect x={x + 20} y={y - 170 - up * 20} width={70} height={46} fill={i % 8 ? '#c8262a' : '#f2efe8'} stroke="#0a0c12" strokeWidth={6} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** whiteboard room / small lab (2015 founding era) */
export const LabRoom: React.FC<{t: number; children?: React.ReactNode; draw?: number}> = ({children, draw = 1}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1700} fill="#d8dcd4" />
    <rect x={-400} y={720} width={2720} height={700} fill="#8a7a66" />
    <rect x={460} y={120} width={1000} height={480} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
    <rect x={440} y={600} width={1040} height={24} fill="#a8aca4" stroke={INK} strokeWidth={5} />
    <g stroke="#2a4aa8" strokeWidth={6} fill="none" opacity={0.9}>
      {[0, 1, 2, 3].map((li) =>
        [0, 1, 2].map((ni) => {
          const vis = clamp(draw * 4 - li);
          return vis > 0 ? <circle key={`${li}${ni}`} cx={600 + li * 240} cy={240 + ni * 120} r={30 * vis} /> : null;
        }),
      )}
      {[0, 1, 2].map((li) =>
        [0, 1, 2].map((a) =>
          [0, 1, 2].map((b) => {
            const vis = clamp(draw * 4 - li - 1);
            return vis > 0 ? <line key={`${li}${a}${b}`} x1={630 + li * 240} y1={240 + a * 120} x2={630 + li * 240 + 180 * vis} y2={240 + a * 120 + (b - a) * 120 * vis} strokeWidth={3} /> : null;
          }),
        ),
      )}
    </g>
    {children}
  </g>
);
