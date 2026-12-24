/**
 * CHAPTER 6 — The Future of Universities (6:06 – 7:20). Doomed? Not so fast. More than lectures: labs, research,
 * mentors, friends, the people who will hire you. The AI tutor: weak spots, five explanations, never sighs, awake at
 * 3 a.m.; simulations and a virtual operating room; learning like a video game; Ad Astra (2014): teach to the problem,
 * give students an engine; the campus of the future vs the one your parents remember.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {LabRoom} from '../../aidoc/components/Sets';
import {
  AP, ALEX, Bubble, CYAN, Campus, Classroom, Clock, Coffee, DAD, DOCTOR, Engine, Fill, Floor, FONT, GOLD, Glow, INK, KeyCard, Lead, MOM, NightRoom, OFFICE, ORANGE, PAPER,
  PopWord, RED, STUDENTS, Screen, SchoolDesk, Stage, SvgLayer, Sym, TEACHER, TableFront, Tutor, clamp, easeInOut, easeOut, fAt, kk, mixColor, noise, push, Motes, } from './shared';

/** are universities doomed? storm clouds and lightning over the campus */
const Doomed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const flash = Math.max(0, 1 - Math.abs(t - 24) / 4) + Math.max(0, 1 - Math.abs(t - 70) / 3) * 0.6;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08}, 0.3, 4)}>
      <SvgLayer depth={0.5}>
        <Campus t={t} sky="#3a3a52" dusk={0.75} />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={200 + i * 520 + Math.sin(t * 0.02 + i) * 40} cy={90 + (i % 2) * 40} rx={340} ry={110} fill="#22222e" />
        ))}
        {flash > 0.3 ? <path d="M 1300 120 L 1250 300 L 1310 300 L 1220 520" fill="none" stroke="#fff6c8" strokeWidth={14} strokeLinejoin="round" /> : null}
        <Fill c="#ffffff" o={flash * 0.4} />
      </SvgLayer>
      <Screen>
        <PopWord text="DOOMED?" t={t} at={16} x={1240} y={330} size={150} color={RED} stroke="#ffffff" />
      </Screen>
    </Stage>
  );
};

/** not so fast: the clouds whip away, the sun comes out, Alex raises a hand */
const NotSoFast: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(clamp(t / 14));
  const p = AP.speak(t, 2, 0.3, false);
  p.face.mouth = {open: 0.1, wide: 0.5, round: 0, teeth: 1, smile: 0.6, lipIn: 0};
  return (
    <Stage cam={push(t, d, {z: 1.08}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <Campus t={t} dusk={0.75 * (1 - k)} />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={200 + i * 520 + (i % 2 ? 1 : -1) * k * 1400} cy={90 + (i % 2) * 40} rx={340} ry={110} fill="#22222e" />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="nsf" pose={p} outfit={ALEX} x={420} y={1080} s={640} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** labs and research: students at a lab bench, beakers bubbling */
const Labs: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.08, x: 30})}>
    <SvgLayer depth={0.6}>
      <LabRoom t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="lab1" pose={AP.present(t, 1, 1, 0.4, 1)} outfit={{...DOCTOR, glasses: true}} x={500} y={1080} s={600} t={t} />
      <Lead id="lab2" pose={AP.idleLook(t, 2, -0.3, [-0.4, 0.2])} outfit={{...STUDENTS[2]}} x={1420} y={1080} s={580} t={t} facing={-1} />
      <TableFront x={960} y={800} w={900} color="#5a6a7a" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${820 + i * 140} 800)`}>
          <path d="M -30 0 L -30 -90 L -14 -90 L -14 -150 L 14 -150 L 14 -90 L 30 -90 L 30 0 Z" fill={['#7ad84a', CYAN, '#ff7ac8'][i]} opacity={0.75} stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((b) => (
            <circle key={b} cx={Math.sin(t * 0.3 + b * 2 + i) * 10} cy={-160 - ((t * 2 + b * 20 + i * 9) % 60)} r={7} fill={['#7ad84a', CYAN, '#ff7ac8'][i]} opacity={0.7} />
          ))}
        </g>
      ))}
    </SvgLayer>
  </Stage>
);

/** mentors and friends: a professor's hand on Alex's shoulder, friends laughing */
const Friends: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Campus t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="mentor" pose={AP.present(t, 1, 2, 0.4, 1)} outfit={TEACHER} x={320} y={1080} s={640} t={t} />
      {[0, 1, 2].map((i) => (
        <Lead key={i} id={`fr${i}`} pose={AP.cheer(t, 0.5, i + 3)} outfit={[ALEX, STUDENTS[1], STUDENTS[4]][i]} x={820 + i * 330} y={1080} s={560} t={t} facing={i === 0 ? 1 : -1} />
      ))}
    </SvgLayer>
    <Screen>
      <Sym x={1150} y={320} t={t} kind="stars" at={4} />
    </Screen>
  </Stage>
);

/** the people who will one day hire you: years later, the same friends in suits shake hands */
const Network: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -20}, {z: 1.06, x: 20})}>
    <SvgLayer depth={0.5}>
      <Fill c="#dfe6ee" />
      <Floor y={900} c="#8a96a6" />
      <g transform="translate(1600 130)">
        <rect width={240} height={90} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
        <text x={120} y={64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={INK}>
          +10 YRS
        </text>
      </g>
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="nwA" pose={AP.present(t, 1, 1, 0.5, 1)} outfit={{...OFFICE[1], hair: ALEX.hair}} x={720} y={1080} s={620} t={t} />
      <Lead id="nwB" pose={AP.present(t, 1, 2, -0.5, 1)} outfit={{...OFFICE[0], hair: '#2a1a10', hairStyle: 'bun'}} x={1200} y={1080} s={620} t={t} facing={-1} />
    </SvgLayer>
    <Screen>
      <PopWord text="HIRED." t={t} at={20} x={960} y={200} size={110} color="#2a9a4a" />
    </Screen>
  </Stage>
);

/** the way students learn could change: the chalkboard glitches into a hologram wall */
const Morph: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(clamp((t - 10) / 40));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.6}>
        <g opacity={1 - k}>
          <Classroom t={t} />
        </g>
        <g opacity={k}>
          <Fill c="#0a1428" />
          <rect x={360} y={110} width={1200} height={420} rx={20} fill="#0e2240" stroke={CYAN} strokeWidth={6} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={400 + (i % 3) * 390} y={150 + Math.floor(i / 3) * 190} width={350} height={160} rx={12} fill={CYAN} opacity={0.1 + 0.1 * Math.sin(t * 0.1 + i)} stroke={CYAN} strokeWidth={3} />
          ))}
          <Floor y={590} c="#081020" line={CYAN} />
        </g>
        {k > 0.05 && k < 0.95
          ? Array.from({length: 14}).map((_, i) => <rect key={i} x={-100} y={noise(i + t * 0.5, 3) * 600 + 500} width={2200} height={6 + (i % 3) * 8} fill={CYAN} opacity={0.4} />)
          : null}
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Lead id={`mo${i}`} pose={AP.sitListen(t, i, -0.1)} outfit={STUDENTS[i]} x={380 + i * 480} y={1060} s={460} t={t} />
            <SchoolDesk x={430 + i * 480} y={900} s={1.0} book={false} color={mixColor('#c89a5a', '#2a4a6a', k)} />
          </g>
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** a personal AI tutor, floating beside Alex's desk */
const PersonalTutor: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08, x: 30}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#f2e2c8" />
      <Floor y={860} c="#c8a07a" />
      <Glow x={1240} y={460} r={500} color={CYAN} opacity={0.3} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="ptA" pose={AP.sitSmile(t, 3, 0.4)} outfit={ALEX} x={620} y={1080} s={620} t={t} />
      <TableFront x={1000} y={800} w={600} color="#a87a4a" />
      <Tutor x={1300} y={440} s={0.85} t={t} mood="smile" />
    </SvgLayer>
    <Screen>
      <Bubble x={1500} y={170} text="Hi Alex!" t={t} at={8} w={300} size={50} tail="left" color="#dff6ff" />
    </Screen>
  </Stage>
);

/** it knows your weak spots: the tutor scans Alex's notebook and highlights one line */
const WeakSpots: React.FC<{t: number; d: number}> = ({t, d}) => {
  const scan = clamp(t / 30);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
      <SvgLayer depth={1}>
        <Fill c="#c8a07a" />
        <g transform="translate(860 560) rotate(-4)">
          <rect x={-440} y={-330} width={880} height={660} rx={10} fill={PAPER} stroke={INK} strokeWidth={7} />
          {Array.from({length: 9}).map((_, i) => (
            <g key={i}>
              <line x1={-400} y1={-260 + i * 64} x2={400} y2={-260 + i * 64} stroke="#9ab8e8" strokeWidth={3} />
              <rect x={-380} y={-290 + i * 64} width={300 + ((i * 97) % 380)} height={14} rx={7} fill="#3a3a4a" opacity={0.6} />
            </g>
          ))}
          <rect x={-400} y={-300 + 4 * 64 - 6} width={800} height={46} fill={GOLD} opacity={0.5 * kk(t, 30, 36)} />
          <rect x={-420} y={-320 + scan * 640} width={840} height={8} fill={CYAN} opacity={scan < 1 ? 1 : 0} />
        </g>
        <Tutor x={1560} y={360} s={0.6} t={t} mood="think" />
      </SvgLayer>
      <Screen>
        <PopWord text="WEAK SPOT" t={t} at={34} x={1450} y={760} size={80} color={GOLD} rot={-5} />
      </Screen>
    </Stage>
  );
};

/** five different ways: a diagram, a story, a song, a game, a model fan out */
const FiveWays: React.FC<{t: number; d: number}> = ({t, d}) => {
  const icons: React.ReactNode[] = [
    <g key="chart">{[0, 1, 2, 3].map((i) => <rect key={i} x={-80 + i * 42} y={40 - (30 + i * 22)} width={30} height={30 + i * 22} fill={CYAN} stroke={INK} strokeWidth={4} />)}</g>,
    <g key="book"><path d="M 0 40 L -90 20 L -90 -70 L 0 -50 L 90 -70 L 90 20 Z" fill={PAPER} stroke={INK} strokeWidth={6} /><line x1={0} y1={-50} x2={0} y2={40} stroke={INK} strokeWidth={5} /></g>,
    <g key="note"><ellipse cx={-40} cy={30} rx={30} ry={22} fill={INK} /><ellipse cx={50} cy={14} rx={30} ry={22} fill={INK} /><path d="M -12 30 L -12 -70 L 78 -86 L 78 14" fill="none" stroke={INK} strokeWidth={10} /></g>,
    <g key="pad"><rect x={-90} y={-40} width={180} height={90} rx={40} fill="#5a5e68" stroke={INK} strokeWidth={6} /><path d="M -50 5 h 30 M -35 -10 v 30" stroke="#fff" strokeWidth={8} /><circle cx={40} cy={-2} r={10} fill={RED} /><circle cx={60} cy={18} r={10} fill={GOLD} /></g>,
    <g key="puzzle"><path d="M -70 -60 L -10 -60 Q -10 -90 15 -90 Q 40 -90 40 -60 L 70 -60 L 70 0 Q 100 0 100 25 Q 100 50 70 50 L 70 70 L -70 70 Z" fill="#7ad84a" stroke={INK} strokeWidth={6} /></g>,
  ];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.05})}>
      <SvgLayer depth={1}>
        <Fill c="#0e1a30" />
        <Glow x={960} y={600} r={700} color={CYAN} opacity={0.2} />
        <Tutor x={960} y={760} s={0.6} t={t} mood="smile" />
        {icons.map((ic, i) => {
          const k = easeOut(clamp((t - 4 - i * 5) / 10));
          const a = (-0.5 + i / 4) * 1.6;
          const x = 960 + Math.sin(a) * 620 * k;
          const y = 640 - Math.cos(a) * 360 * k;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${a * 12}) scale(${0.4 + 0.6 * k})`} opacity={k}>
              <rect x={-120} y={-150} width={240} height={300} rx={22} fill="#ffffff" stroke={INK} strokeWidth={7} />
              <g transform="scale(1.1)">{ic}</g>
            </g>
          );
        })}
      </SvgLayer>
      <Screen>
        <PopWord text="×5" t={t} at={30} x={1700} y={200} size={140} color={GOLD} rot={8} />
      </Screen>
    </Stage>
  );
};

/** never sighs: a tired teacher sighs on the left; the tutor smiles on the right */
const NeverSighs: React.FC<{t: number; d: number}> = ({t, d}) => {
  const tp = AP.facepalm(t, 1, 2);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={1360} height={1700} fill="#d8c8b0" />
        <rect x={960} y={-300} width={1360} height={1700} fill="#0e1a30" />
        <rect x={954} y={-300} width={12} height={1700} fill="#ffffff" />
        <Floor y={900} c="#00000033" />
        <Lead id="sigh" pose={tp} outfit={TEACHER} x={480} y={1080} s={640} t={t} />
        <Tutor x={1440} y={520} s={0.9} t={t} mood="smile" />
      </SvgLayer>
      <Screen>
        <Bubble x={560} y={200} text="We covered this last week…" t={t} at={fAt('u6', 'we') - fAt('u6', 'and') - 2} w={700} size={44} tail="left" />
        <Bubble x={1440} y={170} text="Let's try another way!" t={t} at={fAt('u6', 'we') - fAt('u6', 'and') + 26} w={620} size={44} tail="left" color="#dff6ff" />
      </Screen>
    </Stage>
  );
};

/** awake at 3 a.m.: the night room, the clock at three, the tutor glowing, Alex finally opens a book */
const ThreeAM: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t < 60 ? AP.slump(t, 2, 1) : AP.study(t, 2, 0.4);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <NightRoom t={t} lamp={0.6} glow="#9ae8ff" />
        <Clock x={1600} y={640} r={70} h={3} m={0} t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="am3" pose={p} outfit={ALEX} x={620} y={1060} s={600} t={t} rim={CYAN} />
        <TableFront x={980} y={780} w={700} color="#3a2e28" />
        <Coffee x={1120} y={780} s={0.8} t={t} />
        <Tutor x={1180} y={420} s={0.55} t={t} mood="wow" />
      </SvgLayer>
      <Screen>
        <PopWord text="3:00 AM" t={t} at={4} x={1600} y={520} size={64} color="#9ae8ff" rot={0} />
      </Screen>
    </Stage>
  );
};

/** engineering in a simulation: a VR headset, a holographic bridge being stress-tested */
const SimEngineering: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.present(t, 1, 3, 0.4, 1);
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -20}, {z: 1.06, x: 30})}>
      <SvgLayer depth={0.5}>
        <Fill c="#06101e" />
        <Floor y={900} c="#040a14" line={CYAN} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={-200 + i * 200} y1={900} x2={960 + (i - 6) * 600} y2={1400} stroke={CYAN} strokeOpacity={0.3} strokeWidth={3} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={0.9}>
          <path d="M 900 560 Q 1300 340 1700 560" fill="none" stroke={CYAN} strokeWidth={10} />
          {Array.from({length: 9}).map((_, i) => {
            const x = 900 + i * 100;
            const y = 560 - Math.sin((i / 8) * Math.PI) * 170;
            const strain = Math.max(0, Math.sin(t * 0.1 + i)) * 0.6;
            return <line key={i} x1={x} y1={y} x2={x} y2={580} stroke={mixColor(CYAN, '#ff5a4a', strain)} strokeWidth={6} />;
          })}
          <rect x={860} y={572} width={880} height={22} fill={CYAN} opacity={0.6} />
          <rect x={1220 + Math.sin(t * 0.05) * 300} y={540} width={90} height={34} rx={8} fill={GOLD} />
        </g>
        <Lead id="vrA" pose={p} outfit={{...ALEX, glasses: true}} x={500} y={1080} s={620} t={t} rim={CYAN} />
        <rect x={442} y={1080 - 0.79 * 620} width={140} height={44} rx={14} fill="#1a1e26" stroke={CYAN} strokeWidth={4} transform={`skewX(-4)`} />
      </SvgLayer>
    </Stage>
  );
};

/** surgery in a virtual operating room: a hologram patient, a student surgeon */
const VirtualSurgery: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#04121a" />
      <ellipse cx={960} cy={140} rx={420} ry={80} fill="#cfffff" opacity={0.2} />
      <Floor y={900} c="#030c12" line="#3ad8c8" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <rect x={760} y={700} width={600} height={40} rx={10} fill="#3ad8c8" opacity={0.4} />
      <g opacity={0.75}>
        <ellipse cx={1060} cy={660} rx={260} ry={46} fill="#3ad8c8" opacity={0.3} stroke="#3ad8c8" strokeWidth={4} />
        <circle cx={820} cy={650} r={40} fill="none" stroke="#3ad8c8" strokeWidth={5} />
        <path d={`M 1000 640 l 30 0 l 15 -30 l 20 60 l 15 -30 l 40 0`} fill="none" stroke="#7affc8" strokeWidth={5} />
      </g>
      <Lead id="surgA" pose={AP.present(t, 1, 2, -0.4, 1)} outfit={{...DOCTOR, body: '#5ab8a8', bodyShade: '#4a9888'}} x={1500} y={1080} s={620} t={t} facing={-1} rim="#3ad8c8" />
      <path d={`M 120 ${300 + Math.sin(t * 0.2) * 10} L 300 300`} stroke="#3ad8c8" strokeWidth={3} opacity={0.5} />
    </SvgLayer>
    <Screen>
      <g transform="translate(220 160)">
        <rect x={0} y={0} width={360} height={80} rx={10} fill="#3ad8c8" opacity={0.15} stroke="#3ad8c8" strokeWidth={3} />
        <text x={180} y={54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#7affe8" letterSpacing={6}>
          SIMULATION
        </text>
      </g>
    </Screen>
  </Stage>
);

/** learning as engaging as a video game: an original platformer, physics level, +XP */
const GameLevel: React.FC<{t: number; d: number}> = ({t, d}) => {
  const x = 200 + ((t * 9) % 1500);
  const jump = Math.max(0, Math.sin(t * 0.18)) * 160;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.05})}>
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#5ab0ff" />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={((i * 700 - t * 2) % 2400) + 300} cy={160 + i * 60} rx={140} ry={40} fill="#ffffff" />
        ))}
        {Array.from({length: 7}).map((_, i) => (
          <g key={i}>
            <rect x={i * 300 - 40} y={820 - (i % 3) * 120} width={240} height={50} fill="#7ad84a" stroke={INK} strokeWidth={6} />
            <rect x={i * 300 - 40} y={870 - (i % 3) * 120} width={240} height={400} fill="#a8703a" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {Array.from({length: 8}).map((_, i) => {
          const cx = 140 + i * 230;
          const taken = x > cx;
          return taken ? null : (
            <g key={i} transform={`translate(${cx} ${560 + Math.sin(t * 0.2 + i) * 10})`}>
              <circle r={28} fill={GOLD} stroke={INK} strokeWidth={5} />
              <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>
                E
              </text>
            </g>
          );
        })}
        <Lead id="game" pose={AP.walk(t, 0.06, 1)} outfit={ALEX} x={x} y={790 - jump} s={260} t={t} />
      </SvgLayer>
      <Screen>
        <rect x={40} y={30} width={520} height={80} rx={12} fill="#000000aa" />
        <text x={70} y={86} fontFamily="monospace" fontWeight={700} fontSize={46} fill="#ffffff">
          LEVEL 7: PHYSICS
        </text>
        <rect x={1420} y={30} width={460} height={80} rx={12} fill="#000000aa" />
        <text x={1450} y={86} fontFamily="monospace" fontWeight={700} fontSize={46} fill={GOLD}>
          XP {String(Math.floor(t * 7)).padStart(5, '0')}
        </text>
      </Screen>
    </Stage>
  );
};

/** a tiny school (2014): a few kids around a table with a rocket model */
const TinySchool: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08, y: 20}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#e8eef4" />
      <Floor y={860} c="#a8b4c4" />
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2, 3].map((i) => (
        <Lead key={i} id={`ts${i}`} pose={AP.cheer(t, 0.4, i)} outfit={STUDENTS[i + 1]} x={360 + i * 400} y={1060} s={420} t={t} facing={i < 2 ? 1 : -1} />
      ))}
      <TableFront x={960} y={820} w={1100} color="#8a6a4a" />
      <g transform="translate(960 820)">
        <path d="M -30 0 L -30 -220 Q 0 -300 30 -220 L 30 0 Z" fill="#f2f4f8" stroke={INK} strokeWidth={6} />
        <path d="M -30 -40 L -70 0 L -30 0 Z M 30 -40 L 70 0 L 30 0 Z" fill={RED} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-170} r={14} fill={CYAN} stroke={INK} strokeWidth={4} />
      </g>
    </SvgLayer>
  </Stage>
);

/** teach to the problem, not the tools */
const ProblemCard: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
    <SvgLayer depth={1}>
      <Fill c="#0a0f1c" />
      <Glow x={960} y={540} r={700} color={ORANGE} opacity={0.25} />
    </SvgLayer>
    <Screen>
      <KeyCard t={t} at={2} x={960} y={470} top="TEACH TO THE" big="PROBLEM" color={GOLD} size={180} />
      <KeyCard t={t} at={16} x={960} y={760} top="NOT THE" big="TOOLS" color="#9aa4b8" size={110} />
    </Screen>
  </Stage>
);

/** don't lecture about screwdrivers: bored students, a giant screwdriver diagram */
const Screwdrivers: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
    <SvgLayer depth={0.6}>
      <Classroom t={t} lines={['SCREWDRIVER:', '  a tool for screws.', 'WRENCH: see p. 212']} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Lead id={`sd${i}`} pose={AP.slump(t, i, 1)} outfit={STUDENTS[i + 3]} x={380 + i * 480} y={1060} s={460} t={t} />
          <SchoolDesk x={430 + i * 480} y={900} s={1.0} />
        </g>
      ))}
      <Sym x={440} y={560} t={t} kind="zzz" at={4} />
      <Sym x={1400} y={560} t={t + 30} kind="zzz" at={10} />
    </SvgLayer>
  </Stage>
);

/** give students an engine and let them take it apart */
const EngineApart: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#2a2e38" />
      <Glow x={960} y={500} r={700} color={ORANGE} opacity={0.3} />
      <Floor y={900} c="#1a1c22" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Engine x={960} y={520} s={1.0} t={t} explode={clamp((t - 30) / 40)} />
      {[0, 1, 2].map((i) => (
        <Lead key={i} id={`ea${i}`} pose={AP.cheer(t, kk(t, 34, 44), i)} outfit={STUDENTS[i]} x={[300, 1620, 960][i]} y={1080} s={[520, 520, 440][i]} t={t} facing={i === 1 ? -1 : 1} />
      ))}
    </SvgLayer>
  </Stage>
);

/** the university of the future: a glass dome, drones, open labs */
const FutureCampus: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.1, y: 40}, {z: 1.0})}>
    <SvgLayer depth={0.3}>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#1a2a5a" />
      <Glow x={960} y={700} r={900} color={ORANGE} opacity={0.3} />
    </SvgLayer>
    <SvgLayer depth={0.6}>
      <ellipse cx={960} cy={760} rx={620} ry={420} fill={CYAN} opacity={0.12} stroke={CYAN} strokeWidth={6} />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M ${960 - 620 + i * 207} 760 Q 960 ${340 + Math.abs(i - 3) * 30} ${960 + 620 - i * 207} 760`} fill="none" stroke={CYAN} strokeOpacity={0.35} strokeWidth={3} />
      ))}
      {Array.from({length: 5}).map((_, i) => {
        const x = ((t * (2 + i * 0.4) + i * 420) % 2400) - 240;
        return (
          <g key={i} transform={`translate(${x} ${200 + i * 50})`}>
            <rect x={-30} y={-10} width={60} height={20} rx={6} fill="#e8ecf2" />
            <line x1={-50} y1={-14} x2={50} y2={-14} stroke="#e8ecf2" strokeWidth={4} />
          </g>
        );
      })}
      <Floor y={760} c="#2a3a4a" line={CYAN} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {[0, 1, 2, 3].map((i) => (
        <Lead key={i} id={`fc${i}`} pose={AP.walk(t + i * 10, 0.02 + i * 0.005, 1)} outfit={STUDENTS[i]} x={((t * 3 + i * 520) % 2200) - 140} y={1040} s={380} t={t} />
      ))}
    </SvgLayer>
    <Screen>
      <Motes t={t} n={30} color="#9ae8ff" opacity={0.5} />
    </Screen>
  </Stage>
);

/** the one your parents remember: mom and dad with an old photo album, sepia */
const ParentsRemember: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.present(t, 1, 1, 0.3, 1);
  const q = AP.lookUp(t, 2, 0.2);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c="#f2d8b8" />
        <Floor y={880} c="#b07a4a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="prmom" pose={p} outfit={MOM} x={640} y={1080} s={620} t={t} />
        <Lead id="prdad" pose={q} outfit={DAD} x={1000} y={1080} s={660} t={t} />
        <g transform="translate(1440 420) rotate(6)">
          <rect x={-220} y={-170} width={440} height={340} fill="#f2e6c8" stroke={INK} strokeWidth={7} />
          <rect x={-190} y={-140} width={380} height={240} fill="#c8a878" />
          <path d="M -190 60 L -60 -40 L 60 30 L 190 -60 L 190 100 L -190 100 Z" fill="#9a7a52" />
          <rect x={-60} y={-120} width={120} height={90} fill="#e8d8b8" />
          <text x={0} y={150} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={30} fill="#5a3a22">
            Campus, 1994
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

export const universityShots = (): Shot[] => {
  const u6and = fAt('u6', 'and');
  return [
    {at: fAt('u1') - 30, tr: 'dip', name: 'doomed', render: (t, d) => <Doomed t={t} d={d} />, amb: 'storm', hits: [[24, 'thunder'], [16, 'sting']]},
    {at: fAt('u2'), tr: 'cut', name: 'not so fast', render: (t, d) => <NotSoFast t={t} d={d} />, amb: 'birds', hits: [[0, 'rewind']]},
    {at: fAt('u3'), tr: 'whip', name: 'lecture to labs', render: (t, d) => <Labs t={t} d={d} />, amb: 'lab', hits: [[0, 'bubble']]},
    {at: fAt('u3', 'mentors'), tr: 'whip', name: 'mentors friends', render: (t, d) => <Friends t={t} d={d} />, amb: 'campus', hits: [[4, 'laugh']]},
    {at: fAt('u3', 'The'), tr: 'whip', name: 'network', render: (t, d) => <Network t={t} d={d} />, amb: 'office', hits: [[20, 'ding']]},
    {at: fAt('u4'), tr: 'glitch', name: 'morph', render: (t, d) => <Morph t={t} d={d} />, amb: 'future', hits: [[10, 'glitch']]},
    {at: fAt('u5'), tr: 'zoom', name: 'personal tutor', render: (t, d) => <PersonalTutor t={t} d={d} />, amb: 'room', hits: [[0, 'sparkle'], [8, 'pop']]},
    {at: fAt('u6'), tr: 'whip', name: 'weak spots', render: (t, d) => <WeakSpots t={t} d={d} />, amb: 'room', hits: [[0, 'scan'], [34, 'ding']]},
    {at: fAt('u6', 'explains'), tr: 'whip', name: 'five ways', render: (t, d) => <FiveWays t={t} d={d} />, amb: 'servers', hits: [[4, 'pop'], [9, 'pop'], [14, 'pop'], [19, 'pop'], [24, 'pop']]},
    {at: u6and, tr: 'whip', name: 'never sighs', render: (t, d) => <NeverSighs t={t} d={d} />, amb: 'room', hits: [[fAt('u6', 'we') - u6and - 2, 'sigh']]},
    {at: fAt('u7'), tr: 'dip', name: '3 am', render: (t, d) => <ThreeAM t={t} d={d} />, amb: 'night', hits: [[0, 'tick'], [60, 'page']]},
    {at: fAt('u8'), tr: 'glitch', name: 'sim engineering', render: (t, d) => <SimEngineering t={t} d={d} />, amb: 'future', hits: [[0, 'whoosh']]},
    {at: fAt('u8', 'or'), tr: 'whip', name: 'virtual surgery', render: (t, d) => <VirtualSurgery t={t} d={d} />, amb: 'future', hits: [[0, 'beep']]},
    {at: fAt('u9'), tr: 'flash', name: 'game level', render: (t, d) => <GameLevel t={t} d={d} />, amb: 'game', hits: [[6, 'coin'], [30, 'coin'], [56, 'coin'], [82, 'coin']]},
    {at: fAt('u10'), tr: 'dip', name: 'tiny school', render: (t, d) => <TinySchool t={t} d={d} />, amb: 'room', hits: [[0, 'whoosh']]},
    {at: fAt('u10', 'teach'), tr: 'flash', name: 'problem card', render: (t, d) => <ProblemCard t={t} d={d} />, amb: 'void', hits: [[2, 'boom'], [16, 'thump']]},
    {at: fAt('u11'), tr: 'whip', name: 'screwdrivers', render: (t, d) => <Screwdrivers t={t} d={d} />, amb: 'room', hits: [[10, 'yawn']]},
    {at: fAt('u11', 'Give'), tr: 'whip', name: 'engine apart', render: (t, d) => <EngineApart t={t} d={d} />, amb: 'workshop', hits: [[30, 'clank'], [40, 'cheer']]},
    {at: fAt('u12'), tr: 'dip', name: 'future campus', render: (t, d) => <FutureCampus t={t} d={d} />, amb: 'city-future', hits: [[0, 'swell']]},
    {at: fAt('u12', 'your'), tr: 'whip', name: 'parents remember', render: (t, d) => <ParentsRemember t={t} d={d} />, amb: 'room', hits: [[0, 'page']]},
  ];
};
