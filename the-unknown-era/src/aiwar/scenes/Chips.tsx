/**
 * CHAPTER 2 — Why AI Chips Matter (1:06 – 2:16). What AI needs; data in, billions of numbers adjusted; the
 * math; CPU vs GPU; from games to AI; tens of thousands of GPUs make a data centre that draws as much power
 * as a small city; engines, fuel, raw material; control the engines; two economies; one company.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeIn, easeInOut, easeOut, mixColor, prog, rng} from '../../ww3doc/lib/math';
import {Cores, Gamer} from '../../aidoc/scenes/Nvidia';
import {MostChips} from '../../aidoc/scenes/Future';
import {Crate, DataHall, GpuCard, GpuDie, NeuralNet} from '../../aidoc/components/Chips';
import {FONT, GOLD, NV, Pill, RED} from '../../aidoc/components/Kit';
import {fAt} from '../lib/time';
import {CN_RED, Gear, Pylon, US_BLUE} from '../components/World';
import {kk} from './shared';

/** AI at the centre; three unknowns orbit it */
const Needs: React.FC<{t: number; d: number}> = ({t, d}) => {
  const icons = ['?', '?', '?'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0b1626 0%, #020306 75%)'}}>
      <svg width={1920} height={1080}>
        <Motes t={t} n={50} color="#46e2ff" opacity={0.3} />
        <AICore t={t} cx={960} cy={560} r={190} open={kk(t, 10, 30)} />
        {icons.map((q, i) => {
          const a = t * 0.012 + (i * Math.PI * 2) / 3;
          const x = 960 + Math.cos(a) * 430;
          const y = 560 + Math.sin(a) * 260;
          const k = kk(t, 20 + i * 8, 34 + i * 8);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <circle r={70} fill="rgba(10,20,34,0.9)" stroke={[GOLD, '#ffd84a', NV][i]} strokeWidth={5} />
              <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#fff">
                {q}
              </text>
            </g>
          );
        })}
        <Pill x={960} y={960} text="WHAT DOES AI NEED?" color="#46e2ff" k={kk(t, 30, 44)} size={38} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** text, images and code stream into a neural network */
const DataRiver: React.FC<{t: number; d: number}> = ({t, d}) => {
  const r = rng(11);
  const items = Array.from({length: 26}).map(() => ({kind: Math.floor(r() * 3), y: 160 + r() * 760, sp: 4 + r() * 5, ph: r() * 2000}));
  return (
    <AbsoluteFill style={{background: '#050a12'}}>
      <svg width={1920} height={1080}>
        {items.map((it, i) => {
          const x = ((t * it.sp + it.ph) % 1500) - 200;
          const toNet = clamp((x - 900) / 300);
          const y = it.y + (540 - it.y) * easeIn(toNet);
          const s = 1 - 0.7 * toNet;
          const col = [GOLD, '#ff8ad0', NV][it.kind];
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - toNet * 0.8}>
              <rect x={-60} y={-44} width={120} height={88} rx={8} fill="#0e1622" stroke={col} strokeWidth={4} />
              {it.kind === 0 ? [0, 1, 2, 3].map((j) => <rect key={j} x={-44} y={-28 + j * 16} width={j === 3 ? 50 : 88} height={7} fill={col} opacity={0.8} />) : null}
              {it.kind === 1 ? <path d="M -44 28 L -10 -10 L 10 10 L 26 -6 L 44 28 Z" fill={col} opacity={0.8} /> : null}
              {it.kind === 2 ? (
                <text x={0} y={12} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={30} fill={col}>
                  {'</>'}
                </text>
              ) : null}
            </g>
          );
        })}
        <NeuralNet t={t} x={1250} y={240} w={560} h={600} color="#46e2ff" build={kk(t, 0, 30)} />
        <Pill x={300} y={110} text="TEXT" color={GOLD} k={kk(t, 6, 16)} size={30} dark />
        <Pill x={480} y={110} text="IMAGES" color="#ff8ad0" k={kk(t, 12, 22)} size={30} dark />
        <Pill x={680} y={110} text="CODE" color={NV} k={kk(t, 18, 28)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** a wall of numbers, every one being nudged, again and again */
const Weights: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cols = 14;
  const rows = 9;
  const z = 1 + 0.25 * easeInOut(t / d);
  return (
    <AbsoluteFill style={{background: '#03060c'}}>
      <svg width={1920} height={1080}>
        <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
          {Array.from({length: rows * cols}).map((_, i) => {
            const cx = 120 + (i % cols) * 130;
            const cy = 150 + Math.floor(i / cols) * 92;
            const v = Math.sin(i * 12.9898 + Math.floor(t / 3) * 0.37) * 0.999;
            const sweep = Math.abs(((t * 9) % 2100) - 200 - cx) < 110;
            return (
              <text key={i} x={cx} y={cy} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={34} fill={sweep ? '#ffffff' : mixColor('#1a4a6a', '#46e2ff', 0.5 + 0.5 * Math.sin(i + t * 0.1))}>
                {(v >= 0 ? '+' : '') + v.toFixed(3)}
              </text>
            );
          })}
        </g>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#wfade)" />
        <defs>
          <radialGradient id="wfade" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0.6" stopColor="#03060c" stopOpacity={0} />
            <stop offset="1" stopColor="#03060c" stopOpacity={1} />
          </radialGradient>
        </defs>
        <Pill x={960} y={980} text="BILLIONS OF NUMBERS · ADJUSTED AGAIN AND AGAIN" color="#46e2ff" k={kk(t, 10, 24)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** math symbols multiply until they fill the screen */
const MathStorm: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.floor(50 + 180 * easeOut(clamp(t / (d * 0.8))));
  const syms = ['×', '+', 'Σ', '∂', '=', '∫', '÷', 'x²', 'Wx+b', '·', '√', 'π'];
  const r = rng(3);
  return (
    <AbsoluteFill style={{background: '#020409'}}>
      <svg width={1920} height={1080}>
        {Array.from({length: 230}).map((_, i) => {
          const x = r() * 1920;
          const y = r() * 1080;
          const s = 24 + r() * 60;
          const sy = syms[Math.floor(r() * syms.length)];
          if (i >= n) return null;
          const k = clamp((n - i) / 6);
          return (
            <text key={i} x={x} y={y + Math.sin(t * 0.05 + i) * 8} fontFamily={FONT} fontWeight={800} fontSize={s} fill={i % 5 === 0 ? GOLD : '#8ac8ff'} opacity={0.75 * k}>
              {sy}
            </text>
          );
        })}
        <Glow x={960} y={540} r={500} color="#46e2ff" opacity={0.06 + 0.1 * (t / d)} />
      </svg>
    </AbsoluteFill>
  );
};

/** a GPU die: thousands of small cores light in parallel waves */
const Parallel: React.FC<{t: number; d: number}> = ({t, d}) => {
  const z = 1.6 - 0.6 * easeOut(t / d);
  return (
    <AbsoluteFill style={{background: '#010402'}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <svg width={1920} height={1080}>
          <GpuDie t={t} cx={960} cy={540} s={760} wave="parallel" cols={40} />
        </svg>
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={110} text="THOUSANDS OF CORES · IN PARALLEL" color={NV} k={kk(t, 20, 34)} size={34} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** a gaming card's glow turns into a neural network */
const GameToAI: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, y: 40}), t, 0.3, 0, 41);
  const k = kk(t, 16, 50);
  return (
    <Stage cam={cam} background="#020503">
      <SvgLayer depth={0.6}>
        <NeuralNet t={t} x={420} y={70} w={1080} h={430} color={NV} build={k} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Glow x={960} y={760} r={420} color={NV} opacity={0.2} />
        <GpuCard t={t} x={960} y={760} s={1.25} glow={1} />
        <Pill x={960} y={1010} text="FROM VIDEO GAMES → AI" color={NV} k={kk(t, 30, 44)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

const ORDER = Array.from({length: 120}, (_, i) => i).sort((a, b) => Math.hypot((a % 12) - 5.5, Math.floor(a / 12) - 4.5) - Math.hypot((b % 12) - 5.5, Math.floor(b / 12) - 4.5));

/** one GPU becomes a rack, then rows of racks */
const Multiply: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.floor(1 + 120 * easeIn(clamp(t / (d * 0.9))));
  const z = 2.4 - 1.6 * easeInOut(clamp(t / d));
  return (
    <AbsoluteFill style={{background: '#020503'}}>
      <svg width={1920} height={1080}>
        <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
          {ORDER.slice(0, Math.min(n, 120)).map((i) => {
            const col = i % 12;
            const row = Math.floor(i / 12);
            const x = 960 + (col - 5.5) * 150;
            const y = 540 + (row - 4.5) * 96;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(0.34)`}>
                <rect x={-200} y={-110} width={400} height={220} rx={16} fill="#11161c" stroke={INK} strokeWidth={8} />
                <rect x={-180} y={-90} width={360} height={30} fill={NV} opacity={0.6 + 0.4 * Math.sin(t * 0.3 + i)} />
                <circle cx={-90} cy={20} r={60} fill="#1e252e" stroke="#3a4250" strokeWidth={6} />
                <circle cx={90} cy={20} r={60} fill="#1e252e" stroke="#3a4250" strokeWidth={6} />
              </g>
            );
          })}
        </g>
        <text x={1820} y={1000} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff" opacity={kk(t, 30, 50)}>
          × TENS OF THOUSANDS
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** fly down the aisle of an AI data hall */
const HallFly: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#03070a'}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.5 * easeIn(t / d)})`, transformOrigin: '50% 42%'}}>
      <svg width={1920} height={1080}>
        <DataHall t={t} color={NV} rows={10} />
      </svg>
    </AbsoluteFill>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Pill x={960} y={980} text="AI DATA CENTER" color={NV} k={kk(t, 8, 20)} size={34} dark />
    </svg>
  </AbsoluteFill>
);

/** a data centre beside a small city, both fed by the same size of power line */
const CityCompare: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.08}, {z: 1.0});
  const eq = kk(t, 20, 36);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#070b16" />
        <rect x={-400} y={820} width={2720} height={600} fill="#0c1018" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(470 820)">
          <rect x={-330} y={-260} width={660} height={260} fill="#1a2028" stroke={INK} strokeWidth={6} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={-300 + i * 105} y={-230} width={80} height={200} fill="#0c1216" stroke="#2a3446" strokeWidth={3} />
          ))}
          {Array.from({length: 6}).map((_, i) =>
            Array.from({length: 10}).map((__, j) => <rect key={`${i}${j}`} x={-290 + i * 105} y={-220 + j * 19} width={60} height={6} fill={NV} opacity={0.3 + 0.6 * (Math.sin(t * 0.3 + i * 3 + j) > 0 ? 1 : 0)} />),
          )}
          {[-240, -80, 80, 240].map((x) => (
            <g key={x}>
              <rect x={x - 40} y={-300} width={80} height={40} fill="#3a4250" stroke={INK} strokeWidth={4} />
              <circle cx={x} cy={-280} r={14} fill="#1a2028" stroke="#6a7484" strokeWidth={3} transform={`rotate(${t * 12} ${x} -280)`} />
            </g>
          ))}
          <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={NV} letterSpacing={3}>
            ONE AI DATA CENTER
          </text>
        </g>
        <g transform="translate(1450 820)">
          {Array.from({length: 14}).map((_, i) => {
            const h = 80 + ((i * 53) % 160);
            const x = -380 + i * 56;
            return (
              <g key={i}>
                <rect x={x} y={-h} width={50} height={h} fill="#1e2636" stroke={INK} strokeWidth={4} />
                {Array.from({length: Math.floor(h / 30)}).map((__, j) => (
                  <rect key={j} x={x + 10} y={-h + 12 + j * 30} width={30} height={10} fill="#ffd98a" opacity={0.4 + 0.5 * (Math.sin(t * 0.07 + i + j * 2) > -0.2 ? 1 : 0)} />
                ))}
              </g>
            );
          })}
          <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#ffd98a" letterSpacing={3}>
            A SMALL CITY
          </text>
        </g>
        <Pylon x={960} y={820} s={0.9} />
        <g opacity={eq} transform={`translate(960 330) scale(${0.6 + 0.4 * eq})`}>
          <circle r={70} fill="#0a0e16" stroke="#ffd84a" strokeWidth={6} />
          <text y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={86} fill="#ffd84a">
            ≈
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** engines, fuel, raw material: three panels light on the beat */
const Triad: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => {
  const items = [
    {label: 'CHIPS', sub: 'THE ENGINES', c: NV},
    {label: 'ELECTRICITY', sub: 'THE FUEL', c: '#ffd84a'},
    {label: 'DATA', sub: 'THE RAW MATERIAL', c: '#46e2ff'},
  ];
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      <svg width={1920} height={1080}>
        {items.map((it, i) => {
          const k = kk(t, at[i] - 4, at[i] + 10);
          const x = 330 + i * 630;
          return (
            <g key={i} transform={`translate(${x} 520) scale(${0.85 + 0.15 * k})`} opacity={0.25 + 0.75 * k}>
              <rect x={-270} y={-330} width={540} height={660} rx={30} fill="#0a0f16" stroke={it.c} strokeWidth={6} strokeOpacity={0.3 + 0.7 * k} />
              <Glow x={0} y={-60} r={220} color={it.c} opacity={0.2 * k} />
              {i === 0 ? <Gear t={t * k} x={0} y={-60} r={130} color="#2a3a2a" /> : null}
              {i === 0 ? <GpuDie t={t} cx={0} cy={-60} s={120} on={k} /> : null}
              {i === 1 ? <path d="M 30 -230 L -90 -40 L -10 -40 L -40 120 L 100 -90 L 20 -90 L 60 -230 Z" fill="#ffd84a" stroke={INK} strokeWidth={8} opacity={0.4 + 0.6 * k} /> : null}
              {i === 2
                ? Array.from({length: 24}).map((_, j) => (
                    <text key={j} x={-150 + (j % 6) * 60} y={-180 + Math.floor(j / 6) * 70 + ((t * 2 + j * 17) % 70)} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#46e2ff" opacity={0.4 + 0.6 * k * (j % 3 ? 0.6 : 1)}>
                      {(j * 7) % 2 ? '1' : '0'}
                    </text>
                  ))
                : null}
              <text y={200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff" letterSpacing={3}>
                {it.label}
              </text>
              <text y={262} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={it.c} letterSpacing={4}>
                {it.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** a gate drops across the chip conveyor: the rival's line slows */
const ControlFlow: React.FC<{t: number; d: number}> = ({t, d}) => {
  const gate = easeOut(prog(t, 20, 34));
  const tt = t < 20 ? t : 20 + 14 * (1 - Math.exp(-(t - 20) / 7));
  const pos = (i: number) => ((tt * 6 + i * 260) % 2200);
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        <rect x={0} y={640} width={1920} height={50} fill="#2a323e" stroke={INK} strokeWidth={5} />
        {Array.from({length: 30}).map((_, i) => (
          <circle key={i} cx={((i * 70 - tt * 6) % 2100 + 2100) % 2100 - 100} cy={665} r={10} fill="#4a5462" />
        ))}
        {Array.from({length: 8}).map((_, i) => {
          const x = pos(i) - 200;
          return x > 1300 ? null : <Crate key={i} x={x} y={570} s={0.5} label="CHIPS" />;
        })}
        <g transform={`translate(1000 ${-200 + 760 * gate})`}>
          <rect x={-20} y={-400} width={40} height={400} fill="#3a4250" stroke={INK} strokeWidth={6} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={-20} y={-400 + i * 66} width={40} height={30} fill={i % 2 ? RED : '#f2efe8'} />
          ))}
        </g>
        <g transform="translate(1560 470)">
          <rect x={-230} y={-280} width={460} height={420} rx={20} fill="#140c0c" stroke={CN_RED} strokeWidth={5} />
          <text y={-210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={3}>
            RIVAL'S AI
          </text>
          <path d="M -150 60 A 150 150 0 0 1 150 60" fill="none" stroke="#2a3446" strokeWidth={26} />
          <path d={`M -150 60 A 150 150 0 0 1 ${150 * Math.cos(Math.PI - Math.PI * (0.85 - 0.6 * gate))} ${60 - 150 * Math.sin(Math.PI * (0.85 - 0.6 * gate))}`} fill="none" stroke={mixColor(NV, RED, gate)} strokeWidth={26} />
          <line x1={0} y1={60} x2={120 * Math.cos(Math.PI - Math.PI * (0.85 - 0.6 * gate))} y2={60 - 120 * Math.sin(Math.PI * (0.85 - 0.6 * gate))} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <text y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={gate > 0.5 ? RED : NV} letterSpacing={3}>
            {gate > 0.5 ? 'SLOWED' : 'FULL SPEED'}
          </text>
        </g>
        <Pill x={500} y={300} text="CONTROL THE ENGINES" color={GOLD} k={kk(t, 4, 16)} size={36} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** the world's two largest economies light up on the map */
const TwoEconomies: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#020a14'}}>
    <WorldMap t={t} style="night" center={[-175, 32]} zoom={1.55 + 0.15 * (t / d)} regions={[{name: 'United States of America', color: US_BLUE, a: 0.75 * kk(t, 4, 24)}, {name: 'China', color: CN_RED, a: 0.75 * kk(t, 14, 34)}]} cityLights={0.6} borders={0.5} detail="110m" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Pill x={1450} y={360} text="#1 ECONOMY · U.S." color={US_BLUE} k={kk(t, 24, 38)} size={32} dark />
      <Pill x={520} y={330} text="#2 ECONOMY · CHINA" color={CN_RED} k={kk(t, 34, 48)} size={32} dark />
    </svg>
  </AbsoluteFill>
);

export const chipsShots = (): Shot[] => {
  const c8 = fAt('c8');
  return [
    {at: fAt('c1') - 32, tr: 'dip', amb: 'ai', hits: [[0, 'whoosh'], [20, 'riser']], render: (t, d) => <Needs t={t} d={d} />},
    {at: fAt('c2'), tr: 'whip', amb: 'circuit', render: (t, d) => <DataRiver t={t} d={d} />},
    {at: fAt('c2', 'adjusting'), tr: 'zoom', amb: 'ai', hits: [[0, 'glitch']], render: (t, d) => <Weights t={t} d={d} />},
    {at: fAt('c3'), tr: 'cut', amb: 'ai', hits: [[0, 'riser']], render: (t, d) => <MathStorm t={t} d={d} />},
    {at: fAt('c4'), tr: 'flash', amb: 'hum', hits: [[0, 'impact']], render: (t, d) => <Cores t={t} d={d} />},
    {at: fAt('c5', 'thousands'), tr: 'zoom', amb: 'ai', render: (t, d) => <Parallel t={t} d={d} />},
    {at: fAt('c6'), tr: 'whip', amb: 'arcade', render: (t, d) => <Gamer t={t} d={d} />},
    {at: fAt('c6', 'turned'), tr: 'glitch', amb: 'ai', hits: [[16, 'riser']], render: (t, d) => <GameToAI t={t} d={d} />},
    {at: fAt('c7'), tr: 'zoom', amb: 'hum', render: (t, d) => <Multiply t={t} d={d} />},
    {at: fAt('c7', 'data'), tr: 'whip', amb: 'servers', hits: [[0, 'whoosh']], render: (t, d) => <HallFly t={t} d={d} />},
    {at: fAt('c7', 'electricity') - 8, tr: 'cut', amb: 'city', hits: [[28, 'ping']], render: (t, d) => <CityCompare t={t} d={d} />},
    {at: c8 - 4, tr: 'dip', amb: 'hum', hits: [[4, 'thud'], [fAt('c8', 'electricity') - c8 + 4, 'thud'], [fAt('c8', 'data') - c8 + 4, 'thud']], render: (t, d) => <Triad t={t} d={d} at={[8, fAt('c8', 'electricity') - c8 + 4, fAt('c8', 'data') - c8 + 4]} />},
    {at: fAt('c9'), tr: 'whipL', amb: 'industrial', hits: [[30, 'clamp']], render: (t, d) => <ControlFlow t={t} d={d} />},
    {at: fAt('c10'), tr: 'zoom', amb: 'map', render: (t, d) => <TwoEconomies t={t} d={d} />},
    {at: fAt('c11'), tr: 'whip', amb: 'hum', render: (t, d) => <MostChips t={t} d={d} />},
  ];
};

