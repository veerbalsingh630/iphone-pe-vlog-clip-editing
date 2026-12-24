/**
 * CHAPTER 4 — China's Technological Ambition (3:30 – 5:15). Made in China 2025 (2015); the 2017 AI plan and
 * its 2030 goal; data, engineers, tech giants; DeepSeek R1 (Jan 2025), its cost claim (a claim), Nvidia's
 * one-day loss; Huawei: blacklisted (2019), the 2023 phone, Ascend chips made by SMIC; DeepSeek's Dec 2026
 * statement; the gap that remains.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Rays} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {clamp, easeInOut, easeOut, mixColor, noise, prog} from '../../ww3doc/lib/math';
import {CostClaim, Crash, NewModel} from '../../aidoc/scenes/China';
import {DataHall, GpuDie} from '../../aidoc/components/Chips';
import {Doc, FONT, GOLD, NV, Pill, RED} from '../../aidoc/components/Kit';
import {fAt} from '../lib/time';
import {BarPair, CN_RED, GreatHall, Phone, TW_GOLD, US_BLUE} from '../components/World';
import {CN_ENGINEER, Lead_, P, kk} from './shared';
import {ChinaSide} from './Intro';

/** Beijing at dawn: a government hall, towers, a red sun */
const BeijingDawn: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.12, y: 40}, {z: 1.0, y: 0});
  const sun = easeOut(prog(t, 0, d));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <defs>
          <linearGradient id="bjSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a1626" />
            <stop offset="0.6" stopColor="#a8483a" />
            <stop offset="1" stopColor="#f0a060" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#bjSky)" />
        <circle cx={1400} cy={760 - 220 * sun} r={130} fill="#ffd8a0" />
        <circle cx={1400} cy={760 - 220 * sun} r={260} fill="#ffb070" opacity={0.25} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        {Array.from({length: 20}).map((_, i) => {
          const h = 260 + ((i * 97) % 330);
          return <rect key={i} x={-300 + i * 130} y={800 - h} width={110} height={h} fill="#3a1e26" stroke={INK} strokeWidth={3} opacity={0.9} />;
        })}
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <GreatHall t={t} x={960} y={900} s={0.9} lit={0.3} />
        <rect x={-400} y={900} width={2720} height={500} fill="#2a1418" />
      </SvgLayer>
    </Stage>
  );
};

/** the 2015 industrial plan, a document that opens onto factories */
const PlanDoc: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#1a0c0c'}}>
    <svg width={1920} height={1080}>
      <Glow x={960} y={540} r={600} color={CN_RED} opacity={0.15} />
      <Doc x={680} y={150 + 20 * (1 - kk(t, 0, 20))} w={560} h={760} t={t} title="MADE IN CHINA 2025" sub="STATE INDUSTRIAL PLAN · 2015" lines={11} write={kk(t, 6, 60)} seal />
      {['ROBOTICS', 'CHIPS', 'AEROSPACE', 'NEW ENERGY CARS'].map((s, i) => (
        <Pill key={s} x={i < 2 ? 380 : 1540} y={360 + (i % 2) * 220} text={s} color={GOLD} k={kk(t, 30 + i * 8, 44 + i * 8)} size={30} dark />
      ))}
    </svg>
  </AbsoluteFill>
);

/** a timeline: 2017 plan → the 2030 goal */
const Goal2030: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 10, d - 20));
  const years = [2017, 2020, 2025, 2030];
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        <line x1={260} y1={560} x2={1660} y2={560} stroke="#2a3446" strokeWidth={10} strokeLinecap="round" />
        <line x1={260} y1={560} x2={260 + 1400 * p} y2={560} stroke={CN_RED} strokeWidth={10} strokeLinecap="round" />
        {years.map((y, i) => {
          const x = 260 + (1400 * i) / 3;
          const k = kk(t, 10 + (d - 30) * (i / 3), 22 + (d - 30) * (i / 3));
          return (
            <g key={y}>
              <circle cx={x} cy={560} r={20 + 8 * k} fill={k > 0.5 ? CN_RED : '#2a3446'} stroke={INK} strokeWidth={5} />
              <text x={x} y={640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#fff" opacity={0.4 + 0.6 * k}>
                {y}
              </text>
            </g>
          );
        })}
        <Pill x={260} y={460} text="AI DEVELOPMENT PLAN" color={CN_RED} k={kk(t, 6, 18)} size={28} dark />
        <g transform={`translate(1660 ${380 - 10 * Math.sin(t * 0.1)})`} opacity={kk(t, d - 30, d - 14)}>
          <line x1={0} y1={180} x2={0} y2={-20} stroke="#c8ccd4" strokeWidth={6} />
          <path d={`M 0 -20 q 60 ${10 * Math.sin(t * 0.2)} 120 0 l 0 70 q -60 ${10 * Math.sin(t * 0.2 + 1)} -120 0 Z`} fill={CN_RED} stroke={INK} strokeWidth={4} />
        </g>
        <text x={1500} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={GOLD} opacity={kk(t, d - 24, d - 10)} letterSpacing={2}>
          GOAL: WORLD'S LEADING AI CENTER
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** data, engineers, tech giants — the camera slides across three scenes */
const Assets: React.FC<{t: number; d: number; m: number[]}> = ({t, d, m}) => {
  const seg = t < m[1] ? 0 : t < m[2] ? 1 : 2;
  const from = [0, m[1], m[2]][seg];
  const x = -1920 * (seg - 1 + easeInOut(clamp((t - from) / 14))) - (seg === 0 ? -1920 : 0);
  const pan = seg === 0 ? 0 : x;
  const giants = ['ALIBABA', 'TENCENT', 'BAIDU', 'BYTEDANCE'];
  return (
    <AbsoluteFill style={{background: '#0a0810', overflow: 'hidden'}}>
      <svg width={1920 * 3} height={1080} style={{position: 'absolute', left: pan}}>
        {/* data: a city of glowing phones */}
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#0c0a18" />
          {Array.from({length: 60}).map((_, i) => {
            const px = 80 + (i % 12) * 150;
            const py = 160 + Math.floor(i / 12) * 160;
            return (
              <g key={i} transform={`translate(${px} ${py})`}>
                <rect x={-30} y={-55} width={60} height={110} rx={10} fill="#14161c" stroke={INK} strokeWidth={3} />
                <rect x={-24} y={-47} width={48} height={94} rx={6} fill={mixColor('#1a2a4a', '#46e2ff', 0.3 + 0.4 * (noise(t * 0.05 + i, 2) + 0.5))} />
                <line x1={0} y1={-60} x2={0} y2={-60 - 30 * (0.5 + 0.5 * Math.sin(t * 0.2 + i))} stroke="#46e2ff" strokeWidth={3} opacity={0.6} />
              </g>
            );
          })}
          <text x={960} y={1010} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#46e2ff" letterSpacing={6}>
            VAST AMOUNTS OF DATA
          </text>
        </g>
        {/* engineers at rows of desks */}
        <g transform="translate(1920 0)">
          <rect x={0} y={0} width={1920} height={1080} fill="#10141c" />
          {[0, 1, 2].map((row) =>
            Array.from({length: 6}).map((_, i) => {
              const sx = 200 + i * 300 + row * 40;
              const sy = 520 + row * 190;
              const s = 220 + row * 40;
              return (
                <g key={`${row}-${i}`}>
                  <rect x={sx - 90} y={sy - s * 0.62} width={180} height={110} rx={8} fill="#1a2230" stroke={INK} strokeWidth={3} />
                  <rect x={sx - 80} y={sy - s * 0.62 + 10} width={160} height={86} fill={mixColor('#1e3a5a', '#46e2ff', 0.3 + 0.2 * Math.sin(t * 0.1 + i + row))} />
                  <Lead_ id={`eng${row}${i}`} pose={P.typing(t + i * 9, i + row, 0.5)} outfit={CN_ENGINEER[(i + row) % 4]} x={sx} y={sy + 40} s={s} t={t} facing={-1} shadow={0.15} />
                  <rect x={sx - 140} y={sy - s * 0.18} width={280} height={24} fill="#3a3028" stroke={INK} strokeWidth={3} />
                </g>
              );
            }),
          )}
          <text x={960} y={1050} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={GOLD} letterSpacing={6}>
            MILLIONS OF ENGINEERS
          </text>
        </g>
        {/* tech giants */}
        <g transform="translate(3840 0)">
          <rect x={0} y={0} width={1920} height={1080} fill="#140a10" />
          {giants.map((g, i) => {
            const x = 330 + i * 420;
            const h = 560 + (i % 2) * 90;
            const k = kk(t, m[2] + 6 + i * 7, m[2] + 20 + i * 7);
            return (
              <g key={g} transform={`translate(${x} 900)`} opacity={0.3 + 0.7 * k}>
                <rect x={-140} y={-h} width={280} height={h} fill="#22121a" stroke={INK} strokeWidth={6} />
                {Array.from({length: 12}).map((__, j) => (
                  <rect key={j} x={-110} y={-h + 40 + j * 42} width={220} height={16} fill={CN_RED} opacity={0.25 + 0.5 * k * (Math.sin(t * 0.1 + i + j) > -0.3 ? 1 : 0.3)} />
                ))}
                <rect x={-150} y={-h - 70} width={300} height={60} rx={10} fill="#0a0608" stroke={CN_RED} strokeWidth={4} />
                <text y={-h - 28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#fff" letterSpacing={2}>
                  {g}
                </text>
              </g>
            );
          })}
          <rect x={0} y={900} width={1920} height={180} fill="#0c0608" />
          <text x={960} y={1010} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={CN_RED} letterSpacing={6}>
            TECH GIANTS
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Silicon Valley at night: a seismograph needle jumps */
const ValleyShock: React.FC<{t: number; d: number}> = ({t, d}) => {
  const hit = 30;
  const shake = t > hit ? Math.exp(-(t - hit) / 14) : 0;
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.06}), t, 0.3, shake * 1.2, 51);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#060a14" />
        <path d="M -400 700 Q 300 560 800 660 T 2320 620 L 2320 1400 L -400 1400 Z" fill="#0c1220" />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        {[300, 700, 1100, 1500].map((x, i) => (
          <g key={x}>
            <rect x={x - 150} y={560 - (i % 2) * 60} width={300} height={260 + (i % 2) * 60} rx={20} fill="#14202e" stroke={INK} strokeWidth={5} />
            {Array.from({length: 4}).map((__, j) => (
              <rect key={j} x={x - 120} y={590 - (i % 2) * 60 + j * 56} width={240} height={26} fill={US_BLUE} opacity={0.3 + 0.4 * (Math.sin(t * 0.1 + i + j) > 0 ? 1 : 0)} />
            ))}
          </g>
        ))}
        <rect x={-400} y={880} width={2720} height={600} fill="#0a0e18" />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <rect x={560} y={140} width={800} height={200} rx={14} fill="rgba(6,10,18,0.85)" stroke="#3a4a5a" strokeWidth={4} />
        <polyline
          points={Array.from({length: 80})
            .map((_, i) => {
              const tt = t - (80 - i) * 0.6;
              const a = tt > hit ? Math.exp(-(tt - hit) / 10) * 80 : 4;
              return `${580 + i * 9.6},${240 + Math.sin(tt * 2.1 + i) * a}`;
            })
            .join(' ')}
          fill="none"
          stroke={RED}
          strokeWidth={4}
        />
        <Pill x={960} y={400} text="SILICON VALLEY" color={US_BLUE} k={kk(t, 4, 16)} size={30} dark />
      </svg>
    </Stage>
  );
};

/** a Chinese model's test scores land near the top American systems */
const Benchmarks: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#08060a'}}>
    <svg width={1920} height={1080}>
      <text x={960} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#c8b8c0" letterSpacing={8}>
        SEVERAL TESTS · JAN 2025
      </text>
      <text x={1840} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#7a8494" letterSpacing={2}>
        ILLUSTRATIVE · BASED ON PUBLISHED BENCHMARK RESULTS
      </text>
      {['MATH', 'CODING', 'REASONING'].map((cat, i) => {
        const x = 420 + i * 540;
        const k = kk(t, 8 + i * 8, 40 + i * 8);
        return (
          <g key={cat}>
            <rect x={x - 130} y={720 - 430 * k * 0.94} width={110} height={430 * k * 0.94} fill="#5a7ab0" stroke={INK} strokeWidth={4} />
            <rect x={x + 20} y={720 - 430 * k * (0.9 + 0.04 * Math.sin(i * 2.3))} width={110} height={430 * k * (0.9 + 0.04 * Math.sin(i * 2.3))} fill={RED} stroke={INK} strokeWidth={4} />
            <line x1={x - 200} y1={720} x2={x + 200} y2={720} stroke="#3a2a30" strokeWidth={6} />
            <text x={x} y={780} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#fff" letterSpacing={3}>
              {cat}
            </text>
          </g>
        );
      })}
      <rect x={700} y={830} width={30} height={30} fill="#5a7ab0" />
      <text x={745} y={856} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#c8ccd4">
        TOP U.S. MODEL
      </text>
      <rect x={1100} y={830} width={30} height={30} fill={RED} />
      <text x={1145} y={856} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#c8ccd4">
        DEEPSEEK R1
      </text>
    </svg>
  </AbsoluteFill>
);

/** Huawei: a red chip rises out of the dark */
const HuaweiRise: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rise = easeOut(prog(t, 0, d * 0.8));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2a0a0c 0%, #050203 70%)'}}>
      <svg width={1920} height={1080}>
        <Rays t={t} x={960} y={1200} color={CN_RED} opacity={0.2} n={9} spread={50} angle={270} len={1500} />
        <Motes t={t} n={50} color="#ff8a6a" opacity={0.35} />
        <g transform={`translate(0 ${260 * (1 - rise)})`}>
          <GpuDie t={t} cx={960} cy={520} s={460} color={CN_RED} on={kk(t, 6, 30)} />
        </g>
        <Pill x={960} y={930} text="HUAWEI" color={CN_RED} k={kk(t, 14, 28)} size={44} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** 2019: the blacklist */
export const Blacklist: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#14100c'}}>
    <svg width={1920} height={1080}>
      <g transform={`translate(960 540) scale(${1 + 0.06 * (t / d)}) translate(-960 -540)`}>
        <Doc x={700} y={130} w={520} h={760} t={t} title="ENTITY LIST" sub="U.S. COMMERCE DEPARTMENT · 2019" lines={12} stamp="ADDED: HUAWEI" stampAt={26} stampColor={RED} rot={-2} />
      </g>
    </svg>
  </AbsoluteFill>
);

/** 2023: a phone, x-rayed — an advanced chip made in China */
const PhoneReveal: React.FC<{t: number; d: number}> = ({t, d}) => {
  const x = kk(t, d * 0.35, d * 0.55);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #1a1014 0%, #040304 70%)'}}>
      <svg width={1920} height={1080}>
        <Glow x={960} y={540} r={500} color={CN_RED} opacity={0.15 * x} />
        <g transform={`translate(960 540) rotate(${-8 + 8 * kk(t, 0, 30)}) scale(${0.85 + 0.1 * kk(t, 0, 30)}) translate(-960 -540)`}>
          <Phone t={t} x={960} y={540} s={1.15} xray={x} label="7nm-CLASS" />
        </g>
        <Pill x={1460} y={380} text="ADVANCED CHIP" color={CN_RED} k={kk(t, d * 0.55, d * 0.55 + 12)} size={30} dark />
        <Pill x={1460} y={470} text="MADE IN CHINA (SMIC)" color={GOLD} k={kk(t, d * 0.6, d * 0.6 + 12)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** Ascend chips feed a growing red data hall */
const AscendHall: React.FC<{t: number; d: number; hall: number}> = ({t, d, hall}) => {
  const h = kk(t, hall - 6, hall + 14);
  return (
    <AbsoluteFill style={{background: '#050203'}}>
      <svg width={1920} height={1080} style={{opacity: h}}>
        <DataHall t={t} color={CN_RED} build={clamp((t - hall) / 40)} />
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: 1 - h}}>
        <GpuDie t={t} cx={960} cy={500} s={520} color={CN_RED} />
        <text x={960} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff" letterSpacing={10}>
          ASCEND
        </text>
      </svg>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={1520} y={160} text="MADE BY SMIC" color={GOLD} k={kk(t, 30, 44)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** two chip streams (Nvidia green, Huawei red) feed one model */
const TwoChips: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06060a'}}>
    <svg width={1920} height={1080}>
      {[0, 1].map((side) => {
        const c = side ? CN_RED : NV;
        const x0 = side ? 1620 : 300;
        return (
          <g key={side}>
            {Array.from({length: 4}).map((_, j) => (
              <GpuDie key={j} t={t} cx={x0} cy={250 + j * 160} s={130} color={c} cols={8} />
            ))}
            {Array.from({length: 6}).map((_, j) => {
              const u = ((t * 0.02 + j / 6) % 1);
              const x = x0 + (960 - x0) * u;
              const y = 250 + (j % 4) * 160 + (540 - 250 - (j % 4) * 160) * u;
              return <circle key={j} cx={x} cy={y} r={10} fill={c} opacity={1 - u * 0.5} />;
            })}
            <text x={x0} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={c} letterSpacing={3}>
              {side ? 'HUAWEI CHIPS' : 'NVIDIA CHIPS'}
            </text>
          </g>
        );
      })}
      <AICore t={t} cx={960} cy={540} r={200} color="#ff8a7a" open={kk(t, 6, 24)} id="ds2" />
      <Pill x={960} y={830} text="DEEPSEEK · COMPANY STATEMENT" color={GOLD} k={kk(t, 20, 34)} size={30} dark />
    </svg>
  </AbsoluteFill>
);

/** the gap: Huawei's best still trails Nvidia's best */
const Gap: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06080c'}}>
    <svg width={1920} height={1080}>
      <text x={960} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#c8ccd4" letterSpacing={8}>
        TOP AI CHIP PERFORMANCE
      </text>
      <BarPair
        x={360}
        y={400}
        w={1200}
        k={kk(t, 6, 50)}
        rows={[
          {label: "NVIDIA'S BEST", v: 1, color: NV},
          {label: "HUAWEI'S BEST", v: 0.62, color: CN_RED, note: 'STILL TRAILS'},
        ]}
      />
      <text x={960} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#7a8494" letterSpacing={3}>
        ILLUSTRATIVE · BASED ON INDEPENDENT ANALYSTS' ASSESSMENTS
      </text>
    </svg>
  </AbsoluteFill>
);

/** the missing machine: an empty bay where an EUV scanner would stand */
const NoEUV: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.1, x: 40}, {z: 1.0, x: -20});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a1012" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-300 + i * 220} y={-300} width={140} height={500} fill="#ff8a5a" opacity={0.08} />
        ))}
        <rect x={-400} y={760} width={2720} height={700} fill="#24161a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={560} y={330} width={800} height={430} rx={20} fill="none" stroke="#c8ccd4" strokeWidth={6} strokeDasharray="26 18" opacity={0.7} />
        <text x={960} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#c8ccd4" opacity={0.85} letterSpacing={4}>
          EUV MACHINE
        </text>
        <text x={960} y={630} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={GOLD} opacity={kk(t, 20, 36)} letterSpacing={3}>
          NOT FOR SALE TO CHINA
        </text>
        {[180, 1740].map((x, i) => (
          <g key={x}>
            <rect x={x - 130} y={400} width={260} height={360} rx={14} fill="#d8dce2" stroke={INK} strokeWidth={6} />
            <rect x={x - 100} y={440} width={200} height={60} fill="#2a3446" />
            <circle cx={x} cy={600} r={40} fill="#8a949e" stroke={INK} strokeWidth={4} transform={`rotate(${t * (i ? 3 : -3)} ${x} 600)`} />
          </g>
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** the journey of a chip: design → machines → factory */
const Journey: React.FC<{t: number; d: number}> = ({t, d}) => {
  const nodes = [
    {x: 360, label: 'DESIGN', sub: 'U.S.', c: US_BLUE},
    {x: 960, label: 'MACHINES', sub: 'NETHERLANDS', c: '#ff9a3a'},
    {x: 1560, label: 'FACTORY', sub: 'TAIWAN', c: TW_GOLD},
  ];
  const p = easeInOut(prog(t, 6, d - 6));
  const cx = 360 + 1200 * p;
  return (
    <AbsoluteFill style={{background: '#04060c'}}>
      <svg width={1920} height={1080}>
        <line x1={360} y1={540} x2={1560} y2={540} stroke="#2a3446" strokeWidth={8} strokeDasharray="20 16" />
        <line x1={360} y1={540} x2={cx} y2={540} stroke={GOLD} strokeWidth={8} />
        {nodes.map((n, i) => {
          const k = kk(t, 4 + i * 10, 18 + i * 10);
          return (
            <g key={n.label} transform={`translate(${n.x} 540) scale(${0.7 + 0.3 * k})`} opacity={0.3 + 0.7 * k}>
              <circle r={110} fill="#0a0e16" stroke={n.c} strokeWidth={8} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={2}>
                {n.label}
              </text>
              <text y={180} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={n.c} letterSpacing={4}>
                {n.sub}
              </text>
            </g>
          );
        })}
        <g transform={`translate(${cx} ${430 - 10 * Math.sin(t * 0.2)})`}>
          <rect x={-34} y={-34} width={68} height={68} rx={6} fill="#141a14" stroke={GOLD} strokeWidth={5} />
          <Glow x={0} y={0} r={60} color={GOLD} opacity={0.4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const chinaShots = (): Shot[] => {
  const h4 = fAt('h4');
  const h11 = fAt('h11');
  return [
    {at: fAt('h1') - 32, tr: 'dip', amb: 'city', hits: [[0, 'whoosh'], [30, 'riser']], render: (t, d) => <BeijingDawn t={t} d={d} />},
    {at: fAt('h2'), tr: 'whip', amb: 'tension', render: (t, d) => <PlanDoc t={t} d={d} />},
    {at: fAt('h2', 'plan'), tr: 'cut', amb: 'factory', render: (t, d) => <ChinaSide t={t} d={d} />},
    {at: fAt('h3'), tr: 'zoom', amb: 'clock', hits: [[10, 'ping'], [200, 'impact']], render: (t, d) => <Goal2030 t={t} d={d} />},
    {at: h4, tr: 'whipL', amb: 'office', hits: [[fAt('h4', 'millions') - h4, 'whoosh'], [fAt('h4', 'tech') - h4, 'whoosh']], render: (t, d) => <Assets t={t} d={d} m={[0, fAt('h4', 'millions') - h4 - 6, fAt('h4', 'tech') - h4 - 6]} />},
    {at: fAt('h5'), tr: 'dip', amb: 'night', hits: [[30, 'rumble']], render: (t, d) => <ValleyShock t={t} d={d} />},
    {at: fAt('h6'), tr: 'glitch', amb: 'ai', hits: [[20, 'riser']], render: (t, d) => <NewModel t={t} d={d} />},
    {at: fAt('h6', 'rivalled'), tr: 'cut', amb: 'ai', render: (t, d) => <Benchmarks t={t} d={d} />},
    {at: fAt('h7'), tr: 'whip', amb: 'ai', render: (t, d) => (
      <AbsoluteFill style={{transform: `scale(${1.0 + 0.1 * easeInOut(t / d)}) translateY(${-14 * (t / d)}px)`}}>
        <CostClaim t={t} d={d} />
      </AbsoluteFill>
    )},
    {at: fAt('h8'), tr: 'flash', amb: 'alarm', hits: [[10, 'crash']], render: (t, d) => <Crash t={t} d={d} six={fAt('h8', 'six') - fAt('h8')} />},
    {at: fAt('h9'), tr: 'dip', amb: 'hum', hits: [[0, 'boom']], render: (t, d) => <HuaweiRise t={t} d={d} />},
    {at: fAt('h10'), tr: 'whip', amb: 'office', hits: [[26, 'stamp']], render: (t, d) => <Blacklist t={t} d={d} />},
    {at: fAt('h10', 'surprised'), tr: 'zoom', amb: 'tension', hits: [[60, 'impact']], render: (t, d) => <PhoneReveal t={t} d={d} />},
    {at: h11, tr: 'flash', amb: 'servers', render: (t, d) => <AscendHall t={t} d={d} hall={fAt('h11', 'power') - h11} />},
    {at: fAt('h12'), tr: 'glitch', amb: 'ai', render: (t, d) => <TwoChips t={t} d={d} />},
    {at: fAt('h13'), tr: 'whip', amb: 'tension', render: (t, d) => <Gap t={t} d={d} />},
    {at: fAt('h13', 'china'), tr: 'cut', amb: 'fab', render: (t, d) => <NoEUV t={t} d={d} />},
    {at: fAt('h14'), tr: 'zoom', amb: 'map', hits: [[0, 'whoosh']], render: (t, d) => <Journey t={t} d={d} />},
  ];
};

