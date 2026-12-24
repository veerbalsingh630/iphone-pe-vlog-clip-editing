/**
 * CHAPTER 3 — The Problem With Traditional Education (2:05 – 3:20). The 1900 schoolhouse; the formula; the
 * education conveyor belt (school → memorize → exam → university → degree → job → repeat); it built the modern world;
 * the snail in a cap; a classroom unchanged in a century; the bell; flashcards vs a phone; the cook who memorized
 * the cookbook; the growing bill and the debt mountain; the quiz show; questions, problems, adapting; a silhouette.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {Skyline} from '../../ww3doc/components/Nature';
import {Rocket} from '../../aidoc/components/Vehicles';
import type {HeldProp} from '../../stickdoc/Stickman';
import {
  AP, ALEX, BackRows, Bubble, CLASSMATES, CYAN, CalendarFlip, Classroom, Clock, Counter, DAD, DOCTOR, Fill, Floor, FONT, GOLD, GRAD, Glow, INK, Lead, MOM, MUSK, OFFICE, ORANGE, PAPER,
  PILOT, PopWord, RED, Rays, STUDENTS, SchoolBell, SchoolDesk, Screen, Smoke, Stage, SvgLayer, Sym, TEACHER, TableFront, Tutor, clamp, easeOut, fAt, heldPhone, heldWrench, kk, mixColor, noise, push,
} from './shared';

const SEPIA = (o = 0.3) => <rect x={-20} y={-20} width={1960} height={1120} fill="#a8865a" opacity={o} style={{mixBlendMode: 'multiply'}} />;

/** a one-room schoolhouse with a bell tower, kids lining up, sepia */
const Schoolhouse: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.1, x: 40}, {z: 1.0, x: -20})}>
    <SvgLayer depth={0.5}>
      <Fill c="#cfe2ea" />
      <Floor y={800} c="#9ab86a" />
      <g transform="translate(1180 800)">
        <rect x={-420} y={-380} width={840} height={380} fill="#b84a3a" stroke={INK} strokeWidth={8} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={-420} y1={-350 + i * 30} x2={420} y2={-350 + i * 30} stroke="#8a3428" strokeWidth={3} />
        ))}
        <path d="M -470 -370 L 0 -600 L 470 -370 Z" fill="#5a3a2a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-60} y={-760} width={120} height={180} fill="#f2ecd8" stroke={INK} strokeWidth={6} />
        <path d="M -80 -760 L 0 -840 L 80 -760 Z" fill="#5a3a2a" stroke={INK} strokeWidth={6} />
        <SchoolBell x={0} y={-640} s={0.35} t={t} ring={kk(t, 10, 20)} />
        <rect x={-70} y={-220} width={140} height={220} fill="#5a3a22" stroke={INK} strokeWidth={6} />
        {[-300, 200].map((wx) => (
          <rect key={wx} x={wx} y={-300} width={110} height={130} fill="#f2ecd8" stroke={INK} strokeWidth={6} />
        ))}
        <rect x={-150} y={-450} width={300} height={56} fill="#f2ecd8" stroke={INK} strokeWidth={5} />
        <text x={0} y={-410} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={34} fill={INK}>
          SCHOOL · 1900
        </text>
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2, 3].map((i) => (
        <Lead key={i} id={`sh${i}`} pose={AP.walk(t + i * 9, 0.02 + i * 0.01, 1)} outfit={STUDENTS[i]} x={160 + i * 150 + t * 2.2} y={1000} s={360} t={t} />
      ))}
    </SvgLayer>
    <Screen>{SEPIA(0.32)}</Screen>
  </Stage>
);

/** THE FORMULA: an old recipe card unrolls with the six steps */
const Formula: React.FC<{t: number; d: number}> = ({t, d}) => {
  const steps = ['SCHOOL', 'MEMORIZE', 'EXAM', 'UNIVERSITY', 'DEGREE', 'JOB'];
  const u = easeOut(clamp(t / 18));
  return (
    <Stage cam={push(t, d, {z: 1.0, r: -2}, {z: 1.08, r: 0})}>
      <SvgLayer depth={0.5}>
        <Fill c="#3a2a1e" />
        <Glow x={960} y={540} r={700} color="#ffd88a" opacity={0.25} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(960 540)">
          <rect x={-420} y={-360 * u} width={840} height={720 * u} fill={PAPER} stroke={INK} strokeWidth={7} />
          <text x={0} y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={64} fill="#5a2a1a" opacity={u}>
            THE FORMULA
          </text>
          <rect x={-300} y={-240} width={600} height={4} fill="#5a2a1a" opacity={u} />
          {steps.map((s, i) => {
            const k = clamp((t - 10 - i * 4) / 6);
            return (
              <g key={s} opacity={k} transform={`translate(${-260 + (1 - k) * -30} ${-170 + i * 82})`}>
                <circle cx={0} cy={-14} r={26} fill={RED} stroke={INK} strokeWidth={4} />
                <text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">
                  {i + 1}
                </text>
                <text x={56} y={0} fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>
                  {s}
                </text>
              </g>
            );
          })}
        </g>
      </SvgLayer>
    </Stage>
  );
};

type Station = {x: number; label: string; at: number; color: string; kind: 'arch' | 'funnel' | 'stamp' | 'gate' | 'cap' | 'tie'};

/** the education conveyor belt; kids ride through stations that light up on their word */
const Conveyor: React.FC<{t: number; d: number; stations: Station[]; base: (i: number, x: number) => typeof ALEX; seed?: number}> = ({t, d, stations, base, seed = 0}) => {
  const speed = 4.2;
  const span = 2300;
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -40}, {z: 1.04, x: 40})}>
      <SvgLayer depth={0.4}>
        <Fill c="#2a3050" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-300 + i * 220} y={-200} width={20} height={1000} fill="#232842" />
        ))}
        <Floor y={960} c="#1a1e30" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {/* belt */}
        <rect x={-300} y={930} width={2520} height={50} rx={25} fill="#3a3e48" stroke={INK} strokeWidth={6} />
        {Array.from({length: 40}).map((_, i) => (
          <rect key={i} x={((i * 70 + t * speed) % 2800) - 300} y={940} width={30} height={30} rx={6} fill="#5a5e68" />
        ))}
        {Array.from({length: 18}).map((_, i) => (
          <circle key={i} cx={-280 + i * 140} cy={955} r={18} fill="#2a2e36" stroke={INK} strokeWidth={4} transform={`rotate(${t * 12} ${-280 + i * 140} 955)`} />
        ))}
        {/* riders */}
        {Array.from({length: 6}).map((_, i) => {
          const x = ((t * speed + i * (span / 6) + seed * 200) % span) - 200;
          const pose = AP.stand(t + i * 13, i + seed, 0.35, [0.3, 0]);
          pose.face.blink = (t + i * 23) % 90 < 4 ? 1 : 0;
          return <Lead key={i} id={`belt${seed}-${i}`} pose={pose} outfit={base(i, x)} x={x} y={930} s={380} t={t} />;
        })}
        {/* stations */}
        {stations.map((st, j) => {
          const on = kk(t, st.at - 2, st.at + 4);
          const glow = mixColor('#5a5e70', st.color, on);
          return (
            <g key={j}>
              <path d={`M ${st.x - 160} 930 L ${st.x - 160} 330 Q ${st.x} 250 ${st.x + 160} 330 L ${st.x + 160} 930`} fill="none" stroke={glow} strokeWidth={26} strokeLinejoin="round" opacity={0.9} />
              <path d={`M ${st.x - 160} 930 L ${st.x - 160} 330 Q ${st.x} 250 ${st.x + 160} 330 L ${st.x + 160} 930`} fill="none" stroke={INK} strokeWidth={6} />
              <rect x={st.x - 190} y={190} width={380} height={86} rx={14} fill={on > 0.5 ? st.color : '#3a3e50'} stroke={INK} strokeWidth={6} />
              <text x={st.x} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={on > 0.5 ? INK : '#9aa0b8'} letterSpacing={2}>
                {st.label}
              </text>
              {on > 0 ? <ellipse cx={st.x} cy={600} rx={200} ry={360} fill={st.color} opacity={0.12 * on} /> : null}
              {st.kind === 'funnel' ? (
                <g>
                  <path d={`M ${st.x - 110} 300 L ${st.x + 110} 300 L ${st.x + 24} 400 L ${st.x - 24} 400 Z`} fill="#8a8e9a" stroke={INK} strokeWidth={5} />
                  {Array.from({length: 4}).map((_, b) => {
                    const ph = (t * 0.06 + b / 4) % 1;
                    return <rect key={b} x={st.x - 18} y={400 + ph * 160} width={36} height={26} fill={['#c8262a', '#2a5aa8', '#2a8a5a', '#e8a82a'][b]} stroke={INK} strokeWidth={3} opacity={on} />;
                  })}
                </g>
              ) : null}
              {st.kind === 'stamp' ? (
                <g transform={`translate(${st.x} ${330 + Math.max(0, Math.sin(t * 0.25)) * 120 * on})`}>
                  <rect x={-14} y={-40} width={28} height={50} fill="#5a3a22" stroke={INK} strokeWidth={4} />
                  <rect x={-80} y={10} width={160} height={50} rx={8} fill={RED} stroke={INK} strokeWidth={5} />
                  <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">
                    PASS
                  </text>
                </g>
              ) : null}
              {st.kind === 'cap' ? <ellipse cx={st.x} cy={330} rx={90} ry={18} fill={GOLD} opacity={0.6 * on} /> : null}
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** repeat until retirement: an old rider rolls off into an armchair; the loop arrow spins */
const Repeat: React.FC<{t: number; d: number}> = ({t, d}) => {
  const old = {...OFFICE[0], hair: '#e2e2e6'};
  const op = AP.slump(t, 2, 1);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 0.9, y: 30})}>
      <SvgLayer depth={0.4}>
        <Fill c="#2a3050" />
        <Floor y={960} c="#1a1e30" />
        <Clock x={960} y={260} r={110} h={9} m={0} spin={9} t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-300} y={930} width={1960} height={50} rx={25} fill="#3a3e48" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => {
          const x = ((t * 6 + i * 420) % 1700) - 200;
          const o = x > 1100 ? old : x > 700 ? OFFICE[1] : x > 300 ? GRAD : STUDENTS[i];
          return <Lead key={i} id={`rep${i}`} pose={AP.stand(t, i, 0.35)} outfit={o} x={x} y={930} s={360} t={t} />;
        })}
        <g transform="translate(1680 960)">
          <rect x={-170} y={-260} width={340} height={200} rx={50} fill="#8a3a3a" stroke={INK} strokeWidth={6} />
          <rect x={-200} y={-120} width={400} height={120} rx={30} fill="#a84a4a" stroke={INK} strokeWidth={6} />
        </g>
        <Lead id="retiree" pose={op} outfit={old} x={1680} y={950} s={380} t={t} />
        <Sym x={1700} y={540} t={t} kind="zzz" at={6} />
        <g transform={`translate(960 560) rotate(${t * 6})`} opacity={0.85}>
          <path d="M -140 0 A 140 140 0 1 1 0 140" fill="none" stroke={GOLD} strokeWidth={26} strokeLinecap="round" />
          <path d="M -40 120 L 20 140 L -30 186 Z" fill={GOLD} />
        </g>
      </SvgLayer>
      <Screen>
        <PopWord text="REPEAT" t={t} at={2} x={960} y={140} size={110} color={GOLD} rot={-3} />
      </Screen>
    </Stage>
  );
};

/** that formula built the modern world: a skyline rises, cranes swing */
const BuiltWorld: React.FC<{t: number; d: number}> = ({t, d}) => {
  const b = easeOut(clamp(t / 50));
  return (
    <Stage cam={push(t, d, {z: 1.08, y: 40}, {z: 1.0})}>
      <SvgLayer depth={0.3}>
        <Fill c="#ffb86a" />
        <circle cx={1500} cy={640} r={180} fill="#fff2c8" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <g transform={`translate(0 ${(1 - b) * 500})`}>
          <Skyline seed={12} base={860} hMin={220} hMax={620} color="#3a4a6a" lit={0.3} t={t} />
        </g>
        {[400, 1350].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 860)`}>
            <rect x={-12} y={-720} width={24} height={720} fill={GOLD} stroke={INK} strokeWidth={5} />
            <g transform={`rotate(${Math.sin(t * 0.04 + i) * 12} 0 -700)`}>
              <rect x={-120} y={-716} width={420} height={22} fill={GOLD} stroke={INK} strokeWidth={5} />
              <line x1={260} y1={-694} x2={260} y2={-520} stroke={INK} strokeWidth={4} />
              <rect x={236} y={-520} width={48} height={40} fill="#8a8e9a" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        ))}
        <Floor y={860} c="#6a5a4a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <Lead key={i} id={`eng${i}`} pose={AP.lookUp(t, i, 0.2)} outfit={[{...ALEX, hat: {kind: 'helmet', color: GOLD}}, {...DOCTOR}, {...OFFICE[2], hat: {kind: 'helmet', color: '#ffffff'}}][i] as typeof ALEX} x={500 + i * 420} y={1060} s={480} t={t} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** a better life: a family in front of their own new house */
const BetterLife: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: 30}, {z: 1.08, x: -10})}>
    <SvgLayer depth={0.5}>
      <Fill c="#9ad4f2" />
      <Floor y={820} c="#7ac85a" />
      <g transform="translate(1300 820)">
        <rect x={-300} y={-380} width={600} height={380} fill="#f2e2b8" stroke={INK} strokeWidth={7} />
        <path d="M -350 -370 L 0 -600 L 350 -370 Z" fill="#c84a3a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-60} y={-230} width={120} height={230} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
        {[-220, 110].map((wx) => (
          <rect key={wx} x={wx} y={-300} width={110} height={110} fill="#d8f0ff" stroke={INK} strokeWidth={5} />
        ))}
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="blmom" pose={AP.cheer(t, 0.4, 1)} outfit={MOM} x={480} y={1040} s={540} t={t} />
      <Lead id="bldad" pose={AP.cheer(t, 0.4, 2)} outfit={DAD} x={760} y={1040} s={580} t={t} />
      <Lead id="blkid" pose={AP.cheer(t, 1, 3)} outfit={STUDENTS[3]} x={620} y={1060} s={360} t={t} />
    </SvgLayer>
    <Screen>
      <Sym x={620} y={330} t={t} kind="stars" at={4} />
    </Screen>
  </Stage>
);

/** a slower world: a snail in a graduation cap; a rocket blows past */
const Snail: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rx = -600 + (t - 30) * 80;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06}, t > 30 && t < 50 ? 1.5 : 0.2, 7)}>
      <SvgLayer depth={0.5}>
        <Fill c="#9ad4f2" />
        <Floor y={760} c="#c8764a" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-300} y={800 + i * 70} width={2600} height={6} fill="#ffffff" opacity={0.7} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(${760 + t * 0.6} 880)`}>
          <path d="M -150 40 Q -160 -10 -100 -10 L 160 -10 Q 210 -10 220 -60 L 240 -60 Q 250 40 160 40 Z" fill="#c8d870" stroke={INK} strokeWidth={6} />
          <line x1={200} y1={-58} x2={190} y2={-120} stroke={INK} strokeWidth={5} />
          <line x1={230} y1={-58} x2={240} y2={-120} stroke={INK} strokeWidth={5} />
          <circle cx={190} cy={-124} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={240} cy={-124} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={192} cy={-122} r={5} fill={INK} />
          <circle cx={242} cy={-122} r={5} fill={INK} />
          <circle cx={0} cy={-90} r={110} fill="#c8862a" stroke={INK} strokeWidth={7} />
          <path d="M 0 -90 m -70 0 a 70 70 0 1 1 70 70 a 50 50 0 1 1 -50 -50 a 30 30 0 1 1 30 30" fill="none" stroke="#8a5a1a" strokeWidth={8} />
          <g transform="translate(0 -205) scale(1.1)">
            <path d="M -46 0 C -50 -40 50 -40 46 0 C 26 -6 -26 -6 -46 0 Z" fill="#1e2236" stroke={INK} strokeWidth={5} />
            <path d="M -96 -30 L 2 -54 L 98 -32 L 0 -12 Z" fill="#1e2236" stroke={INK} strokeWidth={5} />
            <path d="M 2 -33 L 78 -30 L 80 10" fill="none" stroke={GOLD} strokeWidth={5} />
          </g>
        </g>
        {t > 28 ? (
          <g transform={`translate(${rx} 560)`}>
            {Array.from({length: 8}).map((_, i) => (
              <line key={i} x1={-200 - i * 60} y1={-60 + i * 16} x2={-700 - i * 60} y2={-60 + i * 16} stroke="#ffffff" strokeWidth={10} opacity={0.6} />
            ))}
            <path d="M -260 -60 L 160 -60 Q 280 0 160 60 L -260 60 Z" fill="#e8ecf2" stroke={INK} strokeWidth={7} />
            <path d="M -260 -60 L -340 -130 L -200 -60 Z M -260 60 L -340 130 L -200 60 Z" fill={RED} stroke={INK} strokeWidth={6} />
            <circle cx={60} cy={0} r={30} fill={CYAN} stroke={INK} strokeWidth={6} />
            <path d="M -260 -40 L -420 0 L -260 40 Z" fill={ORANGE} />
          </g>
        ) : null}
      </SvgLayer>
      <Screen>
        {t > 34 ? <Sym x={1000} y={600} t={t} kind="sweat" at={34} /> : null}
      </Screen>
    </Stage>
  );
};

/** one century, same room: 1926 sepia on the left, 2026 color on the right */
const Century: React.FC<{t: number; d: number}> = ({t, d}) => {
  const seam = 960 + Math.sin(t * 0.03) * 20;
  const room = (tint: boolean) => (
    <g>
      <Classroom t={t} write={1} clock={[9, 0]} lines={['2 + 2 = 4', 'A B C', 'Capitals…']} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Lead id={`cent${tint ? 'a' : 'b'}${i}`} pose={AP.sitListen(t, i, -0.1)} outfit={STUDENTS[i]} x={330 + i * 430} y={1060} s={440} t={t} tint={tint ? '#6a4a2a' : undefined} amount={tint ? 0.35 : 0} />
          <SchoolDesk x={380 + i * 430} y={900} s={1.0} />
        </g>
      ))}
    </g>
  );
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={1}>
        <defs>
          <clipPath id="leftHalf">
            <rect x={-600} y={-400} width={seam + 600} height={1900} />
          </clipPath>
          <clipPath id="rightHalf">
            <rect x={seam} y={-400} width={2000} height={1900} />
          </clipPath>
        </defs>
        <g clipPath="url(#rightHalf)">{room(false)}</g>
        <g clipPath="url(#leftHalf)">
          {room(true)}
          <rect x={-600} y={-400} width={seam + 600} height={1900} fill="#a8865a" opacity={0.4} style={{mixBlendMode: 'multiply'}} />
        </g>
        <rect x={seam - 6} y={-400} width={12} height={1900} fill="#ffffff" />
      </SvgLayer>
      <Screen>
        <g transform="translate(480 90)">
          <rect x={-120} y={-50} width={240} height={90} rx={10} fill="#f2e6c8" stroke={INK} strokeWidth={5} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={INK}>
            1926
          </text>
        </g>
        <g transform="translate(1440 90)">
          <rect x={-120} y={-50} width={240} height={90} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={INK}>
            2026
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** rows of desks, seen from the back of the room */
const Rows: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, y: -40}, {z: 1.1, y: 0})}>
    <SvgLayer depth={0.6}>
      <Classroom t={t} write={1} lines={['DATES', 'FACTS', 'FORMULAS']} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <BackRows t={t} y={760} rows={3} n={7} caps={false} scale={0.9} />
    </SvgLayer>
  </Stage>
);

/** a teacher at the board */
const Teacher: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.lectern(t, 3, 1);
  return (
    <Stage cam={push(t, d, {z: 1.1, x: 60}, {z: 1.0, x: 0})}>
      <SvgLayer depth={0.6}>
        <Classroom t={t} write={clamp(t / 30)} lines={['1066 · 1492 · 1776', 'H₂O · NaCl · CO₂', 'Memorize page 47']} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="teach" pose={p} outfit={TEACHER} x={1500} y={1060} s={640} t={t} facing={-1} />
      </SvgLayer>
    </Stage>
  );
};

/** a bell that tells you when to think: it rings, every head pops up with a lightbulb */
const Bell: React.FC<{t: number; d: number}> = ({t, d}) => {
  const ring = kk(t, 4, 8) * (1 - kk(t, 50, 60));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04}, ring * 1.4, 9)}>
      <SvgLayer depth={0.6}>
        <Classroom t={t} write={1} lines={['THINK NOW.', '', '']} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <SchoolBell x={1640} y={300} s={0.9} t={t} ring={ring} />
        {[0, 1, 2].map((i) => {
          const p = t < 10 ? AP.slump(t, i, 1) : AP.stunned(t, i, -0.1, 1);
          const bulb = kk(t, 12 + i * 3, 18 + i * 3);
          return (
            <g key={i}>
              <Lead id={`bk${i}`} pose={p} outfit={STUDENTS[i + 2]} x={380 + i * 480} y={1060} s={460} t={t} />
              <SchoolDesk x={430 + i * 480} y={900} s={1.0} book={false} />
              {bulb > 0 ? (
                <g transform={`translate(${380 + i * 480 + 10} ${560 - bulb * 40}) scale(${bulb})`}>
                  <circle r={46} fill="#fff27a" stroke={INK} strokeWidth={5} />
                  <rect x={-20} y={40} width={40} height={30} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
                  <circle r={80} fill="#fff27a" opacity={0.25} />
                </g>
              ) : null}
            </g>
          );
        })}
      </SvgLayer>
      <Screen>
        <PopWord text="RIIING!" t={t} at={4} x={1360} y={160} size={100} color={GOLD} rot={6} />
      </Screen>
    </Stage>
  );
};

/** years of memorizing: flashcards pile up, the calendar flips */
const Flashcards: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.study(t, 4, 0.3);
  p.face.eyes = 'squint';
  p.face.sweat = 0.6;
  const n = Math.min(26, Math.floor(t / 3));
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.08, x: 20})}>
      <SvgLayer depth={0.5}>
        <Fill c="#e8dcc4" />
        <Floor y={820} c="#a87a4a" />
        <CalendarFlip t={t} x={1580} y={300} s={1.0} month="YEAR" from={1} to={12} a={0} b={70} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="flash" pose={p} outfit={STUDENTS[0]} x={560} y={1060} s={600} t={t} />
        <TableFront x={1080} y={780} w={760} color="#8a5a3a" />
        {Array.from({length: n}).map((_, i) => (
          <rect key={i} x={880 + (noise(i, 3) * 120)} y={760 - i * 14} width={200} height={120} rx={6} fill={i % 3 ? '#ffffff' : '#ffe27a'} stroke={INK} strokeWidth={3} transform={`rotate(${noise(i, 5) * 14} ${980} ${820 - i * 14})`} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** a phone answers before the question is finished */
const Capital: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.phone(t, 3, 0.35, 0);
  if (t < 26) p.face.mouth = {open: 0.4 + 0.3 * Math.abs(Math.sin(t * 0.6)), wide: 0.2, round: 0.2, teeth: 0, smile: 0, lipIn: 0};
  else p.face.eyes = 'wide';
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
      <SvgLayer depth={0.5}>
        <Fill c="#cfe2f2" />
        <Floor y={860} c="#8aa0b8" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="capital" pose={p} outfit={STUDENTS[0]} x={760} y={1080} s={700} t={t} heldR={heldPhone} />
      </SvgLayer>
      <Screen>
        <Bubble x={560} y={200} text="What's the capital of Austr—" t={t} at={2} w={760} size={44} tail="right" />
        <Bubble x={1440} y={380} text="CANBERRA." t={t} at={18} w={400} size={60} tail="left" color="#dff6ff" />
      </Screen>
    </Stage>
  );
};

/** memorized the cookbook */
const Cookbook: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.present(t, 1, 2, 0.3, 1);
  EXPRsmile(p);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Kitchen t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="cook" pose={p} outfit={{...STUDENTS[4], hat: {kind: 'chef', color: '#ffffff'}} as typeof ALEX} x={760} y={1060} s={640} t={t} heldR={heldBook} />
      </SvgLayer>
      <Screen>
        <Sym x={760} y={300} t={t} kind="stars" at={4} />
        <PopWord text="100% MEMORIZED" t={t} at={8} x={1340} y={180} size={80} color="#7ad84a" rot={-4} />
      </Screen>
    </Stage>
  );
};
const EXPRsmile = (p: ReturnType<typeof AP.stand>) => {
  p.face.eyes = 'happy';
  p.face.mouth = {open: 0.3, wide: 0.6, round: 0, teeth: 1, smile: 1, lipIn: 0};
};
const heldBook: HeldProp = (hand) => (
  <g transform={`translate(${hand[0]} ${hand[1]}) rotate(-10) scale(0.0024)`}>
    <rect x={-70} y={-110} width={140} height={110} fill={RED} stroke={INK} strokeWidth={8} />
    <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff">
      COOK
    </text>
  </g>
);

/** a kitchen: counter, oven, shelves */
const Kitchen: React.FC<{t: number; smoke?: number}> = ({t, smoke = 0}) => (
  <g>
    <Fill c={mixColor('#f2e6c8', '#5a5048', smoke * 0.5)} />
    {Array.from({length: 18}).map((_, i) =>
      Array.from({length: 6}).map((__, j) => <rect key={`${i}-${j}`} x={-300 + i * 140} y={300 + j * 70} width={136} height={66} fill="#ffffff" opacity={0.25} />),
    )}
    <rect x={-400} y={700} width={2720} height={60} fill="#8a6a4a" stroke={INK} strokeWidth={6} />
    <rect x={-400} y={760} width={2720} height={700} fill="#c8a07a" />
    <g transform="translate(1400 760)">
      <rect x={-200} y={-60} width={400} height={420} rx={12} fill="#e8ecf2" stroke={INK} strokeWidth={7} />
      <rect x={-160} y={40} width={320} height={200} rx={10} fill={smoke > 0 ? '#2a1a10' : '#3a3e48'} stroke={INK} strokeWidth={6} />
      {smoke > 0 ? <rect x={-160} y={40} width={320} height={200} rx={10} fill={ORANGE} opacity={0.3 + 0.2 * Math.sin(t * 0.8)} /> : null}
      {[-120, -40, 40, 120].map((kx) => (
        <circle key={kx} cx={kx} cy={-20} r={16} fill="#5a5e68" stroke={INK} strokeWidth={4} />
      ))}
    </g>
    <rect x={-300} y={100} width={700} height={30} fill="#8a6a4a" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-260 + i * 160} y={20} width={80} height={80} rx={10} fill={['#c84a3a', '#e8c46a', '#5a9ac8', '#7ab84a'][i]} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

/** not the same as knowing what to do: smoke, a burnt cake, a sooty chef */
const Burnt: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.stunned(t, 2, 0.1, 1);
  p.face.blink = 0.3;
  p.face.mouth = {open: 0.25, wide: 0.3, round: 0.6, teeth: 0, smile: -0.2, lipIn: 0};
  return (
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0}, 0.6, 12)}>
      <SvgLayer depth={0.5}>
        <Kitchen t={t} smoke={1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="soot" pose={p} outfit={{...STUDENTS[4], hat: {kind: 'chef', color: '#c8c8c8'}} as typeof ALEX} x={700} y={1060} s={640} t={t} tint="#1a1410" amount={0.55} />
        <g transform="translate(1000 760)">
          <ellipse cx={0} cy={0} rx={150} ry={26} fill="#e8ecf2" stroke={INK} strokeWidth={5} />
          <path d="M -110 -4 Q -120 -100 -20 -110 Q 60 -150 110 -60 L 110 -4 Z" fill="#1a1410" stroke={INK} strokeWidth={6} />
        </g>
        <Smoke t={t} x={1400} y={800} scale={1.6} n={16} rate={1.4} color="#4a4a52" opacity={0.85} />
        <Smoke t={t + 30} x={1000} y={660} scale={0.9} n={8} rate={1.2} color="#5a5a62" opacity={0.7} />
      </SvgLayer>
      <Screen>
        <PopWord text="BEEP BEEP BEEP" t={t} at={6} x={1360} y={160} size={76} color={RED} rot={4} />
      </Screen>
    </Stage>
  );
};

/** meanwhile the bill keeps growing: an invoice grows like a beanstalk */
const BillGrows: React.FC<{t: number; d: number}> = ({t, d}) => {
  const h = 200 + t * 9;
  const fam = (seed: number) => {
    const p = AP.lookUp(t, seed, 0.1);
    p.face.eyes = 'wide';
    p.face.mouth = {open: 0.4, wide: 0.3, round: 0.7, teeth: 0, smile: 0, lipIn: 0};
    return p;
  };
  return (
    <Stage cam={push(t, d, {z: 1.0, y: 0}, {z: 0.88, y: -160})}>
      <SvgLayer depth={0.5}>
        <Fill c="#2a3050" />
        <Floor y={900} c="#1a1e30" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(1180 900)">
          <rect x={-180} y={-h} width={360} height={h} fill={PAPER} stroke={INK} strokeWidth={7} />
          {Array.from({length: Math.floor(h / 50)}).map((_, i) => (
            <g key={i}>
              <rect x={-150} y={-h + 30 + i * 50} width={170} height={12} fill="#8a8a92" />
              <rect x={70} y={-h + 30 + i * 50} width={80} height={12} fill={i % 3 === 0 ? RED : '#5a5a62'} />
            </g>
          ))}
          <text x={0} y={-h - 20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={GOLD}>
            TUITION
          </text>
        </g>
        <Lead id="bilmom" pose={fam(1)} outfit={MOM} x={420} y={1080} s={520} t={t} />
        <Lead id="bilalex" pose={fam(2)} outfit={GRAD} x={680} y={1080} s={560} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** the student-debt mountain, a tiny graduate climbing it */
const DebtMountain: React.FC<{t: number; d: number}> = ({t, d}) => {
  const climb = clamp(t / 140);
  const cx = 300 + climb * 520;
  const cy = 940 - climb * 520;
  return (
    <Stage cam={push(t, d, {z: 1.08, y: 30}, {z: 1.0})}>
      <SvgLayer depth={0.3}>
        <Fill c="#141a30" />
        <Glow x={960} y={300} r={700} color={ORANGE} opacity={0.18} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 120}).map((_, i) => {
          const row = Math.floor(Math.sqrt(i * 2));
          const col = i - (row * (row + 1)) / 2;
          const w = 120;
          const x = 960 + (col - row / 2) * w + noise(i, 2) * 14;
          const y = 300 + row * 42;
          return y < 1000 ? <rect key={i} x={x - 56} y={y} width={112} height={40} rx={4} fill={i % 5 === 0 ? '#5ab84a' : '#f2ecd8'} stroke={INK} strokeWidth={3} transform={`rotate(${noise(i, 9) * 8} ${x} ${y})`} /> : null;
        })}
        <Lead id="climber" pose={AP.walk(t, 0.03, 1)} outfit={GRAD} x={cx} y={cy} s={140} t={t} />
        <g transform="translate(960 280)">
          <line x1={0} y1={0} x2={0} y2={-120} stroke={INK} strokeWidth={6} />
          <path d="M 0 -120 L 90 -100 L 0 -80 Z" fill={RED} stroke={INK} strokeWidth={4} />
        </g>
      </SvgLayer>
      <Screen>
        <Counter t={t} from={0} to={1.88} a={10} b={70} x={960} y={170} size={120} prefix="$" suffix=" TRILLION" decimals={2} color={GOLD} />
      </Screen>
    </Stage>
  );
};

/** a quiz show: the AI buzzes first every single time */
const QuizShow: React.FC<{t: number; d: number}> = ({t, d}) => {
  const ai = Math.min(9900, Math.floor(t / 6) * 900);
  const p = AP.stand(t, 2, 0.25, [0.4, 0]);
  p.face.browAng = -0.5;
  p.face.mouth = {open: 0, wide: 0.3, round: 0, teeth: 0, smile: -0.4, lipIn: 0.3};
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.4}>
        <Fill c="#1a0e3a" />
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={100 + i * 140} cy={80} r={14} fill={(Math.floor(t / 4) + i) % 2 ? GOLD : '#ff5ac8'} />
        ))}
        <rect x={560} y={150} width={800} height={160} rx={20} fill="#0c0820" stroke={GOLD} strokeWidth={8} />
        <text x={960} y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={GOLD} letterSpacing={6}>
          FACT QUIZ
        </text>
        <Floor y={880} c="#0e0824" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="contest" pose={p} outfit={ALEX} x={560} y={760} s={440} t={t} />
        <Tutor x={1360} y={400} s={0.8} t={t} color="#ff7a5a" mood="wow" />
        {[{x: 560, c: '#2a5aa8', s: 0}, {x: 1360, c: RED, s: ai}].map((pd, i) => (
          <g key={i} transform={`translate(${pd.x} 880)`}>
            <path d="M -200 0 L -170 -260 L 170 -260 L 200 0 Z" fill={pd.c} stroke={INK} strokeWidth={7} />
            <rect x={-130} y={-230} width={260} height={90} rx={10} fill="#0c0820" stroke={INK} strokeWidth={5} />
            <text x={0} y={-162} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={i ? '#ff7a7a' : '#7ad0ff'}>
              {pd.s}
            </text>
            <circle cx={0} cy={-280} r={30} fill={i && Math.floor(t / 6) % 2 ? '#ff3a3a' : '#5a5e68'} stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </SvgLayer>
      <Screen>
        <PopWord text="BZZT!" t={t} at={4} x={1600} y={420} size={70} color="#ff7a5a" rot={8} />
      </Screen>
    </Stage>
  );
};

/** ask better questions: a big question mark turns into a lightbulb */
const Questions: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = kk(t, 26, 34);
  const p = k < 0.5 ? AP.ponder(t, 3, 0.3) : AP.cheer(t, 0.5, 3);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c={mixColor('#2a3050', '#ffcf5a', k * 0.6)} />
        <Rays t={t} x={960} y={300} color="#ffffff" opacity={0.2 * k} n={14} spread={360} angle={0} len={1400} />
        <Floor y={900} c={mixColor('#1a1e30', '#e8a84a', k * 0.6)} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="qalex" pose={p} outfit={ALEX} x={960} y={1060} s={600} t={t} />
        <g transform={`translate(1000 280) scale(${1 + Math.sin(t * 0.2) * 0.04})`}>
          <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={220} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={1 - k}>
            ?
          </text>
          <g opacity={k} transform={`scale(${0.6 + 0.4 * k})`}>
            <circle r={110} fill="#fff27a" opacity={0.3} />
            <circle r={70} fill="#fff27a" stroke={INK} strokeWidth={7} />
            <rect x={-30} y={60} width={60} height={46} fill="#9aa0a8" stroke={INK} strokeWidth={6} />
          </g>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** solve unfamiliar problems: a burst pipe, Alex tightens it with a wrench */
const Pipe: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fixed = kk(t, 30, 40);
  const p = AP.present(t, 1, 3, 0.4, fixed);
  return (
    <Stage cam={push(t, d, {z: 1.0, x: 20}, {z: 1.06, x: -10})}>
      <SvgLayer depth={0.5}>
        <Fill c="#cfd8e2" />
        <Floor y={880} c="#8a96a6" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={900} y={-200} width={70} height={700} fill="#8a8e9a" stroke={INK} strokeWidth={6} />
        <rect x={900} y={460} width={800} height={70} fill="#8a8e9a" stroke={INK} strokeWidth={6} />
        <rect x={1180} y={440} width={70} height={110} rx={10} fill="#5a5e68" stroke={INK} strokeWidth={5} />
        {Array.from({length: 24}).map((_, i) => {
          const ph = (t * 0.05 + i / 24) % 1;
          return <circle key={i} cx={1215 + (i % 2 ? 1 : -1) * ph * 260} cy={460 - ph * 200 + ph * ph * 520} r={10} fill="#5ab0ff" opacity={(1 - fixed) * (1 - ph)} />;
        })}
        <ellipse cx={1215} cy={880} rx={300 * (1 - fixed * 0.3)} ry={30} fill="#5ab0ff" opacity={0.5} />
        <Lead id="pipe" pose={p} outfit={ALEX} x={820} y={1060} s={600} t={t} heldR={heldWrench} />
      </SvgLayer>
      <Screen>
        <PopWord text="FIXED!" t={t} at={34} x={1400} y={220} size={100} color="#7ad84a" rot={-5} />
      </Screen>
    </Stage>
  );
};

/** adapt fast: outfit changes in a blur */
const Adapt: React.FC<{t: number; d: number}> = ({t, d}) => {
  const outfits = [ALEX, DOCTOR, PILOT, {...ALEX, hat: {kind: 'helmet', color: GOLD}} as typeof ALEX, OFFICE[1], GRAD];
  const i = Math.floor(Math.max(0, t) / 7) % outfits.length;
  const spin = (t % 7) / 7;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#2a3050" />
        <Rays t={t} x={960} y={540} color={ORANGE} opacity={0.2} n={16} spread={360} angle={t * 2} len={1400} />
        <Floor y={900} c="#1a1e30" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="adapt" pose={AP.cheer(t, 0.5, 1)} outfit={outfits[i]} x={960} y={1060} s={620} t={t} />
        {spin < 0.3 ? <ellipse cx={960} cy={700} rx={260} ry={360} fill="#ffffff" opacity={(0.3 - spin) * 2} /> : null}
      </SvgLayer>
      <Screen>
        <PopWord text="ADAPT" t={t} at={2} x={960} y={150} size={120} color={GOLD} />
      </Screen>
    </Stage>
  );
};

/** one of the most famous men in technology: a backlit silhouette, a rocket launching far behind */
const Silhouette: React.FC<{t: number; d: number; launch?: number}> = ({t, d, launch}) => (
  <Stage cam={launch !== undefined ? push(t, d, {z: 1.18, y: -40}, {z: 1.3, y: -60}) : push(t, d, {z: 1.0}, {z: 1.15, y: -30})}>
    <SvgLayer depth={0.2}>
      <Fill c="#05070e" />
      <Glow x={960} y={560} r={600} color={ORANGE} opacity={0.4} />
      {launch !== undefined ? <Rocket t={t} x={1500} y={980} s={0.5} launch={clamp((t - launch) / 90)} /> : null}
    </SvgLayer>
    <SvgLayer depth={1}>
      <Floor y={900} c="#020306" />
      <Lead id="silmusk" pose={AP.stand(t, 1, 0.05, [0, 0])} outfit={MUSK} x={960} y={920} s={620} t={t} tint="#000000" amount={1} rim={ORANGE} />
    </SvgLayer>
    <Screen>
      <PopWord text="?" t={t} at={30} x={1240} y={300} size={180} color={GOLD} rot={10} />
    </Screen>
  </Stage>
);

export const educationShots = (): Shot[] => {
  const e2 = fAt('e2');
  const e3 = fAt('e3');
  const A: Station[] = [
    {x: 380, label: 'SCHOOL', at: 0, color: '#5ab0ff', kind: 'arch'},
    {x: 960, label: 'MEMORIZE', at: fAt('e2', 'Memorize') - e2, color: '#ffcf5a', kind: 'funnel'},
    {x: 1540, label: 'EXAM', at: fAt('e2', 'Pass') - e2, color: '#ff7a7a', kind: 'stamp'},
  ];
  const B: Station[] = [
    {x: 380, label: 'UNIVERSITY', at: 0, color: '#b88aff', kind: 'gate'},
    {x: 960, label: 'DEGREE', at: fAt('e3', 'Earn') - e3, color: GOLD, kind: 'cap'},
    {x: 1540, label: 'JOB', at: fAt('e3', 'Get', 1) - e3, color: '#7ad84a', kind: 'tie'},
  ];
  return [
    {at: fAt('e1') - 30, tr: 'dip', name: 'schoolhouse 1900', render: (t, d) => <Schoolhouse t={t} d={d} />, amb: 'birds', hits: [[10, 'bell']]},
    {at: fAt('e1', 'followed'), tr: 'zoom', name: 'formula', render: (t, d) => <Formula t={t} d={d} />, amb: 'room', hits: [[0, 'paper']]},
    {at: e2, tr: 'whip', name: 'conveyor A', render: (t, d) => <Conveyor t={t} d={d} stations={A} base={(i) => STUDENTS[i % 6]} />, amb: 'factory', hits: A.map((s) => [s.at, 'ding'] as [number, string])},
    {at: e3, tr: 'whip', name: 'conveyor B', render: (t, d) => <Conveyor t={t} d={d} stations={B} seed={3} base={(i, x) => (x > 1540 ? OFFICE[i % 3] : x > 960 ? CLASSMATES[i % 3] : STUDENTS[(i + 2) % 6])} />, amb: 'factory', hits: B.map((s) => [s.at, 'ding'] as [number, string])},
    {at: fAt('e4'), tr: 'zoom', name: 'repeat', render: (t, d) => <Repeat t={t} d={d} />, amb: 'factory', hits: [[0, 'boing'], [20, 'tick']]},
    {at: fAt('e5'), tr: 'dip', name: 'built the world', render: (t, d) => <BuiltWorld t={t} d={d} />, amb: 'city', hits: [[0, 'swell']]},
    {at: fAt('e5', 'gave'), tr: 'whip', name: 'better life', render: (t, d) => <BetterLife t={t} d={d} />, amb: 'birds', hits: [[4, 'sparkle']]},
    {at: fAt('e6'), tr: 'cut', name: 'snail', render: (t, d) => <Snail t={t} d={d} />, amb: 'birds', hits: [[30, 'jet']]},
    {at: fAt('e7'), tr: 'dip', name: 'century', render: (t, d) => <Century t={t} d={d} />, amb: 'room', hits: [[0, 'whoosh']]},
    {at: fAt('e7', 'Rows'), tr: 'whip', name: 'rows', render: (t, d) => <Rows t={t} d={d} />, amb: 'room', hits: []},
    {at: fAt('e7', 'teacher'), tr: 'whip', name: 'teacher', render: (t, d) => <Teacher t={t} d={d} />, amb: 'room', hits: [[0, 'chalk']]},
    {at: fAt('e7', 'bell') - 6, tr: 'cut', name: 'bell', render: (t, d) => <Bell t={t} d={d} />, amb: 'room', hits: [[4, 'bell'], [12, 'pop'], [15, 'pop'], [18, 'pop']]},
    {at: fAt('e8'), tr: 'dip', name: 'flashcards', render: (t, d) => <Flashcards t={t} d={d} />, amb: 'room', hits: [[0, 'flip']]},
    {at: fAt('e8', 'that'), tr: 'whip', name: 'capital', render: (t, d) => <Capital t={t} d={d} />, amb: 'room', hits: [[18, 'ding']]},
    {at: fAt('e9'), tr: 'whip', name: 'cookbook', render: (t, d) => <Cookbook t={t} d={d} />, amb: 'kitchen', hits: [[4, 'sparkle']]},
    {at: fAt('e9', 'not'), tr: 'cut', name: 'burnt', render: (t, d) => <Burnt t={t} d={d} />, amb: 'kitchen', hits: [[0, 'poof'], [6, 'alarm']]},
    {at: fAt('e10'), tr: 'dip', name: 'bill grows', render: (t, d) => <BillGrows t={t} d={d} />, amb: 'void', hits: [[0, 'printer']]},
    {at: fAt('e10', 'student'), tr: 'zoom', name: 'debt mountain', render: (t, d) => <DebtMountain t={t} d={d} />, amb: 'wind', hits: [[10, 'riser'], [70, 'boom']]},
    {at: fAt('e11'), tr: 'flash', name: 'quiz show', render: (t, d) => <QuizShow t={t} d={d} />, amb: 'gameshow', hits: [[4, 'buzzer'], [40, 'buzzer'], [76, 'buzzer']]},
    {at: fAt('e12'), tr: 'whip', name: 'questions', render: (t, d) => <Questions t={t} d={d} />, amb: 'room', hits: [[26, 'ding']]},
    {at: fAt('e12', 'solve'), tr: 'whip', name: 'pipe', render: (t, d) => <Pipe t={t} d={d} />, amb: 'water', hits: [[30, 'ratchet'], [34, 'ding']]},
    {at: fAt('e12', 'and'), tr: 'whip', name: 'adapt', render: (t, d) => <Adapt t={t} d={d} />, amb: 'room', hits: [[0, 'swoosh'], [7, 'swoosh'], [14, 'swoosh'], [21, 'swoosh']]},
    {at: fAt('e13'), tr: 'dip', name: 'silhouette', render: (t, d) => <Silhouette t={t} d={d} />, amb: 'void', hits: [[0, 'drone'], [30, 'sting']]},
    {at: fAt('e13', 'something'), tr: 'cut', name: 'silhouette rocket', render: (t, d) => <Silhouette t={t} d={d} launch={20} />, amb: 'void', hits: [[20, 'rocket']]},
  ];
};
