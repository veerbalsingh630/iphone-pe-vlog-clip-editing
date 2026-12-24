/**
 * CHAPTER 9 — Final Answer (9:50 – 10:43). Callback to the opening spotlight: will the degree become worthless?
 * Probably not (the crack heals). Its value depends on what you can do with it (the balance scale). Learning without
 * adapting (FLOPPY DISKS 101). Stay curious, build, work with technology instead of running from it. The real
 * competition: not humans vs machines but adapters vs refusers. Then the question to the viewer and the comments CTA,
 * and a clean end card with room for YouTube end-screen elements.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Shot} from '../../ww3doc/components/Shots';
import {Humanoid} from '../../aidoc/components/Vehicles';
import type {HeldProp} from '../../stickdoc/Stickman';
import {
  AP, ALEX, CYAN, Campus, Diploma, Fill, Floor, FONT, GOLD, Glow, INK, Lead, Motes, OFFICE, ORANGE, PAPER, PopWord, RED, Rays, STUDENTS, Screen, SpotCone, Stage, SvgLayer, Sym, TableFront, Tutor, clamp, easeInOut,
  easeOut, fAt, heldWrench, kk, mixColor, push, } from './shared';

/** the opening spotlight returns: the cracked diploma on its stand */
const Callback: React.FC<{t: number; d: number}> = ({t, d}) => {
  const on = kk(t, 0, 24);
  return (
    <Stage cam={push(t, d, {z: 0.96}, {z: 1.14, y: -10})}>
      <SvgLayer depth={0.3}>
        <Fill c="#030408" />
        <SpotCone x={960} y={880} k={on} w={420} top={-300} color="#fff2d0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={on}>
          <path d="M 860 900 L 960 560 L 1060 900" fill="none" stroke="#3a2a1a" strokeWidth={14} />
          <Diploma x={960} y={500} s={0.82} t={t} dim={0.3} crack={1} />
        </g>
        <Motes t={t} n={40} color="#fff2d0" opacity={0.35 * on} />
      </SvgLayer>
    </Stage>
  );
};

/** probably not: the crack heals with a golden glow; Alex, below, lets out a breath */
const Heals: React.FC<{t: number; d: number}> = ({t, d}) => {
  const heal = easeInOut(clamp((t - 4) / 26));
  const p = AP.sitSmile(t, 2, 0.4);
  return (
    <Stage cam={push(t, d, {z: 1.08}, {z: 1.0})}>
      <SvgLayer depth={0.3}>
        <Fill c={mixColor('#030408', '#1a1430', heal)} />
        <Rays t={t} x={960} y={420} color={GOLD} opacity={0.3 * heal} n={16} spread={360} angle={t} len={1400} />
        <Glow x={960} y={420} r={500} color={GOLD} opacity={0.35 * heal} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Diploma x={960} y={420} s={0.7} t={t} dim={0.3 * (1 - heal)} crack={1 - heal} />
        <Lead id="phew" pose={p} outfit={ALEX} x={420} y={1120} s={560} t={t} />
      </SvgLayer>
      <Screen>
        <PopWord text="PHEW." t={t} at={14} x={420} y={420} size={90} color="#ffffff" rot={-6} />
      </Screen>
    </Stage>
  );
};

/** but its value depends on what you can do: a balance scale, diploma vs a toolbox of skills */
const Scale: React.FC<{t: number; d: number; more: number}> = ({t, d, more}) => {
  const tilt = -6 + 22 * easeInOut(clamp((t - more) / 50));
  const a = (tilt * Math.PI) / 180;
  const L = 420;
  const lx = 960 - Math.cos(a) * L;
  const ly = 380 - Math.sin(a) * L;
  const rx = 960 + Math.cos(a) * L;
  const ry = 380 + Math.sin(a) * L;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={1}>
        <Fill c="#14203a" />
        <Glow x={960} y={500} r={700} color={ORANGE} opacity={0.2} />
        <Floor y={940} c="#0c1426" />
        <rect x={940} y={380} width={40} height={560} fill="#c8a24a" stroke={INK} strokeWidth={6} />
        <path d="M 860 940 L 1060 940 L 1010 900 L 910 900 Z" fill="#c8a24a" stroke={INK} strokeWidth={6} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#c8a24a" strokeWidth={22} strokeLinecap="round" />
        <circle cx={960} cy={380} r={26} fill={GOLD} stroke={INK} strokeWidth={6} />
        {[
          [lx, ly],
          [rx, ry],
        ].map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2={x - 110} y2={y + 220} stroke="#c8a24a" strokeWidth={6} />
            <line x1={x} y1={y} x2={x + 110} y2={y + 220} stroke="#c8a24a" strokeWidth={6} />
            <path d={`M ${x - 150} ${y + 220} Q ${x} ${y + 290} ${x + 150} ${y + 220} Z`} fill="#c8a24a" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        <g transform={`translate(${lx} ${ly + 160})`}>
          <rect x={-110} y={-70} width={220} height={140} fill={PAPER} stroke="#c8a24a" strokeWidth={10} />
          <text y={-20} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill={INK}>
            DEGREE
          </text>
          <circle cx={60} cy={30} r={18} fill={RED} />
        </g>
        <g transform={`translate(${rx} ${ry + 150})`}>
          <rect x={-120} y={-50} width={240} height={110} rx={12} fill={RED} stroke={INK} strokeWidth={6} />
          <path d="M -50 -50 L -50 -80 L 50 -80 L 50 -50" fill="none" stroke={INK} strokeWidth={10} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-90 + i * 66} y={-120 - (i % 2) * 20} width={40} height={80} rx={6} fill={['#c8d0d8', '#ffe27a', CYAN][i]} stroke={INK} strokeWidth={4} />
          ))}
          <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#ffffff">
            WHAT YOU CAN DO
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** learning is not pointless: Alex reads under a tree, a check mark */
const LearningOK: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
    <SvgLayer depth={0.5}>
      <Campus t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="lok" pose={AP.study(t, 2, 0.4)} outfit={ALEX} x={760} y={1080} s={620} t={t} />
    </SvgLayer>
    <Screen>
      <g transform="translate(1440 300)" opacity={kk(t, 10, 16)}>
        <circle r={110} fill="#2a9a4a" stroke="#ffffff" strokeWidth={10} />
        <path d="M -50 0 L -10 40 L 60 -40" fill="none" stroke="#ffffff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Screen>
  </Stage>
);

/** learning without adapting: Alex studies FLOPPY DISKS 101 while the kids around use holograms; cobwebs grow */
const Floppy: React.FC<{t: number; d: number}> = ({t, d}) => {
  const web = clamp(t / 50);
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <Fill c="#0e1a30" />
        <Floor y={900} c="#081020" line={CYAN} />
        {[0, 1].map((i) => (
          <g key={i}>
            <Lead id={`hk${i}`} pose={AP.present(t, 1, i + 3, 0.4, 1)} outfit={STUDENTS[i + 2]} x={[1360, 1720][i]} y={1060} s={420} t={t} facing={-1} />
            <rect x={[1360, 1720][i] - 240} y={500} width={150} height={110} rx={10} fill={CYAN} opacity={0.25} stroke={CYAN} strokeWidth={3} />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="flp" pose={AP.study(t, 2, 0.2)} outfit={ALEX} x={560} y={1060} s={560} t={t} />
        <TableFront x={760} y={820} w={520} color="#5a4232" />
        <g transform="translate(800 760) rotate(-6)">
          <rect x={-140} y={-46} width={280} height={92} rx={6} fill="#8a6a4a" stroke={INK} strokeWidth={6} />
          <text y={12} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={28} fill="#f2e6c8">
            FLOPPY DISKS 101
          </text>
        </g>
        <g opacity={web} stroke="#e8e8e8" strokeWidth={3} fill="none">
          <path d="M 260 300 L 460 300 L 260 500 Z" />
          <path d="M 260 340 Q 300 320 310 300 M 260 380 Q 340 350 350 300 M 260 420 Q 380 380 390 300" />
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** the future belongs to people who stay curious: sunrise over a city; Alex with a magnifying glass */
const Curious: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.holdUp(t, 1, 2, 0.4);
  const lens: HeldProp = (hand) => (
    <g transform={`translate(${hand[0]} ${hand[1]}) scale(0.0024)`}>
      <circle cx={0} cy={-120} r={70} fill="#9ad8ff" fillOpacity={0.4} stroke={INK} strokeWidth={14} />
      <line x1={0} y1={-50} x2={0} y2={40} stroke={INK} strokeWidth={22} strokeLinecap="round" />
    </g>
  );
  return (
    <Stage cam={push(t, d, {z: 1.1, y: 30}, {z: 1.0})}>
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="fcsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a3a8a" />
            <stop offset="0.7" stopColor="#ff9a5a" />
            <stop offset="1" stopColor="#ffd88a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#fcsky)" />
        <circle cx={1300} cy={760 - kk(t, 0, 80) * 120} r={170} fill="#fff2c8" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-100 + i * 190} y={760 - ((i * 137) % 300) - 80} width={150} height={((i * 137) % 300) + 400} fill={i % 2 ? '#2a2a52' : '#34346a'} />
        ))}
        <Floor y={880} c="#1a1a3a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="cur" pose={p} outfit={ALEX} x={620} y={1080} s={620} t={t} heldR={lens} rim="#ffd88a" />
      </SvgLayer>
    </Stage>
  );
};

/** build useful skills: workbench, sparks */
const Build: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
    <SvgLayer depth={0.5}>
      <Fill c="#2a2e38" />
      <Glow x={1100} y={600} r={500} color={ORANGE} opacity={0.35} />
      <Floor y={900} c="#1a1c22" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="bld" pose={AP.present(t, 1, 2, 0.4, 1)} outfit={{...ALEX, glasses: true}} x={640} y={1080} s={620} t={t} heldR={heldWrench} />
      <TableFront x={1150} y={800} w={600} color="#5a4232" />
      <g transform="translate(1150 800)">
        <rect x={-120} y={-160} width={240} height={160} rx={16} fill="#c8d0d8" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-80} r={40} fill={CYAN} stroke={INK} strokeWidth={5} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 0.2))} />
      </g>
      {Array.from({length: 10}).map((_, i) => {
        const a = (i * 0.7 + t * 0.3) % 1;
        return <circle key={i} cx={1040 + Math.cos(i) * a * 160} cy={720 - Math.sin(i * 1.3 + 1) * a * 160 + a * a * 120} r={6 * (1 - a)} fill="#ffd84a" />;
      })}
    </SvgLayer>
  </Stage>
);

/** work with technology instead of running from it: Alex high-fives the robot; behind, a man sprints away */
const HighFive: React.FC<{t: number; d: number; run: number}> = ({t, d, run}) => {
  const runner = AP.walk(t, 0.14, 1);
  runner.face.sweat = 1;
  runner.face.mouth = {open: 0.8, wide: 0.6, round: 0.5, teeth: 0, smile: -0.3, lipIn: 0};
  const rx = 1180 - Math.max(0, t - run) * 22;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={0.5}>
        <Fill c="#cfe8ff" />
        <Floor y={880} c="#8a9ab0" />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <g opacity={t > run - 4 ? 1 : 0}>
          <Lead id="runr" pose={runner} outfit={OFFICE[2]} x={rx} y={900} s={340} t={t} facing={-1} />
          <path d={`M ${rx + 60} 760 l 80 0 M ${rx + 60} 800 l 120 0 M ${rx + 60} 840 l 60 0`} stroke={INK} strokeWidth={5} opacity={0.5} />
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="hf" pose={AP.cheer(t, 1, 3)} outfit={ALEX} x={760} y={1080} s={620} t={t} />
        <Humanoid t={t} x={1340} y={1080} s={1.4} walk={0} />
      </SvgLayer>
      <Screen>
        <PopWord text="HIGH FIVE!" t={t} at={6} x={1060} y={230} size={90} color={GOLD} rot={-6} stroke={INK} />
      </Screen>
    </Stage>
  );
};

/** humans versus machines: a boxing ring with a VS card */
const Ring: React.FC<{t: number; d: number; adapt?: number}> = ({t, d, adapt}) => {
  const swap = adapt === undefined ? 0 : easeInOut(clamp((t - adapt) / 14));
  const leftP = AP.cheer(t, 1, 2);
  const rightP = AP.crossed(t, 1);
  if (adapt !== undefined) {
    rightP.face.browAng = 0.6;
    rightP.face.mouth = {open: 0, wide: 0.6, round: 0, teeth: 0, smile: -0.6, lipIn: 0.4};
  }
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.3}>
        <Fill c="#0a0a14" />
        <SpotCone x={960} y={860} k={1} w={900} top={-300} color="#fff2d0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d="M 100 860 L 1820 860 L 1700 960 L 220 960 Z" fill="#2a5aa8" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={160} y1={560 + i * 90} x2={1760} y2={560 + i * 90} stroke={['#ff3a3a', '#ffffff', '#3a6aff'][i]} strokeWidth={8} />
        ))}
        <rect x={140} y={500} width={30} height={400} fill="#c8c8d0" stroke={INK} strokeWidth={5} />
        <rect x={1750} y={500} width={30} height={400} fill="#c8c8d0" stroke={INK} strokeWidth={5} />
        <g opacity={1 - swap}>
          <Lead id="rgH" pose={leftP} outfit={{...ALEX, body: '#c8262a', bodyShade: '#a81e22'}} x={560} y={920} s={560} t={t} />
          <Humanoid t={t} x={1360} y={920} s={1.3} walk={0} />
        </g>
        <g opacity={swap}>
          <Lead id="rgA" pose={AP.cheer(t, 1, 4)} outfit={ALEX} x={560} y={920} s={560} t={t} />
          <Lead id="rgR" pose={rightP} outfit={{...OFFICE[1], tie: '#5a5a5a'}} x={1360} y={920} s={560} t={t} facing={-1} />
        </g>
      </SvgLayer>
      <Screen>
        <g opacity={1 - swap}>
          <text x={560} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#ff6a5a">HUMANS</text>
          <text x={1360} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#6aa8ff">MACHINES</text>
        </g>
        <g opacity={swap}>
          <text x={560} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#7ad84a">ADAPT</text>
          <text x={1360} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#9aa0b0">REFUSE</text>
        </g>
        <PopWord text="VS" t={t} at={6} x={960} y={200} size={130} color={GOLD} rot={-8} stroke={INK} />
      </Screen>
    </Stage>
  );
};

/** refusers left behind: the walkway carries the adapters into the sunrise; the refuser sits on his rock */
const LeftBehind: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.crossed(t, 1);
  p.face.browAng = 0.6;
  p.face.mouth = {open: 0, wide: 0.6, round: 0, teeth: 0, smile: -0.6, lipIn: 0.4};
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.04, x: 40})}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={1400} height={1700} fill="#ffcf8a" />
        <rect x={1000} y={-300} width={1400} height={1700} fill="#4a4a5a" />
        <circle cx={400} cy={600} r={180} fill="#fff2c8" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Floor y={900} c="#8a7a6a" />
        {[0, 1, 2].map((i) => (
          <Lead key={i} id={`adp${i}`} pose={AP.walk(t + i * 9, 0.03, 1)} outfit={[ALEX, STUDENTS[1], STUDENTS[4]][i]} x={900 - i * 220 - t * 3} y={1000} s={420} t={t} facing={-1} />
        ))}
        <path d="M 1260 1000 Q 1260 880 1400 880 Q 1560 880 1560 1000 Z" fill="#6a6a72" stroke={INK} strokeWidth={6} />
        <Lead id="refs" pose={p} outfit={{...OFFICE[1], tie: '#5a5a5a'}} x={1410} y={940} s={420} t={t} facing={-1} />
        <Sym x={1410} y={480} t={t} kind="zzz" at={20} />
      </SvgLayer>
    </Stage>
  );
};

/** now, tell me something: Alex turns to camera, leans in */
const TellMe: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.speak(t, 2, 0.4, true);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.18, y: -60})}>
      <SvgLayer depth={0.3}>
        <Fill c="#14203a" />
        <Glow x={960} y={500} r={600} color={ORANGE} opacity={0.3} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="tell" pose={p} outfit={ALEX} x={960} y={1380} s={1100} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** two doors: COLLEGE · 4 YEARS and AI TUTOR; Alex in the middle, chin in hand */
const TwoDoors: React.FC<{t: number; d: number; four: number}> = ({t, d, four}) => {
  const p = AP.ponder(t, 2, 0.2);
  const door = (x: number, label: string, sub: string, col: string, glow: string, inner: React.ReactNode) => (
    <g transform={`translate(${x} 0)`}>
      <Glow x={0} y={520} r={360} color={glow} opacity={0.3} />
      <rect x={-200} y={240} width={400} height={640} rx={20} fill={col} stroke={INK} strokeWidth={8} />
      <rect x={-170} y={270} width={340} height={580} rx={14} fill="#0a0f1c" opacity={0.25} />
      {inner}
      <text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#ffffff">
        {label}
      </text>
      <text x={0} y={950} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={glow} letterSpacing={4}>
        {sub}
      </text>
    </g>
  );
  const years = Math.min(4, Math.max(1, Math.floor((t - four) / 6) + 1));
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0f1c" />
        <Floor y={880} c="#060a14" />
        {door(
          430,
          'COLLEGE',
          t > four ? `${years} YEAR${years > 1 ? 'S' : ''}` : '4 YEARS',
          '#8a5a32',
          GOLD,
          <g>
            <path d="M -110 560 L 0 480 L 110 560 Z" fill="#e8dcc0" stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={-90 + i * 52} y={566} width={24} height={110} fill="#e8dcc0" stroke={INK} strokeWidth={4} />
            ))}
          </g>,
        )}
        {door(1490, 'AI TUTOR', 'ANYTIME', '#1e3a6a', CYAN, <Tutor x={0} y={540} s={0.5} t={t} mood="smile" />)}
        <Lead id="doors" pose={p} outfit={ALEX} x={960} y={1060} s={560} t={t} />
      </SvgLayer>
      <Screen>
        <Sym x={960} y={330} t={t} kind="?" at={10} />
      </Screen>
    </Stage>
  );
};

/** let me know in the comments: a comment box types itself; two answer chips; Alex points down */
const Comments: React.FC<{t: number; d: number}> = ({t, d}) => {
  const typed = 'College or AI? I think…';
  const n = Math.min(typed.length, Math.floor(Math.max(0, t - 6) / 1.6));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={1}>
        <Fill c="#0e1424" />
        <Glow x={960} y={600} r={700} color={ORANGE} opacity={0.2} />
        <Lead id="cmt" pose={AP.present(t, 1, 2, -0.8, 1)} outfit={ALEX} x={300} y={1080} s={600} t={t} />
        <g transform="translate(1100 380)">
          <rect x={-560} y={-120} width={1120} height={240} rx={24} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <circle cx={-470} cy={-30} r={46} fill={ORANGE} />
          <text x={-400} y={-50} fontFamily={FONT} fontWeight={900} fontSize={32} fill="#6a6e78">
            Add a comment…
          </text>
          <text x={-400} y={10} fontFamily={FONT} fontWeight={700} fontSize={46} fill={INK}>
            {typed.slice(0, n)}
            {Math.floor(t / 8) % 2 ? '|' : ''}
          </text>
          <rect x={300} y={50} width={220} height={56} rx={28} fill="#2a6ad8" />
          <text x={410} y={88} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#ffffff">
            COMMENT
          </text>
        </g>
        {['COLLEGE', 'AI'].map((c, i) => {
          const k = easeOut(clamp((t - 14 - i * 6) / 10));
          return (
            <g key={c} transform={`translate(${860 + i * 480} ${700 + (1 - k) * 60})`} opacity={k}>
              <rect x={-200} y={-56} width={400} height={112} rx={56} fill={i ? '#1e3a6a' : '#8a5a32'} stroke={i ? CYAN : GOLD} strokeWidth={6} />
              <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#ffffff">
                {c}
              </text>
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** end card: the healed diploma and the AI tutor side by side; clean space for end-screen elements */
const EndCard: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill>
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={0.3}>
        <Fill c="#060912" />
        <Glow x={480} y={460} r={500} color={GOLD} opacity={0.22} />
        <Glow x={1440} y={460} r={500} color={CYAN} opacity={0.22} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={kk(t, 0, 20)}>
          <Diploma x={480} y={430} s={0.5} t={t} />
          <Tutor x={1440} y={430} s={0.6} t={t} mood="smile" />
        </g>
        <Motes t={t} n={40} color="#ffffff" opacity={0.25} />
      </SvgLayer>
    </Stage>
    <Screen>
      <g opacity={kk(t, 10, 30)}>
        <text x={960} y={160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#ffffff" letterSpacing={3}>
          YOUR DEGREE. YOUR CHOICE.
        </text>
        <text x={960} y={230} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill={GOLD} letterSpacing={6}>
          COLLEGE OR AI? TELL US IN THE COMMENTS
        </text>
        <line x1={760} y1={600} x2={1160} y2={600} stroke="#ffffff" strokeOpacity={0.15} strokeWidth={3} />
      </g>
    </Screen>
  </AbsoluteFill>
);

export const finalShots = (): Shot[] => {
  const f1 = fAt('f1') - 30;
  const f3 = fAt('f3');
  const f5 = fAt('f5');
  const f5w = fAt('f5', 'work');
  const f9 = fAt('f9');
  return [
    {at: f1, tr: 'dip', name: 'callback', render: (t, d) => <Callback t={t} d={d} />, amb: 'void', hits: [[0, 'heartbeat'], [40, 'heartbeat'], [80, 'heartbeat']]},
    {at: fAt('f2'), tr: 'flash', name: 'heals', render: (t, d) => <Heals t={t} d={d} />, amb: 'void', hits: [[4, 'swell'], [14, 'sigh']]},
    {at: f3, tr: 'whip', name: 'scale', render: (t, d) => <Scale t={t} d={d} more={fAt('f3', 'more') - f3} />, amb: 'room', hits: [[fAt('f3', 'more') - f3 + 30, 'clunk']]},
    {at: fAt('f4'), tr: 'whip', name: 'learning ok', render: (t, d) => <LearningOK t={t} d={d} />, amb: 'birds', hits: [[10, 'ding']]},
    {at: fAt('f4', 'Learning', 1), tr: 'whip', name: 'floppy', render: (t, d) => <Floppy t={t} d={d} />, amb: 'future', hits: [[0, 'scratch'], [20, 'crickets']]},
    {at: f5, tr: 'dip', name: 'curious', render: (t, d) => <Curious t={t} d={d} />, amb: 'dawn', hits: [[0, 'swell']]},
    {at: fAt('f5', 'build'), tr: 'whip', name: 'build', render: (t, d) => <Build t={t} d={d} />, amb: 'workshop', hits: [[0, 'ratchet'], [20, 'clank']]},
    {at: f5w, tr: 'whip', name: 'high five', render: (t, d) => <HighFive t={t} d={d} run={fAt('f5', 'running') - f5w} />, amb: 'city', hits: [[6, 'clap'], [fAt('f5', 'running') - f5w, 'whoosh']]},
    {at: fAt('f6'), tr: 'flash', name: 'ring', render: (t, d) => <Ring t={t} d={d} />, amb: 'crowd', hits: [[0, 'bell'], [6, 'boom']]},
    {at: fAt('f7'), tr: 'cut', name: 'ring adapt', render: (t, d) => <Ring t={t} d={d} adapt={fAt('f7', 'adapt') - fAt('f7') - 6} />, amb: 'crowd', hits: [[fAt('f7', 'adapt') - fAt('f7') - 6, 'swoosh']]},
    {at: fAt('f7', 'refuse'), tr: 'whip', name: 'left behind', render: (t, d) => <LeftBehind t={t} d={d} />, amb: 'wind', hits: [[20, 'crickets']]},
    {at: fAt('f8'), tr: 'dip', name: 'tell me', render: (t, d) => <TellMe t={t} d={d} />, amb: 'void', hits: [[0, 'whoosh']]},
    {at: f9, tr: 'zoom', name: 'two doors', render: (t, d) => <TwoDoors t={t} d={d} four={fAt('f9', 'four') - f9} />, amb: 'mystic', hits: [[0, 'riser'], [fAt('f9', 'four') - f9, 'tick']]},
    {at: fAt('f10'), tr: 'whip', name: 'comments', render: (t, d) => <Comments t={t} d={d} />, amb: 'room', hits: [[6, 'typing'], [14, 'pop'], [20, 'pop']]},
    {at: fAt('f10') + 75, tr: 'dip', name: 'end card', render: (t, d) => <EndCard t={t} d={d} />, amb: 'void', hits: [[0, 'swell']]},
  ];
};
