/**
 * CHAPTER 2 — The World Is Changing Faster (0:57 – 2:05). Time tunnel; room-sized computers; desks; pockets;
 * AI writes, paints, codes; money into data centers; robots and driverless cars; knowledge gets cheaper;
 * the old library, the professor, the textbook; the phone that talks back; the endless receipt.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {AIHead, DataStreams} from '../../ww3doc/components/AIInterface';
import {EVCar, NightRoad, Humanoid} from '../../aidoc/components/Vehicles';
import {DataHall, GpuDie, Crate} from '../../aidoc/components/Chips';
import {RetroPC, Warehouse} from '../../aidoc/components/Sets';
import {Phone, RobotArm} from '../../aiwar/components/World';
import {
  AP, ALEX, BookStack, Bubble, CYAN, DOCTOR, Fill, Floor, GOLD, GRAD, Glow, INK, LIBRARIAN, Laptop, Lead, MoneyFlow, NV, ORANGE, PAPER, PopWord, RED, Rays, RoboHand, RoomComputer,
  STUDENTS, Screen, SpotCone, Stage, SvgLayer, Sym, TEACHER, TableFront, Tutor, Chalkboard, clamp, easeInOut, fAt, kk, push, FONT, } from './shared';

/** a smartphone with a cartoon face on its screen (for the "talks back" gag) */
const FacePhone: React.FC<{t: number; x: number; y: number; s?: number; talk?: number; smug?: number}> = ({t, x, y, s = 1, talk = 0, smug = 0}) => {
  const open = talk * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.7)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-170} y={-340} width={340} height={680} rx={46} fill="#14161c" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-318} width={300} height={636} rx={32} fill="#1a3a6a" />
      <ellipse cx={0} cy={-30} rx={160} ry={220} fill={CYAN} opacity={0.15} />
      <ellipse cx={-56} cy={-70} rx={26} ry={smug ? 14 : 34} fill="#ffffff" />
      <ellipse cx={56} cy={-70} rx={26} ry={smug ? 14 : 34} fill="#ffffff" />
      <circle cx={-50} cy={-66} r={12} fill={INK} />
      <circle cx={62} cy={-66} r={12} fill={INK} />
      {smug ? <path d="M -90 -120 L -30 -100 M 90 -120 L 30 -100" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" /> : null}
      <path d={`M -60 50 Q 0 ${70 + open * 60} 60 50 ${open > 0.1 ? `Q 0 ${80 + open * 80} -60 50` : ''}`} fill={open > 0.1 ? '#0a0e18' : 'none'} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={-300} r={8} fill="#2a3040" />
    </g>
  );
};

/** a time tunnel: radial streaks and calendar pages flying at the camera */
const Tunnel: React.FC<{t: number; d: number}> = ({t, d}) => {
  const years = [1950, 1965, 1980, 1995, 2005, 2015, 2020, 2023, 2026];
  const p = Alex();
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08}, 0.6, 2)}>
      <SvgLayer depth={0.3}>
        <Fill c="#0a1030" />
        <Glow x={960} y={480} r={600} color={ORANGE} opacity={0.35} />
        {Array.from({length: 60}).map((_, i) => {
          const a = (i / 60) * Math.PI * 2 + i * 0.3;
          const ph = (t * 0.05 + i * 0.137) % 1;
          const r0 = 60 + ph * ph * 1400;
          return <line key={i} x1={960 + Math.cos(a) * r0} y1={480 + Math.sin(a) * r0} x2={960 + Math.cos(a) * (r0 + 40 + ph * 260)} y2={480 + Math.sin(a) * (r0 + 40 + ph * 260)} stroke={i % 4 ? '#9ad8ff' : ORANGE} strokeWidth={2 + ph * 8} opacity={ph} />;
        })}
      </SvgLayer>
      <SvgLayer depth={0.7}>
        {years.map((y, i) => {
          const ph = (t * 0.022 + i / years.length) % 1;
          const s = 0.15 + ph * ph * 2.4;
          const a = i * 2.2;
          const x = 960 + Math.cos(a) * ph * 900;
          const yy = 480 + Math.sin(a) * ph * 500;
          return (
            <g key={y} transform={`translate(${x} ${yy}) scale(${s}) rotate(${(i - 4) * 9 + t * 0.5})`} opacity={Math.min(1, (1 - ph) * 3)}>
              <rect x={-90} y={-100} width={180} height={200} rx={10} fill="#ffffff" stroke={INK} strokeWidth={6} />
              <rect x={-90} y={-100} width={180} height={50} rx={10} fill={RED} stroke={INK} strokeWidth={6} />
              <text x={0} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={INK}>
                {y}
              </text>
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="tunnelalex" pose={p(t)} outfit={ALEX} x={960} y={1120} s={560} t={t} rim={ORANGE} />
      </SvgLayer>
    </Stage>
  );
};
const Alex = () => (t: number) => {
  const p = AP.stunned(t, 4, 0.05, 1);
  p.face.sweat = 0.6;
  return p;
};

/** the 1950s: a room-sized computer, two experts in lab coats, sepia */
const RoomSized: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.12, x: 60}, {z: 1.0, x: -20})}>
    <SvgLayer depth={0.5}>
      <Fill c="#d8ccb0" />
      <Floor y={820} c="#b8a888" line="#8a7a5a" />
      <RoomComputer t={t} x={960} y={820} s={1.05} n={7} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="sci1" pose={AP.ponder(t, 1, 0.5)} outfit={DOCTOR} x={420} y={1000} s={520} t={t} />
      <Lead id="sci2" pose={AP.showPage(t, 2, -0.4)} outfit={{...DOCTOR, hair: '#8a8a8a'}} x={1520} y={1000} s={520} t={t} facing={-1} />
    </SvgLayer>
    <Screen>
      <rect x={-20} y={-20} width={1960} height={1120} fill="#a8865a" opacity={0.28} style={{mixBlendMode: 'multiply'}} />
      <g transform="translate(140 120)">
        <rect x={0} y={0} width={240} height={90} rx={10} fill="#f2e6c8" stroke={INK} strokeWidth={5} />
        <text x={120} y={64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>
          1950s
        </text>
      </g>
    </Screen>
  </Stage>
);

/** the 1980s: a kid at a beige PC on a desk */
const OnDesks: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -30}, {z: 1.1, x: 20})}>
    <SvgLayer depth={0.5}>
      <Fill c="#e8c89a" />
      {Array.from({length: 22}).map((_, i) => (
        <rect key={i} x={-400 + i * 130} y={-300} width={60} height={1100} fill="#d8a86a" opacity={0.5} />
      ))}
      <Floor y={800} c="#8a5a3a" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <RetroPC t={t} x={1180} y={560} s={0.62} />
      <TableFront x={1180} y={760} w={760} color="#a87a4a" />
      <Lead id="kid80" pose={AP.study(t, 1, 0.6)} outfit={STUDENTS[1]} x={640} y={1060} s={620} t={t} />
    </SvgLayer>
    <Screen>
      <g transform="translate(140 120)">
        <rect x={0} y={0} width={240} height={90} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />
        <text x={120} y={64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>
          1980s
        </text>
      </g>
    </Screen>
  </Stage>
);

/** today: a hand holding a phone, the whole computer room shrinking into it */
const Pockets: React.FC<{t: number; d: number}> = ({t, d}) => {
  const u = easeInOut(clamp(t / 30));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
      <SvgLayer depth={0.4}>
        <Fill c="#16203a" />
        <Rays t={t} x={960} y={420} color={CYAN} opacity={0.18} n={18} spread={360} angle={0} len={1500} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(960 ${420}) scale(${1.4 - u * 1.25}) translate(-960 -820)`} opacity={1 - u}>
          <RoomComputer t={t} x={960} y={820} s={1} n={7} />
        </g>
        <Phone t={t} x={960} y={520 + (1 - u) * 200} s={0.55 + u * 0.35} />
        <g transform={`translate(960 ${1000 + (1 - u) * 200})`}>
          <path d="M -170 400 L -150 -40 Q -170 -130 -90 -140 L 120 -150 Q 190 -150 180 -60 L 200 400 Z" fill="#f2d6b8" stroke={INK} strokeWidth={8} />
        </g>
        <PopWord text="2026" t={t} at={22} x={1460} y={260} size={110} color={CYAN} rot={6} />
      </SvgLayer>
    </Stage>
  );
};

/** AI writes essays: Alex at a laptop, pages flying out of the screen */
const Essays: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.sitSmile(t, 2, 0.4);
  p.face.eyes = 'wide';
  return (
    <Stage cam={push(t, d, {z: 1.05, x: 40}, {z: 1.0, x: -20})}>
      <SvgLayer depth={0.5}>
        <Fill c="#1a1e34" />
        <Glow x={1100} y={460} r={600} color={CYAN} opacity={0.2} />
        <Floor y={820} c="#101424" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <TableFront x={1180} y={760} w={760} color="#3a3048" />
        <Lead id="alexlap" pose={p} outfit={ALEX} x={620} y={1080} s={620} t={t} rim={CYAN} />
        <Laptop x={1180} y={760} s={1.0} t={t} type={clamp(t / 30)} />
        {Array.from({length: 8}).map((_, i) => {
          const ph = clamp((t - 6 - i * 5) / 30);
          if (ph <= 0) return null;
          const x = 1180 + ph * (300 + i * 60) * (i % 2 ? 1 : 0.6);
          const y = 520 - ph * (380 - i * 20) + ph * ph * 200;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${ph * (i % 2 ? 160 : -120)}) scale(${0.6 + ph * 0.5})`}>
              <rect x={-60} y={-80} width={120} height={160} fill={PAPER} stroke={INK} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((l) => (
                <rect key={l} x={-44} y={-60 + l * 26} width={88 - (l % 2) * 20} height={8} fill="#8a8a92" />
              ))}
              <text x={0} y={-58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={14} fill={RED}>
                ESSAY
              </text>
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** AI creates images: a robot arm paints a sunset onto a canvas in seconds */
const Painting: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = clamp(t / 40);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08, x: -30})}>
      <SvgLayer depth={0.5}>
        <Fill c="#f2e2c8" />
        <Floor y={840} c="#c8a882" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(820 470)">
          <path d="M -260 380 L -60 -300 M 260 380 L 60 -300 M 0 380 L 0 -300" stroke="#7a5030" strokeWidth={18} strokeLinecap="round" />
          <rect x={-330} y={-260} width={660} height={460} fill="#ffffff" stroke={INK} strokeWidth={8} />
          <clipPath id="paintclip">
            <rect x={-320} y={-250} width={640 * k} height={440} />
          </clipPath>
          <g clipPath="url(#paintclip)">
            <rect x={-320} y={-250} width={640} height={300} fill="#ff9a5a" />
            <rect x={-320} y={-250} width={640} height={150} fill="#c85aa8" opacity={0.6} />
            <circle cx={60} cy={40} r={90} fill="#ffe27a" />
            <rect x={-320} y={50} width={640} height={140} fill="#2a5a8a" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-40 + i * 50} y={70 + i * 30} width={200 - i * 50} height={8} fill="#ffe27a" opacity={0.7} />
            ))}
            <path d="M -320 50 L -200 -60 L -80 50 Z" fill="#3a2a4a" />
          </g>
        </g>
        <RobotArm t={t} x={1480} y={960} s={1.45} a={Math.sin(t * 0.25) * 0.5} color="#e8ecf2" />
      </SvgLayer>
      <Screen>
        <PopWord text="IMAGES" t={t} at={4} x={1460} y={180} size={96} color={ORANGE} rot={5} />
      </Screen>
    </Stage>
  );
};

/** AI writes software: a robot hand at a keyboard, three monitors of code */
const Software: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.1, y: 30}, {z: 1.0})}>
    <SvgLayer depth={0.4}>
      <Fill c="#060a16" />
      {[-1, 0, 1].map((i) => (
        <g key={i} transform={`translate(${960 + i * 560} ${300 + Math.abs(i) * 30})`}>
          <rect x={-250} y={-170} width={500} height={320} rx={14} fill="#0c1424" stroke="#2a3a5a" strokeWidth={6} />
          {Array.from({length: 9}).map((_, l) => {
            const w = (80 + ((l * 53 + i * 31) % 260)) * clamp((t - l * 2 - (i + 1) * 3) / 8);
            return <rect key={l} x={-220 + (l % 3) * 24} y={-140 + l * 32} width={w} height={14} rx={7} fill={['#7ad84a', '#ffcf5a', CYAN, '#ff7ac8'][(l + i) % 4]} />;
          })}
        </g>
      ))}
    </SvgLayer>
    <SvgLayer depth={1}>
      <RoboHand x={960} y={860} s={0.85} t={t} />
    </SvgLayer>
  </Stage>
);

/** explain almost anything: the AI tutor orb answering questions that rain in */
const Explains: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
    <SvgLayer depth={0.4}>
      <Fill c="#0a1424" />
      <Glow x={960} y={480} r={600} color={CYAN} opacity={0.25} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {['?', '?', '?', '?', '?', '?', '?', '?'].map((q, i) => {
        const a = (i / 8) * Math.PI * 2 + t * 0.02;
        const ph = clamp(((t * 0.03 + i / 8) % 1) * 1.2);
        const r = 560 * (1 - ph);
        return (
          <text key={i} x={960 + Math.cos(a) * r} y={480 + Math.sin(a) * r * 0.6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70 + (1 - ph) * 60} fill={i % 2 ? GOLD : '#ffffff'} opacity={1 - ph}>
            {q}
          </text>
        );
      })}
      <Tutor x={960} y={460} s={1.2} t={t} mood="smile" />
    </SvgLayer>
  </Stage>
);

/** billions: a money flood into a data center */
const MoneyIn: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, y: 0}, {z: 1.1, y: -20})}>
    <SvgLayer depth={0.5}>
      <DataHall t={t} color={CYAN} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <MoneyFlow t={t} from={[-100, -80]} to={[960, 560]} n={30} color="#5ab84a" speed={0.03} lift={-100} />
      <MoneyFlow t={t + 20} from={[2020, -80]} to={[960, 560]} n={30} color="#5ab84a" speed={0.03} lift={-100} />
    </SvgLayer>
    <Screen>
      <PopWord text="$ HUNDREDS OF BILLIONS" t={t} at={6} x={960} y={190} size={96} color={GOLD} rot={-2} />
    </Screen>
  </Stage>
);

/** chips: a single glowing processor die */
const Chips: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.2, r: -4}, {z: 1.0, r: 0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#040806" />
      <Glow x={960} y={540} r={700} color={NV} opacity={0.25} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <rect x={600} y={180} width={720} height={720} rx={30} fill="#1a2420" stroke={INK} strokeWidth={8} />
      <GpuDie t={t} cx={960} cy={540} s={640} color={NV} on={1} wave="sweep" />
    </SvgLayer>
  </Stage>
);

/** robots sort, lift and assemble: arms and a humanoid in a warehouse */
const Robots: React.FC<{t: number; d: number; lift: number; asm: number}> = ({t, d, lift, asm}) => (
  <Stage cam={push(t, d, {z: 1.0, x: -40}, {z: 1.08, x: 40})}>
    <SvgLayer depth={0.4}>
      <Warehouse t={t} lit={1} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <rect x={-200} y={820} width={2400} height={40} fill="#3a3e48" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => (
        <Crate key={i} x={((t * 5 + i * 340) % 2400) - 300} y={770} s={0.5} label={['A', 'B', 'C'][i % 3]} color={['#c8862a', '#5a8ac8', '#7ab84a'][i % 3]} />
      ))}
      <RobotArm t={t} x={500} y={820} s={0.9} a={Math.sin(t * 0.3) * 0.7} color="#ff9a3a" />
      <RobotArm t={t + 20} x={1400} y={820} s={0.9} a={Math.sin(t * 0.3 + 2) * 0.7} color="#ff9a3a" seed={3} />
      <g opacity={kk(t, lift - 6, lift)}>
        <Humanoid t={t} x={960} y={1060} s={1.0} walk={0} />
      </g>
    </SvgLayer>
    <Screen>
      <PopWord text="SORT" t={t} at={4} x={360} y={160} size={80} color="#ffffff" rot={-6} />
      <PopWord text="LIFT" t={t} at={lift} x={960} y={140} size={80} color="#ffffff" rot={3} />
      <PopWord text="ASSEMBLE" t={t} at={asm} x={1520} y={170} size={80} color={GOLD} rot={-3} />
    </Screen>
  </Stage>
);

/** the driverless car: nobody at the wheel, the passenger in the back reads a newspaper */
const Driverless: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.05}, {z: 1.0}, 0.5, 4)}>
    <SvgLayer depth={0.5}>
      <NightRoad t={t} speed={1.4} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <EVCar t={t} x={960} y={860} s={1.5} color="#e8ecf2" sense={1} speed={1} />
    </SvgLayer>
    <Screen>
      <Bubble x={1120} y={310} text="ZZZ…" t={t} at={8} w={240} size={50} color="#ffffff" />
      <PopWord text="NO DRIVER" t={t} at={14} x={520} y={180} size={90} color={CYAN} rot={-4} />
    </Screen>
  </Stage>
);

/** machines are getting smarter: the AI head builds itself out of data */
const Smarter: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.14})}>
    <SvgLayer depth={0.4}>
      <Fill c="#050816" />
      <DataStreams t={t} cx={960} cy={500} n={40} color={CYAN} inward radius={900} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <AIHead t={t} cx={960} cy={500} s={330} color={CYAN} build={clamp(t / 40)} />
    </SvgLayer>
  </Stage>
);

/** knowledge gets cheaper: the textbook price tag crashes from $350 to FREE */
const Cheaper: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = clamp((t - 18) / 6);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#1a1e2e" />
        <SpotCone x={960} y={900} k={1} w={500} top={-300} color="#ffe8b8" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <BookStack x={960} y={880} s={1.5} n={5} seed={3} />
        <g transform={`translate(1220 ${420 + Math.sin(t * 0.2) * 6}) rotate(${10 + Math.sin(t * 0.15) * 4})`}>
          <line x1={-150} y1={0} x2={-90} y2={0} stroke={INK} strokeWidth={4} />
          <path d="M -90 -60 L 130 -60 L 180 0 L 130 60 L -90 60 Z" fill={k > 0.5 ? '#7ad84a' : GOLD} stroke={INK} strokeWidth={6} />
          <circle cx={135} cy={0} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
          <text x={20} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={INK} opacity={1 - k}>
            $350
          </text>
          <text x={20} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={INK} opacity={k}>
            FREE
          </text>
          {k > 0 && k < 1 ? <line x1={-70} y1={0} x2={110} y2={0} stroke={RED} strokeWidth={10} /> : null}
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** the old university library, a librarian, "SHHH" */
const Library: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lp = AP.stand(t, 3, -0.2, [-0.3, 0]);
  lp.face.mouth = {open: 0.2, wide: 0, round: 0.8, teeth: 0, smile: 0, lipIn: 0};
  return (
    <Stage cam={push(t, d, {z: 1.12, y: 40}, {z: 1.0, y: 0})}>
      <SvgLayer depth={0.4}>
        <Fill c="#3a2418" />
        {Array.from({length: 7}).map((_, i) => (
          <g key={i} transform={`translate(${-200 + i * 340} 0)`}>
            <rect x={0} y={-100} width={300} height={920} fill="#5a3420" stroke={INK} strokeWidth={6} />
            {Array.from({length: 8}).map((_, r) => (
              <g key={r}>
                <rect x={10} y={-80 + r * 110} width={280} height={12} fill="#3a2010" />
                {Array.from({length: 9}).map((_, b) => (
                  <rect key={b} x={16 + b * 30} y={-80 + r * 110 - 76 + ((b * 7 + r) % 3) * 6} width={24} height={76 - ((b * 7 + r) % 3) * 6} fill={['#8a2a2a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a'][(b + r + i) % 5]} stroke={INK} strokeWidth={2} />
                ))}
              </g>
            ))}
          </g>
        ))}
        <Floor y={820} c="#2a1810" />
        <Glow x={960} y={300} r={700} color="#ffc87a" opacity={0.2} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="libr" pose={lp} outfit={LIBRARIAN} x={1180} y={1040} s={600} t={t} facing={-1} rim="#ffc87a" />
        <Lead id="stud" pose={AP.study(t, 2, 0.3)} outfit={STUDENTS[2]} x={600} y={1040} s={520} t={t} rim="#ffc87a" />
        <TableFront x={620} y={800} w={700} color="#6a4228" />
        <BookStack x={520} y={800} s={0.5} n={4} seed={5} />
      </SvgLayer>
      <Screen>
        <Bubble x={1300} y={300} text="SHHH!" t={t} at={10} w={260} size={60} tail="right" />
      </Screen>
    </Stage>
  );
};

/** a professor lectures in a sloped hall */
const Professor: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0, x: 30}, {z: 1.1, x: -10})}>
    <SvgLayer depth={0.5}>
      <Fill c="#3a3050" />
      <Chalkboard x={360} y={120} w={1200} h={420} write={clamp(t / 40)} lines={['F = G·m₁m₂ / r²', 'ΔS ≥ 0', 'PV = nRT']} />
      <Floor y={820} c="#2a2236" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="prof" pose={AP.lectern(t, 2, 0.6)} outfit={TEACHER} x={1300} y={1000} s={580} t={t} facing={-1} />
    </SvgLayer>
  </Stage>
);

/** very expensive textbooks: Alex buckles under a giant book with a giant price */
const Textbook: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.cheer(t, 1, 3);
  p.face.eyes = 'normal';
  p.face.sweat = 1;
  p.face.mouth = {open: 0.3, wide: 0.5, round: 0, teeth: 1, smile: -0.4, lipIn: 0};
  const sag = Math.sin(t * 0.5) * 6;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08, y: -20}, 0.5, 6)}>
      <SvgLayer depth={0.5}>
        <Fill c="#ffd86a" />
        <Rays t={t} x={960} y={400} color="#ffffff" opacity={0.25} n={14} spread={360} angle={0} len={1400} />
        <Floor y={900} c="#e8b84a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexbook" pose={p} outfit={ALEX} x={960} y={1060} s={600} t={t} />
        <g transform={`translate(960 ${385 + sag}) rotate(${Math.sin(t * 0.3) * 3})`}>
          <rect x={-300} y={-90} width={600} height={160} rx={10} fill={RED} stroke={INK} strokeWidth={8} />
          <rect x={260} y={-80} width={24} height={140} fill={PAPER} stroke={INK} strokeWidth={3} />
          <text x={-10} y={10} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={46} fill="#ffe2a0">
            ECONOMICS 101
          </text>
        </g>
        <g transform="translate(1440 300) rotate(12)">
          <path d="M -90 -60 L 130 -60 L 180 0 L 130 60 L -90 60 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
          <text x={20} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={INK}>
            $350
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** that information lives in your pocket: the library pours into a phone */
const LibraryInPhone: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
    <SvgLayer depth={0.4}>
      <Fill c="#141a30" />
      <Glow x={960} y={560} r={500} color={CYAN} opacity={0.3} />
    </SvgLayer>
    <SvgLayer depth={1}>
      {Array.from({length: 26}).map((_, i) => {
        const ph = ((t * 0.025 + i / 26) % 1);
        const a = i * 2.4;
        const r = 900 * (1 - ph);
        const x = 960 + Math.cos(a) * r;
        const y = 560 + Math.sin(a) * r * 0.6;
        return <rect key={i} x={x - 20} y={y - 30} width={40} height={60} rx={4} fill={['#8a2a2a', '#2a4a7a', '#3a6a3a', '#c8862a'][i % 4]} stroke={INK} strokeWidth={3} transform={`rotate(${t * 4 + i * 30} ${x} ${y}) scale(${1})`} opacity={Math.min(1, (1 - ph) * 4)} />;
      })}
      <Phone t={t} x={960} y={560} s={0.75} />
    </SvgLayer>
  </Stage>
);

/** and it even talks back */
const TalksBack: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.phone(t, 2, 0.3, 0);
  p.face.eyes = 'wide';
  p.face.browUp = 0.8;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.5}>
        <Fill c="#f2d8b8" />
        <Floor y={860} c="#c89a6a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexphone" pose={p} outfit={ALEX} x={620} y={1100} s={680} t={t} />
        <FacePhone t={t} x={1260} y={520} s={0.8} talk={clamp((t - 4) / 4) * (t < 40 ? 1 : 0)} smug={1} />
      </SvgLayer>
      <Screen>
        <Bubble x={1500} y={180} text="ACTUALLY…" t={t} at={4} w={360} size={54} tail="left" />
        <Sym x={620} y={260} t={t} kind="!" at={10} />
      </Screen>
    </Stage>
  );
};

/** so what are we paying for? Alex holds a receipt that unrolls forever */
const Receipt: React.FC<{t: number; d: number; out?: boolean}> = ({t, d, out}) => {
  const p = AP.holdUp(t, 1, 5, 0.2);
  p.face.browAng = -0.4;
  p.face.mouth = {open: 0.15, wide: 0.3, round: 0.4, teeth: 0, smile: -0.2, lipIn: 0};
  const len = 200 + (out ? 900 + t * 30 : t * 22);
  return (
    <Stage cam={out ? push(t, d, {z: 1.0, y: 0}, {z: 0.62, y: 120}) : push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#20263e" />
        <Floor y={900} c="#161a2c" />
        <Glow x={960} y={500} r={600} color={ORANGE} opacity={0.18} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="alexrec" pose={p} outfit={GRAD} x={760} y={1060} s={620} t={t} rim={ORANGE} />
        <g transform="translate(880 330)">
          <path d={`M 0 0 L 200 0 L 200 ${Math.min(len, 560)} Q 260 ${Math.min(len, 560) + 40} ${200 + Math.max(0, len - 560)} ${600}`} fill="none" stroke="#fbf6e6" strokeWidth={180} strokeLinejoin="round" />
          <path d={`M 0 0 L 200 0`} stroke={INK} strokeWidth={4} />
          {Array.from({length: 14}).map((_, i) =>
            i * 40 < Math.min(len, 540) ? (
              <g key={i}>
                <rect x={20} y={20 + i * 40} width={80 + ((i * 37) % 40)} height={10} fill="#8a8a92" />
                <rect x={150} y={20 + i * 40} width={34} height={10} fill={i % 4 === 3 ? RED : '#5a5a62'} />
              </g>
            ) : null,
          )}
        </g>
      </SvgLayer>
      <Screen>
        {out ? <PopWord text="TOTAL: ???" t={t} at={10} x={1360} y={220} size={100} color={GOLD} rot={-5} /> : <Sym x={1040} y={180} t={t} kind="?" at={20} />}
      </Screen>
    </Stage>
  );
};

export const worldShots = (): Shot[] => {
  const lift = fAt('c6', 'lift') - fAt('c6');
  const asm = fAt('c6', 'assemble') - fAt('c6');
  return [
    {at: fAt('c1') - 20, tr: 'zoom', name: 'time tunnel', render: (t, d) => <Tunnel t={t} d={d} />, amb: 'wind', hits: [[0, 'whoosh'], [40, 'whoosh']]},
    {at: fAt('c2'), tr: 'dip', name: '1950s computer', render: (t, d) => <RoomSized t={t} d={d} />, amb: 'machine', hits: [[0, 'clunk']]},
    {at: fAt('c3'), tr: 'whip', name: '1980s desk', render: (t, d) => <OnDesks t={t} d={d} />, amb: 'room', hits: [[0, 'whoosh'], [12, 'beep']]},
    {at: fAt('c3', 'Then', 1), tr: 'whip', name: 'pockets', render: (t, d) => <Pockets t={t} d={d} />, amb: 'room', hits: [[0, 'whoosh'], [22, 'ping']]},
    {at: fAt('c4'), tr: 'glitch', name: 'essays', render: (t, d) => <Essays t={t} d={d} />, amb: 'servers', hits: [[6, 'pages']]},
    {at: fAt('c4', 'create'), tr: 'whip', name: 'images', render: (t, d) => <Painting t={t} d={d} />, amb: 'room', hits: [[4, 'pop']]},
    {at: fAt('c4', 'write', 1), tr: 'whip', name: 'software', render: (t, d) => <Software t={t} d={d} />, amb: 'servers', hits: [[0, 'typing']]},
    {at: fAt('c4', 'explain'), tr: 'zoom', name: 'explains', render: (t, d) => <Explains t={t} d={d} />, amb: 'servers', hits: [[0, 'sparkle']]},
    {at: fAt('c5'), tr: 'flash', name: 'money in', render: (t, d) => <MoneyIn t={t} d={d} />, amb: 'servers', hits: [[0, 'cash'], [20, 'cash']]},
    {at: fAt('c5', 'chips'), tr: 'zoom', name: 'chips', render: (t, d) => <Chips t={t} d={d} />, amb: 'servers', hits: [[0, 'hum']]},
    {at: fAt('c6'), tr: 'whip', name: 'robots', render: (t, d) => <Robots t={t} d={d} lift={lift} asm={asm} />, amb: 'factory', hits: [[4, 'servo'], [lift, 'servo'], [asm, 'clank']]},
    {at: fAt('c6', 'Cars'), tr: 'whip', name: 'driverless', render: (t, d) => <Driverless t={t} d={d} />, amb: 'road', hits: [[0, 'whoosh'], [8, 'pop']]},
    {at: fAt('c7'), tr: 'dip', name: 'smarter', render: (t, d) => <Smarter t={t} d={d} />, amb: 'servers', hits: [[0, 'riser']]},
    {at: fAt('c8'), tr: 'cut', name: 'cheaper', render: (t, d) => <Cheaper t={t} d={d} />, amb: 'void', hits: [[18, 'scratch'], [22, 'ding']]},
    {at: fAt('c9'), tr: 'dip', name: 'library', render: (t, d) => <Library t={t} d={d} />, amb: 'library', hits: [[10, 'shh']]},
    {at: fAt('c9', 'Professors'), tr: 'whip', name: 'professor', render: (t, d) => <Professor t={t} d={d} />, amb: 'hall', hits: [[0, 'chalk']]},
    {at: fAt('c9', 'Very'), tr: 'whip', name: 'textbook', render: (t, d) => <Textbook t={t} d={d} />, amb: 'room', hits: [[0, 'thud'], [10, 'cash']]},
    {at: fAt('c10'), tr: 'zoom', name: 'library in phone', render: (t, d) => <LibraryInPhone t={t} d={d} />, amb: 'servers', hits: [[0, 'suck']]},
    {at: fAt('c10', 'And'), tr: 'cut', name: 'talks back', render: (t, d) => <TalksBack t={t} d={d} />, amb: 'room', hits: [[4, 'boing']]},
    {at: fAt('c11'), tr: 'dip', name: 'receipt', render: (t, d) => <Receipt t={t} d={d} />, amb: 'void', hits: [[0, 'printer']]},
    {at: fAt('c11', 'paying'), tr: 'cut', name: 'receipt reveal', render: (t, d) => <Receipt t={t} d={d} out />, amb: 'void', hits: [[0, 'printer'], [10, 'sting']]},
  ];
};
