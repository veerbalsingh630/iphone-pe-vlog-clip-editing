/**
 * CHAPTER 4 — What Elon Musk Has Been Saying (3:20 – 4:37). Musk and his companies; a Washington conference (2020);
 * "you don't need college to learn stuff"; fun and chores (mom agrees); the hiring post; "show me what you can do";
 * the twist: two Penn degrees, Stanford PhD for two days; the overdue library book; learning beyond the classroom.
 * Quotes are read by the narrator over dated cards; Musk's mouth moves only in wide on-stage shots.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {EVCar, Rocket, Humanoid} from '../../aidoc/components/Vehicles';
import {NeuralNet} from '../../aidoc/components/Chips';
import {DishSink, Chair, KeynoteStage} from '../../aidoc/components/Sets';
import {
  AP, ALEX, BookStack, Bubble, CLASSMATES, CYAN, CalendarFlip, Campus, Confetti, Diploma, Fill, Floor, FONT, GOLD, GRAD, Glow, INK, INTERVIEWER, LIBRARIAN, Laptop, Lead, MOM, MUSK, ORANGE, PAPER, PopWord, QuoteCard,
  RED, Rays, STUDENTS, Screen, SpotCone, Stage, SvgLayer, TableFront, clamp, easeInOut, easeOut, fAt, heldScroll, kk, noise, push, Engine, Motes,
} from './shared';

const MUSK_GRAD = {...GRAD, hair: MUSK.hair, hairStyle: MUSK.hairStyle};

/** mouth motion for a wide "speaking at an event" shot only */
const talk = (p: ReturnType<typeof AP.stand>, t: number, on = 1) => {
  const n = Math.max(0, noise(t * 0.32, 5) * 0.55 + 0.45 * Math.abs(noise(t * 0.8, 9)));
  p.face.mouth = {...p.face.mouth, open: on * n * 0.55, smile: 0.1};
  return p;
};

/** a small portrait of Musk for the quote cards (mouth closed) */
const Portrait: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle cx={390} cy={520} r={250} fill="#ff8a3a" opacity={0.12} />
    <circle cx={390} cy={520} r={230} fill="#141c30" stroke="#ff8a3a" strokeWidth={6} />
    <clipPath id="portraitclip">
      <circle cx={390} cy={520} r={226} />
    </clipPath>
    <g clipPath="url(#portraitclip)">
      <svg x={-570} y={-520} width={1920} height={1080} viewBox="0 0 1920 1080" overflow="visible">
        <Lead id="qportrait" pose={AP.stand(t, 1, 0.25, [0.3, 0])} outfit={MUSK} x={960} y={1690} s={900} t={t} rim="#ff8a3a" />
      </svg>
    </g>
  </g>
);

/** Musk walks out with his companies around him: cars, rockets, robots, AI */
const Empire: React.FC<{t: number; d: number; cars: number; rockets: number; robots: number; ai: number}> = ({t, d, cars, rockets, robots, ai}) => (
  <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
    <SvgLayer depth={0.3}>
      <Fill c="#16203a" />
      <Glow x={960} y={500} r={800} color={ORANGE} opacity={0.32} />
      <Floor y={880} c="#0e1424" line="#3a5a8a" />
    </SvgLayer>
    <SvgLayer depth={0.7}>
      <g opacity={kk(t, cars, cars + 8)} transform={`translate(${(1 - kk(t, cars, cars + 12)) * -300} 0)`}>
        <EVCar t={t} x={330} y={900} s={0.9} color="#e8ecf2" />
      </g>
      <g opacity={kk(t, rockets, rockets + 6)}>
        <Rocket t={t} x={1620} y={900} s={0.45} launch={0} />
      </g>
      <g opacity={kk(t, robots, robots + 8)}>
        <Humanoid t={t} x={1300} y={900} s={0.95} walk={0} />
      </g>
      <g opacity={kk(t, ai, ai + 8)}>
        <NeuralNet t={t} x={560} y={80} w={800} h={300} color={CYAN} />
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="muskemp" pose={AP.walk(t, 0.015, 1)} outfit={MUSK} x={760 + Math.min(t, 50) * 3} y={980} s={560} t={t} rim={ORANGE} />
    </SvgLayer>
  </Stage>
);

/** wide shot: Musk speaking at an event, a big crowd */
const OnStage: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08, y: 20}, {z: 1.2, y: 40})}>
    <SvgLayer depth={0.5}>
      <KeynoteStage t={t} color={ORANGE} crowd={1} cheer={0.3} screen={<Fill c="#1a1006" />} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="muskstage" pose={talk(AP.speak(t, 2, 0.2, true), t)} outfit={MUSK} x={960} y={800} s={540} t={t} rim={ORANGE} />
    </SvgLayer>
  </Stage>
);

/** the Washington conference, March 2020: an on-stage interview, two armchairs (wide shot) */
const Conference: React.FC<{t: number; d: number}> = ({t, d}) => {
  const m = AP.sitListen(t, 1, 0.4);
  const host = AP.sitListen(t, 2, -0.4);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#0c1426" />
        <rect x={360} y={80} width={1200} height={440} rx={16} fill="#13244a" stroke="#2a4a8a" strokeWidth={6} />
        <text x={960} y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#e8f0ff" letterSpacing={8}>
          CONFERENCE
        </text>
        <text x={960} y={340} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#8ab0ff" letterSpacing={10}>
          WASHINGTON, D.C. · 2020
        </text>
        {Array.from({length: 7}).map((_, i) => (
          <circle key={i} cx={420 + i * 180} cy={470} r={10} fill="#4a7aff" opacity={0.5 + 0.5 * Math.sin(t * 0.1 + i)} />
        ))}
        <path d="M -100 900 L 2020 900 L 1800 780 L 120 780 Z" fill="#141c2e" stroke={INK} strokeWidth={6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Chair x={760} y={900} s={0.9} color="#5a2a2a" />
        <Chair x={1160} y={900} s={0.9} color="#5a2a2a" />
        <Lead id="muskconf" pose={talk(m, t)} outfit={MUSK} x={760} y={900} s={430} t={t} />
        <Lead id="hostconf" pose={host} outfit={{...INTERVIEWER, hairStyle: 'short', hair: '#6a5a4a'}} x={1160} y={900} s={430} t={t} facing={-1} />
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={-40 + i * 130} cy={1060 + (i % 2) * 20} r={60} fill="#06080e" />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** everything is available, basically for free: a laptop pours out books with a $0 tag */
const ForFree: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
    <SvgLayer depth={0.4}>
      <Fill c="#16203a" />
      <Rays t={t} x={960} y={500} color={CYAN} opacity={0.2} n={18} spread={360} angle={t} len={1500} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {Array.from({length: 20}).map((_, i) => {
        const ph = (t * 0.02 + i / 20) % 1;
        const a = -Math.PI / 2 + (i - 10) * 0.12;
        const r = ph * 900;
        const x = 960 + Math.cos(a) * r;
        const y = 560 + Math.sin(a) * r + ph * ph * 700;
        return <rect key={i} x={x - 26} y={y - 36} width={52} height={72} rx={5} fill={['#c8262a', '#2a5aa8', '#2a8a5a', '#e8a82a', '#6a3a9a'][i % 5]} stroke={INK} strokeWidth={3} transform={`rotate(${t * 5 + i * 40} ${x} ${y})`} />;
      })}
      <Laptop x={960} y={780} s={1.2} t={t} />
      <g transform={`translate(1380 360) rotate(${10 + Math.sin(t * 0.2) * 5})`}>
        <path d="M -90 -60 L 130 -60 L 180 0 L 130 60 L -90 60 Z" fill="#7ad84a" stroke={INK} strokeWidth={6} />
        <text x={20} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={INK}>
          $0
        </text>
      </g>
    </SvgLayer>
  </Stage>
);

/** college is for fun: a frisbee and a party on the lawn */
const Fun: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fx = 560 + Math.sin(t * 0.08) * 420;
  const fy = 520 - Math.abs(Math.cos(t * 0.08)) * 160;
  return (
    <Stage cam={push(t, d, {z: 1.06, x: -20}, {z: 1.0, x: 20})}>
      <SvgLayer depth={0.5}>
        <Campus t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="fun1" pose={AP.cheer(t, 1, 1)} outfit={STUDENTS[1]} x={200} y={1060} s={480} t={t} />
        <Lead id="fun2" pose={AP.cheer(t, 1, 2)} outfit={STUDENTS[3]} x={1000} y={1060} s={480} t={t} facing={-1} />
        <Lead id="fun3" pose={AP.cheer(t, 0.8, 4)} outfit={STUDENTS[5]} x={1600} y={1060} s={480} t={t} facing={-1} />
        <ellipse cx={fx} cy={fy} rx={50} ry={14} fill={RED} stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(t * 0.1) * 20} ${fx} ${fy})`} />
      </SvgLayer>
      <Screen>
        <Confetti t={t} n={40} k={0.8} />
        <PopWord text="FUN!" t={t} at={6} x={1500} y={200} size={110} color={GOLD} rot={8} />
      </Screen>
    </Stage>
  );
};

/** and to prove you can do your chores: a student folds laundry under a checklist */
const Chores: React.FC<{t: number; d: number}> = ({t, d}) => {
  const items = ['WAKE UP', 'LAUNDRY', 'DISHES', 'HOMEWORK'];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c="#d8e2ea" />
        <Floor y={860} c="#9aa8b8" />
        <g transform="translate(1340 160)">
          <rect x={0} y={0} width={420} height={460} rx={14} fill="#fffbe8" stroke={INK} strokeWidth={6} />
          <text x={210} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={RED}>
            CHORES
          </text>
          {items.map((it, i) => (
            <g key={it} transform={`translate(40 ${130 + i * 80})`}>
              <rect x={0} y={-36} width={44} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
              {t > 6 + i * 8 ? <path d="M 6 -14 L 20 2 L 44 -34" fill="none" stroke="#2a9a4a" strokeWidth={8} strokeLinecap="round" /> : null}
              <text x={66} y={0} fontFamily={FONT} fontWeight={800} fontSize={38} fill={INK}>
                {it}
              </text>
            </g>
          ))}
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="chore" pose={AP.present(t, 1, 2, 0.4, 1)} outfit={CLASSMATES[1]} x={640} y={1060} s={600} t={t} />
        <TableFront x={760} y={780} w={700} color="#c8a07a" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={620} y={760 - i * 26} width={260} height={24} rx={6} fill={['#5ab0ff', '#ff7a7a', '#7ad84a', '#ffcf5a'][i]} stroke={INK} strokeWidth={3} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** your mother has been saying the chores part for years */
const MomSays: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.crossed(t, 1, 0.3);
  p.face.browAng = -0.3;
  p.face.mouth = {open: 0, wide: 0.4, round: 0, teeth: 0, smile: 0.35, lipIn: 0.2};
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08, x: -20})}>
      <SvgLayer depth={0.5}>
        <DishSink t={t} plates={8} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="momsays" pose={p} outfit={MOM} x={1300} y={1080} s={720} t={t} facing={-1} />
      </SvgLayer>
      <Screen>
        <Bubble x={900} y={220} text="TOLD YOU." t={t} at={10} w={400} size={64} tail="right" />
      </Screen>
    </Stage>
  );
};

/** hiring for an AI team: a NOW HIRING sign, a line of candidates */
const Hiring: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -40}, {z: 1.06, x: 40})}>
    <SvgLayer depth={0.5}>
      <Fill c="#141c30" />
      <Floor y={900} c="#0c1220" line="#2a3a5a" />
      <g transform="translate(1560 900)">
        <rect x={-160} y={-560} width={320} height={560} fill="#1a2a4a" stroke={INK} strokeWidth={7} />
        <rect x={-130} y={-530} width={260} height={500} fill="#0e1830" />
        <ellipse cx={0} cy={-280} rx={160} ry={300} fill={CYAN} opacity={0.15} />
        <rect x={-220} y={-700} width={440} height={110} rx={12} fill={CYAN} stroke={INK} strokeWidth={6} />
        <text x={0} y={-628} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={INK}>
          NOW HIRING
        </text>
        <text x={0} y={-450} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={CYAN}>
          A.I. TEAM
        </text>
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2, 3, 4].map((i) => {
        const outfit = [ALEX, CLASSMATES[0], STUDENTS[2], {...GRAD}, STUDENTS[4]][i];
        return <Lead key={i} id={`cand${i}`} pose={AP.idleLook(t, i, 0.4, [0.4, 0])} outfit={outfit} x={160 + i * 250} y={1040} s={420} t={t} heldR={i === 1 ? heldScroll : undefined} />;
      })}
    </SvgLayer>
  </Stage>
);

/** the hiring post (February 2020), shown as a plain social-post card, read by the narrator */
const PostCard: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lines = ['Educational background is irrelevant,', 'but all must pass', 'hardcore coding test.'];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#0a0f1c" />
        <Glow x={960} y={540} r={700} color={CYAN} opacity={0.15} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(960 540)">
          <rect x={-640} y={-300} width={1280} height={600} rx={36} fill="#f6f8fb" stroke={INK} strokeWidth={8} />
          <circle cx={-540} cy={-200} r={56} fill="#202228" />
          <circle cx={-540} cy={-212} r={26} fill="#e9e4da" />
          <text x={-460} y={-208} fontFamily={FONT} fontWeight={900} fontSize={44} fill={INK}>
            Elon Musk
          </text>
          <text x={-460} y={-160} fontFamily={FONT} fontWeight={600} fontSize={30} fill="#6a7280">
            post · February 2020
          </text>
          {lines.map((l, i) => {
            const k = clamp((t - 8 - i * 26) / 10);
            return (
              <text key={i} x={-560} y={-40 + i * 84} fontFamily={FONT} fontWeight={800} fontSize={54} fill={i === 2 ? '#d8542a' : INK} opacity={k}>
                {l}
              </text>
            );
          })}
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** don't show me the paper: a hand pushes the diploma away */
const NoPaper: React.FC<{t: number; d: number}> = ({t, d}) => {
  const push2 = easeInOut(clamp((t - 10) / 14));
  const p = AP.holdUp(t, 1, 2, 0.3);
  if (push2 > 0.5) {
    p.face.eyes = 'wide';
    p.face.mouth = {open: 0.3, wide: 0.2, round: 0.7, teeth: 0, smile: 0, lipIn: 0};
  }
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#e2e8f0" />
        <Floor y={880} c="#a8b4c4" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="nopaper" pose={p} outfit={GRAD} x={620} y={1060} s={620} t={t} />
        <Diploma x={900 + push2 * 900} y={380 - push2 * 200} s={0.42} t={t} rot={-8 + push2 * 50} />
        <g transform={`translate(${1900 - Math.min(1, t / 10) * 500} 420) rotate(-90)`}>
          <path d="M -80 0 L -80 -300 L 80 -300 L 80 0 Z" fill="#2e3440" stroke={INK} strokeWidth={7} />
          <rect x={-90} y={-30} width={180} height={40} fill="#eef0f4" stroke={INK} strokeWidth={6} />
          <path d="M -80 10 L -90 120 Q 0 170 90 120 L 80 10 Z" fill="#f2d6b8" stroke={INK} strokeWidth={7} />
        </g>
      </SvgLayer>
      <Screen>
        <PopWord text="NOPE." t={t} at={12} x={1460} y={200} size={110} color={RED} rot={-6} />
      </Screen>
    </Stage>
  );
};

/** show me what you can do: Alex demos a little robot he built; thumbs up */
const ShowMe: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.present(t, 1, 3, 0.4, 1);
  return (
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <Fill c="#ffcf6a" />
        <Rays t={t} x={1100} y={500} color="#ffffff" opacity={0.3} n={16} spread={360} angle={t} len={1500} />
        <Floor y={880} c="#e8a84a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="showme" pose={p} outfit={ALEX} x={620} y={1060} s={620} t={t} />
        <g transform={`translate(1100 ${720 + Math.sin(t * 0.3) * 30})`}>
          <rect x={-90} y={-70} width={180} height={120} rx={26} fill="#e8ecf2" stroke={INK} strokeWidth={6} />
          <circle cx={-36} cy={-14} r={18} fill={CYAN} />
          <circle cx={36} cy={-14} r={18} fill={CYAN} />
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <line x1={sd * 90} y1={-40} x2={sd * 170} y2={-90} stroke={INK} strokeWidth={8} />
              <ellipse cx={sd * 170} cy={-96} rx={70} ry={10} fill="#5a5e68" opacity={0.6} transform={`rotate(${Math.sin(t * 2 + sd) * 10} ${sd * 170} -96)`} />
            </g>
          ))}
        </g>
      </SvgLayer>
      <Screen>
        <PopWord text="HIRED!" t={t} at={20} x={1460} y={200} size={120} color="#2a9a4a" rot={-5} />
      </Screen>
    </Stage>
  );
};

/** and here's the twist: record scratch, freeze, a push into Musk */
const Twist: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.stand(t, 3, 0.3, [0.5, 0]);
  p.face.browUp = 0.5;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.4, y: -120})}>
      <SvgLayer depth={0.3}>
        <Fill c="#ffcf5a" />
        <Rays t={t} x={960} y={360} color="#ffffff" opacity={0.4} n={20} spread={360} angle={0} len={1600} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="twist" pose={p} outfit={MUSK} x={960} y={1100} s={720} t={t} />
      </SvgLayer>
      <Screen>
        <PopWord text="PLOT TWIST" t={t} at={2} x={960} y={190} size={130} color={RED} rot={-4} stroke="#ffffff" />
      </Screen>
    </Stage>
  );
};

/** two degrees: Musk in a gown holding two diplomas */
const TwoDegrees: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08, y: 20}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Campus t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="muskgrad" pose={AP.cheer(t, 0.7, 2)} outfit={MUSK_GRAD} x={960} y={1060} s={620} t={t} heldR={heldScroll} heldL={heldScroll} />
    </SvgLayer>
    <Screen>
      <PopWord text="×2" t={t} at={8} x={1360} y={260} size={150} color={GOLD} rot={8} />
    </Screen>
  </Stage>
);

/** physics and economics: two framed diplomas in a spotlight */
const TwoFrames: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -40}, {z: 1.08, x: 40})}>
    <SvgLayer depth={0.4}>
      <Fill c="#1a1424" />
      <SpotCone x={560} y={820} k={1} w={360} top={-300} color="#ffe8b8" />
      <SpotCone x={1360} y={820} k={1} w={360} top={-300} color="#ffe8b8" />
    </SvgLayer>
    <SvgLayer depth={1}>
      {[{x: 560, n: 'PHYSICS'}, {x: 1360, n: 'ECONOMICS'}].map((f, i) => (
        <g key={f.n} opacity={kk(t, i * 16, i * 16 + 10)}>
          <Diploma x={f.x} y={470} s={0.62} t={t} name={f.n} />
        </g>
      ))}
    </SvgLayer>
  </Stage>
);

/** accepted into a PhD program: an envelope opens, ACCEPTED stamp */
const Accepted: React.FC<{t: number; d: number}> = ({t, d}) => {
  const open = easeOut(clamp((t - 6) / 14));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#8a1c22" />
        <Rays t={t} x={960} y={540} color="#ffffff" opacity={0.15} n={16} spread={360} angle={t} len={1500} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(960 620)">
          <rect x={-420} y={-80} width={840} height={360} rx={10} fill="#f2e6c8" stroke={INK} strokeWidth={7} />
          <g transform={`translate(0 ${-open * 260})`}>
            <rect x={-360} y={-200} width={720} height={340} fill={PAPER} stroke={INK} strokeWidth={5} />
            <text x={0} y={-120} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={50} fill="#5a1418">
              PhD PROGRAM
            </text>
            {[0, 1, 2].map((l) => (
              <rect key={l} x={-280} y={-70 + l * 40} width={560 - l * 80} height={12} fill="#9a9aa2" />
            ))}
          </g>
          <path d="M -420 -80 L 0 140 L 420 -80 L 420 280 L -420 280 Z" fill="#e8dab8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M -420 -80 L 0 ${-80 - (1 - open) * -220} L 420 -80`} fill="#d8c8a2" stroke={INK} strokeWidth={6} />
        </g>
      </SvgLayer>
      <Screen>
        <g transform={`translate(1360 300) rotate(-12) scale(${1 + (1 - easeOut(clamp((t - 30) / 6))) * 1.5})`} opacity={clamp((t - 30) / 3)}>
          <rect x={-250} y={-60} width={500} height={120} rx={12} fill="none" stroke="#2a9a4a" strokeWidth={12} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#2a9a4a">
            ACCEPTED
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** he left after two days: the calendar flips from day 1 to day 2, a door swings */
const LeftAfter: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -20}, {z: 1.06, x: 30})}>
    <SvgLayer depth={0.4}>
      <Fill c="#d8cfbc" />
      <Floor y={900} c="#8a7a5a" />
      <g transform="translate(1360 900)">
        <rect x={-170} y={-560} width={340} height={560} fill="#3a2a1a" />
        <path d={`M -170 -560 L ${-170 + 340 * Math.cos(Math.min(1, t / 20) * 1.2)} ${-560 - Math.sin(Math.min(1, t / 20) * 1.2) * 40} L ${-170 + 340 * Math.cos(Math.min(1, t / 20) * 1.2)} ${40} L -170 0 Z`} fill="#8a5a32" stroke={INK} strokeWidth={6} />
        <rect x={-180} y={-570} width={360} height={570} fill="none" stroke={INK} strokeWidth={8} />
        <rect x={-120} y={-660} width={240} height={70} fill="#fff" stroke={INK} strokeWidth={5} />
        <text x={0} y={-612} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={INK}>
          EXIT
        </text>
      </g>
      <CalendarFlip t={t} x={420} y={340} s={1.1} month="DAY" from={1} to={2} a={4} b={22} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="leaving" pose={AP.walk(t, 0.03, 1)} outfit={MUSK} x={820 + t * 7} y={1060} s={560} t={t} />
    </SvgLayer>
  </Stage>
);

/** two days: a big number */
const TwoDays: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.15}, {z: 1.0})}>
    <SvgLayer depth={1}>
      <Fill c="#05070c" />
      <Glow x={960} y={540} r={600} color={ORANGE} opacity={0.3} />
    </SvgLayer>
    <Screen>
      <PopWord text="2 DAYS." t={t} at={0} x={960} y={540} size={260} color={GOLD} rot={-3} />
    </Screen>
  </Stage>
);

/** a library book returned weeks late; the librarian stamps OVERDUE */
const Overdue: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lp = AP.crossed(t, 1, -0.3);
  lp.face.browAng = -0.6;
  const ap = AP.present(t, 1, 2, 0.4, 0);
  ap.face.sweat = 1;
  ap.face.mouth = {open: 0.1, wide: 0.6, round: 0, teeth: 1, smile: 0.3, lipIn: 0};
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c="#5a3420" />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={-200 + i * 400} y={-100} width={330} height={920} fill="#4a2a18" stroke={INK} strokeWidth={5} />
        ))}
        <CalendarFlip t={t} x={960} y={220} s={0.9} month="WEEK" from={1} to={9} a={0} b={60} />
        <Floor y={900} c="#2a1810" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="overA" pose={ap} outfit={ALEX} x={520} y={1080} s={620} t={t} />
        <Lead id="overL" pose={lp} outfit={LIBRARIAN} x={1460} y={1080} s={620} t={t} facing={-1} />
        <TableFront x={1100} y={780} w={900} color="#6a4228" />
        <g transform="translate(980 760)">
          <rect x={-90} y={-60} width={180} height={60} fill="#8a2a2a" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-60 + i * 50} cy={-80 - ((t * 0.5 + i * 10) % 30)} r={8} fill="#c8c0a8" opacity={0.6} />
          ))}
        </g>
      </SvgLayer>
      <Screen>
        <g transform={`translate(1000 470) rotate(-10) scale(${1 + (1 - easeOut(clamp((t - 40) / 6))) * 1.5})`} opacity={clamp((t - 40) / 3)}>
          <rect x={-230} y={-56} width={460} height={112} rx={12} fill="none" stroke={RED} strokeWidth={12} />
          <text x={0} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={RED}>
            OVERDUE
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** not saying learning is worthless: Musk reads, surrounded by books and an engine */
const Reader: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.sitListen(t, 2, 0.4);
  p.face.look = [0.4, 0.3];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#1a1a2a" />
        <Glow x={800} y={560} r={600} color="#ffd88a" opacity={0.3} />
        <Floor y={900} c="#100e18" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <BookStack x={300} y={920} s={1.0} n={8} seed={6} />
        <BookStack x={1500} y={920} s={0.9} n={6} seed={9} />
        <Chair x={900} y={920} s={0.9} color="#5a3a2a" />
        <Lead id="reader" pose={p} outfit={MUSK} x={900} y={920} s={470} t={t} heldR={heldBookOpen} rim="#ffd88a" />
        <Rocket t={t} x={1700} y={900} s={0.25} launch={0} />
      </SvgLayer>
    </Stage>
  );
};
const heldBookOpen = (hand: [number, number]) => (
  <g transform={`translate(${hand[0]} ${hand[1]}) scale(0.0024)`}>
    <path d="M 0 0 L -90 -20 L -90 -120 L 0 -100 L 90 -120 L 90 -20 Z" fill={PAPER} stroke={INK} strokeWidth={8} />
    <line x1={0} y1={0} x2={0} y2={-100} stroke={INK} strokeWidth={5} />
  </g>
);

/** is a classroom the only place? its walls fall away: a garage, a laptop, a lab, the sky */
const WallsFall: React.FC<{t: number; d: number}> = ({t, d}) => {
  const f = easeInOut(clamp((t - 30) / 30));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 0.88})}>
      <SvgLayer depth={0.3}>
        <Fill c="#9ad4f2" />
        <Floor y={880} c="#7ac85a" />
        <g opacity={f}>
          <Engine x={330} y={760} s={0.45} t={t} explode={0.2} />
          <Laptop x={1620} y={860} s={0.7} t={t} />
          <Rocket t={t} x={1880} y={880} s={0.22} launch={0} />
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <Lead key={i} id={`wf${i}`} pose={f > 0.5 ? AP.cheer(t, 0.6, i) : AP.sitListen(t, i, 0)} outfit={STUDENTS[i + 1]} x={660 + i * 300} y={1040} s={400} t={t} />
        ))}
        {/* walls: left, right, back fall outward */}
        <g transform={`rotate(${-f * 90} 380 880)`}>
          <rect x={360} y={180} width={40} height={700} fill="#e8dcc4" stroke={INK} strokeWidth={6} />
        </g>
        <g transform={`rotate(${f * 90} 1560 880)`}>
          <rect x={1520} y={180} width={40} height={700} fill="#e8dcc4" stroke={INK} strokeWidth={6} />
        </g>
        <g transform={`translate(0 ${-f * 900})`}>
          <rect x={360} y={140} width={1200} height={60} fill="#c8b89a" stroke={INK} strokeWidth={6} />
          <rect x={400} y={200} width={1120} height={420} fill="#e8dcc4" opacity={1 - f} />
          <rect x={560} y={250} width={800} height={280} fill="#264a38" stroke={INK} strokeWidth={6} opacity={1 - f} />
        </g>
      </SvgLayer>
      <Screen>
        <Motes t={t} n={30} color="#ffffff" opacity={0.5 * f} />
      </Screen>
    </Stage>
  );
};

export const muskShots = (): Shot[] => {
  const m1c = fAt('m1', 'companies');
  return [
    {at: fAt('m1') - 30, tr: 'dip', name: 'musk walk', render: (t, d) => <Empire t={t} d={d} cars={999} rockets={999} robots={999} ai={999} />, amb: 'hall', hits: [[0, 'boom']]},
    {at: m1c, tr: 'whip', name: 'musk empire', render: (t, d) => <Empire t={t} d={d} cars={fAt('m1', 'cars') - m1c} rockets={fAt('m1', 'rockets') - m1c} robots={fAt('m1', 'robots') - m1c} ai={fAt('m1', 'AI') - m1c} />, amb: 'hall', hits: [[fAt('m1', 'cars') - m1c, 'pop'], [fAt('m1', 'rockets') - m1c, 'pop'], [fAt('m1', 'robots') - m1c, 'pop'], [fAt('m1', 'AI') - m1c, 'pop']]},
    {at: fAt('m2'), tr: 'flash', name: 'on stage', render: (t, d) => <OnStage t={t} d={d} />, amb: 'crowd', hits: [[0, 'cheer']]},
    {at: fAt('m3'), tr: 'dip', name: 'conference', render: (t, d) => <Conference t={t} d={d} />, amb: 'hall', hits: [[0, 'whoosh']]},
    {at: fAt('m3', 'you'), tr: 'flash', name: 'quote college', render: (t, d) => <QuoteCard t={t} d={d} lines={["YOU DON'T NEED", 'COLLEGE TO', 'LEARN STUFF.']} hl={['COLLEGE']} who="ELON MUSK · MARCH 2020" at={2} gap={8} portrait={<Portrait t={t} />} />, amb: 'void', hits: [[0, 'boom']]},
    {at: fAt('m3', 'Everything'), tr: 'zoom', name: 'for free', render: (t, d) => <ForFree t={t} d={d} />, amb: 'servers', hits: [[0, 'whoosh'], [10, 'ding']]},
    {at: fAt('m4'), tr: 'whip', name: 'fun', render: (t, d) => <Fun t={t} d={d} />, amb: 'cheer', hits: [[6, 'pop']]},
    {at: fAt('m4', 'and'), tr: 'whip', name: 'chores', render: (t, d) => <Chores t={t} d={d} />, amb: 'room', hits: [[6, 'tick'], [14, 'tick'], [22, 'tick'], [30, 'tick']]},
    {at: fAt('m4', 'but') - 4, tr: 'flash', name: 'quote chores', render: (t, d) => <QuoteCard t={t} d={d} lines={["COLLEGES ARE BASICALLY", 'FOR FUN AND TO PROVE', 'YOU CAN DO YOUR CHORES,', "BUT THEY'RE NOT", 'FOR LEARNING.']} hl={['FUN', 'CHORES', 'LEARNING']} who="ELON MUSK · MARCH 2020" at={0} gap={4} />, amb: 'void', hits: [[0, 'boom']]},
    {at: fAt('m5'), tr: 'cut', name: 'mom says', render: (t, d) => <MomSays t={t} d={d} />, amb: 'kitchen', hits: [[10, 'pop'], [20, 'crickets']]},
    {at: fAt('m6'), tr: 'dip', name: 'hiring', render: (t, d) => <Hiring t={t} d={d} />, amb: 'office', hits: [[0, 'whoosh']]},
    {at: fAt('m6', 'educational') - 6, tr: 'zoom', name: 'post card', render: (t, d) => <PostCard t={t} d={d} />, amb: 'void', hits: [[8, 'pop'], [34, 'pop'], [60, 'pop']]},
    {at: fAt('m7'), tr: 'whip', name: 'no paper', render: (t, d) => <NoPaper t={t} d={d} />, amb: 'office', hits: [[12, 'swoosh']]},
    {at: fAt('m7', 'Show', 1), tr: 'whip', name: 'show me', render: (t, d) => <ShowMe t={t} d={d} />, amb: 'office', hits: [[0, 'drone'], [20, 'cheer']]},
    {at: fAt('m8'), tr: 'cut', name: 'twist', render: (t, d) => <Twist t={t} d={d} />, amb: 'void', hits: [[0, 'scratch'], [4, 'sting']]},
    {at: fAt('m9'), tr: 'flash', name: 'two degrees', render: (t, d) => <TwoDegrees t={t} d={d} />, amb: 'campus', hits: [[8, 'ding']]},
    {at: fAt('m9', 'in'), tr: 'whip', name: 'two frames', render: (t, d) => <TwoFrames t={t} d={d} />, amb: 'void', hits: [[0, 'thump'], [16, 'thump']]},
    {at: fAt('m10'), tr: 'zoom', name: 'accepted', render: (t, d) => <Accepted t={t} d={d} />, amb: 'room', hits: [[6, 'paper'], [30, 'stamp']]},
    {at: fAt('m10', 'He', 1), tr: 'whip', name: 'left after', render: (t, d) => <LeftAfter t={t} d={d} />, amb: 'room', hits: [[4, 'flip'], [20, 'door']]},
    {at: fAt('m11'), tr: 'cut', name: 'two days', render: (t, d) => <TwoDays t={t} d={d} />, amb: 'void', hits: [[0, 'boom']]},
    {at: fAt('m11', 'Most'), tr: 'whip', name: 'overdue', render: (t, d) => <Overdue t={t} d={d} />, amb: 'library', hits: [[0, 'flip'], [40, 'stamp']]},
    {at: fAt('m12'), tr: 'dip', name: 'reader', render: (t, d) => <Reader t={t} d={d} />, amb: 'room', hits: [[0, 'page']]},
    {at: fAt('m12', 'He'), tr: 'whip', name: 'walls fall', render: (t, d) => <WallsFall t={t} d={d} />, amb: 'birds', hits: [[30, 'crash'], [44, 'swell']]},
  ];
};
