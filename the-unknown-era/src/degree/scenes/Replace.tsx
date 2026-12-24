/**
 * CHAPTER 5 — Will AI Replace Your Degree? (4:37 – 6:06). A hard job to fill; ten years ago a team of graduates,
 * weeks of meetings, gallons of coffee; today AI ticks off code, report, numbers, design; will professionals vanish?
 * No: doctors, engineers, pilots; skills shifting; WEF 170M / 92M; 39% of skills; states drop degree requirements;
 * the interview of the future; Musk's 2023 and 2024 predictions, clearly labelled; every degree about to be tested.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {Skyline} from '../../ww3doc/components/Nature';
import {Boardroom, Chair, KeynoteStage} from '../../aidoc/components/Sets';
import {Pie} from '../../aidoc/components/Kit';
import {
  AP, ALEX, Bubble, CLASSMATES, CYAN, CalendarFlip, Coffee, Counter, DOCTOR, Diploma, Doc, Fill, Floor, FONT, GOLD, GRAD, Glow, INK, INTERVIEWER, InterviewRoom, KeyCard, Lead, MUSK, OFFICE, ORANGE, PILOT,
  PopWord, QuoteCard, RED, Rays, Screen, SpotCone, Stage, SvgLayer, Sym, TEACHER, TableFront, Tutor, clamp, easeInOut, easeOut, fAt, heldScroll, heldPhone, kk, mixColor, noise, push, Motes, ENGINEER,
} from './shared';

const talk = (p: ReturnType<typeof AP.stand>, t: number) => {
  const n = Math.max(0, noise(t * 0.32, 5) * 0.55 + 0.45 * Math.abs(noise(t * 0.8, 9)));
  p.face.mouth = {...p.face.mouth, open: n * 0.55, smile: 0.1};
  return p;
};

/** a company with a hard job to fill: HELP WANTED blinks on an office tower */
const HelpWanted: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.ponder(t, 2, 0.3);
  return (
    <Stage cam={push(t, d, {z: 1.0, y: -20}, {z: 1.08, y: 10})}>
      <SvgLayer depth={0.3}>
        <Fill c="#8ac8ea" />
        <Skyline seed={21} base={880} hMin={200} hMax={500} color="#6a8aaa" lit={0} t={t} outline={false} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <g transform="translate(1240 880)">
          <rect x={-300} y={-760} width={600} height={760} fill="#3a4a6a" stroke={INK} strokeWidth={8} />
          {Array.from({length: 30}).map((_, i) => (
            <rect key={i} x={-260 + (i % 5) * 108} y={-720 + Math.floor(i / 5) * 116} width={80} height={80} fill="#9ad0f0" stroke={INK} strokeWidth={4} />
          ))}
          <rect x={-240} y={-860} width={480} height={110} rx={12} fill={(Math.floor(t / 10) % 2 ? '#ff5a4a' : '#ff9a3a')} stroke={INK} strokeWidth={6} />
          <text x={0} y={-786} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff">
            HELP WANTED
          </text>
        </g>
        <Floor y={880} c="#9aa4b0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="boss" pose={p} outfit={OFFICE[1]} x={560} y={1060} s={620} t={t} />
      </SvgLayer>
      <Screen>
        <Sym x={640} y={300} t={t} kind="?" at={10} />
      </Screen>
    </Stage>
  );
};

/** ten years ago: a whole team of graduates crammed into one office */
const GradTeam: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#dfe6ee" />
      <Floor y={900} c="#8a96a6" />
      <g transform="translate(160 110)">
        <rect width={260} height={90} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
        <text x={130} y={64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={INK}>
          2016
        </text>
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      {Array.from({length: 9}).map((_, i) => {
        const row = Math.floor(i / 5);
        return <Lead key={i} id={`gt${i}`} pose={AP.stand(t, i, (i % 2 ? -0.3 : 0.3), [0, 0])} outfit={i % 3 === 0 ? GRAD : CLASSMATES[i % 3]} x={180 + (i % 5) * 390 + row * 190} y={(row ? 1080 : 980)} s={row ? 520 : 440} t={t} />;
      })}
    </SvgLayer>
  </Stage>
);

/** weeks of meetings: the boardroom, people dozing, the calendar flipping */
const Meetings: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -20}, {z: 1.06, x: 20})}>
    <SvgLayer depth={0.6}>
      <Boardroom t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2].map((i) => (
        <Lead key={i} id={`mt${i}`} pose={AP.slump(t, i, 1)} outfit={OFFICE[i]} x={460 + i * 500} y={1060} s={480} t={t} />
      ))}
      <TableFront x={960} y={820} w={1600} color="#5a3e28" />
      <Sym x={520} y={460} t={t} kind="zzz" at={2} />
      <Sym x={1520} y={460} t={t + 20} kind="zzz" at={2} />
      <CalendarFlip t={t} x={1700} y={200} s={0.8} month="WEEK" from={1} to={6} a={0} b={36} />
    </SvgLayer>
  </Stage>
);

/** gallons of coffee: cups stack into a tower */
const CoffeeTower: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.min(24, Math.floor(t / 1.6));
  return (
    <Stage cam={push(t, d, {z: 1.0, y: 0}, {z: 0.9, y: -60})}>
      <SvgLayer depth={0.5}>
        <Fill c="#6a4a32" />
        <Glow x={960} y={600} r={700} color="#ffd88a" opacity={0.2} />
        <Floor y={900} c="#3a2a1e" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: n}).map((_, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          return <Coffee key={i} x={780 + col * 120 + (row % 2) * 60 - (row > 3 ? 0 : 0)} y={900 - row * 80} s={1.1} t={t + i * 7} empty={row < Math.floor((n - 1) / 4)} />;
        })}
      </SvgLayer>
      <Screen>
        <PopWord text="☕ × ∞" t={t} at={10} x={1500} y={220} size={110} color={GOLD} rot={6} />
      </Screen>
    </Stage>
  );
};

/** today AI helps: four task cards tick themselves off while Alex sits back with the AI */
const Checklist: React.FC<{t: number; d: number; ticks: number[]}> = ({t, d, ticks}) => {
  const items = ['CODE', 'REPORT', 'NUMBERS', 'DESIGN'];
  const p = AP.sitSmile(t, 3, 0.3);
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <Fill c="#141c30" />
        <Glow x={1300} y={500} r={700} color={CYAN} opacity={0.18} />
        <Floor y={900} c="#0c1220" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {items.map((it, i) => {
          const k = kk(t, ticks[i], ticks[i] + 6);
          const x = 1000 + (i % 2) * 420;
          const y = 200 + Math.floor(i / 2) * 260;
          return (
            <g key={it} transform={`translate(${x} ${y})`}>
              <rect x={0} y={0} width={380} height={210} rx={20} fill={mixColor('#1a2640', '#18402e', k)} stroke={mixColor('#3a5a8a', '#7ad84a', k)} strokeWidth={6} />
              <text x={30} y={80} fontFamily={FONT} fontWeight={900} fontSize={52} fill="#e8f0ff">
                {it}
              </text>
              {[0, 1].map((l) => (
                <rect key={l} x={30} y={110 + l * 34} width={220 - l * 60} height={16} rx={8} fill="#3a5a8a" />
              ))}
              {k > 0 ? <path d={`M 280 110 L 310 145 L 360 70`} fill="none" stroke="#7ad84a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={160} strokeDashoffset={160 * (1 - k)} /> : null}
            </g>
          );
        })}
        <Lead id="alexchk" pose={p} outfit={ALEX} x={420} y={1080} s={600} t={t} />
        <Tutor x={760} y={330} s={0.55} t={t} mood="smile" />
      </SvgLayer>
    </Stage>
  );
};

/** will every professional disappear? doctor, engineer, pilot, teacher fade to ghosts; "No." brings them back */
const Professionals: React.FC<{t: number; d: number; back?: boolean}> = ({t, d, back}) => {
  const cast = [DOCTOR, ENGINEER[0], PILOT, TEACHER];
  return (
    <Stage cam={back ? push(t, d, {z: 1.1}, {z: 1.0}) : push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c={back ? '#ffcf6a' : '#141a2a'} />
        {back ? <Rays t={t} x={960} y={500} color="#ffffff" opacity={0.3} n={16} spread={360} angle={t} len={1500} /> : <Glow x={960} y={600} r={700} color="#5a7aff" opacity={0.15} />}
        <Floor y={900} c={back ? '#e8a84a' : '#0c101c'} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {cast.map((o, i) => {
          const fade = back ? 1 - kk(t, 0, 8) * 0 : 1 - 0.85 * kk(t, 10 + i * 12, 22 + i * 12);
          const p = back ? AP.cheer(t, 1, i) : AP.stand(t, i, 0.2);
          if (!back && fade < 0.6) {
            p.face.eyes = 'wide';
          }
          return (
            <g key={i} opacity={back ? 1 : fade}>
              <Lead id={`pro${i}`} pose={p} outfit={o} x={360 + i * 400} y={1060} s={560} t={t} tint={back ? undefined : '#5a7aff'} amount={back ? 0 : (1 - fade) * 0.8} />
            </g>
          );
        })}
      </SvgLayer>
      <Screen>{back ? <PopWord text="NO." t={t} at={0} x={960} y={210} size={200} color={RED} stroke="#ffffff" /> : <Sym x={1500} y={260} t={t} kind="?" at={30} />}</Screen>
    </Stage>
  );
};

/** three panels: a surgeon, an engineer at a bridge, a pilot in a cockpit */
const Triptych: React.FC<{t: number; d: number; b: number; c: number}> = ({t, d, b, c}) => {
  const panel = (i: number, at: number, node: React.ReactNode) => {
    const k = easeOut(clamp((t - at) / 10));
    return (
      <g transform={`translate(${40 + i * 620} ${(1 - k) * 1100 + 60})`}>
        <clipPath id={`tri${i}`}>
          <rect x={0} y={0} width={600} height={960} rx={24} />
        </clipPath>
        <g clipPath={`url(#tri${i})`}>{node}</g>
        <rect x={0} y={0} width={600} height={960} rx={24} fill="none" stroke="#ffffff" strokeWidth={8} />
      </g>
    );
  };
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.03})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0f1c" />
        {panel(0, 0, (
          <g>
            <rect width={600} height={960} fill="#cfeee8" />
            <ellipse cx={300} cy={60} rx={220} ry={50} fill="#ffffff" />
            <Lead id="surg" pose={AP.present(t, 1, 1, 0.3, 1)} outfit={{...DOCTOR, body: '#5ab8a8', bodyShade: '#4a9888'}} x={300} y={1000} s={720} t={t} />
          </g>
        ))}
        {panel(1, b, (
          <g>
            <rect width={600} height={960} fill="#9ad4f2" />
            <path d="M -50 700 Q 300 420 650 700" fill="none" stroke="#c84a3a" strokeWidth={30} />
            {Array.from({length: 9}).map((_, i) => (
              <line key={i} x1={-20 + i * 80} y1={700 - Math.sin((i / 8) * Math.PI) * 220} x2={-20 + i * 80} y2={720} stroke="#c84a3a" strokeWidth={8} />
            ))}
            <rect x={-50} y={710} width={700} height={30} fill="#5a5a62" />
            <Lead id="eng" pose={AP.idleLook(t, 2, 0.3, [0.4, -0.3])} outfit={{...ENGINEER[0], hat: {kind: 'helmet', color: GOLD}}} x={300} y={1040} s={640} t={t} heldR={heldScroll} />
          </g>
        ))}
        {panel(2, c, (
          <g>
            <rect width={600} height={960} fill="#2a3a5a" />
            <path d="M 0 0 L 600 0 L 600 380 Q 300 300 0 380 Z" fill="#7ab8e8" />
            <rect x={0} y={640} width={600} height={320} fill="#1a1e26" />
            {Array.from({length: 12}).map((_, i) => (
              <circle key={i} cx={60 + (i % 6) * 96} cy={700 + Math.floor(i / 6) * 70} r={18} fill={i % 3 ? '#3ad87a' : '#ffcf5a'} />
            ))}
            <Lead id="pilot" pose={AP.sitListen(t, 3, 0.1)} outfit={PILOT} x={300} y={1040} s={620} t={t} />
          </g>
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** and thank goodness for that: a nervous passenger relaxes, waves at the human pilot */
const Relief: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t < 18 ? AP.stand(t, 1, 0.3) : AP.cheer(t, 0.7, 1);
  if (t < 18) p.face.sweat = 1;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c="#e8ecf2" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${260 + i * 520} 260)`}>
            <rect x={-90} y={-130} width={180} height={260} rx={90} fill="#9ad4f2" stroke={INK} strokeWidth={8} />
            <ellipse cx={((t * 3 + i * 60) % 260) - 130} cy={-30} rx={50} ry={16} fill="#ffffff" />
          </g>
        ))}
        <Floor y={880} c="#5a6a8a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="pass" pose={p} outfit={ALEX} x={760} y={1060} s={620} t={t} />
        <Lead id="pilot2" pose={AP.stand(t, 2, -0.3)} outfit={PILOT} x={1500} y={1060} s={640} t={t} facing={-1} />
      </SvgLayer>
      <Screen>
        <PopWord text="PHEW." t={t} at={18} x={760} y={220} size={110} color={GOLD} rot={-4} />
      </Screen>
    </Stage>
  );
};

/** the skills employers want are shifting fast: a split-flap board flips */
const FlapBoard: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rows = [
    ['PROMPTING', '▲'],
    ['DATA LITERACY', '▲'],
    ['CREATIVE THINKING', '▲'],
    ['ROTE MEMORY', '▼'],
    ['MANUAL TYPING', '▼'],
  ];
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0c12" />
        <rect x={260} y={110} width={1400} height={760} rx={20} fill="#16181e" stroke="#2a2e38" strokeWidth={8} />
        <text x={330} y={190} fontFamily={FONT} fontWeight={900} fontSize={44} fill={GOLD} letterSpacing={8}>
          SKILLS IN DEMAND
        </text>
        {rows.map(([name, arrow], i) => {
          const settle = 8 + i * 6;
          return (
            <g key={i} transform={`translate(330 ${250 + i * 120})`}>
              {name.split('').map((ch, j) => {
                const done = t > settle + j * 0.8;
                const c = done ? ch : chars[Math.floor(noise(t * 2 + j * 7 + i * 13, 4) * 13 + 13) % 26];
                return (
                  <g key={j} transform={`translate(${j * 56} 0)`}>
                    <rect x={0} y={0} width={50} height={86} rx={6} fill="#22252e" />
                    <line x1={0} y1={43} x2={50} y2={43} stroke="#0a0c12" strokeWidth={3} />
                    <text x={25} y={64} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={56} fill="#f2f2f2">
                      {c === ' ' ? '' : c}
                    </text>
                  </g>
                );
              })}
              <text x={1180} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={arrow === '▲' ? '#7ad84a' : '#ff5a4a'} opacity={kk(t, settle + 14, settle + 18)}>
                {arrow}
              </text>
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** a research report lands on a desk (World Economic Forum, Future of Jobs 2025) */
const Report: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.1, r: -3}, {z: 1.0, r: 0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#2a2018" />
      <Glow x={960} y={540} r={700} color="#ffd88a" opacity={0.25} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Doc x={660} y={140 - (1 - easeOut(clamp(t / 12))) * 600} w={600} h={780} t={t} title="FUTURE OF JOBS" sub="REPORT · 2025" lines={10} rot={-4} />
    </SvgLayer>
  </Stage>
);

/** 170 million jobs created, 92 million displaced: people icons fill in green, then grey out red */
const JobsBars: React.FC<{t: number; d: number; red: number}> = ({t, d, red}) => {
  const icon = (x: number, y: number, c: string, k: number) => (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
      <circle cx={0} cy={-26} r={12} fill={c} />
      <path d="M -16 14 Q -16 -10 0 -10 Q 16 -10 16 14 Z" fill={c} />
    </g>
  );
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0f1c" />
        {Array.from({length: 170}).map((_, i) => icon(200 + (i % 17) * 44, 330 + Math.floor(i / 17) * 64, '#5ad87a', kk(t, i * 0.25, i * 0.25 + 6)))}
        {Array.from({length: 92}).map((_, i) => icon(1100 + (i % 14) * 44, 330 + Math.floor(i / 14) * 64, '#ff5a4a', kk(t, red + i * 0.25, red + i * 0.25 + 6)))}
      </SvgLayer>
      <Screen>
        <Counter t={t} from={0} to={170} a={0} b={44} x={560} y={170} size={100} prefix="+" suffix="M" color="#5ad87a" />
        <text x={560} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#c8f0d0" letterSpacing={6}>
          JOBS CREATED
        </text>
        <g opacity={kk(t, red, red + 8)}>
          <Counter t={t} from={0} to={92} a={red} b={red + 30} x={1400} y={170} size={100} prefix="−" suffix="M" color="#ff5a4a" />
          <text x={1400} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#ffc8c8" letterSpacing={6}>
            JOBS DISPLACED
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** 39% of core skills to change: a pie fills; a worker's toolbox swaps tools */
const SkillsPie: React.FC<{t: number; d: number}> = ({t, d}) => {
  const share = 0.39 * easeOut(clamp(t / 40));
  return (
    <Stage cam={push(t, d, {z: 1.05}, {z: 1.0})}>
      <SvgLayer depth={1}>
        <Fill c="#0e1424" />
        <Pie cx={1260} cy={540} r={300} share={share} color={ORANGE} base="#24304a" />
        <circle cx={1260} cy={540} r={300} fill="none" stroke="#ffffff" strokeWidth={6} />
        <Lead id="worker" pose={AP.idleLook(t, 3, 0.4, [0.5, -0.1])} outfit={OFFICE[2]} x={500} y={1060} s={640} t={t} />
      </SvgLayer>
      <Screen>
        <KeyCard t={t} at={30} x={1260} y={560} top="CORE SKILLS CHANGING" big={`${Math.round(share * 100)}%`} color="#ffffff" size={130} />
      </Screen>
    </Stage>
  );
};

/** more than half the states: 50 tiles, 27 turn green */
const States: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
    <SvgLayer depth={1}>
      <Fill c="#0e1424" />
      {Array.from({length: 50}).map((_, i) => {
        const order = (i * 37) % 50;
        const on = order < 27 ? kk(t, 6 + order * 1.6, 10 + order * 1.6) : 0;
        const x = 260 + (i % 10) * 142;
        const y = 220 + Math.floor(i / 10) * 132;
        return <rect key={i} x={x} y={y} width={124} height={114} rx={14} fill={mixColor('#2a3450', '#3ad87a', on)} stroke={INK} strokeWidth={4} transform={`scale(1)`} />;
      })}
    </SvgLayer>
    <Screen>
      <KeyCard t={t} at={60} x={960} y={130} top="" big="MORE THAN HALF THE STATES" color="#ffffff" size={64} />
    </Screen>
  </Stage>
);

/** dropped degree requirements: a red marker strikes the line on a job posting */
const Posting: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(clamp((t - 10) / 14));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
      <SvgLayer depth={1}>
        <Fill c="#1a2030" />
        <g transform="translate(960 540) rotate(-2)">
          <rect x={-480} y={-360} width={960} height={720} rx={12} fill="#ffffff" stroke={INK} strokeWidth={7} />
          <text x={-420} y={-270} fontFamily={FONT} fontWeight={900} fontSize={58} fill={INK}>
            JOB OPENING
          </text>
          <text x={-420} y={-210} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#6a7280">
            Example: a state government job
          </text>
          <text x={-420} y={-80} fontFamily={FONT} fontWeight={800} fontSize={44} fill={INK}>
            ✓ Problem solving
          </text>
          <text x={-420} y={0} fontFamily={FONT} fontWeight={800} fontSize={44} fill={INK}>
            ✓ Teamwork
          </text>
          <text x={-420} y={80} fontFamily={FONT} fontWeight={800} fontSize={44} fill={INK}>
            ✓ Bachelor's degree required
          </text>
          <line x1={-430} y1={66} x2={-430 + 720 * k} y2={66} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <text x={-420} y={180} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#2a9a4a" opacity={kk(t, 26, 32)}>
            + Skills-based: show what you can do
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** the job interview of the future: a glowing room, Alex walks in */
const FutureInterview: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.08, x: 30})}>
    <SvgLayer depth={0.5}>
      <InterviewRoom t={t} future={1} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="fiA" pose={AP.walk(t, 0.025, 1)} outfit={ALEX} x={200 + t * 5} y={1060} s={600} t={t} />
      <Lead id="fiI" pose={AP.sitListen(t, 2, -0.4)} outfit={INTERVIEWER} x={1420} y={1060} s={560} t={t} facing={-1} />
      <TableFront x={1300} y={820} w={700} color="#2a3450" />
    </SvgLayer>
  </Stage>
);

/** she doesn't ask where you studied: the diploma slides off the desk */
const NotWhere: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeIn2(clamp((t - 8) / 20));
  return (
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <InterviewRoom t={t} future={1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="nwI" pose={AP.crossed(t, 2, -0.3)} outfit={INTERVIEWER} x={1380} y={1060} s={600} t={t} facing={-1} />
        <TableFront x={960} y={800} w={1200} color="#2a3450" />
        <Diploma x={760 - k * 200} y={760 + k * 500} s={0.3} t={t} rot={-80 + k * -40} />
      </SvgLayer>
    </Stage>
  );
};
const easeIn2 = (x: number) => x * x;

/** she asks: what can you actually do? */
const WhatCan: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.speak(t, 3, -0.2, false);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.15, y: -40})}>
      <SvgLayer depth={0.5}>
        <InterviewRoom t={t} future={1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="wcI" pose={p} outfit={INTERVIEWER} x={1100} y={1300} s={900} t={t} facing={-1} />
      </SvgLayer>
      <Screen>
        <Bubble x={560} y={260} text="What can you actually do?" t={t} at={6} w={720} size={50} tail="right" />
      </Screen>
    </Stage>
  );
};

/** can you solve a real problem? Alex rebuilds a broken robot */
const Solve: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fixed = kk(t, 20, 28);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <InterviewRoom t={t} future={1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="slA" pose={AP.present(t, 1, 2, 0.4, fixed)} outfit={ALEX} x={620} y={1060} s={600} t={t} />
        <TableFront x={1200} y={820} w={800} color="#2a3450" />
        <g transform={`translate(1200 ${720 - fixed * 20})`}>
          <rect x={-90} y={-70} width={180} height={120} rx={26} fill="#e8ecf2" stroke={INK} strokeWidth={6} />
          <circle cx={-36} cy={-14} r={18} fill={fixed > 0.5 ? CYAN : '#5a5e68'} />
          <circle cx={36} cy={-14} r={18} fill={fixed > 0.5 ? CYAN : '#5a5e68'} />
          <rect x={-60} y={50} width={30} height={50} fill="#9aa0a8" stroke={INK} strokeWidth={4} transform={`rotate(${(1 - fixed) * 50} -45 50)`} />
          <rect x={30} y={50} width={30} height={50} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
        </g>
      </SvgLayer>
      <Screen>
        <PopWord text="✓" t={t} at={24} x={1420} y={420} size={160} color="#7ad84a" />
      </Screen>
    </Stage>
  );
};

/** can you build something people want? an app; hearts float up from a crowd of phones */
const Build: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#2a1a4a" />
      <Glow x={960} y={500} r={700} color="#ff5ac8" opacity={0.2} />
      <Floor y={900} c="#1a1030" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="bdA" pose={AP.cheer(t, 0.6, 2)} outfit={ALEX} x={960} y={1060} s={620} t={t} heldR={heldPhone} />
      {Array.from({length: 18}).map((_, i) => {
        const ph = (t * 0.02 + i / 18) % 1;
        const x = 200 + ((i * 271) % 1520);
        const y = 980 - ph * 800;
        return (
          <path key={i} transform={`translate(${x + Math.sin(t * 0.1 + i) * 20} ${y}) scale(${0.8 + (i % 3) * 0.3})`} d="M 0 12 C -30 -12 -20 -40 0 -24 C 20 -40 30 -12 0 12 Z" fill="#ff5a8a" stroke={INK} strokeWidth={3} opacity={Math.sin(ph * Math.PI)} />
        );
      })}
    </SvgLayer>
    <Screen>
      <Counter t={t} from={0} to={10000} a={6} b={60} x={1500} y={200} size={90} suffix=" users" color="#ffffff" />
    </Screen>
  </Stage>
);

/** London, 2023: Musk on stage in conversation (wide shot) */
const London: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
    <SvgLayer depth={0.4}>
      <Fill c="#0c1426" />
      <rect x={460} y={100} width={1000} height={380} rx={14} fill="#141c34" stroke="#2a3a6a" strokeWidth={6} />
      <text x={960} y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#e8f0ff" letterSpacing={8}>
        LONDON · 2023
      </text>
      <text x={960} y={340} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#8ab0ff" letterSpacing={10}>
        A CONVERSATION ON A.I.
      </text>
      <path d="M -100 900 L 2020 900 L 1800 780 L 120 780 Z" fill="#141c2e" stroke={INK} strokeWidth={6} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Chair x={760} y={900} s={0.9} color="#2a3a5a" />
      <Chair x={1160} y={900} s={0.9} color="#2a3a5a" />
      <Lead id="muskldn" pose={talk(AP.sitListen(t, 1, 0.4), t)} outfit={MUSK} x={760} y={900} s={430} t={t} />
      <Lead id="hostldn" pose={AP.sitListen(t, 2, -0.4)} outfit={OFFICE[0]} x={1160} y={900} s={430} t={t} facing={-1} />
      {Array.from({length: 16}).map((_, i) => (
        <circle key={i} cx={-40 + i * 130} cy={1060 + (i % 2) * 20} r={60} fill="#06080e" />
      ))}
    </SvgLayer>
  </Stage>
);

/** Paris, 2024: Musk appears on a big video screen above a tech-conference hall (wide shot) */
const ParisScreen: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
    <SvgLayer depth={0.5}>
      <KeynoteStage
        t={t}
        color="#b88aff"
        crowd={1}
        screen={
          <g clipPath="url(#parisclip)">
            <clipPath id="parisclip">
              <rect x={260} y={60} width={1400} height={620} rx={14} />
            </clipPath>
            <rect x={260} y={60} width={1400} height={620} fill="#1a1030" />
            <Lead id="muskvid" pose={talk(AP.stand(t, 2, 0.1, [0, 0]), t)} outfit={MUSK} x={960} y={980} s={720} t={t} rim="#b88aff" />
            <rect x={300} y={90} width={150} height={44} rx={8} fill={RED} />
            <text x={375} y={122} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#fff">
              LIVE
            </text>
          </g>
        }
      />
    </SvgLayer>
  </Stage>
);

/** predictions, not facts: a crystal ball labelled PREDICTION */
const Crystal: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
    <SvgLayer depth={0.5}>
      <Fill c="#140c24" />
      <Glow x={960} y={480} r={600} color="#b88aff" opacity={0.35} />
      <Motes t={t} n={40} color="#d8c8ff" opacity={0.5} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <path d="M 760 820 L 1160 820 L 1080 700 L 840 700 Z" fill="#5a3a22" stroke={INK} strokeWidth={7} />
      <circle cx={960} cy={500} r={240} fill="#7a5ac8" opacity={0.35} stroke="#d8c8ff" strokeWidth={8} />
      <circle cx={960} cy={500} r={240} fill="none" stroke={INK} strokeWidth={6} />
      <path d="M 840 400 Q 900 330 1000 340" fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={14} strokeLinecap="round" />
      {Array.from({length: 6}).map((_, i) => (
        <circle key={i} cx={960 + Math.cos(t * 0.05 + i) * 120} cy={500 + Math.sin(t * 0.07 + i * 2) * 100} r={30} fill="#d8c8ff" opacity={0.2} />
      ))}
    </SvgLayer>
    <Screen>
      <g transform={`translate(1140 860) rotate(-3)`}>
        <rect x={-260} y={-50} width={520} height={100} rx={12} fill="#b88aff" stroke={INK} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={INK} letterSpacing={6}>
          PREDICTION
        </text>
      </g>
      <g opacity={kk(t, 30, 36)} transform="translate(1520 260) rotate(12)">
        <rect x={-160} y={-50} width={320} height={100} rx={12} fill="none" stroke="#9aa0b0" strokeWidth={8} strokeDasharray="20 12" />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#9aa0b0">
          ≠ FACT
        </text>
      </g>
    </Screen>
  </Stage>
);

/** every degree is about to be tested: a diploma under an exam spotlight; a robotic examiner looms */
const Tested: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.18, y: -20}, 0.2, 3)}>
    <SvgLayer depth={0.3}>
      <Fill c="#05070c" />
      <SpotCone x={960} y={860} k={1} w={460} top={-300} color="#cfe4ff" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <TableFront x={960} y={820} w={900} color="#2a2e38" />
      <Diploma x={960} y={640} s={0.42} t={t} scan={clamp((t - 30) / 80)} />
      <g opacity={0.5 + 0.5 * kk(t, 10, 40)}>
        <circle cx={1580} cy={300} r={90} fill="#0c1424" stroke={CYAN} strokeWidth={6} />
        <circle cx={1580} cy={300} r={30} fill={RED} opacity={0.6 + 0.4 * Math.sin(t * 0.3)} />
      </g>
    </SvgLayer>
    <Screen>
      <PopWord text="TESTED." t={t} at={90} x={960} y={190} size={140} color="#ffffff" rot={0} />
    </Screen>
  </Stage>
);

export const replaceShots = (): Shot[] => {
  const r3 = fAt('r3');
  const ticks = [fAt('r3', 'write') - r3 + 6, fAt('r3', 'draft') - r3 + 6, fAt('r3', 'crunch') - r3 + 6, fAt('r3', 'sketch') - r3 + 6];
  const tri = fAt('r5', 'Doctors');
  const red = fAt('r7', 'ninety') - fAt('r7', 'one');
  return [
    {at: fAt('r1') - 30, tr: 'dip', name: 'help wanted', render: (t, d) => <HelpWanted t={t} d={d} />, amb: 'city', hits: [[0, 'whoosh']]},
    {at: fAt('r2'), tr: 'whip', name: 'grad team', render: (t, d) => <GradTeam t={t} d={d} />, amb: 'office', hits: [[0, 'pop']]},
    {at: fAt('r2', 'Weeks'), tr: 'whip', name: 'meetings', render: (t, d) => <Meetings t={t} d={d} />, amb: 'office', hits: [[0, 'flip'], [18, 'flip']]},
    {at: fAt('r2', 'Gallons'), tr: 'whip', name: 'coffee tower', render: (t, d) => <CoffeeTower t={t} d={d} />, amb: 'office', hits: [[0, 'pour'], [10, 'pop']]},
    {at: r3, tr: 'glitch', name: 'ai checklist', render: (t, d) => <Checklist t={t} d={d} ticks={ticks} />, amb: 'servers', hits: ticks.map((k) => [k, 'ding'] as [number, string])},
    {at: fAt('r4'), tr: 'dip', name: 'professionals fade', render: (t, d) => <Professionals t={t} d={d} />, amb: 'void', hits: [[0, 'drone'], [10, 'whoosh'], [22, 'whoosh'], [34, 'whoosh']]},
    {at: fAt('r5'), tr: 'flash', name: 'NO', render: (t, d) => <Professionals t={t} d={d} back />, amb: 'cheer', hits: [[0, 'boom']]},
    {at: tri, tr: 'whip', name: 'triptych', render: (t, d) => <Triptych t={t} d={d} b={fAt('r5', 'engineers') - tri} c={fAt('r5', 'pilots') - tri} />, amb: 'room', hits: [[0, 'swoosh'], [fAt('r5', 'engineers') - tri, 'swoosh'], [fAt('r5', 'pilots') - tri, 'swoosh']]},
    {at: fAt('r5', 'and', 1), tr: 'whip', name: 'relief', render: (t, d) => <Relief t={t} d={d} />, amb: 'plane', hits: [[18, 'sigh']]},
    {at: fAt('r6'), tr: 'zoom', name: 'flap board', render: (t, d) => <FlapBoard t={t} d={d} />, amb: 'station', hits: [[0, 'flap']]},
    {at: fAt('r7'), tr: 'dip', name: 'report', render: (t, d) => <Report t={t} d={d} />, amb: 'room', hits: [[0, 'thud']]},
    {at: fAt('r7', 'one'), tr: 'zoom', name: 'jobs bars', render: (t, d) => <JobsBars t={t} d={d} red={red} />, amb: 'servers', hits: [[0, 'riser'], [red, 'drop']]},
    {at: fAt('r8'), tr: 'whip', name: 'skills pie', render: (t, d) => <SkillsPie t={t} d={d} />, amb: 'servers', hits: [[30, 'ding']]},
    {at: fAt('r9'), tr: 'whip', name: 'states', render: (t, d) => <States t={t} d={d} />, amb: 'servers', hits: [[6, 'tick']]},
    {at: fAt('r9', 'dropped'), tr: 'zoom', name: 'posting', render: (t, d) => <Posting t={t} d={d} />, amb: 'room', hits: [[10, 'marker']]},
    {at: fAt('r10'), tr: 'glitch', name: 'future interview', render: (t, d) => <FutureInterview t={t} d={d} />, amb: 'future', hits: [[0, 'door']]},
    {at: fAt('r11'), tr: 'cut', name: 'not where', render: (t, d) => <NotWhere t={t} d={d} />, amb: 'future', hits: [[8, 'slide']]},
    {at: fAt('r12'), tr: 'cut', name: 'what can you do', render: (t, d) => <WhatCan t={t} d={d} />, amb: 'future', hits: [[6, 'sting']]},
    {at: fAt('r13'), tr: 'whip', name: 'solve', render: (t, d) => <Solve t={t} d={d} />, amb: 'future', hits: [[20, 'ratchet'], [24, 'ding']]},
    {at: fAt('r13', 'Can', 1), tr: 'whip', name: 'build', render: (t, d) => <Build t={t} d={d} />, amb: 'cheer', hits: [[6, 'pop']]},
    {at: fAt('r14'), tr: 'dip', name: 'london', render: (t, d) => <London t={t} d={d} />, amb: 'hall', hits: [[0, 'drone']]},
    {at: fAt('r14', 'there'), tr: 'flash', name: 'quote no job', render: (t, d) => <QuoteCard t={t} d={d} lines={['THERE WILL COME', 'A POINT WHERE', 'NO JOB IS NEEDED.']} hl={['NO', 'JOB']} who="ELON MUSK · NOVEMBER 2023" at={0} gap={8} />, amb: 'void', hits: [[0, 'boom']]},
    {at: fAt('r15'), tr: 'dip', name: 'paris screen', render: (t, d) => <ParisScreen t={t} d={d} />, amb: 'crowd', hits: [[0, 'whoosh']]},
    {at: fAt('r15', 'probably'), tr: 'flash', name: 'quote none of us', render: (t, d) => <QuoteCard t={t} d={d} lines={['PROBABLY NONE', 'OF US WILL', 'HAVE A JOB.']} hl={['NONE']} who="ELON MUSK · MAY 2024" at={0} gap={6} />, amb: 'void', hits: [[0, 'boom']]},
    {at: fAt('r16'), tr: 'dip', name: 'crystal ball', render: (t, d) => <Crystal t={t} d={d} />, amb: 'mystic', hits: [[30, 'stamp']]},
    {at: fAt('r16', 'But'), tr: 'cut', name: 'tested', render: (t, d) => <Tested t={t} d={d} />, amb: 'void', hits: [[0, 'heartbeat'], [30, 'scan'], [90, 'boom']]},
  ];
};
