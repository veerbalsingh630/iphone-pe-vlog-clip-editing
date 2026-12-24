/**
 * Sets and props for "What If Your College Degree Becomes WORTHLESS Tomorrow?": diploma, caps, classroom, exam hall,
 * night study room, campus, graduation stage, living room, interview room, AI tutor, engine, old machines, comic FX.
 * Everything is drawn in the 1920×1080 world of a SvgLayer, in the same ink-outlined flat style as the earlier films.
 */
import React from 'react';
import {INK} from '../../ww3doc/components/Props';
import {clamp, easeInOut, easeOut, mixColor} from '../../ww3doc/lib/math';
import {FONT, GOLD, RED} from '../../aidoc/components/Kit';

export const NAVY = '#0c1424';
export const ORANGE = '#ff8a3a';
export const CYAN = '#46e2ff';
export const PAPER = '#fbf6e6';

/** deterministic hash 0..1 */
export const rng = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** the hero object: a framed university diploma with seal and ribbon. crack / scan / dim drive the story beats */
export const Diploma: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; crack?: number; scan?: number; dim?: number; name?: string; burn?: number; stamp?: string; stampK?: number}> = ({
  x,
  y,
  s = 1,
  t,
  rot = 0,
  crack = 0,
  scan = 0,
  dim = 0,
  name = 'ALEX JOHNSON',
  burn = 0,
  stamp,
  stampK = 0,
}) => {
  const W2 = 330;
  const H2 = 235;
  const paper = mixColor(PAPER, '#8a8478', dim);
  const sy = -H2 + scan * H2 * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-W2 - 26} y={-H2 - 26} width={W2 * 2 + 52} height={H2 * 2 + 52} rx={6} fill="#7a4a22" stroke={INK} strokeWidth={7} />
      <rect x={-W2 - 14} y={-H2 - 14} width={W2 * 2 + 28} height={H2 * 2 + 28} fill="#b8863a" />
      <rect x={-W2} y={-H2} width={W2 * 2} height={H2 * 2} fill={paper} stroke={INK} strokeWidth={4} />
      <rect x={-W2 + 18} y={-H2 + 18} width={W2 * 2 - 36} height={H2 * 2 - 36} fill="none" stroke={mixColor('#2a3a6a', paper, dim)} strokeWidth={3} />
      <rect x={-W2 + 26} y={-H2 + 26} width={W2 * 2 - 52} height={H2 * 2 - 52} fill="none" stroke={mixColor(GOLD, paper, 0.3)} strokeWidth={2} />
      <text x={0} y={-H2 + 82} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={34} fill="#22284a" letterSpacing={3}>
        UNIVERSITY OF TOMORROW
      </text>
      <text x={0} y={-H2 + 120} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={20} fill="#4a4a5a">
        hereby confers upon
      </text>
      <text x={0} y={-H2 + 175} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={42} fill="#1a1a2a" letterSpacing={2}>
        {name}
      </text>
      <text x={0} y={-H2 + 218} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={20} fill="#4a4a5a">
        the degree of
      </text>
      <text x={0} y={-H2 + 264} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill="#22284a" letterSpacing={4}>
        BACHELOR OF SCIENCE
      </text>
      <path d={`M ${-W2 + 70} ${H2 - 70} c 20 -30 40 20 60 -6 s 40 18 70 -12`} fill="none" stroke="#1a1a3a" strokeWidth={3} />
      <rect x={-W2 + 60} y={H2 - 60} width={170} height={2} fill="#6a6a72" />
      <g transform={`translate(${W2 - 110} ${H2 - 90})`}>
        <path d="M -24 20 L -40 90 L -18 76 L -6 98 L 4 30 Z" fill={RED} stroke={INK} strokeWidth={3} />
        <path d="M 24 20 L 40 90 L 18 76 L 6 98 L -4 30 Z" fill="#a81e22" stroke={INK} strokeWidth={3} />
        {Array.from({length: 16}).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 46} cy={Math.sin(a) * 46} r={10} fill={GOLD} stroke={INK} strokeWidth={2} />;
        })}
        <circle r={46} fill={GOLD} stroke={INK} strokeWidth={4} />
        <circle r={32} fill="none" stroke="#b8862a" strokeWidth={3} />
        <path d="M -14 4 L -4 14 L 16 -10" fill="none" stroke="#8a5a1a" strokeWidth={5} strokeLinecap="round" />
      </g>
      {crack > 0 ? (
        <g>
          <path
            d={`M ${-W2} ${-H2 * 0.35} L ${-W2 * 0.55} ${-H2 * 0.2} L ${-W2 * 0.4} ${H2 * 0.05} L ${-W2 * 0.05} ${-H2 * 0.05} L ${W2 * 0.2} ${H2 * 0.3} L ${W2 * 0.55} ${H2 * 0.15} L ${W2} ${H2 * 0.55}`}
            fill="none"
            stroke={INK}
            strokeWidth={6}
            strokeDasharray={2400}
            strokeDashoffset={2400 * (1 - clamp(crack))}
            strokeLinejoin="round"
          />
          <path d={`M ${-W2 * 0.4} ${H2 * 0.05} L ${-W2 * 0.5} ${H2 * 0.45}`} fill="none" stroke={INK} strokeWidth={4} opacity={clamp(crack * 2 - 1)} />
          <path d={`M ${W2 * 0.2} ${H2 * 0.3} L ${W2 * 0.12} ${H2 * 0.75}`} fill="none" stroke={INK} strokeWidth={4} opacity={clamp(crack * 2 - 1)} />
        </g>
      ) : null}
      {burn > 0 ? (
        <g>
          <rect x={-W2} y={-H2} width={W2 * 2} height={H2 * 2} fill="#2a1a10" opacity={0.6 * burn} />
          {Array.from({length: 18}).map((_, i) => {
            const r = rng(i + 3);
            const yy = H2 - ((t * (2 + r * 2) + i * 37) % (H2 * 2.4));
            return <circle key={i} cx={-W2 + r * W2 * 2} cy={yy} r={4 + r * 6} fill={i % 3 ? ORANGE : GOLD} opacity={burn * 0.8} />;
          })}
        </g>
      ) : null}
      {scan > 0 && scan < 1 ? (
        <g>
          <rect x={-W2 - 40} y={-H2} width={W2 * 2 + 80} height={Math.max(0, sy + H2)} fill={CYAN} opacity={0.1} />
          <rect x={-W2 - 60} y={sy - 4} width={W2 * 2 + 120} height={8} fill={CYAN} />
          <rect x={-W2 - 60} y={sy - 30} width={W2 * 2 + 120} height={60} fill={CYAN} opacity={0.18} />
        </g>
      ) : null}
      {stamp && stampK > 0 ? (
        <g transform={`translate(0 20) rotate(-14) scale(${1 + (1 - easeOut(stampK)) * 1.6})`} opacity={clamp(stampK * 3)}>
          <rect x={-250} y={-58} width={500} height={116} rx={10} fill="none" stroke={RED} strokeWidth={12} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={RED} letterSpacing={6}>
            {stamp}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** a mortarboard on its own (thrown, falling, sitting on a robot) */
export const GradCap: React.FC<{x: number; y: number; s?: number; rot?: number; t?: number; color?: string; tassel?: string}> = ({x, y, s = 1, rot = 0, t = 0, color = '#1e2236', tassel = '#ffcf3a'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} strokeLinejoin="round">
    <path d="M -46 0 C -50 -40 50 -40 46 0 C 26 -6 -26 -6 -46 0 Z" fill={color} stroke={INK} strokeWidth={5} />
    <path d="M -96 -30 L 2 -54 L 98 -32 L 0 -12 Z" fill={color} stroke={INK} strokeWidth={5} />
    <path d="M -70 -31 L 2 -48 L 72 -32" fill="none" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={4} />
    <path d={`M 2 -33 L 78 -30 Q ${82 + Math.sin(t * 0.2) * 4} -6 ${80 + Math.sin(t * 0.2) * 6} 10`} fill="none" stroke={tassel} strokeWidth={5} strokeLinecap="round" />
    <rect x={72 + Math.sin(t * 0.2) * 6} y={6} width={14} height={22} rx={4} fill={tassel} stroke={INK} strokeWidth={3} />
    <circle cx={2} cy={-33} r={6} fill={tassel} stroke={INK} strokeWidth={2} />
  </g>
);

/** confetti falling through the frame */
export const Confetti: React.FC<{t: number; n?: number; seed?: number; k?: number; colors?: string[]}> = ({t, n = 70, seed = 4, k = 1, colors = [GOLD, RED, CYAN, '#7ad84a', '#ff7ac8', '#ffffff']}) => (
  <g opacity={k}>
    {Array.from({length: n}).map((_, i) => {
      const r = rng(seed * 100 + i);
      const r2 = rng(seed * 100 + i + 50);
      const sp = 2.2 + r2 * 3;
      const yy = ((t * sp + r * 1400) % 1400) - 200;
      const xx = r * 2100 - 90 + Math.sin(t * 0.05 + i) * 40;
      const rot = t * (3 + r2 * 6) + i * 40;
      return <rect key={i} x={xx} y={yy} width={14} height={8 + 10 * Math.abs(Math.sin(rot * 0.05))} fill={colors[i % colors.length]} transform={`rotate(${rot} ${xx} ${yy})`} />;
    })}
  </g>
);

/** chalkboard with chalk lines that write themselves (0..1) */
export const Chalkboard: React.FC<{x: number; y: number; w: number; h: number; write?: number; t?: number; lines?: string[]}> = ({x, y, w, h, write = 1, lines = ['E = mc²', 'a² + b² = c²', 'x = (−b ± √Δ) / 2a']}) => (
  <g>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={6} fill="#8a5a2e" stroke={INK} strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} fill="#264a38" stroke={INK} strokeWidth={4} />
    <rect x={x} y={y} width={w} height={h} fill="#ffffff" opacity={0.04} />
    {lines.map((l, i) => {
      const k = clamp(write * lines.length - i);
      return (
        <text key={i} x={x + 40} y={y + 70 + i * 66} fontFamily="'Comic Sans MS', 'Chalkboard', cursive" fontSize={44} fill="#eef2e8" opacity={0.85}>
          {l.slice(0, Math.round(l.length * k))}
        </text>
      );
    })}
    <rect x={x + w * 0.6} y={y + h + 2} width={90} height={14} fill="#f2f2ea" stroke={INK} strokeWidth={2} />
  </g>
);

/** an analog clock showing a fixed time (minutes, hours) or spinning fast */
export const Clock: React.FC<{x: number; y: number; r: number; h?: number; m?: number; spin?: number; t?: number; face?: string}> = ({x, y, r, h = 3, m = 0, spin = 0, t = 0, face = '#fbfbf6'}) => {
  const mm = m + spin * t * 6;
  const hh = h + mm / 60;
  const ma = (mm / 60) * Math.PI * 2;
  const ha = (hh / 12) * Math.PI * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 8} fill="#2a2a32" stroke={INK} strokeWidth={5} />
      <circle r={r} fill={face} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * r * 0.82} y1={-Math.cos(a) * r * 0.82} x2={Math.sin(a) * r * 0.94} y2={-Math.cos(a) * r * 0.94} stroke={INK} strokeWidth={i % 3 ? 3 : 6} />;
      })}
      <line x1={0} y1={0} x2={Math.sin(ha) * r * 0.5} y2={-Math.cos(ha) * r * 0.5} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(ma) * r * 0.78} y2={-Math.cos(ma) * r * 0.78} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle r={7} fill={RED} />
    </g>
  );
};

/** a school desk seen from the front (top + legs), optionally with an open book */
export const SchoolDesk: React.FC<{x: number; y: number; s?: number; book?: boolean; color?: string}> = ({x, y, s = 1, book = true, color = '#c89a5a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-8} width={14} height={120} fill="#5a5a62" stroke={INK} strokeWidth={4} />
    <rect x={106} y={-8} width={14} height={120} fill="#5a5a62" stroke={INK} strokeWidth={4} />
    <rect x={-140} y={-28} width={280} height={30} rx={4} fill={color} stroke={INK} strokeWidth={5} />
    {book ? (
      <g>
        <path d="M -60 -28 L -60 -36 Q -30 -44 0 -36 Q 30 -44 60 -36 L 60 -28 Z" fill="#f4f0e4" stroke={INK} strokeWidth={3} />
      </g>
    ) : null}
  </g>
);

/** classroom back wall: board, clock, windows, flag of nowhere, posters; floor */
export const Classroom: React.FC<{t: number; write?: number; night?: number; clock?: [number, number]; lines?: string[]}> = ({t, write = 1, night = 0, clock = [9, 5], lines}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill={mixColor('#e8dcc4', '#2a2a3a', night)} />
    <rect x={-400} y={560} width={2720} height={30} fill={mixColor('#b89a72', '#1a1a24', night)} stroke={INK} strokeWidth={4} />
    <rect x={-400} y={590} width={2720} height={900} fill={mixColor('#a87a4a', '#2a2018', night)} />
    {Array.from({length: 14}).map((_, i) => (
      <line key={i} x1={-400 + i * 220} y1={590} x2={-400 + i * 220 - 120} y2={1500} stroke={INK} strokeOpacity={0.15} strokeWidth={4} />
    ))}
    {[-260, 1760].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={60} width={300} height={380} fill={mixColor('#bfe2f6', '#16203a', night)} stroke={INK} strokeWidth={6} />
        <line x1={wx + 150} y1={60} x2={wx + 150} y2={440} stroke={INK} strokeWidth={5} />
        <line x1={wx} y1={250} x2={wx + 300} y2={250} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <Chalkboard x={360} y={110} w={1200} h={380} write={write} lines={lines} t={t} />
    <Clock x={1640} y={130} r={56} h={clock[0]} m={clock[1]} t={t} />
    <rect x={150} y={150} width={130} height={170} fill="#ffcf5a" stroke={INK} strokeWidth={4} transform="rotate(-3 215 235)" />
    <text x={215} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK} transform="rotate(-3 215 235)">
      READ!
    </text>
  </g>
);

/** a big school bell on the wall that rings (k 0..1) */
export const SchoolBell: React.FC<{x: number; y: number; s?: number; t: number; ring?: number}> = ({x, y, s = 1, t, ring = 0}) => {
  const sh = ring > 0 ? Math.sin(t * 2.4) * 10 * ring : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-20} y={-120} width={40} height={40} fill="#5a5a62" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${sh} 0 -80)`}>
        <path d="M -90 40 Q -90 -80 0 -80 Q 90 -80 90 40 Z" fill="#e8b82a" stroke={INK} strokeWidth={6} />
        <path d="M -60 -10 Q -60 -60 -10 -66" fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={8} strokeLinecap="round" />
        <rect x={-100} y={36} width={200} height={16} rx={6} fill="#c8981a" stroke={INK} strokeWidth={5} />
        <circle cx={sh * 2} cy={62} r={14} fill="#5a5a62" stroke={INK} strokeWidth={4} />
      </g>
      {ring > 0
        ? [1, 2, 3].map((i) => (
            <g key={i} opacity={ring * (0.6 - i * 0.15)}>
              <path d={`M ${-120 - i * 30} ${-40 - i * 10} q ${-20} 40 0 80`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d={`M ${120 + i * 30} ${-40 - i * 10} q ${20} 40 0 80`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))
        : null}
    </g>
  );
};

/** a stack of textbooks; topmost can carry a price tag */
export const BookStack: React.FC<{x: number; y: number; s?: number; n?: number; price?: string; seed?: number}> = ({x, y, s = 1, n = 5, price, seed = 1}) => {
  const cols = ['#c8262a', '#2a5aa8', '#2a8a5a', '#e8a82a', '#6a3a9a', '#1a6a7a', '#a84a2a'];
  let yy = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: n}).map((_, i) => {
        const w = 240 + rng(seed + i) * 60;
        const h = 36 + rng(seed + i + 9) * 16;
        const dx = (rng(seed + i + 4) - 0.5) * 30;
        yy -= h;
        return (
          <g key={i}>
            <rect x={-w / 2 + dx} y={yy} width={w} height={h} rx={4} fill={cols[(i + seed) % cols.length]} stroke={INK} strokeWidth={5} />
            <rect x={w / 2 + dx - 18} y={yy + 6} width={10} height={h - 12} fill="#f4f0e4" stroke={INK} strokeWidth={2} />
            <rect x={-w / 2 + dx + 30} y={yy + h / 2 - 4} width={w * 0.4} height={8} fill="#ffffff" opacity={0.35} />
          </g>
        );
      })}
      {price ? (
        <g transform={`translate(70 ${yy - 30}) rotate(12)`}>
          <path d="M -70 -32 L 50 -32 L 80 0 L 50 32 L -70 32 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
          <circle cx={52} cy={0} r={8} fill="#fff" stroke={INK} strokeWidth={3} />
          <text x={-10} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={INK}>
            {price}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** a laptop with a chat-style AI screen; `type` 0..1 grows the reply */
export const Laptop: React.FC<{x: number; y: number; s?: number; t: number; type?: number; color?: string; dark?: boolean}> = ({x, y, s = 1, t, type = 1, color = CYAN, dark = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -230 0 L 230 0 L 270 30 L -270 30 Z" fill="#b8bec6" stroke={INK} strokeWidth={5} />
    <rect x={-210} y={-300} width={420} height={300} rx={14} fill="#2a2e36" stroke={INK} strokeWidth={6} />
    <rect x={-192} y={-282} width={384} height={264} rx={6} fill={dark ? '#0c1220' : '#f2f4f8'} />
    <ellipse cx={0} cy={-150} rx={240} ry={170} fill={color} opacity={0.07} />
    <rect x={-60} y={-262} width={230} height={34} rx={14} fill={dark ? '#26324a' : '#dde4ee'} />
    {Array.from({length: 5}).map((_, i) => {
      const k = clamp(type * 5 - i);
      return k > 0 ? <rect key={i} x={-170} y={-206 + i * 34} width={(200 + ((i * 53) % 120)) * k} height={18} rx={9} fill={color} opacity={0.75} /> : null;
    })}
    <circle cx={-172} cy={-245} r={14} fill={color} opacity={0.6 + 0.4 * Math.sin(t * 0.2)} />
  </g>
);

/** university main building: columns, pediment, dome, steps, lawn, trees */
export const Campus: React.FC<{t: number; sky?: string; dusk?: number; banner?: string; leaf?: string}> = ({t, sky = '#9ad0f0', dusk = 0, banner, leaf = '#4aa84a'}) => {
  const stone = mixColor('#efe6d4', '#5a5466', dusk);
  const shade = mixColor('#cfc4ae', '#3a3644', dusk);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1100} fill={mixColor(sky, '#f0905a', dusk * 0.6)} />
      <circle cx={1550} cy={170} r={70} fill="#fff6c8" opacity={0.9 - dusk * 0.3} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={((i * 700 + t * 0.4) % 2600) - 300} cy={120 + i * 60} rx={140} ry={34} fill="#ffffff" opacity={0.7} />
      ))}
      <g transform="translate(960 0)">
        <ellipse cx={0} cy={210} rx={170} ry={150} fill={stone} stroke={INK} strokeWidth={6} />
        <rect x={-180} y={200} width={360} height={60} fill={shade} stroke={INK} strokeWidth={6} />
        <rect x={-16} y={30} width={32} height={50} fill={GOLD} stroke={INK} strokeWidth={4} />
        <path d="M -520 360 L 0 250 L 520 360 Z" fill={stone} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-540} y={360} width={1080} height={40} fill={shade} stroke={INK} strokeWidth={6} />
        <rect x={-520} y={400} width={1040} height={300} fill={mixColor(stone, '#000', 0.08)} stroke={INK} strokeWidth={6} />
        {Array.from({length: 8}).map((_, i) => (
          <g key={i}>
            <rect x={-480 + i * 132} y={400} width={52} height={300} fill={stone} stroke={INK} strokeWidth={5} />
            <rect x={-470 + i * 132} y={404} width={10} height={292} fill="#ffffff" opacity={0.25} />
          </g>
        ))}
        {Array.from({length: 4}).map((_, i) => (
          <rect key={i} x={-600 + i * 20} y={700 + i * 24} width={1200 - i * 40} height={26} fill={mixColor('#d8cfbc', '#4a4656', dusk)} stroke={INK} strokeWidth={4} />
        ))}
        {banner ? (
          <g>
            <rect x={-300} y={300} width={600} height={56} fill={RED} stroke={INK} strokeWidth={5} />
            <text x={0} y={340} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={4}>
              {banner}
            </text>
          </g>
        ) : null}
      </g>
      <rect x={-400} y={790} width={2720} height={700} fill={mixColor('#7ac85a', '#2a4a3a', dusk)} />
      <path d="M 780 790 L 1140 790 L 1500 1500 L 420 1500 Z" fill={mixColor('#e8dcc0', '#4a4656', dusk)} />
      {[-60, 230, 1690, 1980].map((tx, i) => (
        <g key={tx} transform={`translate(${tx} 800)`}>
          <rect x={-14} y={-150} width={28} height={160} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-210} r={110 + (i % 2) * 20} fill={mixColor(leaf, '#1e3a2a', dusk)} stroke={INK} strokeWidth={6} />
          <circle cx={-40} cy={-240} r={40} fill="#ffffff" opacity={0.12} />
        </g>
      ))}
    </g>
  );
};

/** graduation stage with a banner, podium and rows of seated graduates seen from behind */
export const GradStage: React.FC<{t: number; banner?: string; rows?: number; light?: number}> = ({t, banner = 'CLASS OF 2026', rows = 3, light = 1}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill="#26305a" />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-300 + i * 300} y={-300} width={150} height={1000} fill="#2e3a68" />
    ))}
    <rect x={260} y={120} width={1400} height={110} fill={RED} stroke={INK} strokeWidth={6} />
    <text x={960} y={198} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff" letterSpacing={10}>
      {banner}
    </text>
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i ? 1720 : 200} 180)`}>
        {[0, 1, 2].map((j) => (
          <ellipse key={j} cx={(j - 1) * 46} cy={Math.sin(t * 0.05 + j + i) * 8} rx={38} ry={46} fill={[GOLD, '#ffffff', '#2a5aa8'][j]} stroke={INK} strokeWidth={4} />
        ))}
      </g>
    ))}
    <rect x={-400} y={560} width={2720} height={60} fill="#5a3a22" stroke={INK} strokeWidth={6} />
    <rect x={-400} y={620} width={2720} height={900} fill="#1a1e30" />
    <g transform="translate(960 560)">
      <rect x={-80} y={-200} width={160} height={200} fill="#6a4a2a" stroke={INK} strokeWidth={6} />
      <rect x={-100} y={-210} width={200} height={26} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-120} r={34} fill={GOLD} stroke={INK} strokeWidth={4} />
    </g>
    <ellipse cx={960} cy={560} rx={700} ry={60} fill="#fff6c8" opacity={0.12 * light} />
  </g>
);

/** heads and shoulders of a seated audience seen from behind, in caps when `caps` */
export const BackRows: React.FC<{t: number; y: number; rows?: number; n?: number; caps?: boolean; seed?: number; scale?: number}> = ({t, y, rows = 2, n = 9, caps = true, seed = 3, scale = 1}) => (
  <g>
    {Array.from({length: rows}).map((_, r) => {
      const rr = rows - 1 - r;
      const s = scale * (1 + rr * 0.25);
      const yy = y + rr * 130 * scale;
      return (
        <g key={rr}>
          {Array.from({length: n}).map((__, i) => {
            const xx = -100 + (i + (rr % 2) * 0.5) * (2120 / n);
            const bob = Math.sin(t * 0.07 + i + rr) * 3;
            const col = ['#1e2236', '#5a2a3a', '#1e3a2e'][Math.floor(rng(seed + i + rr * 11) * 3)];
            return (
              <g key={i} transform={`translate(${xx} ${yy + bob}) scale(${s})`}>
                <path d="M -80 100 Q -80 20 0 20 Q 80 20 80 100 Z" fill={col} stroke={INK} strokeWidth={5} />
                <circle cx={0} cy={-10} r={44} fill={caps ? '#2a2018' : '#3a2a22'} stroke={INK} strokeWidth={5} />
                {caps ? <GradCap x={0} y={-30} s={0.62} color={col} t={t + i * 9} /> : null}
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

/** living-room wall with a sofa, lamp and window; children placed in front */
export const LivingRoom: React.FC<{t: number; frame?: boolean; night?: number}> = ({t, frame = true, night = 0}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill={mixColor('#f2d8b8', '#2a2438', night)} />
    {Array.from({length: 30}).map((_, i) => (
      <rect key={i} x={-400 + i * 100} y={-300} width={40} height={1100} fill="#ffffff" opacity={0.06} />
    ))}
    <rect x={-400} y={800} width={2720} height={700} fill={mixColor('#b07a4a', '#2a1e18', night)} />
    <rect x={-400} y={790} width={2720} height={22} fill="#8a5a32" stroke={INK} strokeWidth={4} />
    <g transform="translate(1500 160)">
      <rect width={360} height={420} fill={mixColor('#bfe2f6', '#16203a', night)} stroke={INK} strokeWidth={7} />
      <line x1={180} y1={0} x2={180} y2={420} stroke={INK} strokeWidth={6} />
      <path d="M -30 -20 Q 40 200 -20 440 L -60 440 L -60 -20 Z" fill="#c84a4a" stroke={INK} strokeWidth={5} />
      <path d="M 390 -20 Q 320 200 380 440 L 420 440 L 420 -20 Z" fill="#c84a4a" stroke={INK} strokeWidth={5} />
    </g>
    {frame ? (
      <g transform="translate(700 180)">
        <rect x={-6} y={-60} width={12} height={40} fill="#5a3a22" />
        <rect x={-190} y={-20} width={380} height={270} fill="#b8863a" stroke={INK} strokeWidth={6} />
        <rect x={-170} y={0} width={340} height={230} fill={PAPER} />
        <rect x={-120} y={30} width={240} height={14} fill="#22284a" />
        <rect x={-90} y={80} width={180} height={18} fill="#1a1a2a" />
        {[130, 150].map((y) => (
          <rect key={y} x={-130} y={y} width={260} height={6} fill="#9a9aa2" />
        ))}
        <circle cx={120} cy={190} r={22} fill={GOLD} stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={110} rx={260} ry={200} fill="#fff6c8" opacity={0.12 + 0.04 * Math.sin(t * 0.1)} />
      </g>
    ) : null}
    <g transform="translate(300 820)">
      <rect x={-260} y={-200} width={520} height={120} rx={30} fill="#5a7a9a" stroke={INK} strokeWidth={6} />
      <rect x={-300} y={-100} width={600} height={100} rx={20} fill="#6a8aaa" stroke={INK} strokeWidth={6} />
      <rect x={-320} y={-150} width={70} height={150} rx={24} fill="#5a7a9a" stroke={INK} strokeWidth={6} />
      <rect x={250} y={-150} width={70} height={150} rx={24} fill="#5a7a9a" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

/** two house fronts with a picket fence between them (the neighbors) */
export const Neighborhood: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill="#a8daf4" />
    {[0, 1].map((i) => (
      <ellipse key={i} cx={((i * 900 + t * 0.5) % 2600) - 300} cy={140 + i * 80} rx={150} ry={36} fill="#ffffff" opacity={0.75} />
    ))}
    {[{x: 330, c: '#f2c86a', r: '#c84a3a'}, {x: 1590, c: '#9ac8e8', r: '#4a5a7a'}].map((h) => (
      <g key={h.x} transform={`translate(${h.x} 800)`}>
        <rect x={-300} y={-420} width={600} height={420} fill={h.c} stroke={INK} strokeWidth={7} />
        <path d="M -350 -410 L 0 -640 L 350 -410 Z" fill={h.r} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-70} y={-250} width={140} height={250} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
        <circle cx={40} cy={-120} r={8} fill={GOLD} />
        {[-210, 130].map((wx) => (
          <g key={wx}>
            <rect x={wx} y={-340} width={110} height={110} fill="#d8f0ff" stroke={INK} strokeWidth={5} />
            <line x1={wx + 55} y1={-340} x2={wx + 55} y2={-230} stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
    ))}
    <rect x={-400} y={790} width={2720} height={700} fill="#7ac85a" />
    <g>
      {Array.from({length: 16}).map((_, i) => (
        <path key={i} d={`M ${700 + i * 34} 930 L ${700 + i * 34} 790 L ${714 + i * 34} 770 L ${728 + i * 34} 790 L ${728 + i * 34} 930 Z`} fill="#fbfbf6" stroke={INK} strokeWidth={4} />
      ))}
      <rect x={690} y={820} width={560} height={14} fill="#fbfbf6" stroke={INK} strokeWidth={3} />
      <rect x={690} y={880} width={560} height={14} fill="#fbfbf6" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

/** office interview room: window with city, table front, plant */
export const InterviewRoom: React.FC<{t: number; future?: number}> = ({t, future = 0}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill={mixColor('#dfe6ee', '#1a2238', future)} />
    <g transform="translate(560 90)">
      <rect width={800} height={470} fill={mixColor('#a8d4f2', '#0c1830', future)} stroke={INK} strokeWidth={7} />
      {Array.from({length: 9}).map((_, i) => {
        const h = 120 + ((i * 97) % 240);
        return <rect key={i} x={20 + i * 88} y={470 - h} width={70} height={h} fill={mixColor('#7a9ab8', '#2a3a6a', future)} stroke={INK} strokeWidth={3} />;
      })}
      {future > 0
        ? Array.from({length: 4}).map((_, i) => (
            <g key={i} opacity={future}>
              <ellipse cx={((t * (1.5 + i * 0.4) + i * 220) % 900) - 50} cy={80 + i * 60} rx={26} ry={8} fill={CYAN} />
            </g>
          ))
        : null}
      <line x1={400} y1={0} x2={400} y2={470} stroke={INK} strokeWidth={6} />
    </g>
    <rect x={-400} y={800} width={2720} height={700} fill={mixColor('#8a96a6', '#141a2a', future)} />
    <g transform="translate(1660 800)">
      <rect x={-60} y={-110} width={120} height={110} fill="#c86a3a" stroke={INK} strokeWidth={5} />
      {[-1, 0, 1].map((i) => (
        <ellipse key={i} cx={i * 50} cy={-200 - Math.abs(i) * -30} rx={40} ry={90} fill="#4aa84a" stroke={INK} strokeWidth={5} transform={`rotate(${i * 25} ${i * 50} -150)`} />
      ))}
    </g>
  </g>
);

/** a table front edge for seated scenes (draw after the people) */
export const TableFront: React.FC<{x: number; y: number; w: number; color?: string; h?: number}> = ({x, y, w, color = '#7a5a3a', h = 300}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={36} rx={6} fill={mixColor(color, '#fff', 0.15)} stroke={INK} strokeWidth={6} />
    <rect x={x - w / 2 + 20} y={y + 36} width={w - 40} height={h} fill={color} stroke={INK} strokeWidth={6} />
  </g>
);

/** a friendly AI tutor: a glowing orb with a face above a hologram base */
export const Tutor: React.FC<{x: number; y: number; s?: number; t: number; mood?: 'smile' | 'wow' | 'think'; color?: string}> = ({x, y, s = 1, t, mood = 'smile', color = CYAN}) => {
  const bob = Math.sin(t * 0.08) * 10;
  const blink = (t % 110) < 4 ? 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={210} rx={150} ry={36} fill={color} opacity={0.25} />
      <path d={`M -110 205 L -70 ${60 + bob} L 70 ${60 + bob} L 110 205 Z`} fill={color} opacity={0.08} />
      <g transform={`translate(0 ${bob})`}>
        <circle r={150} fill={color} opacity={0.12} />
        <circle r={110} fill="#0e2a3e" stroke={color} strokeWidth={8} />
        <circle r={110} fill={color} opacity={0.18 + 0.06 * Math.sin(t * 0.15)} />
        <path d="M -60 -60 Q -20 -96 40 -84" fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={-36} cy={-6} rx={14} ry={22 * blink} fill="#eaffff" />
        <ellipse cx={36} cy={-6} rx={14} ry={22 * blink} fill="#eaffff" />
        {mood === 'wow' ? <ellipse cx={0} cy={42} rx={18} ry={22} fill="#eaffff" /> : mood === 'think' ? <path d="M -20 44 L 22 38" stroke="#eaffff" strokeWidth={8} strokeLinecap="round" /> : <path d="M -36 32 Q 0 64 36 32" fill="none" stroke="#eaffff" strokeWidth={9} strokeLinecap="round" />}
        {[0, 1, 2].map((i) => {
          const a = t * 0.03 + (i * Math.PI * 2) / 3;
          return <circle key={i} cx={Math.cos(a) * 160} cy={Math.sin(a) * 50} r={9} fill={color} opacity={0.7} />;
        })}
      </g>
    </g>
  );
};

/** a car engine block whose parts separate with `explode` 0..1 (Ad Astra: take it apart) */
export const Engine: React.FC<{x: number; y: number; s?: number; t: number; explode?: number}> = ({x, y, s = 1, t, explode = 0}) => {
  const e = easeInOut(explode);
  const part = (dx: number, dy: number, r: number, node: React.ReactNode, key: string) => (
    <g key={key} transform={`translate(${dx * e} ${dy * e}) rotate(${r * e})`}>
      {node}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {part(0, 0, 0, <rect x={-240} y={-120} width={480} height={240} rx={18} fill="#6a7480" stroke={INK} strokeWidth={7} />, 'block')}
      {part(0, 0, 0, <rect x={-220} y={-100} width={440} height={30} fill="#ffffff" opacity={0.12} />, 'hl')}
      {[-150, -50, 50, 150].map((px, i) =>
        part((i - 1.5) * 60, -260 - (i % 2) * 40, (i - 1.5) * 12,
          <g>
            <rect x={px - 34} y={-210} width={68} height={90} rx={10} fill="#b8c0c8" stroke={INK} strokeWidth={6} />
            <rect x={px - 8} y={-120} width={16} height={60} fill="#8a929a" stroke={INK} strokeWidth={4} />
          </g>, `p${i}`),
      )}
      {part(-330, 40, -20,
        <g>
          <circle cx={-260} cy={20} r={80} fill="#3a4048" stroke={INK} strokeWidth={7} />
          <circle cx={-260} cy={20} r={30} fill="#9aa4ae" stroke={INK} strokeWidth={5} />
          {Array.from({length: 8}).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 0.02;
            return <rect key={i} x={-260 + Math.cos(a) * 70 - 8} y={20 + Math.sin(a) * 70 - 8} width={16} height={16} fill="#3a4048" stroke={INK} strokeWidth={3} />;
          })}
        </g>, 'gear')}
      {part(320, 60, 15, <rect x={240} y={-60} width={110} height={160} rx={14} fill={RED} stroke={INK} strokeWidth={6} />, 'filter')}
      {part(0, 220, 0, <rect x={-260} y={120} width={520} height={50} rx={10} fill="#3a4048" stroke={INK} strokeWidth={6} />, 'pan')}
      {part(-80, -40, 30, <path d="M -200 -150 q 60 -60 140 -10" fill="none" stroke="#2a2e34" strokeWidth={18} strokeLinecap="round" />, 'hose')}
      {Array.from({length: 6}).map((_, i) =>
        part((rng(i + 7) - 0.5) * 900, -100 - rng(i + 2) * 300, rng(i) * 200,
          <circle cx={-120 + i * 50} cy={-60} r={12} fill={GOLD} stroke={INK} strokeWidth={3} />, `b${i}`),
      )}
    </g>
  );
};

/** a 1950s room-sized computer: cabinets with tape reels and blinking lamps */
export const RoomComputer: React.FC<{t: number; x: number; y: number; s?: number; n?: number}> = ({t, x, y, s = 1, n = 5}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${(i - (n - 1) / 2) * 230} 0)`}>
        <rect x={-100} y={-520} width={200} height={520} fill="#c8c4b4" stroke={INK} strokeWidth={6} />
        {i % 2 === 0 ? (
          [0, 1].map((j) => (
            <g key={j} transform={`translate(${j ? 45 : -45} -400) rotate(${t * (j ? 4 : -4)})`}>
              <circle r={42} fill="#3a3a42" stroke={INK} strokeWidth={5} />
              <circle r={12} fill="#c8c4b4" />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={-3} y={-38} width={6} height={20} fill="#c8c4b4" transform={`rotate(${k * 120})`} />
              ))}
            </g>
          ))
        ) : (
          Array.from({length: 24}).map((_, k) => (
            <circle key={k} cx={-70 + (k % 6) * 28} cy={-470 + Math.floor(k / 6) * 34} r={8} fill={Math.sin(t * 0.3 + k * 1.7 + i) > 0.3 ? '#ffcf3a' : '#5a5040'} />
          ))
        )}
        <rect x={-80} y={-280} width={160} height={200} fill="#b0ac9c" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={-64} y={-262 + k * 44} width={128} height={22} fill="#8a8678" />
        ))}
      </g>
    ))}
  </g>
);

/** old switchboard with jack cords (switchboard operators) */
export const Switchboard: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-380} y={-520} width={760} height={420} fill="#6a4a2a" stroke={INK} strokeWidth={7} />
    {Array.from({length: 60}).map((_, i) => (
      <g key={i}>
        <circle cx={-330 + (i % 12) * 60} cy={-470 + Math.floor(i / 12) * 72} r={10} fill="#1a1410" />
        <circle cx={-330 + (i % 12) * 60} cy={-490 + Math.floor(i / 12) * 72} r={6} fill={Math.sin(t * 0.2 + i * 2.3) > 0.85 ? '#ffcf3a' : '#4a3a2a'} />
      </g>
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M ${-300 + i * 140} -40 Q ${-260 + i * 120} ${-260 + Math.sin(t * 0.05 + i) * 20} ${-210 + i * 100} ${-398 + (i % 3) * 72}`} fill="none" stroke={['#c8262a', '#2a2a2a', '#2a5aa8', '#c8262a', '#2a2a2a'][i]} strokeWidth={7} />
    ))}
    <rect x={-400} y={-100} width={800} height={60} fill="#8a6a3a" stroke={INK} strokeWidth={6} />
  </g>
);

/** a typewriter */
export const Typewriter: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-300} width={300} height={190} fill={PAPER} stroke={INK} strokeWidth={4} transform={`translate(${-((t * 1.2) % 120)} 0)`} />
    <rect x={-210} y={-140} width={420} height={50} rx={20} fill="#2a2a2e" stroke={INK} strokeWidth={6} />
    <path d="M -230 -90 L 230 -90 L 280 40 L -280 40 Z" fill="#3a3a42" stroke={INK} strokeWidth={6} />
    {Array.from({length: 30}).map((_, i) => (
      <circle key={i} cx={-200 + (i % 10) * 44 + Math.floor(i / 10) * 10} cy={-60 + Math.floor(i / 10) * 32 - (Math.floor(t / 4 + i * 7) % 13 === 0 ? 4 : 0)} r={13} fill="#f2f0e8" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);

/** an old paper map, unrolled */
export const OldMap: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -360 -230 L -120 -200 L 120 -240 L 360 -210 L 360 230 L 120 200 L -120 240 L -360 210 Z" fill="#e8d4a2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -120 -200 L -120 240 M 120 -240 L 120 200" stroke="#b89a62" strokeWidth={4} />
    <path d="M -300 -80 C -200 -160 -60 -40 40 -110 S 240 -60 300 -140" fill="none" stroke="#5a8ab8" strokeWidth={10} />
    <path d="M -280 120 C -150 40 -40 160 80 80 S 260 140 320 60" fill="none" stroke="#8a5a2a" strokeWidth={5} strokeDasharray="14 10" />
    <g transform="translate(220 40)">
      <circle r={50} fill="none" stroke={INK} strokeWidth={3} />
      <path d="M 0 -60 L 10 0 L 0 60 L -10 0 Z" fill={RED} stroke={INK} strokeWidth={2} />
    </g>
    <path d="M -60 40 l 20 20 m 0 -20 l -20 20" stroke={RED} strokeWidth={6} />
  </g>
);

/** coffee cup with steam */
export const Coffee: React.FC<{x: number; y: number; s?: number; t: number; empty?: boolean}> = ({x, y, s = 1, t, empty}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {!empty
      ? [0, 1].map((i) => (
          <path key={i} d={`M ${-14 + i * 24} -70 q ${10 * Math.sin(t * 0.1 + i)} -20 0 -40 q ${-10 * Math.sin(t * 0.1 + i)} -20 0 -40`} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
        ))
      : null}
    <path d="M -40 -64 L 40 -64 L 32 0 L -32 0 Z" fill="#f4f2ec" stroke={INK} strokeWidth={5} />
    <path d="M 38 -50 q 34 4 20 30 q -6 10 -22 8" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-36} y={-50} width={72} height={16} fill={RED} />
  </g>
);

/** a wallet that weeps, with a moth flying out (tuition, debt) */
export const SadWallet: React.FC<{x: number; y: number; s?: number; t: number; open?: number}> = ({x, y, s = 1, t, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-90} width={300} height={180} rx={24} fill="#7a4a2a" stroke={INK} strokeWidth={7} />
    <path d={`M -150 -40 L 150 -40`} stroke="#5a3418" strokeWidth={6} />
    <circle cx={-50} cy={10} r={14} fill="#fff" stroke={INK} strokeWidth={4} />
    <circle cx={50} cy={10} r={14} fill="#fff" stroke={INK} strokeWidth={4} />
    <circle cx={-50} cy={14} r={6} fill={INK} />
    <circle cx={50} cy={14} r={6} fill={INK} />
    <path d="M -30 60 Q 0 40 30 60" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {[-50, 50].map((ex, i) => (
      <ellipse key={ex} cx={ex} cy={30 + ((t * 2 + i * 20) % 50)} rx={6} ry={9} fill="#7ad0ff" stroke={INK} strokeWidth={2} />
    ))}
    {open > 0 ? (
      <g transform={`translate(${40 + Math.sin(t * 0.2) * 40} ${-140 - (t * 1.5) % 200})`} opacity={open}>
        <ellipse cx={-14} cy={0} rx={16} ry={10} fill="#d8d0c0" stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(t * 0.8) * 30})`} />
        <ellipse cx={14} cy={0} rx={16} ry={10} fill="#d8d0c0" stroke={INK} strokeWidth={3} transform={`rotate(${-Math.sin(t * 0.8) * 30})`} />
        <rect x={-3} y={-10} width={6} height={20} rx={3} fill="#5a4a3a" />
      </g>
    ) : null}
  </g>
);

/** a robotic hand over a keyboard: fingers tap keys */
export const RoboHand: React.FC<{x: number; y: number; s?: number; t: number; color?: string}> = ({x, y, s = 1, t, color = '#c8d0d8'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -520 140 L 520 140 L 600 300 L -600 300 Z" fill="#1a1e26" stroke={INK} strokeWidth={6} />
    {Array.from({length: 40}).map((_, i) => {
      const kx = -500 + (i % 13) * 78 + Math.floor(i / 13) * 20;
      const ky = 160 + Math.floor(i / 13) * 44;
      const lit = Math.floor(t / 3 + i * 7) % 11 === 0;
      return <rect key={i} x={kx} y={ky} width={64} height={34} rx={6} fill={lit ? CYAN : '#2e3440'} stroke={INK} strokeWidth={3} />;
    })}
    <rect x={-120} y={-420} width={240} height={300} rx={40} fill={color} stroke={INK} strokeWidth={7} />
    <rect x={-90} y={-380} width={180} height={40} rx={12} fill="#3a4048" />
    <circle cx={0} cy={-280} r={22} fill={CYAN} opacity={0.6 + 0.4 * Math.sin(t * 0.3)} />
    {[-90, -30, 30, 90].map((fx, i) => {
      const tap = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) * 30;
      return (
        <g key={fx}>
          <rect x={fx - 20} y={-130} width={40} height={90 + tap} rx={14} fill={color} stroke={INK} strokeWidth={6} />
          <circle cx={fx} cy={-80} r={8} fill="#8a929a" />
        </g>
      );
    })}
    <rect x={-210} y={-280} width={90} height={40} rx={18} fill={color} stroke={INK} strokeWidth={6} transform="rotate(-30 -165 -260)" />
  </g>
);

/** kinetic punch word (comic beat): pops in with overshoot, slight wobble */
export const PopWord: React.FC<{text: string; t: number; at?: number; x?: number; y?: number; size?: number; color?: string; rot?: number; stroke?: string}> = ({text, t, at = 0, x = 960, y = 540, size = 150, color = GOLD, rot = -4, stroke = INK}) => {
  const u = clamp((t - at) / 9);
  if (u <= 0) return null;
  const sc = u < 1 ? 0.3 + 0.9 * easeOut(u) + Math.sin(u * Math.PI) * 0.25 : 1 + Math.sin((t - at) * 0.12) * 0.015;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + Math.sin((t - at) * 0.08) * 1.2}) scale(${sc})`}>
      <text x={0} y={size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={stroke} strokeWidth={size * 0.09} paintOrder="stroke" letterSpacing={4}>
        {text}
      </text>
    </g>
  );
};

/** comic speech bubble (fictional characters only), with symbols or a short word */
export const Bubble: React.FC<{x: number; y: number; text: string; t: number; at?: number; w?: number; tail?: 'left' | 'right'; size?: number; color?: string}> = ({x, y, text, t, at = 0, w = 260, tail = 'left', size = 44, color = '#ffffff'}) => {
  const k = easeOut(clamp((t - at) / 7));
  if (k <= 0) return null;
  const tx = tail === 'left' ? -w * 0.25 : w * 0.25;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * k})`} opacity={k}>
      <path d={`M ${tx - 20} 50 L ${tx - (tail === 'left' ? 60 : -60)} 110 L ${tx + 30} 50 Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-w / 2} y={-60} width={w} height={116} rx={50} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={tx - 26} y={44} width={62} height={14} fill={color} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={INK}>
        {text}
      </text>
    </g>
  );
};

/** a drifting "Zzz", "!!" or "?" symbol above a head */
export const Sym: React.FC<{x: number; y: number; t: number; kind: 'zzz' | '!' | '?' | 'sweat' | 'stars'; at?: number; color?: string}> = ({x, y, t, kind, at = 0, color = INK}) => {
  const k = clamp((t - at) / 6);
  if (k <= 0) return null;
  if (kind === 'zzz')
    return (
      <g>
        {[0, 1, 2].map((i) => {
          const ph = ((t * 0.02 + i * 0.33) % 1);
          return (
            <text key={i} x={x + ph * 80 + i * 10} y={y - ph * 140} fontFamily={FONT} fontWeight={900} fontSize={40 + i * 10} fill="#ffffff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={Math.sin(ph * Math.PI)}>
              Z
            </text>
          );
        })}
      </g>
    );
  if (kind === 'stars')
    return (
      <g>
        {[0, 1, 2, 3].map((i) => {
          const a = t * 0.12 + (i * Math.PI) / 2;
          return <path key={i} transform={`translate(${x + Math.cos(a) * 80} ${y + Math.sin(a) * 22}) scale(0.6)`} d="M 0 -30 L 9 -9 L 30 -9 L 13 5 L 19 28 L 0 14 L -19 28 L -13 5 L -30 -9 L -9 -9 Z" fill={GOLD} stroke={INK} strokeWidth={4} />;
        })}
      </g>
    );
  const label = kind === '!' ? '!!' : kind === '?' ? '?' : '';
  if (kind === 'sweat')
    return <path transform={`translate(${x} ${y + (t - at) * 0.8})`} d="M 0 -30 Q 22 0 0 18 Q -22 0 0 -30 Z" fill="#7ad0ff" stroke={INK} strokeWidth={4} opacity={k} />;
  return (
    <text x={x} y={y - 10 * easeOut(k)} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={kind === '!' ? RED : GOLD} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={k} transform={`rotate(${kind === '?' ? 10 : -8} ${x} ${y})`}>
      {label}
    </text>
  );
};

/** soft radial light pool (lamp, spotlight) */
export const LightPool: React.FC<{x: number; y: number; r: number; color?: string; opacity?: number; id: string}> = ({x, y, r, color = '#fff2c8', opacity = 0.6, id}) => (
  <g>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={opacity} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** night study room: dark wall, window with moon, desk, lamp, books */
export const NightRoom: React.FC<{t: number; lamp?: number; glow?: string}> = ({t, lamp = 1, glow = '#ffe2a0'}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1100} fill="#161a2e" />
    <g transform="translate(1320 120)">
      <rect width={420} height={380} fill="#0a1024" stroke={INK} strokeWidth={8} />
      <circle cx={300} cy={110} r={56} fill="#f2ecd0" />
      <circle cx={322} cy={96} r={50} fill="#0a1024" />
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={(i * 97) % 400 + 10} cy={(i * 61) % 360 + 10} r={2.5} fill="#ffffff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 0.05 + i))} />
      ))}
      <line x1={210} y1={0} x2={210} y2={380} stroke={INK} strokeWidth={7} />
    </g>
    <rect x={-400} y={800} width={2720} height={700} fill="#0e1018" />
    <LightPool x={760} y={640} r={700 * lamp} color={glow} opacity={0.35 * lamp} id="nightlamp" />
    <g transform="translate(1040 640)">
      <rect x={-20} y={-10} width={40} height={20} fill="#3a3a42" stroke={INK} strokeWidth={4} />
      <path d="M 0 -10 L -60 -210 L -40 -220 L 20 -10 Z" fill="#3a3a42" stroke={INK} strokeWidth={4} />
      <path d="M -120 -200 L -20 -260 L 30 -200 Z" fill="#c8a83a" stroke={INK} strokeWidth={5} />
      <path d="M -120 -200 L 30 -200 L 160 120 L -380 120 Z" fill={glow} opacity={0.14 * lamp} />
    </g>
  </g>
);
