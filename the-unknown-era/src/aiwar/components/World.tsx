/**
 * New props for "America vs China: The Secret War for AI Supremacy". Same flat, thick-outlined look as the
 * earlier films: ships, a lithography machine, robot arms, power plants, phones, minerals, two capitals.
 * Every building is generic: no logos, no copied architecture details.
 */
import React from 'react';
import {INK} from '../../ww3doc/components/Props';
import {clamp, easeInOut, easeOut, mixColor, noise, prog, rng} from '../../ww3doc/lib/math';
import {FONT, GOLD, NV, RED} from '../../aidoc/components/Kit';

export const CN_RED = '#e0342c';
export const US_BLUE = '#3a8fe8';
export const TW_GOLD = '#ffcf5a';

const k01 = (t: number, a: number, b: number) => easeOut(prog(t, a, b));

/** a fingertip seen from above, nail up, carrying a tiny glowing chip */
export const Fingertip: React.FC<{t: number; x: number; y: number; s?: number; glow?: number}> = ({t, x, y, s = 1, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -230 900 L -230 -60 Q -230 -330 0 -330 Q 230 -330 230 -60 L 230 900 Z" fill="#e8b58e" stroke={INK} strokeWidth={8} />
    <path d="M -160 900 L -160 160" stroke="#d29a74" strokeWidth={10} opacity={0.5} />
    <path d="M -150 -40 Q -150 -250 0 -250 Q 150 -250 150 -40 L 150 120 Q 0 150 -150 120 Z" fill="#f6d2c0" stroke={INK} strokeWidth={6} />
    <path d="M -120 100 Q 0 125 120 100" stroke="#fff" strokeWidth={10} opacity={0.6} fill="none" />
    <path d="M -70 -200 Q 0 -230 70 -200" stroke="#fff" strokeWidth={8} opacity={0.5} fill="none" />
    <g transform="translate(0 -60)">
      <circle r={120} fill={NV} opacity={0.18 * glow * (0.8 + 0.2 * Math.sin(t * 0.2))} />
      <rect x={-56} y={-56} width={112} height={112} rx={6} fill="#1a2420" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => (
        <g key={i}>
          <rect x={-66} y={-48 + i * 15} width={10} height={6} fill="#c8b060" />
          <rect x={56} y={-48 + i * 15} width={10} height={6} fill="#c8b060" />
          <rect x={-48 + i * 15} y={-66} width={6} height={10} fill="#c8b060" />
          <rect x={-48 + i * 15} y={56} width={6} height={10} fill="#c8b060" />
        </g>
      ))}
      {Array.from({length: 36}).map((_, i) => {
        const on = 0.5 + 0.5 * Math.sin(t * 0.3 + i * 1.7);
        return <rect key={i} x={-40 + (i % 6) * 13.5} y={-40 + Math.floor(i / 6) * 13.5} width={10} height={10} fill={mixColor('#1d3a24', NV, on * glow)} />;
      })}
    </g>
  </g>
);

/** a container ship in side view: hull, bridge, stacked boxes, bow wave */
export const ContainerShip: React.FC<{t: number; x: number; y: number; s?: number; seed?: number; tags?: number; tagText?: string}> = ({t, x, y, s = 1, seed = 3, tags = 0, tagText = 'TARIFF'}) => {
  const r = rng(seed);
  const cols = ['#c8452e', '#2f6fb0', '#e0a830', '#3a8a5a', '#8a8f9a', '#b05a2a'];
  const bob = Math.sin(t * 0.06 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <path d="M -520 0 L 470 0 L 560 -70 L 560 -110 L -560 -110 L -560 -60 Z" transform="translate(0 40)" fill="#2c3440" stroke={INK} strokeWidth={6} />
      <rect x={-560} y={-70} width={1120} height={18} fill="#a83a2a" />
      {Array.from({length: 4}).map((_, row) =>
        Array.from({length: 12}).map((__, c) => {
          const col = cols[Math.floor(r() * cols.length)];
          if (c > 9 && row > 1) return null;
          return <rect key={`${row}-${c}`} x={-480 + c * 76} y={-130 - row * 40} width={72} height={38} fill={col} stroke={INK} strokeWidth={3} />;
        }),
      )}
      <rect x={430} y={-260} width={90} height={190} fill="#e8ecf0" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={442} y={-245 + i * 40} width={66} height={16} fill="#8fd0ff" stroke={INK} strokeWidth={2} />
      ))}
      <rect x={470} y={-300} width={14} height={40} fill="#3a4250" />
      {tags > 0
        ? [0, 1, 2, 3].map((i) => {
            const k = clamp((tags - i * 0.18) * 2);
            if (k <= 0) return null;
            return (
              <g key={i} transform={`translate(${-400 + i * 230} ${-250}) rotate(${-6 + i * 4}) scale(${easeOut(k)})`}>
                <rect x={-80} y={-26} width={160} height={52} rx={6} fill={RED} stroke={INK} strokeWidth={4} />
                <text x={0} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" letterSpacing={2}>
                  {tagText}
                </text>
              </g>
            );
          })
        : null}
      <path d={`M 560 40 q 40 ${-10 + bob} 90 0`} stroke="#e8f6ff" strokeWidth={8} fill="none" opacity={0.7} />
    </g>
  );
};

/** an industrial robot arm on a base; a = 0..1 drives a pick-and-place swing */
export const RobotArm: React.FC<{t: number; x: number; y: number; s?: number; a?: number; color?: string; seed?: number}> = ({t, x, y, s = 1, a, color = '#f0a020', seed = 0}) => {
  const u = a ?? 0.5 + 0.5 * Math.sin(t * 0.05 + seed);
  const sh = -1.2 + 0.8 * u;
  const el = 1.4 - 0.9 * u;
  const L1 = 200;
  const L2 = 170;
  const jx = Math.cos(sh) * L1;
  const jy = Math.sin(sh) * L1;
  const hx = jx + Math.cos(sh + el) * L2;
  const hy = jy + Math.sin(sh + el) * L2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-20} width={140} height={40} rx={8} fill="#3a4250" stroke={INK} strokeWidth={5} />
      <circle r={42} fill={mixColor(color, '#000', 0.2)} stroke={INK} strokeWidth={5} />
      <line x1={0} y1={0} x2={jx} y2={jy} stroke={INK} strokeWidth={50} strokeLinecap="round" />
      <line x1={0} y1={0} x2={jx} y2={jy} stroke={color} strokeWidth={38} strokeLinecap="round" />
      <line x1={jx} y1={jy} x2={hx} y2={hy} stroke={INK} strokeWidth={38} strokeLinecap="round" />
      <line x1={jx} y1={jy} x2={hx} y2={hy} stroke={color} strokeWidth={26} strokeLinecap="round" />
      <circle cx={jx} cy={jy} r={26} fill="#5a6270" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${hx} ${hy})`}>
        <rect x={-24} y={-8} width={48} height={22} fill="#5a6270" stroke={INK} strokeWidth={4} />
        <path d="M -20 14 L -26 44 M 20 14 L 26 44" stroke={INK} strokeWidth={8} />
        <circle r={6} cy={2} fill="#46e2ff" opacity={0.6 + 0.4 * Math.sin(t * 0.4 + seed)} />
      </g>
    </g>
  );
};

/** a cutaway EUV lithography machine: droplet → plasma flash → mirror chain → mask → wafer */
export const EUVMachine: React.FC<{t: number; x: number; y: number; s?: number; cut?: number}> = ({t, x, y, s = 1, cut = 1}) => {
  const pulse = (t % 12) / 12;
  const flash = Math.max(0, 1 - pulse * 4);
  const mirrors: [number, number][] = [
    [-300, -60],
    [-120, -210],
    [80, -120],
    [240, -250],
    [380, -90],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-560} y={-380} width={1120} height={520} rx={26} fill="#e6eaee" stroke={INK} strokeWidth={8} />
      <rect x={-560} y={110} width={1120} height={40} fill="#c4ccd4" stroke={INK} strokeWidth={6} />
      {[-470, -230, 10, 250, 490].map((fx) => (
        <rect key={fx} x={fx - 30} y={150} width={60} height={40} fill="#8a949e" stroke={INK} strokeWidth={4} />
      ))}
      <g opacity={cut}>
        <rect x={-520} y={-340} width={1040} height={430} rx={14} fill="#0c1220" stroke={INK} strokeWidth={6} />
        {Array.from({length: 18}).map((_, i) => (
          <line key={i} x1={-520 + i * 60} y1={-340} x2={-520 + i * 60} y2={90} stroke="#16203a" strokeWidth={2} />
        ))}
        <circle cx={-430} cy={-60} r={50} fill="#1a2030" stroke="#5a6a8a" strokeWidth={4} />
        <circle cx={-430} cy={-60 + ((t * 6) % 60) - 30} r={6} fill="#c8ccd4" />
        <circle cx={-430} cy={-60} r={60 * flash + 6} fill="#c890ff" opacity={0.8 * flash} />
        <circle cx={-430} cy={-60} r={140 * flash} fill="#b070ff" opacity={0.25 * flash} />
        {([[-430, -60], ...mirrors, [430, 40]] as [number, number][]).slice(0, -1).map((p, i, arr) => {
          const q = i + 1 < arr.length ? arr[i + 1] : ([430, 40] as [number, number]);
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#c890ff" strokeWidth={8 + 4 * flash} opacity={0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.5 - i))} strokeLinecap="round" />;
        })}
        {mirrors.map(([mx, my], i) => (
          <g key={i} transform={`translate(${mx} ${my}) rotate(${i % 2 ? 30 : -30})`}>
            <rect x={-46} y={-10} width={92} height={20} rx={8} fill="#d8e0ec" stroke={INK} strokeWidth={4} />
            <rect x={-40} y={-10} width={80} height={6} fill="#ffffff" opacity={0.8} />
          </g>
        ))}
        <rect x={350} y={-300} width={160} height={24} fill="#3a4a6a" stroke="#8aa0d0" strokeWidth={3} />
        <text x={430} y={-312} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#8aa0d0" letterSpacing={2}>
          MASK
        </text>
        <ellipse cx={430} cy={50} rx={80} ry={20} fill="#8ad8ff" stroke={INK} strokeWidth={4} />
        <ellipse cx={430} cy={50} rx={80 * (0.3 + 0.7 * ((t * 0.01) % 1))} ry={20 * (0.3 + 0.7 * ((t * 0.01) % 1))} fill="none" stroke="#c890ff" strokeWidth={3} opacity={0.7} />
        <text x={430} y={98} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#8ad8ff" letterSpacing={2}>
          WAFER
        </text>
        <text x={-430} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#c890ff" letterSpacing={2}>
          EUV LIGHT
        </text>
      </g>
    </g>
  );
};

/** a lattice transmission tower */
export const Pylon: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#8a96a4'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={7} fill="none" strokeLinejoin="round">
    <path d="M -90 0 L -20 -420 L 20 -420 L 90 0" />
    <path d="M -70 -110 L 70 -110 M -50 -220 L 50 -220 M -34 -320 L 34 -320" />
    <path d="M -90 0 L 50 -220 M 90 0 L -50 -220 M -50 -220 L 34 -320 M 50 -220 L -34 -320" strokeWidth={4} />
    <path d="M -150 -330 L 150 -330 M -120 -250 L 120 -250" strokeWidth={9} />
    {[-150, 150, -120, 120].map((cx, i) => (
      <line key={i} x1={cx} y1={i < 2 ? -330 : -250} x2={cx} y2={(i < 2 ? -330 : -250) + 26} strokeWidth={6} />
    ))}
  </g>
);

/** sagging cables between pylons with pulses of energy travelling along them */
export const PowerLines: React.FC<{t: number; xs: number[]; y: number; s?: number; color?: string; flow?: number; speed?: number}> = ({t, xs, y, s = 1, color = '#ffd84a', flow = 1, speed = 0.012}) => (
  <g>
    {[-330, -250].map((dy) =>
      [-150, 150].map((dx) =>
        xs.slice(0, -1).map((x0, i) => {
          const x1 = xs[i + 1];
          const ya = y + (dy + 26) * s;
          const d = `M ${x0 + dx * s} ${ya} Q ${(x0 + x1) / 2 + dx * s} ${ya + 70 * s} ${x1 + dx * s} ${ya}`;
          const u = (t * speed + i * 0.3 + (dx > 0 ? 0.5 : 0) + (dy === -330 ? 0.25 : 0)) % 1;
          const px = x0 + dx * s + (x1 - x0) * u;
          const py = ya + 2 * u * (1 - u) * 70 * s;
          return (
            <g key={`${dy}${dx}${i}`}>
              <path d={d} stroke="#2a323c" strokeWidth={3} fill="none" />
              {flow > 0 ? <circle cx={px} cy={py} r={9 * s} fill={color} opacity={flow} /> : null}
              {flow > 0 ? <circle cx={px} cy={py} r={24 * s} fill={color} opacity={0.25 * flow} /> : null}
            </g>
          );
        }),
      ),
    )}
  </g>
);

/** a hyperbolic cooling tower with a steam plume */
export const CoolingTower: React.FC<{t: number; x: number; y: number; s?: number; steam?: number; seed?: number}> = ({t, x, y, s = 1, steam = 1, seed = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {steam > 0
      ? Array.from({length: 9}).map((_, i) => {
          const u = ((t * 0.006 + i / 9 + seed * 0.13) % 1);
          return <circle key={i} cx={noise(u * 3, seed + i) * 60 + u * 120} cy={-420 - u * 420} r={70 + u * 140} fill="#eef2f6" opacity={steam * 0.55 * (1 - u)} />;
        })
      : null}
    <path d="M -170 0 Q -90 -200 -120 -400 L 120 -400 Q 90 -200 170 0 Z" fill="#c8ccd2" stroke={INK} strokeWidth={7} />
    <path d="M -150 -40 Q -60 -40 0 -40 Q 60 -40 150 -40" stroke="#a8aeb6" strokeWidth={8} fill="none" />
    <path d="M -120 -400 L 120 -400" stroke={INK} strokeWidth={9} />
    <path d="M -60 -10 Q -20 -200 -50 -390" stroke="#fff" strokeWidth={14} opacity={0.35} fill="none" />
  </g>
);

export const WindTurbine: React.FC<{t: number; x: number; y: number; s?: number; seed?: number; speed?: number}> = ({t, x, y, s = 1, seed = 0, speed = 1}) => {
  const a = t * 2.4 * speed + seed * 47;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -12 0 L -6 -420 L 6 -420 L 12 0 Z" fill="#e8ecf0" stroke={INK} strokeWidth={4} />
      <g transform={`translate(0 -420) rotate(${a})`}>
        {[0, 120, 240].map((r) => (
          <path key={r} transform={`rotate(${r})`} d="M -6 0 Q -14 -120 0 -220 Q 12 -120 6 0 Z" fill="#f4f6f8" stroke={INK} strokeWidth={4} />
        ))}
        <circle r={14} fill="#c8ccd2" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

export const SolarField: React.FC<{x: number; y: number; w: number; rows?: number; k?: number}> = ({x, y, w, rows = 4, k = 1}) => (
  <g>
    {Array.from({length: rows}).map((_, r) =>
      Array.from({length: Math.floor(w / 130)}).map((__, c) => {
        const u = clamp(k * 1.6 - (c / Math.floor(w / 130)) * 0.6);
        if (u <= 0) return null;
        const px = x + c * 130 + r * 30;
        const py = y + r * 70;
        return (
          <g key={`${r}-${c}`} opacity={u}>
            <path d={`M ${px} ${py} L ${px + 110} ${py} L ${px + 130} ${py + 46} L ${px + 20} ${py + 46} Z`} fill="#1e3a6a" stroke={INK} strokeWidth={3} />
            <path d={`M ${px + 55} ${py} L ${px + 75} ${py + 46} M ${px + 10} ${py + 23} L ${px + 120} ${py + 23}`} stroke="#4a7ab8" strokeWidth={2} />
          </g>
        );
      }),
    )}
  </g>
);

/** a modern smartphone; x-ray reveals the processor inside */
export const Phone: React.FC<{t: number; x: number; y: number; s?: number; xray?: number; color?: string; label?: string}> = ({t, x, y, s = 1, xray = 0, color = RED, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-340} width={340} height={680} rx={46} fill="#14161c" stroke={INK} strokeWidth={8} />
    <rect x={-150} y={-318} width={300} height={636} rx={32} fill={mixColor('#0e1a30', '#2a1018', xray)} />
    <g opacity={1 - xray}>
      {Array.from({length: 4}).map((_, i) => (
        <rect key={i} x={-120} y={-250 + i * 120} width={240} height={90} rx={14} fill="#1e2c4a" opacity={0.8} />
      ))}
      <circle cx={0} cy={-300} r={8} fill="#2a3040" />
    </g>
    <g opacity={xray}>
      {Array.from({length: 10}).map((_, i) => (
        <line key={i} x1={-150} y1={-280 + i * 60} x2={150} y2={-280 + i * 60} stroke={color} strokeWidth={1.5} opacity={0.25} />
      ))}
      <rect x={-110} y={120} width={220} height={150} rx={10} fill="#202838" stroke="#5a6a8a" strokeWidth={3} />
      <rect x={-70} y={-120} width={140} height={140} rx={8} fill="#141820" stroke={color} strokeWidth={5} />
      <circle cx={0} cy={-50} r={120} fill={color} opacity={0.18 + 0.08 * Math.sin(t * 0.25)} />
      {Array.from({length: 25}).map((_, i) => (
        <rect key={i} x={-55 + (i % 5) * 23} y={-105 + Math.floor(i / 5) * 23} width={17} height={17} fill={mixColor('#3a1410', color, 0.5 + 0.5 * Math.sin(t * 0.3 + i))} />
      ))}
      {label ? (
        <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#fff" letterSpacing={2}>
          {label}
        </text>
      ) : null}
    </g>
  </g>
);

/** a pile of ore with glinting crystals and element tiles */
export const OrePile: React.FC<{t: number; x: number; y: number; s?: number; tiles?: number}> = ({t, x, y, s = 1, tiles = 1}) => {
  const els = [
    ['Nd', '60'],
    ['Dy', '66'],
    ['Tb', '65'],
    ['Pr', '59'],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -420 0 Q -320 -200 -120 -230 Q 40 -320 200 -210 Q 360 -170 420 0 Z" fill="#5a4a3e" stroke={INK} strokeWidth={7} />
      {Array.from({length: 14}).map((_, i) => {
        const r = rng(i + 4);
        const cx = -330 + r() * 660;
        const cy = -30 - r() * 170 * (1 - Math.abs(cx) / 500);
        const g = 0.5 + 0.5 * Math.sin(t * 0.2 + i * 1.3);
        return <path key={i} d={`M ${cx} ${cy - 22} L ${cx + 14} ${cy} L ${cx} ${cy + 22} L ${cx - 14} ${cy} Z`} fill={mixColor('#7a8aa8', '#d8f0ff', g)} stroke={INK} strokeWidth={3} />;
      })}
      {els.map(([sym, num], i) => {
        const k = clamp(tiles * 4 - i);
        if (k <= 0) return null;
        return (
          <g key={sym} transform={`translate(${-300 + i * 200} ${-360 - 18 * Math.sin(t * 0.05 + i)}) scale(${easeOut(k)})`}>
            <rect x={-62} y={-62} width={124} height={124} rx={10} fill="#10161e" stroke={GOLD} strokeWidth={5} />
            <text x={-46} y={-34} fontFamily={FONT} fontWeight={700} fontSize={20} fill={GOLD}>
              {num}
            </text>
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff">
              {sym}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** a long colonnaded government hall (generic), wide steps, a red flag on top */
export const GreatHall: React.FC<{t: number; x?: number; y?: number; s?: number; lit?: number}> = ({t, x = 960, y = 760, s = 1, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-640} y={-330} width={1280} height={330} fill="#d8c8a8" stroke={INK} strokeWidth={7} />
    <rect x={-680} y={-370} width={1360} height={50} fill="#c8b48e" stroke={INK} strokeWidth={7} />
    <rect x={-300} y={-420} width={600} height={60} fill="#c8b48e" stroke={INK} strokeWidth={7} />
    {Array.from({length: 12}).map((_, i) => (
      <g key={i}>
        <rect x={-270 + i * 48} y={-320} width={26} height={300} fill="#ece2cc" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-610 + (i % 4) * 80 + (i > 3 ? 920 : 0)} y={-280} width={50} height={90} fill={mixColor('#5a4a3a', '#ffd27a', lit)} stroke={INK} strokeWidth={3} />
    ))}
    {Array.from({length: 8}).map((_, i) => (
      <rect key={`b${i}`} x={-610 + (i % 4) * 80 + (i > 3 ? 920 : 0)} y={-160} width={50} height={90} fill={mixColor('#5a4a3a', '#ffd27a', lit * 0.8)} stroke={INK} strokeWidth={3} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-700 - i * 30} y={i * 22} width={1400 + i * 60} height={22} fill={mixColor('#cbbd9e', '#8a7c62', i * 0.2)} stroke={INK} strokeWidth={3} />
    ))}
    <line x1={0} y1={-420} x2={0} y2={-560} stroke="#3a3430" strokeWidth={6} />
    <path d={`M 0 -560 q 50 ${8 * Math.sin(t * 0.15)} 100 0 t 100 0 l 0 66 q -50 ${8 * Math.sin(t * 0.15 + 1)} -100 0 t -100 0 Z`} fill={CN_RED} stroke={INK} strokeWidth={4} />
  </g>
);

/** a stepped skyscraper silhouette (Taipei-style), with lit windows */
export const SteppedTower: React.FC<{x: number; y: number; s?: number; color?: string; lit?: number}> = ({x, y, s = 1, color = '#1a2a3a', lit = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-170} width={120} height={170} fill={color} stroke={INK} strokeWidth={5} />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M -58 ${-170 - i * 70} L 58 ${-170 - i * 70} L 74 ${-240 - i * 70} L -74 ${-240 - i * 70} Z`} fill={color} stroke={INK} strokeWidth={5} />
    ))}
    {Array.from({length: 7}).map((_, i) => (
      <rect key={`w${i}`} x={-40} y={-226 - i * 70} width={80} height={10} fill="#ffd27a" opacity={0.7 * lit} />
    ))}
    <rect x={-34} y={-720} width={68} height={60} fill={color} stroke={INK} strokeWidth={5} />
    <line x1={0} y1={-720} x2={0} y2={-820} stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-820} r={6} fill={RED} />
  </g>
);

/** a TV-tower silhouette with spheres (Shanghai-style) */
export const SphereTower: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#3a1e3a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 0 L -14 -300 M 60 0 L 14 -300 M 0 0 L 0 -300" stroke={color} strokeWidth={22} />
    <circle cy={-300} r={70} fill="#d83a7a" stroke={INK} strokeWidth={6} />
    <rect x={-14} y={-560} width={28} height={250} fill={color} stroke={INK} strokeWidth={5} />
    <circle cy={-560} r={42} fill="#d83a7a" stroke={INK} strokeWidth={6} />
    <line x1={0} y1={-600} x2={0} y2={-720} stroke={INK} strokeWidth={8} />
  </g>
);

/** two meshing gears, turning together */
export const Gear: React.FC<{t: number; x: number; y: number; r: number; teeth?: number; color: string; dir?: 1 | -1; phase?: number; label?: string}> = ({t, x, y, r, teeth = 12, color, dir = 1, phase = 0, label}) => {
  const a = dir * t * 0.8 + phase;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const ang = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.16;
    const w = Math.PI / (teeth * 2) * 0.55;
    pts.push(`${Math.cos(ang - w) * rr},${Math.sin(ang - w) * rr}`, `${Math.cos(ang + w) * rr},${Math.sin(ang + w) * rr}`);
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${a})`}>
        <polygon points={pts.join(' ')} fill={color} stroke={INK} strokeWidth={6} />
        <circle r={r * 0.6} fill={mixColor(color, '#000', 0.25)} stroke={INK} strokeWidth={5} />
        <circle r={r * 0.18} fill="#1a1e26" stroke={INK} strokeWidth={5} />
      </g>
      {label ? (
        <text y={r * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.26} fill="#fff" letterSpacing={2}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** a row of suburban houses at dusk, windows lighting one by one */
export const Houses: React.FC<{t: number; y: number; n?: number; lit?: number; seed?: number}> = ({t, y, n = 6, lit = 1, seed = 2}) => {
  const r = rng(seed);
  const cols = ['#d8c8a8', '#b8c8d8', '#e0b8a0', '#c8d8b8', '#d8b8c8', '#c0c4cc'];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const w = 220 + r() * 60;
        const x = 60 + i * (1800 / n);
        const h = 170 + r() * 40;
        const on = clamp(lit * n * 1.3 - i);
        const col = cols[i % cols.length];
        return (
          <g key={i}>
            <rect x={x} y={y - h} width={w} height={h} fill={col} stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 20} ${y - h} L ${x + w / 2} ${y - h - 110} L ${x + w + 20} ${y - h} Z`} fill={mixColor(col, '#5a3a2a', 0.6)} stroke={INK} strokeWidth={5} />
            <rect x={x + w / 2 - 24} y={y - 80} width={48} height={80} fill="#5a3a2a" stroke={INK} strokeWidth={4} />
            {[0, 1].map((j) => (
              <rect key={j} x={x + 26 + j * (w - 104)} y={y - h + 40} width={52} height={50} fill={mixColor('#2a3446', '#ffd98a', on * (0.85 + 0.15 * Math.sin(t * 0.1 + i + j)))} stroke={INK} strokeWidth={4} />
            ))}
            {on > 0 ? <ellipse cx={x + w / 2} cy={y - h + 65} rx={w * 0.6} ry={60} fill="#ffd98a" opacity={0.06 * on} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** an hourglass; p = 0..1 sand fallen */
export const Hourglass: React.FC<{t: number; x: number; y: number; s?: number; p: number; color?: string}> = ({t, x, y, s = 1, p, color = GOLD}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={24} rx={6} fill="#5a3a24" stroke={INK} strokeWidth={5} />
    <rect x={-110} y={176} width={220} height={24} rx={6} fill="#5a3a24" stroke={INK} strokeWidth={5} />
    <path d="M -90 -176 L 90 -176 Q 90 -60 12 0 Q 90 60 90 176 L -90 176 Q -90 60 -12 0 Q -90 -60 -90 -176 Z" fill="rgba(200,230,255,0.15)" stroke="#c8d8e8" strokeWidth={5} />
    <path d={`M ${-80 * (1 - p) - 4} ${-176 + 170 * p} L ${80 * (1 - p) + 4} ${-176 + 170 * p} L 0 -6 Z`} fill={color} opacity={p < 0.99 ? 1 : 0} />
    <path d={`M -86 172 L 86 172 L ${70 * (1 - p * 0.6)} ${172 - 150 * p} L ${-70 * (1 - p * 0.6)} ${172 - 150 * p} Z`} fill={color} />
    {p < 0.99 ? <line x1={0} y1={0} x2={0} y2={170 - 150 * p} stroke={color} strokeWidth={4} strokeDasharray="6 8" strokeDashoffset={-t * 4} /> : null}
  </g>
);

/** a cork board with pinned cards and red string; snap = 0..1 strings fall away */
export const ConspiracyBoard: React.FC<{t: number; snap: number}> = ({t, snap}) => {
  const cards: [number, number, string][] = [
    [460, 300, 'SECRET MEETING?'],
    [1000, 220, 'HIDDEN DEAL?'],
    [1460, 330, 'MASTER PLAN?'],
    [700, 640, 'COVER-UP?'],
    [1260, 690, 'PLOT?'],
  ];
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [1, 4],
    [2, 4],
    [0, 4],
  ];
  return (
    <g>
      <rect x={-200} y={-200} width={2320} height={1480} fill="#a07a4e" />
      {Array.from({length: 240}).map((_, i) => {
        const r = rng(i);
        return <circle key={i} cx={r() * 1920} cy={r() * 1080} r={2 + r() * 3} fill="#8a6640" opacity={0.6} />;
      })}
      {links.map(([a, b], i) => {
        const A = cards[a];
        const B = cards[b];
        const fall = clamp(snap * 1.6 - i * 0.1);
        const sag = 60 + fall * 500;
        return <path key={i} d={`M ${A[0]} ${A[1] - 40} Q ${(A[0] + B[0]) / 2} ${(A[1] + B[1]) / 2 + sag} ${B[0]} ${B[1] - 40}`} stroke="#d42a2a" strokeWidth={5} fill="none" opacity={1 - fall} />;
      })}
      {cards.map(([x, y, text], i) => {
        const drop = easeInOut(clamp(snap * 1.4 - 0.3 - i * 0.08));
        return (
          <g key={i} transform={`translate(${x} ${y + drop * 900}) rotate(${(i % 2 ? -4 : 3) + drop * (i % 2 ? -40 : 40)})`}>
            <rect x={-150} y={-90} width={300} height={180} fill="#f4efe2" stroke={INK} strokeWidth={4} />
            <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#3a3030">
              {text}
            </text>
            <circle cx={0} cy={-80} r={14} fill="#d42a2a" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

/** a road sign post with two arrow boards */
export const Signpost: React.FC<{x: number; y: number; left: string; right: string; k?: number; lc?: string; rc?: string}> = ({x, y, left, right, k = 1, lc = '#5a7ab0', rc = GOLD}) => (
  <g transform={`translate(${x} ${y})`} opacity={clamp(k * 2)}>
    <rect x={-12} y={-420} width={24} height={420} fill="#5a4030" stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${-4 * (1 - easeOut(clamp(k)))})`}>
      <path d="M -20 -390 L -380 -390 L -430 -345 L -380 -300 L -20 -300 Z" fill={lc} stroke={INK} strokeWidth={6} />
      <text x={-210} y={-332} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#fff" letterSpacing={2}>
        {left}
      </text>
    </g>
    <g transform={`rotate(${4 * (1 - easeOut(clamp(k)))})`}>
      <path d="M 20 -270 L 380 -270 L 430 -225 L 380 -180 L 20 -180 Z" fill={rc} stroke={INK} strokeWidth={6} />
      <text x={210} y={-212} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#14141a" letterSpacing={2}>
        {right}
      </text>
    </g>
  </g>
);

/** a big two-sided scoreboard */
export const Scoreboard: React.FC<{t: number; left: string; right: string; ls: string; rs: string; lit?: number}> = ({t, left, right, ls, rs, lit = 1}) => (
  <g>
    <rect x={360} y={180} width={1200} height={520} rx={26} fill="#0a0e16" stroke="#2a3446" strokeWidth={10} />
    <rect x={380} y={200} width={1160} height={110} rx={12} fill="#121a28" />
    <text x={660} y={278} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={US_BLUE} letterSpacing={4}>
      {left}
    </text>
    <text x={1260} y={278} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={CN_RED} letterSpacing={4}>
      {right}
    </text>
    <line x1={960} y1={210} x2={960} y2={680} stroke="#2a3446" strokeWidth={6} />
    {[
      [660, ls, US_BLUE],
      [1260, rs, CN_RED],
    ].map(([x, v, c], i) => (
      <g key={i}>
        <rect x={(x as number) - 190} y={340} width={380} height={320} rx={14} fill="#06080c" stroke={c as string} strokeWidth={4} strokeOpacity={0.4 + 0.3 * lit} />
        <text x={x as number} y={575} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={230} fill={mixColor('#2a2018', '#ffcf5a', lit * (0.85 + 0.15 * Math.sin(t * 0.3 + i)))}>
          {v as string}
        </text>
      </g>
    ))}
  </g>
);

/** a horizontal bar race of labelled values (0..1 of max), growing with k */
export const BarPair: React.FC<{x: number; y: number; w: number; rows: {label: string; v: number; color: string; note?: string}[]; k: number; h?: number}> = ({x, y, w, rows, k, h = 90}) => (
  <g>
    {rows.map((r, i) => {
      const u = easeOut(clamp(k * 1.3 - i * 0.2));
      return (
        <g key={i} transform={`translate(${x} ${y + i * (h + 60)})`}>
          <text x={0} y={-16} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={3}>
            {r.label}
          </text>
          <rect x={0} y={0} width={w} height={h} rx={10} fill="#121822" stroke="#2a3446" strokeWidth={3} />
          <rect x={0} y={0} width={Math.max(0.001, w * r.v * u)} height={h} rx={10} fill={r.color} />
          <rect x={0} y={0} width={Math.max(0.001, w * r.v * u)} height={h * 0.3} rx={10} fill="#fff" opacity={0.18} />
          {r.note ? (
            <text x={Math.max(w * r.v * u + 20, 20)} y={h * 0.66} fontFamily={FONT} fontWeight={900} fontSize={38} fill="#fff" opacity={u}>
              {r.note}
            </text>
          ) : null}
        </g>
      );
    })}
  </g>
);

/** desert ground with cacti and a hot sun (Arizona) */
export const Desert: React.FC<{t: number; horizon?: number}> = ({t, horizon = 720}) => (
  <g>
    <defs>
      <linearGradient id="desSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6a85a" />
        <stop offset="1" stopColor="#ffe0a8" />
      </linearGradient>
    </defs>
    <rect x={-300} y={-300} width={2520} height={horizon + 300} fill="url(#desSky)" />
    <circle cx={1500} cy={260} r={110} fill="#fff2c8" />
    <circle cx={1500} cy={260} r={190} fill="#fff2c8" opacity={0.25 + 0.05 * Math.sin(t * 0.1)} />
    <path d={`M -300 ${horizon} L 200 ${horizon - 120} L 420 ${horizon - 60} L 700 ${horizon - 160} L 980 ${horizon - 40} L 2220 ${horizon} Z`} fill="#c8744a" stroke={INK} strokeWidth={5} />
    <rect x={-300} y={horizon} width={2520} height={800} fill="#e8b878" />
    {[160, 1780, 1320].map((cx, i) => (
      <g key={i} transform={`translate(${cx} ${horizon + 260 + i * 40}) scale(${0.9 - i * 0.15})`}>
        <path d="M -20 0 L -20 -220 Q 0 -250 20 -220 L 20 0 Z" fill="#4a8a4a" stroke={INK} strokeWidth={5} />
        <path d="M -20 -110 L -70 -110 L -70 -170 Q -55 -190 -40 -170 L -40 -130 L -20 -130" fill="#4a8a4a" stroke={INK} strokeWidth={5} />
        <path d="M 20 -80 L 66 -80 L 66 -150 Q 52 -170 38 -150 L 38 -100 L 20 -100" fill="#4a8a4a" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** a clean modern chip fab building (exterior) with a glowing band; build = 0..1 rises from the ground */
export const FabBuilding: React.FC<{t: number; x: number; y: number; s?: number; build?: number; color?: string; lit?: number}> = ({t, x, y, s = 1, build = 1, color = TW_GOLD, lit = 1}) => {
  const b = easeInOut(clamp(build));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <clipPath id={`fabclip${x}`}>
        <rect x={-600} y={-460 * b} width={1200} height={460 * b + 10} />
      </clipPath>
      <g clipPath={`url(#fabclip${x})`}>
        <rect x={-520} y={-300} width={1040} height={300} fill="#e8ecf0" stroke={INK} strokeWidth={7} />
        <rect x={-460} y={-420} width={520} height={120} fill="#d4dae2" stroke={INK} strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={-430 + i * 70} y={-400} width={40} height={60} rx={6} fill="#b8c0ca" stroke={INK} strokeWidth={3} />
        ))}
        <rect x={-520} y={-190} width={1040} height={40} fill={mixColor('#3a4250', color, lit * (0.85 + 0.15 * Math.sin(t * 0.12)))} />
        {Array.from({length: 9}).map((_, i) => (
          <rect key={i} x={-480 + i * 110} y={-110} width={70} height={70} fill="#2a3446" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      {b < 1
        ? [-540, 560].map((cx, i) => (
            <g key={i}>
              <line x1={cx} y1={0} x2={cx} y2={-560} stroke="#e8b030" strokeWidth={14} />
              <line x1={cx - (i ? 300 : -60)} y1={-560} x2={cx + (i ? 60 : 300)} y2={-560} stroke="#e8b030" strokeWidth={12} />
              <line x1={cx + (i ? -220 : 220)} y1={-560} x2={cx + (i ? -220 : 220)} y2={-460 * b - 40 + 10 * Math.sin(t * 0.1)} stroke={INK} strokeWidth={3} />
            </g>
          ))
        : null}
    </g>
  );
};

/** a capital-city split banner: left and right halves with a lightning seam */
export const SplitSeam: React.FC<{t: number; k: number; color?: string}> = ({t, k, color = '#ffffff'}) => {
  if (k <= 0) return null;
  const pts = Array.from({length: 12}).map((_, i) => `${960 + noise(i * 0.7 + t * 0.05, 4) * 26},${-20 + i * 100}`);
  return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={6} opacity={k} />;
};

/** a big, slowly turning hero chip seen at an angle (for the H200 shots) */
export const HeroChip: React.FC<{t: number; x: number; y: number; s?: number; color?: string; label?: string; tilt?: number}> = ({t, x, y, s = 1, color = NV, label, tilt = 0.5}) => {
  const sk = Math.sin(t * 0.02) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={240} rx={380} ry={50} fill="#000" opacity={0.5} />
      <g transform={`skewX(${sk}) scale(1 ${tilt + 0.4})`}>
        <rect x={-300} y={-300} width={600} height={600} rx={30} fill="#1a1e24" stroke={INK} strokeWidth={10} />
        <rect x={-250} y={-250} width={500} height={500} rx={16} fill="#2a3038" stroke="#5a6270" strokeWidth={4} />
        <rect x={-160} y={-200} width={320} height={300} rx={8} fill="#0c1410" stroke={color} strokeWidth={6} />
        {Array.from({length: 64}).map((_, i) => (
          <rect key={i} x={-150 + (i % 8) * 38} y={-190 + Math.floor(i / 8) * 36} width={30} height={28} fill={mixColor('#16281a', color, 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.25 + i * 0.9)))} />
        ))}
        {[-1, 1].map((sd) => (
          <g key={sd}>
            {[0, 1, 2].map((j) => (
              <rect key={j} x={sd < 0 ? -240 : 180} y={-200 + j * 104} width={60} height={92} rx={6} fill="#3a4250" stroke="#6a7484" strokeWidth={3} />
            ))}
          </g>
        ))}
      </g>
      {label ? (
        <text x={0} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff" letterSpacing={6}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** small, pulsing up/down arrow */
export const Arrow: React.FC<{x: number; y: number; dir: 'up' | 'down'; color: string; k?: number; s?: number}> = ({x, y, dir, color, k = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * easeOut(clamp(k))}) rotate(${dir === 'up' ? 0 : 180})`}>
    <path d="M 0 -80 L 70 0 L 26 0 L 26 80 L -26 80 L -26 0 L -70 0 Z" fill={color} stroke={INK} strokeWidth={6} />
  </g>
);

export {k01};
