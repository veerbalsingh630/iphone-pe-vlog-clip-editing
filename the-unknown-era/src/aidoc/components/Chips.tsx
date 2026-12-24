/**
 * Hardware: a GPU die seen in macro, graphics cards, CPU-vs-GPU cores, wafers, a cleanroom fab,
 * shipping crates of chips and a data hall. Generic designs: no real product names or logos.
 */
import React from 'react';
import {INK} from '../../ww3doc/components/Props';
import {clamp, easeOut, mixColor, noise, prog, rng} from '../../ww3doc/lib/math';
import {FONT, NV} from './Kit';

/** the silicon die seen from above: a grid of cores that light up in waves */
export const GpuDie: React.FC<{t: number; cx: number; cy: number; s: number; color?: string; on?: number; wave?: 'parallel' | 'sweep'; cols?: number}> = ({t, cx, cy, s, color = NV, on = 1, wave = 'sweep', cols = 16}) => {
  const half = s / 2;
  const cell = (s * 0.84) / cols;
  const x0 = cx - (cell * cols) / 2;
  const y0 = cy - (cell * cols) / 2;
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < cols; j++) {
      const d = Math.hypot(i - cols / 2, j - cols / 2) / cols;
      const ph = wave === 'sweep' ? Math.sin(t * 0.18 - d * 9) * 0.5 + 0.5 : noise(t * 0.4 + i * 3.1 + j * 7.7, 2) * 0.5 + 0.5;
      const lit = on * (0.25 + 0.75 * ph);
      cells.push(<rect key={`${i}-${j}`} x={x0 + i * cell + cell * 0.12} y={y0 + j * cell + cell * 0.12} width={cell * 0.76} height={cell * 0.76} rx={cell * 0.1} fill={mixColor('#16202a', color, lit)} opacity={0.95} />);
    }
  return (
    <g>
      <rect x={cx - half * 1.25} y={cy - half * 1.25} width={s * 1.25} height={s * 1.25} rx={s * 0.04} fill="#1f2730" stroke={INK} strokeWidth={s * 0.012} />
      {Array.from({length: 22}).map((_, i) => {
        const o = -half * 1.1 + (i / 21) * s * 1.1;
        return (
          <g key={i} fill="#c8a84a">
            <rect x={cx + o - s * 0.008} y={cy - half * 1.36} width={s * 0.016} height={s * 0.09} />
            <rect x={cx + o - s * 0.008} y={cy + half * 1.27} width={s * 0.016} height={s * 0.09} />
            <rect y={cy + o - s * 0.008} x={cx - half * 1.36} height={s * 0.016} width={s * 0.09} />
            <rect y={cy + o - s * 0.008} x={cx + half * 1.27} height={s * 0.016} width={s * 0.09} />
          </g>
        );
      })}
      <rect x={cx - half} y={cy - half} width={s} height={s} rx={s * 0.02} fill="#0c1218" stroke="#3a4a58" strokeWidth={s * 0.008} />
      {cells}
      <rect x={cx - half} y={cy - half} width={s} height={s} rx={s * 0.02} fill="none" stroke={color} strokeOpacity={0.4 * on} strokeWidth={s * 0.01} style={{filter: `drop-shadow(0 0 ${s * 0.04}px ${color})`}} />
    </g>
  );
};

/** a graphics card in 3/4 view, fans spinning; `explode` lifts the shroud off the board */
export const GpuCard: React.FC<{t: number; x: number; y: number; s?: number; color?: string; explode?: number; glow?: number; fans?: number}> = ({t, x, y, s = 1, color = NV, explode = 0, glow = 1, fans = 2}) => {
  const lift = explode * 160;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* PCB */}
      <path d="M -330 40 L 300 40 L 360 0 L -270 0 Z" fill="#1d4a2a" stroke={INK} strokeWidth={5} />
      <path d="M -330 40 L 300 40 L 300 58 L -330 58 Z" fill="#163a20" stroke={INK} strokeWidth={5} />
      {Array.from({length: 18}).map((_, i) => (
        <rect key={i} x={-300 + i * 30} y={44} width={16} height={14} fill="#d8b04a" />
      ))}
      {explode > 0.02 ? (
        <g opacity={clamp(explode * 2)}>
          <rect x={-80} y={4} width={120} height={30} fill="#2a3038" stroke={INK} strokeWidth={4} transform="skewX(-50)" />
          {[-200, -150, 120, 170].map((ox) => (
            <rect key={ox} x={ox} y={10} width={30} height={20} fill="#3a4450" stroke={INK} strokeWidth={3} transform="skewX(-50)" />
          ))}
        </g>
      ) : null}
      {/* shroud */}
      <g transform={`translate(0 ${-lift})`}>
        <path d="M -330 0 L 300 0 L 360 -40 L -270 -40 Z" fill="#2a2e36" stroke={INK} strokeWidth={5} />
        <path d="M -330 0 L 300 0 L 300 30 L -330 30 Z" fill="#1a1d22" stroke={INK} strokeWidth={5} />
        <rect x={-330} y={10} width={630} height={8} fill={color} opacity={0.6 + 0.4 * glow} style={{filter: `drop-shadow(0 0 12px ${color})`}} />
        {Array.from({length: fans}).map((_, i) => {
          const fx = fans === 2 ? -150 + i * 300 : -200 + i * 200;
          return (
            <g key={i} transform={`translate(${fx} -20) scale(1 0.34)`}>
              <circle r={110} fill="#111316" stroke={INK} strokeWidth={8} />
              {Array.from({length: 7}).map((_, b) => (
                <path key={b} d="M 0 0 Q 50 -30 96 -20 Q 60 10 0 0" fill="#3a3f48" transform={`rotate(${b * (360 / 7) + t * 28})`} />
              ))}
              <circle r={26} fill="#2a2e36" stroke={color} strokeWidth={4} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** CPU (few big cores, one at a time) vs GPU (thousands of small cores, all at once) */
export const CoresCompare: React.FC<{t: number; k: number}> = ({t, k}) => {
  const cpuActive = Math.floor(t / 10) % 4;
  return (
    <g>
      <g transform="translate(520 500)">
        <rect x={-260} y={-260} width={520} height={520} rx={18} fill="#141a22" stroke="#46b8ff" strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-230 + (i % 2) * 240} y={-230 + Math.floor(i / 2) * 240} width={220} height={220} rx={12} fill={i === cpuActive ? '#46b8ff' : '#1f2a38'} stroke={INK} strokeWidth={5} />
        ))}
        <text x={0} y={-300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#9fd4ff" letterSpacing={6}>
          CPU
        </text>
      </g>
      <g transform="translate(1400 500)">
        <rect x={-260} y={-260} width={520} height={520} rx={18} fill="#141a12" stroke={NV} strokeWidth={6} />
        {Array.from({length: 26 * 26}).map((_, i) => {
          const x = i % 26;
          const y = Math.floor(i / 26);
          const lit = k * (0.6 + 0.4 * Math.sin(t * 0.5 + x * 0.3 + y * 0.2));
          return <rect key={i} x={-246 + x * 19} y={-246 + y * 19} width={15} height={15} rx={2} fill={mixColor('#1c2a18', NV, lit)} />;
        })}
        <text x={0} y={-300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={NV} letterSpacing={6}>
          GPU
        </text>
      </g>
    </g>
  );
};

/** a silicon wafer covered in dies, with a sheen rotating over it */
export const Wafer: React.FC<{t: number; cx: number; cy: number; r: number; color?: string}> = ({t, cx, cy, r, color = '#8ad8ff'}) => {
  const n = 14;
  const cell = (r * 2) / n;
  return (
    <g>
      <defs>
        <clipPath id={`wafer${cx}${cy}`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <linearGradient id={`wsheen${cx}`} gradientTransform={`rotate(${t * 2} 0.5 0.5)`}>
          <stop offset="0.3" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.35} />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="#3a4a66" stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#wafer${cx}${cy})`}>
        {Array.from({length: n * n}).map((_, i) => {
          const x = i % n;
          const y = Math.floor(i / n);
          const hue = (x + y) % 3;
          return <rect key={i} x={cx - r + x * cell + 2} y={cy - r + y * cell + 2} width={cell - 4} height={cell - 4} fill={['#5a6aa8', '#6a5aa8', '#4a7aa8'][hue]} stroke={color} strokeOpacity={0.3} strokeWidth={1.5} />;
        })}
        <circle cx={cx} cy={cy} r={r} fill={`url(#wsheen${cx})`} />
      </g>
      <path d={`M ${cx - r * 0.2} ${cy + r * 0.98} L ${cx + r * 0.2} ${cy + r * 0.98}`} stroke="#0c0c10" strokeWidth={8} />
    </g>
  );
};

/** a wooden/metal crate of chips; `label` is short text stencilled on it */
export const Crate: React.FC<{x: number; y: number; s?: number; label?: string; color?: string; lock?: number}> = ({x, y, s = 1, label, color = '#b08a52', lock = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -90 -60 L 90 -60 L 120 -90 L -60 -90 Z" fill={mixColor(color, '#fff', 0.15)} stroke={INK} strokeWidth={5} />
    <path d="M 90 -60 L 120 -90 L 120 50 L 90 80 Z" fill={mixColor(color, '#000', 0.25)} stroke={INK} strokeWidth={5} />
    <rect x={-90} y={-60} width={180} height={140} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M -90 -60 L 90 80 M 90 -60 L -90 80" stroke={mixColor(color, '#000', 0.3)} strokeWidth={8} />
    {label ? (
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#1a1410" letterSpacing={2}>
        {label}
      </text>
    ) : null}
    {lock > 0 ? (
      <g transform={`translate(0 ${10 - (1 - lock) * 60}) scale(${lock})`}>
        <path d="M -26 -10 L -26 -36 A 26 26 0 0 1 26 -36 L 26 -10" fill="none" stroke="#d8dde4" strokeWidth={10} />
        <rect x={-38} y={-12} width={76} height={60} rx={8} fill="#e8b84a" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={14} r={8} fill={INK} />
      </g>
    ) : null}
  </g>
);

/** a long data hall: rows of racks receding, LEDs in the accent colour, cool aisle light */
export const DataHall: React.FC<{t: number; color?: string; fill?: number; rows?: number; build?: number; floor?: string}> = ({t, color = NV, fill = 1, rows = 9, build = 1, floor = '#070c10'}) => {
  const out: React.ReactNode[] = [];
  const vx = 960;
  const vy = 430;
  for (const side of [-1, 1]) {
    for (let i = rows - 1; i >= 0; i--) {
      const k = i / rows;
      const z = 1 / (1 + k * 3.2);
      const shown = build * rows > i;
      if (!shown) continue;
      const x = vx + side * (200 + 1100 * z);
      const w = 300 * z;
      const h = 900 * z;
      const y = vy + 470 * z - h;
      const bx = side < 0 ? x - w : x;
      const drop = clamp(build * rows - i);
      out.push(
        <g key={`${side}-${i}`} transform={`translate(0 ${(1 - easeOut(drop)) * -200 * z})`} opacity={drop}>
          <rect x={bx} y={y} width={w} height={h} fill={mixColor('#0e161c', '#04080a', k)} stroke={INK} strokeWidth={3} />
          {Array.from({length: 18}).map((_, j) => {
            const lit = noise(t * 0.25 + i * 5 + j * 2.7 + side * 9, 3) > -0.2;
            return <rect key={j} x={bx + w * 0.1} y={y + h * (0.05 + j * 0.051)} width={w * 0.8} height={h * 0.022} fill={j % 6 === 0 ? '#ffffff' : color} opacity={(lit ? 0.9 : 0.2) * fill * (1 - k * 0.4)} />;
          })}
        </g>,
      );
    }
  }
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#03070a" />
      <path d={`M -400 1400 L ${vx - 200} ${vy + 60} L ${vx + 200} ${vy + 60} L 2320 1400 Z`} fill={floor} />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={vx - 200 + (i / 11) * 400} y1={vy + 60} x2={-400 + (i / 11) * 2720} y2={1400} stroke={color} strokeOpacity={0.1} strokeWidth={2} />
      ))}
      <rect x={vx - 200} y={vy - 120} width={400} height={180} fill={color} opacity={0.12} />
      {Array.from({length: 7}).map((_, i) => {
        const k = i / 7;
        const y = vy - 140 - 500 * Math.pow(1 - k, 1.8);
        const hw = 160 + 1000 * Math.pow(1 - k, 1.8);
        return <rect key={i} x={vx - hw * 0.3} y={y} width={hw * 0.6} height={6 + 16 * (1 - k)} fill="#dff6ff" opacity={0.3} />;
      })}
      {out}
    </g>
  );
};

/** cleanroom: robot arms and wafers on a line, everyone in white suits */
export const FabLine: React.FC<{t: number; color?: string}> = ({t, color = '#ffd27a'}) => {
  const r = rng(5);
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#1a1810" />
      <rect x={-400} y={-300} width={2720} height={500} fill={mixColor(color, '#1a1810', 0.7)} />
      {Array.from({length: 14}).map((_, i) => (
        <rect key={i} x={-300 + i * 180} y={-300} width={120} height={480} fill={color} opacity={0.18} />
      ))}
      <rect x={-400} y={760} width={2720} height={700} fill="#2a2820" />
      <rect x={-400} y={700} width={2720} height={70} fill="#4a4a40" stroke={INK} strokeWidth={5} />
      {Array.from({length: 9}).map((_, i) => {
        const x = -200 + ((i * 260 + t * 2.2) % 2600);
        return (
          <g key={i} transform={`translate(${x} 690) scale(1 0.32)`}>
            <circle r={90} fill="#4a5a86" stroke={INK} strokeWidth={10} />
            <circle r={90} fill="none" stroke="#bfe6ff" strokeOpacity={0.4} strokeWidth={6} />
          </g>
        );
      })}
      {[260, 960, 1660].map((ax, i) => {
        const sw = Math.sin(t * 0.05 + i * 2) * 0.5;
        return (
          <g key={ax} transform={`translate(${ax} 700)`}>
            <rect x={-60} y={-40} width={120} height={40} fill="#d8dce2" stroke={INK} strokeWidth={5} />
            <g transform={`rotate(${-20 + sw * 30})`}>
              <rect x={-18} y={-260} width={36} height={240} rx={14} fill="#e8ecf0" stroke={INK} strokeWidth={5} />
              <g transform={`translate(0 -250) rotate(${70 + sw * 40})`}>
                <rect x={-14} y={-200} width={28} height={200} rx={12} fill="#e8ecf0" stroke={INK} strokeWidth={5} />
                <rect x={-34} y={-220} width={68} height={26} rx={6} fill="#3a4450" stroke={INK} strokeWidth={4} />
              </g>
            </g>
            <circle r={6} cy={-10} fill={color} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + i)} />
          </g>
        );
      })}
      {Array.from({length: 18}).map((_, i) => (
        <circle key={i} cx={r() * 1920} cy={r() * 600} r={2 + r() * 3} fill="#fff" opacity={0.15 + 0.15 * Math.sin(t * 0.1 + i)} />
      ))}
    </g>
  );
};

/** a neural network: layers of nodes, signals travel left→right */
export const NeuralNet: React.FC<{t: number; x: number; y: number; w: number; h: number; layers?: number[]; color?: string; build?: number}> = ({t, x, y, w, h, layers = [5, 8, 8, 6, 3], color = NV, build = 1}) => {
  const pos = layers.map((n, li) => Array.from({length: n}).map((_, i) => [x + (li / (layers.length - 1)) * w, y + ((i + 0.5) / n) * h] as [number, number]));
  const links: React.ReactNode[] = [];
  for (let li = 0; li < layers.length - 1; li++) {
    const vis = clamp(build * (layers.length - 1) - li);
    if (vis <= 0) continue;
    pos[li].forEach((a, i) =>
      pos[li + 1].forEach((b, j) => {
        const pulse = Math.max(0, Math.sin(t * 0.2 - li * 1.2 + i * 0.7 + j * 0.3));
        links.push(<line key={`${li}-${i}-${j}`} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * vis} y2={a[1] + (b[1] - a[1]) * vis} stroke={color} strokeOpacity={0.08 + 0.4 * pulse * pulse} strokeWidth={2} />);
      }),
    );
  }
  return (
    <g>
      {links}
      {pos.map((col, li) =>
        col.map((p, i) => {
          const on = clamp(build * (layers.length - 1) - li + 1);
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.2 - li * 1.2 + i);
          return <circle key={`${li}-${i}`} cx={p[0]} cy={p[1]} r={16 * on} fill={mixColor('#13202a', color, pulse)} stroke={INK} strokeWidth={4} />;
        }),
      )}
    </g>
  );
};

/** a label stencil above something (sparingly) */
export const Stencil: React.FC<{x: number; y: number; text: string; size?: number; color?: string; k?: number}> = ({x, y, text, size = 40, color = '#ffffff', k = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={size * 0.2} opacity={easeOut(prog(k, 0, 1))}>
    {text}
  </text>
);
