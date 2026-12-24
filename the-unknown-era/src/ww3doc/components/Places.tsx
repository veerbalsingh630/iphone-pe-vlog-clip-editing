/**
 * Places & symbols used from chapter 2 on: top-down (satellite) terrain of a FICTIONAL region,
 * a village with civilians (ground truth), a night street with phones, a holographic map table,
 * a balance scale (automation bias) and the information pile-up.
 */
import React from 'react';
import {Outfit} from '../../stickdoc/Stickman';
import {CIV, P, Person} from '../characters/cast';
import {clamp, easeOut, fbm, mixColor, noise, prog, rng} from '../lib/math';
import {H, W} from '../lib/time';
import {SvgLayer} from './Camera';
import {Skyline, Tree} from './Nature';
import {INK} from './Props';

/** satellite view of a fictional valley: fields, river, roads, villages, forest */
export const TopDown: React.FC<{t: number; seed?: number; tint?: string; tintK?: number; w?: number; h?: number}> = ({t, seed = 3, tint = '#46e2ff', tintK = 0, w = W + 800, h = H + 600}) => {
  const r = rng(seed);
  const x0 = -400;
  const y0 = -300;
  const fields: React.ReactNode[] = [];
  const cols = ['#9ab86a', '#b8c878', '#c8b070', '#8aa85a', '#a8b868', '#d0c088'];
  for (let i = 0; i < 70; i++) {
    const fx = x0 + r() * w;
    const fy = y0 + r() * h;
    const fw = 80 + r() * 220;
    const fh = 60 + r() * 160;
    const rot = (r() - 0.5) * 30;
    fields.push(<rect key={i} x={fx} y={fy} width={fw} height={fh} fill={mixColor(cols[i % cols.length], tint, tintK)} stroke={mixColor('#6a7a42', tint, tintK)} strokeWidth={3} transform={`rotate(${rot} ${fx + fw / 2} ${fy + fh / 2})`} />);
  }
  let river = `M ${x0} ${H * 0.35}`;
  for (let k = 1; k <= 24; k++) {
    const x = x0 + (k / 24) * w;
    river += ` L ${x.toFixed(0)} ${(H * 0.35 + fbm(k * 0.3, seed) * 260 + k * 14).toFixed(0)}`;
  }
  const houses = Array.from({length: 46}).map(() => ({x: 500 + r() * 900 + (r() < 0.4 ? 600 : 0), y: 200 + r() * 600, s: 14 + r() * 16, rot: r() * 90}));
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill={mixColor('#7a9a52', tint, tintK)} />
      {fields}
      {/* forest patches */}
      {Array.from({length: 90}).map((_, i) => {
        const fx = x0 + 100 + (i % 15) * 26 + r() * 30;
        const fy = 700 + Math.floor(i / 15) * 30 + r() * 20;
        return <circle key={i} cx={fx} cy={fy} r={18 + r() * 10} fill={mixColor('#3f6a32', tint, tintK)} stroke={mixColor('#2a4a22', tint, tintK)} strokeWidth={2} />;
      })}
      <path d={river} fill="none" stroke={mixColor('#3a7ab8', tint, tintK * 0.5)} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
      <path d={river} fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={6} strokeDasharray="30 60" strokeDashoffset={-t * 2} />
      {/* roads */}
      <path d={`M ${x0} 900 C 400 700 800 600 1100 480 S 1700 200 ${W + 400} 100`} fill="none" stroke={mixColor('#d8c8a0', tint, tintK)} strokeWidth={14} />
      <path d={`M 900 ${y0} C 950 300 1000 600 980 ${H + 300}`} fill="none" stroke={mixColor('#d8c8a0', tint, tintK)} strokeWidth={10} />
      {houses.map((hh, i) => (
        <rect key={i} x={hh.x} y={hh.y} width={hh.s} height={hh.s * 0.8} fill={mixColor(i % 3 ? '#c85a3a' : '#e8e0d0', tint, tintK)} stroke={INK} strokeWidth={1.5} transform={`rotate(${hh.rot} ${hh.x} ${hh.y})`} />
      ))}
      {/* moving vehicles on the road */}
      {[0, 1, 2].map((i) => {
        const k = ((t * 0.002 + i * 0.33) % 1);
        const x = x0 + k * (W + 800);
        const y = 900 - k * 800 + Math.sin(k * 6) * 40;
        return <rect key={i} x={x} y={y} width={18} height={10} fill="#f4f0e0" stroke={INK} strokeWidth={1.5} />;
      })}
    </g>
  );
};

/** ground-level village: houses, market stalls, civilians going about their day */
export const Village: React.FC<{t: number; people?: number; mood?: 'day' | 'dusk'; fear?: number; move?: number; seed?: number}> = ({t, people = 7, mood = 'day', fear = 0, move = 0, seed = 5}) => {
  const r = rng(seed);
  const houseCols = ['#e8c89a', '#d8a878', '#f0d8b0', '#c89878'];
  return (
    <>
      <SvgLayer depth={0.2}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill={mood === 'day' ? '#9ad0f2' : '#e89a6a'} />
        <path d={`M -600 640 C 0 520 400 600 900 540 S 1700 500 2520 560 L 2520 1400 L -600 1400 Z`} fill={mood === 'day' ? '#9ab0c8' : '#8a6a7a'} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <rect x={-600} y={700} width={W + 1200} height={700} fill={mood === 'day' ? '#c8b080' : '#a08060'} />
        {Array.from({length: 9}).map((_, i) => {
          const x = -300 + i * 300 + r() * 60;
          const w = 220 + r() * 60;
          const h = 180 + r() * 120;
          const c = houseCols[i % houseCols.length];
          return (
            <g key={i}>
              <rect x={x} y={720 - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={5} />
              <path d={`M ${x - 20} ${720 - h} L ${x + w / 2} ${720 - h - 90} L ${x + w + 20} ${720 - h} Z`} fill="#b5523a" stroke={INK} strokeWidth={5} />
              <rect x={x + w * 0.15} y={720 - h * 0.6} width={w * 0.22} height={h * 0.25} fill="#5a8ab8" stroke={INK} strokeWidth={4} />
              <rect x={x + w * 0.6} y={720 - h * 0.5} width={w * 0.24} height={h * 0.5} fill="#7a4a2a" stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
        <Tree x={-100} y={730} s={1.4} kind="round" t={t} />
        <Tree x={2050} y={730} s={1.5} kind="round" t={t} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {/* market stalls */}
        {[200, 900, 1600].map((x, i) => (
          <g key={i}>
            <rect x={x - 130} y={760} width={260} height={90} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 160} 700 L ${x + 160} 700 L ${x + 140} 650 L ${x - 140} 650 Z`} fill={i % 2 ? '#3fa66b' : '#e0583c'} stroke={INK} strokeWidth={5} />
            {[...Array(6)].map((_, k) => (
              <circle key={k} cx={x - 100 + k * 40} cy={750} r={14} fill={['#f2b22e', '#e0583c', '#3fa66b'][k % 3]} stroke={INK} strokeWidth={3} />
            ))}
            <line x1={x - 150} y1={700} x2={x - 150} y2={850} stroke={INK} strokeWidth={6} />
            <line x1={x + 150} y1={700} x2={x + 150} y2={850} stroke={INK} strokeWidth={6} />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: people}).map((_, i) => {
          const o: Outfit = CIV[i % CIV.length];
          const walker = i % 2 === 0 || move > 0;
          const dir = (i % 3 === 0 ? -1 : 1) as 1 | -1;
          const speed = 1.4 + move * 2;
          const x = ((200 + i * 290 + dir * t * speed * (walker ? 1 : 0)) % (W + 400) + W + 400) % (W + 400) - 200;
          let pose = walker ? P.walk(t + i * 11, speed / 300, i, 0.5) : P.idle(t, i, 0.4);
          if (fear > 0) {
            pose.face.browAng = -0.6 * fear;
            pose.face.browUp = 0.6 * fear;
            pose.face.mouth.smile = -0.5 * fear;
          } else if (!walker) pose.face.mouth.smile = 0.6;
          const kid = i % 4 === 3;
          return <Person key={i} id={`vil${seed}-${i}`} pose={pose} outfit={o} x={x} y={960 + (i % 3) * 30} s={kid ? 230 : 330} facing={dir} t={t} light={{tint: mood === 'day' ? '#fff4d8' : '#ff9a6a', amount: 0.15}} />;
        })}
      </SvgLayer>
    </>
  );
};

/** night street; civilians lit by their phones, notification bubbles rising */
export const PhoneStreet: React.FC<{t: number; n?: number; alarm?: number}> = ({t, n = 6, alarm = 0}) => {
  const r = rng(12);
  return (
    <>
      <SvgLayer depth={0.2}>
        <rect x={-600} y={-400} width={W + 1200} height={H + 800} fill="#0b1226" />
        <Skyline seed={4} base={760} color="#16213a" lit={0.45} t={t} hMin={260} hMax={620} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <Skyline seed={9} base={820} color="#1f2c4a" lit={0.35} t={t} hMin={160} hMax={380} />
        <rect x={-600} y={820} width={W + 1200} height={600} fill="#141a28" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: n}).map((_, i) => {
          const x = 180 + i * (1600 / Math.max(1, n - 1)) + r() * 40;
          const pose = P.idle(t, i, 0.45);
          pose.armR = {a1: 0.9, a2: 1.7};
          pose.headNod = 0.08;
          pose.face.look = [0.5, 0.8];
          if (alarm > 0) {
            pose.face.browAng = -0.5 * alarm;
            pose.face.browUp = 0.6 * alarm;
            pose.face.eyes = alarm > 0.5 ? 'wide' : 'normal';
          }
          const s = 380 + (i % 2) * 40;
          const phone = (hand: [number, number]) => (
            <g>
              <rect x={hand[0] - 0.02} y={hand[1] - 0.075} width={0.05} height={0.09} rx={0.008} fill="#0a0e16" stroke="#1b1620" strokeWidth={0.006} />
              <rect x={hand[0] - 0.015} y={hand[1] - 0.07} width={0.04} height={0.078} fill={alarm > 0 && Math.floor(t / 6 + i) % 2 ? '#ff5a4a' : '#bfe6ff'} />
            </g>
          );
          return (
            <g key={i}>
              <Person id={`ph${i}`} pose={pose} outfit={CIV[i % CIV.length]} x={x} y={1010 + (i % 2) * 20} s={s} facing={i % 2 ? -1 : 1} t={t} light={{tint: '#203050', amount: 0.55, rim: '#bfe6ff', rimAmount: 0.6, side: i % 2 ? -1 : 1}} heldR={phone} />
              {/* notification bubbles */}
              {[0, 1, 2].map((k) => {
                const ph = ((t * 0.012 + k / 3 + i * 0.17) % 1);
                return (
                  <g key={k} transform={`translate(${x + (i % 2 ? -60 : 60) + Math.sin(ph * 6 + i) * 30} ${1010 - s * 0.9 - ph * 380})`} opacity={Math.sin(ph * Math.PI)}>
                    <rect x={-34} y={-22} width={68} height={44} rx={12} fill={alarm > 0 ? '#ff5a4a' : '#46e2ff'} stroke={INK} strokeWidth={3} />
                    <rect x={-20} y={-8} width={40} height={5} fill="#fff" />
                    <rect x={-20} y={3} width={26} height={5} fill="#fff" opacity={0.7} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </SvgLayer>
    </>
  );
};

/** holographic table seen at an angle, with a map drawn on its top (children in table space) */
export const HoloTable: React.FC<{x: number; y: number; w: number; h: number; color?: string; children?: React.ReactNode; t: number}> = ({x, y, w, h, color = '#46e2ff', children, t}) => (
  <g>
    <path d={`M ${x - w / 2 + 60} ${y} L ${x + w / 2 - 60} ${y} L ${x + w / 2} ${y + h} L ${x - w / 2} ${y + h} Z`} fill="#0a1626" stroke={INK} strokeWidth={6} />
    <g style={{transform: `translate(${x}px, ${y + h / 2}px) perspective(800px) rotateX(55deg) translate(${-x}px, ${-(y + h / 2)}px)`}}>{children}</g>
    <path d={`M ${x - w / 2 + 60} ${y} L ${x + w / 2 - 60} ${y} L ${x + w / 2} ${y + h} L ${x - w / 2} ${y + h} Z`} fill="none" stroke={color} strokeWidth={3} opacity={0.6 + 0.2 * Math.sin(t * 0.1)} />
    <rect x={x - w / 2} y={y + h} width={w} height={60} fill="#070d18" stroke={INK} strokeWidth={6} />
    <path d={`M ${x - w * 0.42} ${y + h + 60} L ${x - w * 0.36} ${y + h + 300} M ${x + w * 0.42} ${y + h + 60} L ${x + w * 0.36} ${y + h + 300}`} stroke="#070d18" strokeWidth={30} />
  </g>
);

/** balance scale: human judgment vs machine output; k>0 tips toward the machine */
export const BalanceScale: React.FC<{t: number; x: number; y: number; s?: number; k: number; color?: string}> = ({t, x, y, s = 1, k, color = '#46e2ff'}) => {
  const ang = -18 * clamp(k, -1, 1) + Math.sin(t * 0.08) * 1.2;
  const a = (ang * Math.PI) / 180;
  const arm = 360;
  const lx = -Math.cos(a) * arm;
  const ly = -Math.sin(a) * arm;
  const rx = Math.cos(a) * arm;
  const ry = Math.sin(a) * arm;
  const panG = (px: number, py: number, content: React.ReactNode) => (
    <g transform={`translate(${px} ${py})`}>
      <line x1={0} y1={0} x2={-90} y2={180} stroke="#c8a24a" strokeWidth={5} />
      <line x1={0} y1={0} x2={90} y2={180} stroke="#c8a24a" strokeWidth={5} />
      <path d="M -120 180 Q 0 240 120 180 Z" fill="#e0b84f" stroke={INK} strokeWidth={6} />
      <g transform="translate(0 150)">{content}</g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -160 560 L 160 560 L 110 520 L -110 520 Z" fill="#a67c22" stroke={INK} strokeWidth={6} />
      <rect x={-16} y={0} width={32} height={520} fill="#c8a24a" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={26} fill="#e0b84f" stroke={INK} strokeWidth={6} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#e0b84f" strokeWidth={12} strokeLinecap="round" />
      {panG(
        lx,
        ly,
        // human: head-with-thought icon
        <g>
          <circle cx={0} cy={-46} r={34} fill="#f7f3ec" stroke={INK} strokeWidth={6} />
          <path d="M -46 8 C -40 -20 40 -20 46 8 Z" fill="#4f6b3a" stroke={INK} strokeWidth={6} />
          <circle cx={-10} cy={-50} r={5} fill={INK} />
          <circle cx={12} cy={-50} r={5} fill={INK} />
        </g>,
      )}
      {panG(
        rx,
        ry,
        // machine: glowing chip
        <g>
          <rect x={-46} y={-70} width={92} height={78} rx={8} fill="#0b1626" stroke={color} strokeWidth={6} />
          <circle cx={0} cy={-31} r={18} fill={color} opacity={0.6 + 0.4 * Math.sin(t * 0.2)} />
          {[-30, -10, 10, 30].map((d) => (
            <g key={d}>
              <line x1={d} y1={-80} x2={d} y2={-70} stroke={color} strokeWidth={4} />
              <line x1={d} y1={8} x2={d} y2={18} stroke={color} strokeWidth={4} />
            </g>
          ))}
        </g>,
      )}
    </g>
  );
};

/** information cards/papers piling up and raining down */
export const InfoRain: React.FC<{t: number; n?: number; seed?: number; speed?: number; area?: [number, number]}> = ({t, n = 60, seed = 4, speed = 1, area = [0, W]}) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = area[0] + r() * (area[1] - area[0]);
        const sp = (3 + r() * 6) * speed;
        const y = ((r() * (H + 400) + t * sp) % (H + 400)) - 200;
        const rot = noise(t * 0.03 + i, 2) * 40 + r() * 60;
        const kind = Math.floor(r() * 4);
        const col = ['#f2ead8', '#46e2ff', '#ffcf5a', '#ff7a5a'][kind];
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            {kind === 0 ? (
              <g>
                <rect x={-36} y={-46} width={72} height={92} fill={col} stroke={INK} strokeWidth={3} />
                {[0, 1, 2, 3, 4].map((k) => (
                  <rect key={k} x={-26} y={-34 + k * 14} width={k === 4 ? 30 : 52} height={5} fill="#9a9080" />
                ))}
              </g>
            ) : kind === 1 ? (
              <g>
                <rect x={-44} y={-30} width={88} height={60} rx={6} fill="#0c1a2a" stroke={col} strokeWidth={3} />
                <path d="M -32 14 L -12 -6 L 4 8 L 30 -16" fill="none" stroke={col} strokeWidth={4} />
              </g>
            ) : kind === 2 ? (
              <g>
                <rect x={-40} y={-30} width={80} height={60} fill="#3a4a3a" stroke="#f2ead8" strokeWidth={6} />
                <circle cx={-10} cy={-6} r={10} fill="#c8b070" />
                <path d="M -34 24 L -6 0 L 10 14 L 34 -8 L 34 24 Z" fill="#7a9a52" />
              </g>
            ) : (
              <g>
                <rect x={-38} y={-24} width={76} height={48} rx={10} fill={col} stroke={INK} strokeWidth={3} />
                <rect x={-26} y={-8} width={44} height={6} fill="#fff" />
                <rect x={-26} y={4} width={28} height={6} fill="#fff" opacity={0.7} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** a solid "verdict" card: from a translucent hologram (k=0) to an opaque stamped slab (k=1) */
export const VerdictCard: React.FC<{t: number; x: number; y: number; w: number; h: number; k: number; color?: string}> = ({t, x, y, w, h, k, color = '#ffb02e'}) => {
  const kk = easeOut(clamp(k));
  const stamp = prog(k, 0.6, 0.8);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={mixColor('#0b1626', '#3a3a40', kk)} fillOpacity={0.35 + 0.65 * kk} stroke={color} strokeWidth={4 + kk * 6} />
      <rect x={x + 30} y={y + 40} width={w * 0.5} height={14} fill={color} opacity={0.8} />
      <rect x={x + 30} y={y + 70} width={w * 0.7} height={10} fill="#fff" opacity={0.5} />
      <rect x={x + 30} y={y + 92} width={w * 0.6} height={10} fill="#fff" opacity={0.5} />
      {/* question mark fading, exclamation solidifying */}
      <text x={x + w - 90} y={y + h - 40} fontFamily="Inter, Arial" fontWeight={900} fontSize={110} fill={color} opacity={1 - kk} textAnchor="middle">
        ?
      </text>
      {stamp > 0 ? (
        <g transform={`translate(${x + w - 110} ${y + h - 110}) scale(${1.6 - 0.6 * easeOut(stamp)}) rotate(-12)`} opacity={stamp}>
          <circle r={70} fill="none" stroke="#ff4a3a" strokeWidth={10} />
          <circle r={52} fill="none" stroke="#ff4a3a" strokeWidth={4} />
          <path d="M -26 0 L -6 22 L 30 -24" fill="none" stroke="#ff4a3a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#ffffff" opacity={0.05 + 0.04 * Math.sin(t * 0.2) * (1 - kk)} />
    </g>
  );
};
