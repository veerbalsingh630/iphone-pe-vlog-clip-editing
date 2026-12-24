/**
 * CHAPTER 1 — The Shocking Question (0:00 – 0:57). A diploma in a spotlight; four years, tuition and all-nighters;
 * the big day; parents, grandmother, "Twice."; the machine; the cap that lands on a robot; Musk; the future city;
 * the disturbing question; the title.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Shot} from '../../ww3doc/components/Shots';
import {Skyline} from '../../ww3doc/components/Nature';
import {Humanoid, EVCar} from '../../aidoc/components/Vehicles';
import {KeynoteStage} from '../../aidoc/components/Sets';
import {NeuralNet} from '../../aidoc/components/Chips';
import {
  AP, ALEX, BackRows, BigTitle, Bubble, CLASSMATES, CYAN, Campus, Classroom, Coffee, Confetti, Diploma, Fill, Flash, Floor, GOLD, GRAD, GRANDMA, GradCap, GradStage, Glow, INK, Lead,
  LivingRoom, MOM, DAD, MUSK, Motes, NEIGHBOR, Neighborhood, NightRoom, PopWord, RED, RoboHand, SadWallet, SchoolDesk, Screen, SpotCone, Stage, STUDENTS, SvgLayer, Sym, TableFront, BookStack, Clock,
  clamp, easeIn, easeOut, fAt, heldFrame, heldScroll, kk, lin, noise, push, OFFICE, MoneyFlow, Rays, FONT, ORANGE,
} from './shared';

const HAIR_UP: typeof GRAD = {...ALEX, body: GRAD.body, bodyShade: GRAD.bodyShade, shirt: GRAD.shirt, pockets: false};

/** black, a heartbeat, a diploma in a single spotlight; it dims and a hairline crack starts */
const Spotlight: React.FC<{t: number; d: number; less: number}> = ({t, d, less}) => {
  const on = kk(t, 15, 60);
  const dim = 0.35 * kk(t, less, less + 50);
  return (
    <Stage cam={push(t, d, {z: 0.96}, {z: 1.16, y: -10})}>
      <SvgLayer depth={0.3}>
        <Fill c="#030408" />
        <SpotCone x={960} y={880} k={on} w={420} top={-300} color="#fff2d0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={on}>
          <path d="M 860 900 L 960 560 L 1060 900" fill="none" stroke="#3a2a1a" strokeWidth={14} />
          <Diploma x={960} y={500} s={0.82} t={t} dim={dim} crack={0.3 * kk(t, less + 30, d)} />
        </g>
        <Motes t={t} n={40} color="#fff2d0" opacity={0.35 * on} />
      </SvgLayer>
    </Stage>
  );
};

/** campus: Alex walks to class while the seasons cycle: four years in four seconds */
const FourYears: React.FC<{t: number; d: number}> = ({t, d}) => {
  const leaves = ['#4aa84a', '#e8902a', '#f2f4f8', '#7ad86a'];
  const yr = Math.min(3, Math.floor((t / d) * 4));
  const season = Math.floor(Math.max(0, t) / 11) % 4;
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.08, x: 40})}>
      <SvgLayer depth={0.5}>
        <Campus t={t} leaf={leaves[season]} banner="WELCOME, CLASS OF 2026" />
        {season === 2 ? <Motes t={t} n={70} color="#ffffff" size={8} opacity={0.8} rise={-2} /> : null}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alex4" pose={AP.walk(t, 0.02, 1)} outfit={ALEX} x={300 + t * 9} y={1010} s={430} t={t} />
      </SvgLayer>
      <Screen>
        <g transform="translate(1640 130)">
          <rect x={-150} y={-60} width={300} height={120} rx={16} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <rect x={-150} y={-60} width={300} height={40} rx={16} fill={RED} stroke={INK} strokeWidth={6} />
          <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={INK}>
            YEAR {yr + 1}
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** tuition: a weeping wallet, money flies off to the campus */
const Tuition: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08}, {z: 1.0}, 0.4, 3)}>
    <SvgLayer depth={0.4}>
      <Fill c="#ffd86a" />
      <Rays t={t} x={960} y={540} color="#ffffff" opacity={0.25} n={14} spread={360} angle={0} len={1400} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <MoneyFlow t={t} from={[860, 560]} to={[1700, 260]} n={16} color="#5ab84a" speed={0.02} lift={240} />
      <g transform="translate(1700 300) scale(0.5)">
        <path d="M -260 0 L 0 -140 L 260 0 Z" fill="#efe6d4" stroke={INK} strokeWidth={10} />
        <rect x={-240} y={0} width={480} height={220} fill="#efe6d4" stroke={INK} strokeWidth={10} />
        {[-160, -60, 40, 140].map((cx) => (
          <rect key={cx} x={cx} y={20} width={40} height={200} fill="#d8cfbc" stroke={INK} strokeWidth={6} />
        ))}
      </g>
      <SadWallet x={800} y={620} s={1.5} t={t} />
    </SvgLayer>
    <Screen>
      <PopWord text="$$$" t={t} at={6} x={560} y={260} size={130} color="#5ab84a" rot={-10} />
    </Screen>
  </Stage>
);

/** the all-nighter: lamp, books, coffee cups multiplying, the clock racing to 3 a.m., Zzz */
const AllNighter: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cups = Math.min(7, 1 + Math.floor(t / 12));
  return (
    <Stage cam={push(t, d, {z: 1.0, x: 30}, {z: 1.12, x: -20})}>
      <SvgLayer depth={0.5}>
        <NightRoom t={t} />
        <Clock x={1640} y={640} r={70} h={11} m={0} spin={2.2} t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexnight" pose={AP.slump(t, 2, kk(t, 30, 90))} outfit={ALEX} x={700} y={900} s={540} t={t} tint="#3a2a10" amount={0.15} rim="#ffd88a" />
        <TableFront x={760} y={660} w={900} color="#5a3e28" />
        <BookStack x={560} y={660} s={0.7} n={6} seed={2} />
        {Array.from({length: cups}).map((_, i) => (
          <Coffee key={i} x={860 + (i % 4) * 80} y={660 - Math.floor(i / 4) * 70} s={0.7} t={t + i * 9} empty={i < cups - 1} />
        ))}
        <Sym x={820} y={300} t={t} kind="zzz" at={40} />
      </SvgLayer>
    </Stage>
  );
};

/** the big day: three graduates; Alex tosses the cap and caps fly into the air, confetti */
const BigDay: React.FC<{t: number; d: number; toss: number}> = ({t, d, toss}) => {
  const u = clamp((t - (toss - 14)) / 22);
  const thrown = t > toss + 2;
  const caps = [
    {x: 960, c: GRAD, seed: 0},
    {x: 600, c: CLASSMATES[1], seed: 1},
    {x: 1320, c: CLASSMATES[2], seed: 2},
  ];
  return (
    <Stage cam={push(t, d, {z: 1.0, y: 0}, {z: 1.1, y: -60}, 0.4, 5)}>
      <SvgLayer depth={0.4}>
        <GradStage t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {caps.map((c, i) => {
          const hatless = thrown ? {...HAIR_UP, body: c.c.body, bodyShade: c.c.bodyShade} : c.c;
          const pose = t < toss - 14 ? AP.stand(t, i, 0.1 * (1 - i), [0, -0.2]) : thrown ? AP.cheer(t, 1, i) : AP.toss(t, u, i);
          return <Lead key={i} id={`grad${i}`} pose={pose} outfit={hatless} x={c.x} y={1060} s={600} t={t} />;
        })}
        {thrown
          ? caps.map((c, i) => {
              const tt = t - toss - 2;
              const h = 620 * Math.sin(Math.min(Math.PI * 0.62, tt * 0.06));
              return <GradCap key={i} x={c.x + (i - 0.5) * tt * 2} y={590 - h} s={1.1} rot={tt * (4 + i * 3)} t={t} color={c.c.body} />;
            })
          : null}
        <BackRows t={t} y={1010} rows={1} n={8} scale={1.2} />
      </SvgLayer>
      <Screen>
        <Confetti t={t} k={kk(t, toss, toss + 10)} />
      </Screen>
    </Stage>
  );
};

/** parents admire the framed certificate in the living room */
const Parents: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08, x: -40}, {z: 1.0, x: 0})}>
    <SvgLayer depth={0.6}>
      <LivingRoom t={t} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="mom" pose={AP.lookUp(t, 1, 0.2)} outfit={MOM} x={560} y={1040} s={560} t={t} />
      <Lead id="dad" pose={AP.lookUp(t, 2, 0.1)} outfit={DAD} x={860} y={1040} s={600} t={t} />
      <Sym x={700} y={110} t={t} kind="stars" at={4} />
    </SvgLayer>
  </Stage>
);

/** grandma shows the certificate to the neighbor over the fence */
const Grandma: React.FC<{t: number; d: number; twice?: boolean}> = ({t, d, twice}) => {
  const gp = AP.present(t, 1, 3, 0.4, 1);
  if (!twice) {
    const n = Math.max(0, noise(t * 0.35, 4) * 0.5 + 0.5 * Math.abs(noise(t * 0.9, 7)));
    gp.face.mouth = {...gp.face.mouth, open: n * 0.6};
  }
  const np = twice ? AP.hips(t, 5, -0.3) : AP.stand(t, 5, -0.4, [-0.4, 0]);
  if (!twice) np.face.mouth = {...np.face.mouth, smile: 0.5};
  else {
    np.face.blink = 0.55;
    np.face.mouth = {open: 0, wide: 0.4, round: 0, teeth: 0, smile: -0.3, lipIn: 0.3};
  }
  return (
    <Stage cam={twice ? push(t, d, {z: 1.25, x: 120}, {z: 1.32, x: 140}) : push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.6}>
        <Neighborhood t={t} />
        {twice ? <Fill c="#ff8a3a" o={0.18} /> : null}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="granny" pose={gp} outfit={GRANDMA} x={520} y={1000} s={520} t={t} heldR={heldFrame(0.34, 0.25)} />
        <Lead id="neigh" pose={np} outfit={NEIGHBOR} x={1400} y={1000} s={560} t={t} facing={-1} />
      </SvgLayer>
      <Screen>
        {twice ? (
          <>
            <PopWord text="TWICE." t={t} at={0} x={1000} y={300} size={170} color={GOLD} />
            <Sym x={1490} y={330} t={t} kind="sweat" at={6} />
          </>
        ) : (
          <Bubble x={620} y={250} text="A DEGREE!!" t={t} at={8} w={420} size={56} />
        )}
      </Screen>
    </Stage>
  );
};

/** sunrise: Alex in gown with the diploma, golden light */
const Secure: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.12, y: -30})}>
    <SvgLayer depth={0.3}>
      <defs>
        <linearGradient id="sunrise" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a7ad8" />
          <stop offset="0.6" stopColor="#ffb86a" />
          <stop offset="1" stopColor="#ffe2a0" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1700} fill="url(#sunrise)" />
      <circle cx={1300} cy={760} r={190} fill="#fff2c8" />
      <Rays t={t} x={1300} y={760} color="#fff6d8" opacity={0.35} n={16} spread={360} angle={0} len={1600} />
    </SvgLayer>
    <SvgLayer depth={0.7}>
      <path d="M -400 860 Q 600 760 1400 840 T 2400 820 L 2400 1500 L -400 1500 Z" fill="#3a5a3a" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="alexsun" pose={AP.holdUp(t, kk(t, 4, 24), 1, 0.3)} outfit={GRAD} x={760} y={1060} s={700} t={t} heldR={heldScroll} tint="#ff9a3a" amount={0.18} rim="#fff2c8" />
    </SvgLayer>
  </Stage>
);

/** the machine: Alex turns and finds a humanoid robot in a dark lab */
const Machine: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = t < 14 ? AP.stand(t, 1, 0.1, [0.2, 0]) : AP.stunned(t, 1, 0.6, kk(t, 14, 24));
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -60}, {z: 1.14, x: 40}, 0.3, 9)}>
      <SvgLayer depth={0.4}>
        <Fill c="#060a14" />
        {Array.from({length: 9}).map((_, i) => (
          <rect key={i} x={-200 + i * 280} y={-200} width={60} height={1000} fill="#0c1424" />
        ))}
        <Floor y={820} c="#0a0e18" line="#16304a" />
        <Glow x={1350} y={500} r={420} color={CYAN} opacity={0.25 * kk(t, 6, 30)} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexmeet" pose={p} outfit={GRAD} x={560} y={1020} s={620} t={t} tint="#0a1a30" amount={0.3} rim={CYAN} />
        <Humanoid t={t} x={1360} y={980} s={1.55} walk={0} />
      </SvgLayer>
      <Screen>
        <Sym x={600} y={240} t={t} kind="!" at={16} />
      </Screen>
    </Stage>
  );
};

/** code, data, design: panels pop around a robot hand typing */
const Panel: React.FC<{x: number; y: number; k: number; title: string; kind: 'code' | 'data' | 'design'; t: number}> = ({x, y, k, title, kind, t}) => {
  if (k <= 0) return null;
  const e = easeOut(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * e})`} opacity={e}>
      <rect x={-230} y={-160} width={460} height={320} rx={22} fill="#0c1424" stroke={CYAN} strokeWidth={5} />
      <rect x={-230} y={-160} width={460} height={54} rx={22} fill="#16304a" />
      <text x={-200} y={-122} fontFamily={FONT} fontWeight={900} fontSize={30} fill={CYAN} letterSpacing={4}>
        {title}
      </text>
      {kind === 'code'
        ? Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={-200 + (i % 3) * 30} y={-80 + i * 36} width={(120 + ((i * 71) % 220)) * clamp((t - i * 3) / 10)} height={16} rx={8} fill={i % 2 ? '#ffcf5a' : '#7ad84a'} />
          ))
        : kind === 'data'
          ? Array.from({length: 7}).map((_, i) => {
              const h = (60 + ((i * 47) % 140)) * clamp((t - i * 2) / 14);
              return <rect key={i} x={-190 + i * 56} y={130 - h} width={40} height={h} fill={i === 5 ? '#ff5a4a' : CYAN} />;
            })
          : (
            <g stroke="#9ad8ff" strokeWidth={4} fill="none">
              <rect x={-150} y={-70} width={300} height={190} strokeDasharray={1000} strokeDashoffset={1000 * (1 - clamp(t / 20))} />
              <circle cx={0} cy={25} r={60} strokeDasharray={400} strokeDashoffset={400 * (1 - clamp((t - 8) / 16))} />
              <line x1={-150} y1={25} x2={150} y2={25} strokeDasharray="10 8" />
            </g>
          )}
    </g>
  );
};
const Skills: React.FC<{t: number; d: number; a: number; b: number; c: number}> = ({t, d, a, b, c}) => (
  <Stage cam={push(t, d, {z: 1.04}, {z: 1.0}, 0.3, 11)}>
    <SvgLayer depth={0.4}>
      <Fill c="#070c18" />
      <Glow x={960} y={700} r={600} color={CYAN} opacity={0.15} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <RoboHand x={960} y={780} s={0.9} t={t} />
      <Panel x={380} y={300} k={kk(t, a, a + 10)} title="CODE" kind="code" t={t - a} />
      <Panel x={960} y={230} k={kk(t, b, b + 10)} title="DATA" kind="data" t={t - b} />
      <Panel x={1540} y={300} k={kk(t, c, c + 10)} title="DESIGN" kind="design" t={t - c} />
    </SvgLayer>
  </Stage>
);

/** never sleeps: the office at night, people asleep, the robot still working */
const NeverSleeps: React.FC<{t: number; d: number; raise: number}> = ({t, d, raise}) => (
  <Stage cam={push(t, d, {z: 1.0, x: 30}, {z: 1.08, x: -20})}>
    <SvgLayer depth={0.4}>
      <Fill c="#141a2e" />
      <g transform="translate(560 120)">
        <rect width={800} height={400} fill="#0a1024" stroke={INK} strokeWidth={7} />
        <Skyline seed={4} base={400} hMin={80} hMax={300} color="#1a2444" lit={0.6} t={t} />
      </g>
      <Clock x={1600} y={240} r={70} h={2} m={0} spin={3} t={t} />
      <Floor y={820} c="#0e121e" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="off0" pose={AP.slump(t, 4, 1)} outfit={OFFICE[0]} x={330} y={980} s={460} t={t} tint="#0a1020" amount={0.3} />
      <Lead id="off1" pose={AP.slump(t, 6, 1)} outfit={OFFICE[1]} x={1560} y={980} s={460} t={t} tint="#0a1020" amount={0.3} facing={-1} />
      <TableFront x={400} y={800} w={520} color="#3a3e4a" />
      <TableFront x={1500} y={800} w={520} color="#3a3e4a" />
      <Humanoid t={t} x={960} y={1000} s={1.15} walk={0} />
      <TableFront x={960} y={760} w={560} color="#4a4e5a" />
      <g transform="translate(960 720) scale(0.55)">
        <RoboHand x={0} y={0} s={0.6} t={t} />
      </g>
      <Sym x={360} y={420} t={t} kind="zzz" at={2} />
      <Sym x={1520} y={420} t={t + 30} kind="zzz" at={2} />
    </SvgLayer>
    <Screen>
      <Bubble x={1200} y={330} text="RAISE? NAH." t={t} at={raise} w={420} size={52} tail="left" color="#dff6ff" />
    </Screen>
  </Stage>
);

/** and it never went to college: a mortarboard drops onto the robot's head */
const CapOnRobot: React.FC<{t: number; d: number; drop: number}> = ({t, d, drop}) => {
  const u = clamp((t - drop) / 16);
  const fall = u < 1 ? -900 + 900 * (u * u) : 0;
  const bounce = u >= 1 ? Math.max(0, Math.sin((t - drop - 16) * 0.5)) * 20 * Math.exp(-(t - drop - 16) * 0.12) : 0;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1, y: -40})}>
      <SvgLayer depth={0.4}>
        <Fill c="#0a1020" />
        <SpotCone x={960} y={980} k={1} w={380} top={-300} color="#cfeaff" />
        <Floor y={900} c="#0c1220" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Humanoid t={t} x={960} y={1000} s={1.9} walk={0} />
        <GradCap x={960} y={1000 - 1.9 * 395 + fall - bounce} s={1.25} rot={u < 1 ? (1 - u) * 30 : -6} t={t} />
      </SvgLayer>
      <Screen>
        <Sym x={1240} y={260} t={t} kind="?" at={drop + 22} />
      </Screen>
    </Stage>
  );
};

/** Elon Musk on a dark keynote stage, a neural network on the screen behind */
const MuskStage: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.12, y: 40}, {z: 1.0, y: 0})}>
    <SvgLayer depth={0.5}>
      <KeynoteStage t={t} color={CYAN} crowd={1} screen={<NeuralNet t={t} x={420} y={120} w={1080} h={500} color={CYAN} />} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="musk1" pose={AP.speak(t, 3, 0.2, true)} outfit={MUSK} x={960} y={820} s={480} t={t} rim={CYAN} />
    </SvgLayer>
  </Stage>
);

/** the future city: towers, flying cars, a humanoid on the street */
const FutureCity: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.18, y: 60}, {z: 1.0, y: 0})}>
    <SvgLayer depth={0.2}>
      <defs>
        <linearGradient id="fcsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060a1e" />
          <stop offset="1" stopColor="#3a2a5a" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1700} fill="url(#fcsky)" />
      <Skyline seed={9} base={760} hMin={240} hMax={620} color="#1a1e3a" lit={0.7} t={t} window="#7ad8ff" />
    </SvgLayer>
    <SvgLayer depth={0.5}>
      <Skyline seed={3} base={860} hMin={160} hMax={420} color="#242a4a" lit={0.8} t={t} window="#ffcf8a" />
      {Array.from({length: 7}).map((_, i) => {
        const x = ((t * (4 + i) + i * 400) % 2600) - 340;
        const y = 180 + i * 70;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={46} ry={14} fill="#dfe6f0" stroke={INK} strokeWidth={4} />
            <ellipse cx={x - 50} cy={y} rx={60} ry={5} fill={i % 2 ? CYAN : ORANGE} opacity={0.6} />
          </g>
        );
      })}
    </SvgLayer>
    <SvgLayer depth={1}>
      <Floor y={880} c="#14162a" line="#3a4a8a" />
      <EVCar t={t} x={((t * 10) % 2600) - 300} y={980} s={0.9} color="#e8ecf2" />
      <Humanoid t={t} x={1500 - t * 2} y={1000} s={0.8} walk={1} />
    </SvgLayer>
  </Stage>
);

/** close on Alex: worried, a single orange light, heartbeat */
const Worried: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.stand(t, 2, 0.1, [0.1, 0.2]);
  const k = kk(t, 4, 30);
  p.face.browUp = 0.5 * k;
  p.face.browAng = -0.5 * k;
  p.face.mouth = {open: 0.05, wide: 0.4, round: 0, teeth: 0, smile: -0.5 * k, lipIn: 0.1};
  p.face.sweat = k * 0.8;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.12, y: -30})}>
      <SvgLayer depth={0.3}>
        <Fill c="#05070c" />
        <Glow x={1300} y={400} r={700} color={ORANGE} opacity={0.22} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexclose" pose={p} outfit={GRAD} x={960} y={1640} s={1500} t={t} tint="#1a0e06" amount={0.25} rim={ORANGE} />
      </SvgLayer>
    </Stage>
  );
};

/** a classroom dissolves upward into pixels: a future that is already disappearing */
const Disappearing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const u = easeIn(clamp((t - 8) / (d - 10)));
  const edge = 1150 - u * 1500;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.6}>
        <Classroom t={t} write={1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Lead id={`kid${i}`} pose={AP.sitListen(t, i, -0.2)} outfit={STUDENTS[i]} x={500 + i * 460} y={1040} s={440} t={t} />
            <SchoolDesk x={560 + i * 460} y={880} s={1.0} />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-600} y={edge} width={3120} height={1900} fill="#05070c" />
        {Array.from({length: 90}).map((_, i) => {
          const r = noise(i * 3.1, 2) * 0.5 + 0.5;
          const x = (i * 97) % 2100 - 90;
          const y = edge - 20 - ((t * (2 + r * 3) + i * 13) % 220);
          return <rect key={i} x={x} y={y} width={18 + r * 14} height={18 + r * 14} fill={i % 3 ? '#e8dcc4' : CYAN} opacity={u > 0 ? 0.8 : 0} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

/** title: the cracked diploma under a cold light, big two-line title, a red stamp */
const Title: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill>
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
      <SvgLayer depth={0.3}>
        <Fill c="#04060c" />
        <Glow x={960} y={620} r={700} color="#2a4a8a" opacity={0.35} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Diploma x={960} y={700} s={0.95} t={t} dim={0.3} crack={1} stamp="WORTHLESS?" stampK={kk(t, 18, 26)} />
      </SvgLayer>
    </Stage>
    <BigTitle t={t} y={40} size={84} lines={[['WHAT IF YOUR DEGREE', '#ffffff'], ['BECOMES WORTHLESS?', GOLD]]} />
    <Flash k={1 - lin(t, 18, 26) - (t < 18 ? 1 : 0)} color="#ffffff" />
  </AbsoluteFill>
);

export const introShots = (): Shot[] => {
  const i1 = fAt('i1');
  const less = fAt('i1', 'less') - i1;
  const toss = fAt('i4', 'throw') - fAt('i4');
  const twice = fAt('i6');
  const code = fAt('i8', 'code') - (fAt('i8', 'write') - 6);
  const data = fAt('i8', 'data') - (fAt('i8', 'write') - 6);
  const design = fAt('i8', 'design') - (fAt('i8', 'write') - 6);
  const raise = fAt('i9', 'raise') - fAt('i9');
  const drop = fAt('i9', 'college') - (fAt('i9', 'And') - 4);
  return [
    {at: 0, name: 'spotlight', render: (t, d) => <Spotlight t={t} d={d} less={less} />, amb: 'void', hits: [[0, 'heartbeat'], [40, 'heartbeat'], [less + 30, 'crack']]},
    {at: fAt('i2'), tr: 'whip', name: 'four years', render: (t, d) => <FourYears t={t} d={d} />, amb: 'campus', hits: [[0, 'whoosh']]},
    {at: fAt('i3', 'Thousands'), tr: 'zoom', name: 'tuition', render: (t, d) => <Tuition t={t} d={d} />, amb: 'room', hits: [[2, 'cash'], [8, 'sadtrombone']]},
    {at: fAt('i3', 'one'), tr: 'dip', name: 'all-nighter', render: (t, d) => <AllNighter t={t} d={d} />, amb: 'night', hits: [[0, 'tick']]},
    {at: fAt('i4'), tr: 'flash', name: 'big day', render: (t, d) => <BigDay t={t} d={d} toss={toss} />, amb: 'cheer', hits: [[toss, 'swoosh'], [toss + 4, 'cheer']]},
    {at: fAt('i5'), tr: 'whip', name: 'parents', render: (t, d) => <Parents t={t} d={d} />, amb: 'room', hits: [[4, 'sparkle']]},
    {at: fAt('i5', 'Your', 1), tr: 'whip', name: 'grandma', render: (t, d) => <Grandma t={t} d={d} />, amb: 'birds', hits: [[8, 'pop']]},
    {at: twice - 4, tr: 'cut', name: 'twice', render: (t, d) => <Grandma t={t} d={d} twice />, amb: 'birds', hits: [[4, 'boing'], [10, 'crickets']]},
    {at: fAt('i7'), tr: 'dip', name: 'secure', render: (t, d) => <Secure t={t} d={d} />, amb: 'dawn', hits: [[0, 'swell']]},
    {at: fAt('i8'), tr: 'glitch', name: 'machine', render: (t, d) => <Machine t={t} d={d} />, amb: 'lab', hits: [[0, 'drop'], [16, 'sting']]},
    {at: fAt('i8', 'write') - 6, tr: 'glitch', name: 'skills', render: (t, d) => <Skills t={t} d={d} a={code} b={data} c={design} />, amb: 'servers', hits: [[code, 'ping'], [data, 'ping'], [design, 'ping']]},
    {at: fAt('i9'), tr: 'whip', name: 'never sleeps', render: (t, d) => <NeverSleeps t={t} d={d} raise={raise} />, amb: 'office-night', hits: [[raise, 'pop']]},
    {at: fAt('i9', 'And') - 4, tr: 'cut', name: 'cap on robot', render: (t, d) => <CapOnRobot t={t} d={d} drop={drop} />, amb: 'lab', hits: [[drop, 'slide'], [drop + 16, 'boing']]},
    {at: fAt('i10'), tr: 'dip', name: 'musk stage', render: (t, d) => <MuskStage t={t} d={d} />, amb: 'hall', hits: [[0, 'boom']]},
    {at: fAt('i10', 'transform'), tr: 'zoom', name: 'future city', render: (t, d) => <FutureCity t={t} d={d} />, amb: 'city-future', hits: [[0, 'whoosh']]},
    {at: fAt('i11'), tr: 'dip', name: 'worried', render: (t, d) => <Worried t={t} d={d} />, amb: 'void', hits: [[0, 'heartbeat'], [30, 'heartbeat']]},
    {at: fAt('i12'), tr: 'cut', name: 'disappearing', render: (t, d) => <Disappearing t={t} d={d} />, amb: 'room', hits: [[8, 'riser']]},
    {at: fAt('i12', 'already'), tr: 'flash', name: 'title', render: (t, d) => <Title t={t} d={d} />, amb: 'void', hits: [[0, 'boom'], [18, 'stamp']]},
  ];
};
