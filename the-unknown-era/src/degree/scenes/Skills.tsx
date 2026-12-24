/**
 * CHAPTER 7 — The Skills That Could Matter Most (7:20 – 8:45). The formula breaks; a crossroads; five locked skills,
 * none with a certificate. 01 critical thinking (the misinformation storm, the robot that says 2+2=5),
 * 02 creativity (a thousand light bulbs, one golden one), 03 communication (the scribble nobody understands; idea →
 * product → career), 04 adaptability (tools gather dust; "learn again"), 05 real experience (build, break, fix, fail,
 * try again; the embarrassing first failure; the second flight).
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {Humanoid} from '../../aidoc/components/Vehicles';
import {
  AP, ALEX, Bubble, CYAN, Diploma, Fill, Floor, FONT, GOLD, Glow, INK, Lead, OFFICE, ORANGE, PopWord, RED, Rays, STUDENTS, Screen, Smoke, Stage, SvgLayer, Sym, TableFront, Tutor, clamp, easeOut, fAt, heldWrench, kk, mixColor, noise, push, Motes, Confetti, Diploma as _D, INTERVIEWER,
} from './shared';

void _D;

/** a big numbered skill card: giant outline number, an icon, the skill name */
const SkillCard: React.FC<{t: number; d: number; n: number; name: string; color: string; icon: React.ReactNode}> = ({t, d, n, name, color, icon}) => {
  const k = easeOut(clamp(t / 10));
  const k2 = easeOut(clamp((t - 8) / 12));
  return (
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
      <SvgLayer depth={0.4}>
        <Fill c="#0a0f1c" />
        <Glow x={1300} y={540} r={700} color={color} opacity={0.3} />
        <Rays t={t} x={1300} y={540} color={color} opacity={0.12} n={16} spread={360} angle={t * 0.5} len={1400} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <text x={160 - (1 - k) * 200} y={700} fontFamily={FONT} fontWeight={900} fontSize={560} fill="none" stroke={color} strokeWidth={10} opacity={k}>
          {String(n).padStart(2, '0')}
        </text>
        <g transform={`translate(1360 480) scale(${0.3 + 0.7 * k2}) rotate(${(1 - k2) * -30})`} opacity={k2}>
          <circle r={240} fill={color} opacity={0.15} />
          <circle r={200} fill="#101a30" stroke={color} strokeWidth={10} />
          {icon}
        </g>
      </SvgLayer>
      <Screen>
        <text x={960} y={850} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} letterSpacing={8} fill="#ffffff" opacity={k2}>
          {name}
        </text>
      </Screen>
    </Stage>
  );
};

const ICONS = {
  lens: (
    <g>
      <circle cx={-30} cy={-30} r={90} fill="#9ad8ff" fillOpacity={0.3} stroke="#ffffff" strokeWidth={18} />
      <line x1={40} y1={40} x2={130} y2={130} stroke="#ffffff" strokeWidth={30} strokeLinecap="round" />
    </g>
  ),
  bulb: (
    <g>
      <circle cx={0} cy={-30} r={100} fill="#fff27a" stroke={INK} strokeWidth={8} />
      <rect x={-46} y={60} width={92} height={60} rx={10} fill="#9aa0a8" stroke={INK} strokeWidth={7} />
      <path d="M -30 -30 Q 0 20 30 -30" fill="none" stroke="#e8a82a" strokeWidth={8} />
    </g>
  ),
  mega: (
    <g>
      <path d="M -110 -40 L -20 -40 L 110 -120 L 110 120 L -20 40 L -110 40 Z" fill="#ffffff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-80} y={40} width={50} height={90} rx={10} fill="#ffffff" stroke={INK} strokeWidth={7} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${140 + i * 26} -60 q 30 60 0 120`} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.8 - i * 0.2} />
      ))}
    </g>
  ),
  cycle: (
    <g fill="none" stroke="#ffffff" strokeWidth={24} strokeLinecap="round">
      <path d="M -110 0 A 110 110 0 0 1 90 -60" />
      <path d="M 110 0 A 110 110 0 0 1 -90 60" />
      <path d="M 60 -100 L 95 -58 L 40 -40" strokeLinejoin="round" />
      <path d="M -60 100 L -95 58 L -40 40" strokeLinejoin="round" />
    </g>
  ),
  tools: (
    <g>
      <g transform="rotate(40)">
        <rect x={-18} y={-140} width={36} height={260} rx={14} fill="#c8d0d8" stroke={INK} strokeWidth={7} />
        <path d="M -50 -150 Q -50 -200 0 -200 Q 50 -200 50 -150 L 18 -140 L -18 -140 Z" fill="#c8d0d8" stroke={INK} strokeWidth={7} />
      </g>
      <g transform="rotate(-40)">
        <rect x={-14} y={-60} width={28} height={200} rx={8} fill="#8a5a32" stroke={INK} strokeWidth={7} />
        <rect x={-80} y={-110} width={160} height={60} rx={10} fill="#5a5e68" stroke={INK} strokeWidth={7} />
      </g>
    </g>
  ),
};

/** the old formula is breaking: the belt snaps, gears fly, smoke */
const FormulaBreaks: React.FC<{t: number; d: number}> = ({t, d}) => {
  const snap = clamp((t - 10) / 30);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06}, snap > 0 && snap < 0.6 ? 1.6 : 0.2, 8)}>
      <SvgLayer depth={0.5}>
        <Fill c="#2a3050" />
        <Floor y={960} c="#1a1e30" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`rotate(${snap * -14} 300 955)`}>
          <rect x={-300} y={930} width={1200} height={50} rx={25} fill="#3a3e48" stroke={INK} strokeWidth={6} />
        </g>
        <g transform={`rotate(${snap * 18} 1620 955)`}>
          <rect x={960} y={930} width={1300} height={50} rx={25} fill="#3a3e48" stroke={INK} strokeWidth={6} />
        </g>
        {['SCHOOL', 'EXAM', 'DEGREE', 'JOB'].map((s, i) => (
          <g key={s} transform={`translate(${280 + i * 440 + (i - 1.5) * snap * 200} ${240 + snap * snap * (300 + i * 80)}) rotate(${snap * (i % 2 ? 40 : -50)})`}>
            <rect x={-150} y={-40} width={300} height={80} rx={12} fill="#3a3e50" stroke={INK} strokeWidth={6} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#9aa0b8">
              {s}
            </text>
          </g>
        ))}
        {Array.from({length: 8}).map((_, i) => (
          <circle key={i} cx={960 + Math.cos(i) * snap * 700} cy={940 - Math.sin(i * 1.3 + 1) * snap * 500 + snap * snap * 400} r={16 + (i % 3) * 8} fill="#8a8e9a" stroke={INK} strokeWidth={4} />
        ))}
        <Smoke t={t} x={960} y={930} scale={1.2} n={10} rate={1} color="#5a5a62" opacity={0.6 * snap} />
      </SvgLayer>
      <Screen>
        <PopWord text="SNAP!" t={t} at={10} x={960} y={540} size={140} color={ORANGE} rot={-6} />
      </Screen>
    </Stage>
  );
};

/** what should you actually learn? Alex at a crossroads with many arrows */
const Crossroads: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.ponder(t, 2, 0.2);
  const signs = [
    {a: -18, c: '#5ab0ff', y: -360},
    {a: 14, c: GOLD, y: -300},
    {a: -8, c: '#7ad84a', y: -240},
    {a: 22, c: '#ff7ac8', y: -180},
  ];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#ffb86a" />
        <Floor y={820} c="#7ab85a" />
        <path d="M 860 820 L 1060 820 L 1700 1400 L 220 1400 Z" fill="#c8b48a" />
        <path d="M 960 820 L 1900 900 L 1900 980 Z M 960 820 L 0 900 L 0 980 Z" fill="#c8b48a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(1260 900)">
          <rect x={-12} y={-420} width={24} height={420} fill="#5a4030" stroke={INK} strokeWidth={5} />
          {signs.map((s, i) => (
            <g key={i} transform={`translate(0 ${s.y}) rotate(${s.a + Math.sin(t * 0.1 + i) * 2})`} opacity={kk(t, i * 5, i * 5 + 6)}>
              <path d={i % 2 ? 'M 10 -26 L 230 -26 L 270 0 L 230 26 L 10 26 Z' : 'M -10 -26 L -230 -26 L -270 0 L -230 26 L -10 26 Z'} fill={s.c} stroke={INK} strokeWidth={5} />
              <text x={i % 2 ? 130 : -130} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>
                ?
              </text>
            </g>
          ))}
        </g>
        <Lead id="cross" pose={p} outfit={ALEX} x={760} y={1060} s={600} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** five skills, all locked, glowing in a row */
const FiveLocked: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cols = ['#5ab0ff', GOLD, '#ff7ac8', '#7ad84a', ORANGE];
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0f1c" />
        {cols.map((c, i) => {
          const k = easeOut(clamp((t - 4 - i * 6) / 10));
          return (
            <g key={i} transform={`translate(${260 + i * 350} ${540 + (1 - k) * 300 + Math.sin(t * 0.08 + i) * 10})`} opacity={k}>
              <circle r={150} fill={c} opacity={0.15} />
              <circle r={120} fill="#101a30" stroke={c} strokeWidth={8} />
              <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={c}>
                {i + 1}
              </text>
              <g transform="translate(70 80)">
                <path d="M -22 0 L -22 -22 Q -22 -46 0 -46 Q 22 -46 22 -22 L 22 0" fill="none" stroke="#c8d0e0" strokeWidth={8} />
                <rect x={-34} y={-4} width={68} height={52} rx={8} fill="#c8d0e0" stroke={INK} strokeWidth={4} />
              </g>
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** not one comes with a certificate: a blank diploma stamped NOT INCLUDED */
const NoCertificate: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = clamp((t - 34) / 6);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={1}>
        <Fill c="#1a1424" />
        <Glow x={960} y={520} r={600} color={GOLD} opacity={0.2} />
        <Diploma x={960} y={520} s={0.9} t={t} name="—" />
      </SvgLayer>
      <Screen>
        <g transform={`translate(960 560) rotate(-12) scale(${1 + (1 - easeOut(k)) * 1.5})`} opacity={clamp(k * 3)}>
          <rect x={-420} y={-70} width={840} height={140} rx={14} fill="none" stroke={RED} strokeWidth={14} />
          <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={RED} letterSpacing={6}>
            NOT INCLUDED
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** misinformation storm: cards whirl around Alex, some FAKE */
const InfoStorm: React.FC<{t: number; d: number; hero?: boolean}> = ({t, d, hero}) => {
  const p = hero ? AP.present(t, 1, 3, 0.3, 1) : AP.stunned(t, 2, 0.1, 1);
  if (!hero) p.face.sweat = 0.8;
  const outfit = hero ? ({...ALEX, cape: RED} as typeof ALEX) : ALEX;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06}, hero ? 0 : 0.5, 5)}>
      <SvgLayer depth={0.4}>
        <Fill c={hero ? '#1a2a5a' : '#1a1e2e'} />
        {hero ? <Rays t={t} x={960} y={540} color={GOLD} opacity={0.2} n={16} spread={360} angle={t} len={1500} /> : null}
        <Floor y={920} c="#0e1220" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {hero ? <path d={`M 880 ${1080 - 0.55 * 640} Q ${780 + Math.sin(t * 0.2) * 30} 900 ${740 + Math.sin(t * 0.15) * 40} 1040 L 1160 1040 Q ${1120} 900 1040 ${1080 - 0.55 * 640} Z`} fill={RED} stroke={INK} strokeWidth={6} /> : null}
        <Lead id={hero ? 'heroA' : 'stormA'} pose={p} outfit={outfit} x={960} y={1080} s={640} t={t} />
        {Array.from({length: 14}).map((_, i) => {
          const a = t * 0.04 * (i % 2 ? 1 : -1) + i * 0.9;
          const r = 520 + (i % 3) * 120;
          const x = 960 + Math.cos(a) * r;
          const y = 520 + Math.sin(a) * r * 0.45;
          const fake = i % 3 === 0;
          const sorted = hero ? kk(t, 10 + i * 2, 16 + i * 2) : 0;
          const tx = fake ? 2100 : -200;
          return (
            <g key={i} transform={`translate(${x + (tx - x) * sorted} ${y}) rotate(${Math.sin(a) * 20})`}>
              <rect x={-90} y={-60} width={180} height={120} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />
              {[0, 1, 2].map((l) => (
                <rect key={l} x={-70} y={-36 + l * 26} width={140 - l * 30} height={12} rx={6} fill="#9aa0b0" />
              ))}
              {fake ? (
                <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={RED} transform="rotate(-14)">
                  FAKE
                </text>
              ) : hero ? (
                <path d="M -20 10 L 0 30 L 40 -20" fill="none" stroke="#2a9a4a" strokeWidth={10} strokeLinecap="round" />
              ) : null}
            </g>
          );
        })}
      </SvgLayer>
      <Screen>{hero ? <PopWord text="SUPERPOWER" t={t} at={20} x={960} y={150} size={110} color={GOLD} /> : null}</Screen>
    </Stage>
  );
};

/** AI can be wrong. Very confidently wrong: a robot proudly presents 2 + 2 = 5 */
const ConfidentlyWrong: React.FC<{t: number; d: number; shades: number}> = ({t, d, shades}) => {
  const p = AP.facepalm(t, kk(t, shades, shades + 10), 2);
  const sk = easeOut(clamp((t - shades) / 10));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#e8dcc4" />
        <rect x={360} y={110} width={1000} height={380} fill="#264a38" stroke="#8a5a2e" strokeWidth={24} />
        <text x={860} y={360} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontSize={170} fill="#eef2e8">
          2 + 2 = 5
        </text>
        <Floor y={880} c="#a87a4a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Humanoid t={t} x={1460} y={1060} s={1.2} walk={0} />
        <g transform={`translate(1460 ${1060 - 1.2 * 357 - (1 - sk) * 300})`} opacity={sk}>
          <rect x={-70} y={-16} width={60} height={34} rx={8} fill="#0a0a0e" />
          <rect x={10} y={-16} width={60} height={34} rx={8} fill="#0a0a0e" />
          <rect x={-10} y={-8} width={20} height={8} fill="#0a0a0e" />
        </g>
        <Lead id="fpalm" pose={p} outfit={ALEX} x={420} y={1080} s={600} t={t} />
      </SvgLayer>
      <Screen>
        <g opacity={sk} transform={`translate(1500 330) rotate(8)`}>
          <rect x={-170} y={-50} width={340} height={100} rx={50} fill={GOLD} stroke={INK} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>
            100% SURE
          </text>
        </g>
      </Screen>
    </Stage>
  );
};

/** a thousand ideas in a minute: the AI fires light bulbs that pile up */
const ThousandIdeas: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.min(90, Math.floor(t * 1.4));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 0.92, y: 30})}>
      <SvgLayer depth={0.5}>
        <Fill c="#141c30" />
        <Floor y={900} c="#0c1220" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Tutor x={960} y={300} s={0.7} t={t} mood="wow" />
        {Array.from({length: n}).map((_, i) => {
          const age = t - i / 1.4;
          const fall = clamp(age / 14);
          const tx = 960 + noise(i, 3) * 900;
          const ty = 900 - 30 - (Math.floor(i / 18) * 40) - Math.abs(noise(i, 8)) * 40;
          const x = 960 + (tx - 960) * fall;
          const y = 360 + (ty - 360) * fall - Math.sin(fall * Math.PI) * 200;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${noise(i, 5) * 60})`}>
              <circle r={22} fill="#fff27a" stroke={INK} strokeWidth={3} />
              <rect x={-9} y={18} width={18} height={14} fill="#9aa0a8" stroke={INK} strokeWidth={2} />
            </g>
          );
        })}
      </SvgLayer>
      <Screen>
        <PopWord text="×1000" t={t} at={20} x={1500} y={240} size={120} color={GOLD} rot={6} />
      </Screen>
    </Stage>
  );
};

/** someone still has to decide: Alex lifts the one golden bulb out of the pile */
const GoldenBulb: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lift = easeOut(clamp((t - 12) / 24));
  return (
    <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
      <SvgLayer depth={0.5}>
        <Fill c="#141c30" />
        <Glow x={1100} y={420} r={600} color={GOLD} opacity={0.35 * lift} />
        <Floor y={900} c="#0c1220" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 60}).map((_, i) => (
          <g key={i} transform={`translate(${300 + (i % 20) * 70 + noise(i, 2) * 20} ${880 - Math.floor(i / 20) * 36}) rotate(${noise(i, 4) * 50})`}>
            <circle r={22} fill="#e8e0b0" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        <Lead id="gold" pose={AP.holdUp(t, lift, 3, 0.3)} outfit={ALEX} x={760} y={1080} s={620} t={t} />
        <g transform={`translate(${940} ${800 - lift * 420})`}>
          <circle r={90 * lift} fill={GOLD} opacity={0.3} />
          <circle r={36} fill={GOLD} stroke={INK} strokeWidth={5} />
          <rect x={-14} y={30} width={28} height={22} fill="#9aa0a8" stroke={INK} strokeWidth={3} />
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** a brilliant idea nobody understands: the scribble whiteboard; team, customers, boss confused */
const Scribble: React.FC<{t: number; d: number; groups?: number[]}> = ({t, d, groups}) => {
  const p = AP.lectern(t, 2, 1);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={0.5}>
        <Fill c="#dfe6ee" />
        <rect x={160} y={110} width={900} height={500} fill="#ffffff" stroke={INK} strokeWidth={8} />
        <path d={`M 220 400 C 300 150 380 560 470 260 S 620 520 700 200 S 860 560 980 300 M 260 220 L 920 500 M 300 520 Q 600 100 940 480`} fill="none" stroke="#2a4aa8" strokeWidth={6} strokeDasharray={3000} strokeDashoffset={3000 * (1 - clamp(t / 30))} />
        <text x={600} y={590} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontSize={40} fill={RED}>
          ∑∂ ≈ ∞ (obviously)
        </text>
        <Floor y={900} c="#8a96a6" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="scrA" pose={p} outfit={ALEX} x={1150} y={1080} s={560} t={t} facing={-1} />
        {groups
          ? [
              {x: 1420, o: STUDENTS[3], at: groups[0]},
              {x: 1640, o: OFFICE[2], at: groups[1]},
              {x: 1840, o: INTERVIEWER, at: groups[2]},
            ].map((g, i) => {
              const q = AP.stand(t, i + 4, -0.3);
              q.face.browAng = 0.5;
              q.face.mouth = {open: 0.1, wide: 0.3, round: 0.5, teeth: 0, smile: -0.2, lipIn: 0};
              return (
                <g key={i} opacity={kk(t, g.at, g.at + 6)}>
                  <Lead id={`cnf${i}`} pose={q} outfit={g.o} x={g.x} y={1080} s={420} t={t} facing={-1} />
                  <Sym x={g.x} y={600} t={t} kind="?" at={g.at + 4} />
                </g>
              );
            })
          : null}
      </SvgLayer>
    </Stage>
  );
};

/** ideas → products → careers: a chain draws itself */
const Chain: React.FC<{t: number; d: number; b: number; c: number}> = ({t, d, b, c}) => {
  const node = (x: number, at: number, label: string, icon: React.ReactNode, col: string) => {
    const k = easeOut(clamp((t - at) / 10));
    return (
      <g transform={`translate(${x} 480) scale(${0.5 + 0.5 * k})`} opacity={k}>
        <circle r={170} fill={col} opacity={0.15} />
        <circle r={140} fill="#101a30" stroke={col} strokeWidth={8} />
        {icon}
        <text y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#ffffff" letterSpacing={4}>
          {label}
        </text>
      </g>
    );
  };
  const arrow = (x1: number, at: number) => {
    const k = clamp((t - at) / 10);
    return <line x1={x1} y1={480} x2={x1 + 240 * k} y2={480} stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />;
  };
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0})}>
      <SvgLayer depth={1}>
        <Fill c="#0a0f1c" />
        {node(360, 0, 'IDEA', <circle r={60} fill="#fff27a" stroke={INK} strokeWidth={6} />, GOLD)}
        {arrow(560, b - 10)}
        {node(960, b, 'PRODUCT', <rect x={-70} y={-60} width={140} height={120} rx={12} fill={CYAN} stroke={INK} strokeWidth={6} />, CYAN)}
        {arrow(1160, c - 10)}
        {node(1560, c, 'CAREER', <path d="M -70 60 L -70 -10 L -20 -10 L -20 -60 L 30 -60 L 30 -110 L 80 -110" fill="none" stroke="#7ad84a" strokeWidth={14} strokeLinejoin="round" />, '#7ad84a')}
      </SvgLayer>
    </Stage>
  );
};

/** tools outdated in three years: a shiny gadget gathers dust and cobwebs */
const DustyTools: React.FC<{t: number; d: number}> = ({t, d}) => {
  const age = clamp(t / 60);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1})}>
      <SvgLayer depth={1}>
        <Fill c={mixColor('#2a3050', '#3a3428', age)} />
        <g transform="translate(1560 230)">
          <rect x={-170} y={-90} width={340} height={200} rx={16} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <rect x={-170} y={-90} width={340} height={56} rx={16} fill={RED} />
          <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#ffffff" letterSpacing={4}>YEAR</text>
          <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={INK}>{2026 + Math.min(3, Math.floor(t / 22))}</text>
        </g>
        <TableFront x={860} y={760} w={1000} color="#5a4232" />
        <g transform="translate(860 620)">
          <rect x={-240} y={-130} width={480} height={260} rx={20} fill={mixColor('#e8ecf2', '#8a8478', age)} stroke={INK} strokeWidth={7} />
          <rect x={-200} y={-90} width={400} height={180} rx={10} fill={mixColor('#0e2240', '#3a3a3a', age)} />
          <circle cx={0} cy={0} r={50} fill={CYAN} opacity={1 - age} />
          <text x={0} y={-160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={mixColor(GOLD, '#8a8478', age)}>
            NEW! v1.0
          </text>
          <path d={`M -240 -130 L -140 -130 L -240 -30 Z`} fill="none" stroke="#e8e8e8" strokeWidth={3} opacity={age} />
          <path d={`M -240 -110 Q -200 -120 -190 -130 M -240 -80 Q -170 -100 -160 -130 M -240 -50 Q -150 -80 -140 -130`} fill="none" stroke="#e8e8e8" strokeWidth={3} opacity={age} />
          {Array.from({length: 30}).map((_, i) => (
            <circle key={i} cx={-220 + ((i * 53) % 440)} cy={-120 + ((i * 37) % 240)} r={3} fill="#c8c0a8" opacity={age * 0.8} />
          ))}
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** the ability to learn again: a golden diploma that reads LEARN AGAIN */
const LearnAgain: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
    <SvgLayer depth={0.4}>
      <Fill c="#1a1430" />
      <Rays t={t} x={1100} y={440} color={GOLD} opacity={0.3} n={18} spread={360} angle={t} len={1500} />
      <Glow x={1100} y={440} r={600} color={GOLD} opacity={0.35} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Diploma x={1150} y={420} s={0.75} t={t} name="LEARN AGAIN" />
      <Lead id="la" pose={AP.cheer(t, 1, 3)} outfit={ALEX} x={420} y={1080} s={620} t={t} />
    </SvgLayer>
    <Screen>
      <Motes t={t} n={40} color={GOLD} opacity={0.6} />
    </Screen>
  </Stage>
);

/** build, break, fix, fail, try again: one bench, five beats */
const Montage: React.FC<{t: number; d: number; beats: number[]}> = ({t, d, beats}) => {
  const [bk, fx, fl, tr] = beats;
  const phase = t < bk ? 0 : t < fx ? 1 : t < fl ? 2 : t < tr ? 3 : 4;
  const p = phase === 1 || phase === 3 ? AP.facepalm(t, 1, 2) : phase === 4 ? AP.cheer(t, 1, 2) : AP.present(t, 1, 2, 0.4, 1);
  const broken = phase === 1 ? easeOut(clamp((t - bk) / 8)) : 0;
  const launch = phase === 3 ? clamp((t - fl) / 10) : phase === 4 ? clamp((t - tr) / 30) : 0;
  const rocketY = phase === 3 ? -Math.sin(launch * Math.PI) * 120 : phase === 4 ? -launch * launch * 900 : 0;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04, y: phase === 4 ? -40 : 0}, phase === 1 || phase === 3 ? 1 : 0.2, 6)}>
      <SvgLayer depth={0.5}>
        <Fill c="#2a2e38" />
        <Glow x={1200} y={500} r={600} color={ORANGE} opacity={0.25} />
        <Floor y={900} c="#1a1c22" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="mont" pose={p} outfit={ALEX} x={560} y={1080} s={600} t={t} heldR={phase === 2 ? heldWrench : undefined} />
        <TableFront x={1220} y={800} w={700} color="#5a4232" />
        <g transform={`translate(1220 ${800 + rocketY})`}>
          <g transform={`translate(${-broken * 120} ${broken * 60}) rotate(${-broken * 50})`}>
            <path d="M -40 0 L -40 -200 Q 0 -290 40 -200 L 40 0 Z" fill="#f2f4f8" stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={-150} r={16} fill={CYAN} stroke={INK} strokeWidth={4} />
          </g>
          <g transform={`translate(${broken * 140} ${broken * 40}) rotate(${broken * 40})`}>
            <path d="M -40 -40 L -80 0 L -40 0 Z M 40 -40 L 80 0 L 40 0 Z" fill={RED} stroke={INK} strokeWidth={5} />
          </g>
          {phase === 4 || (phase === 3 && launch < 0.8) ? <path d={`M -24 0 L 0 ${60 + Math.abs(Math.sin(t * 0.9)) * 30} L 24 0 Z`} fill={ORANGE} /> : null}
        </g>
        {phase === 3 && launch > 0.6 ? <Smoke t={t} x={1220} y={780} scale={0.9} n={8} rate={1.4} color="#4a4a52" opacity={0.8} /> : null}
      </SvgLayer>
      <Screen>
        <PopWord text="BUILD" t={t} at={0} x={1500} y={170} size={90} color="#ffffff" rot={-4} />
        <g opacity={phase >= 1 ? 1 : 0}>
          <PopWord text="BREAK" t={t} at={bk} x={1500} y={290} size={80} color={RED} rot={3} />
        </g>
        <g opacity={phase >= 2 ? 1 : 0}>
          <PopWord text="FIX" t={t} at={fx} x={1500} y={400} size={80} color={CYAN} rot={-3} />
        </g>
        <g opacity={phase >= 3 ? 1 : 0}>
          <PopWord text="FAIL" t={t} at={fl} x={1500} y={510} size={80} color="#9aa0b0" rot={4} />
        </g>
        <g opacity={phase >= 4 ? 1 : 0}>
          <PopWord text="TRY AGAIN" t={t} at={tr} x={1440} y={630} size={90} color={GOLD} rot={-3} />
        </g>
      </Screen>
    </Stage>
  );
};

/** no textbook can teach you that: a dusty textbook vs Alex, sooty, smiling, LESSON LEARNED */
const LessonLearned: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.present(t, 1, 3, 0.3, 1);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={1360} height={1700} fill="#4a4438" />
        <rect x={960} y={-300} width={1360} height={1700} fill="#ffcf6a" />
        <rect x={954} y={-300} width={12} height={1700} fill="#ffffff" />
        <g transform="translate(480 560)">
          <rect x={-220} y={-60} width={440} height={120} rx={10} fill="#6a5a4a" stroke={INK} strokeWidth={7} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={40} fill="#c8b89a">
            HOW TO FAIL, VOL. 1
          </text>
          <path d="M -220 -60 L -120 -60 L -220 40 Z" fill="none" stroke="#e8e8e8" strokeWidth={3} />
          {Array.from({length: 20}).map((_, i) => (
            <circle key={i} cx={-200 + ((i * 47) % 400)} cy={-50 + ((i * 29) % 100)} r={3} fill="#c8c0a8" />
          ))}
        </g>
        <Lead id="ll" pose={p} outfit={ALEX} x={1300} y={1080} s={640} t={t} tint="#2a1a10" amount={0.3} />
      </SvgLayer>
      <Screen>
        <PopWord text="LESSON LEARNED" t={t} at={10} x={1400} y={190} size={68} color="#2a9a4a" rot={-4} stroke="#ffffff" />
      </Screen>
    </Stage>
  );
};

/** the embarrassing first failure: the gadget falls apart in front of a crowd */
const Embarrassing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fall = easeOut(clamp((t - 10) / 10));
  const p = AP.stunned(t, 2, 0.1, 1);
  p.face.sweat = 1;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06}, fall > 0 && fall < 1 ? 1.2 : 0.2, 3)}>
      <SvgLayer depth={0.5}>
        <Fill c="#2a1a4a" />
        <Glow x={960} y={400} r={600} color="#ff7ac8" opacity={0.2} />
        <Floor y={880} c="#1a1030" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="emb" pose={p} outfit={ALEX} x={600} y={1000} s={560} t={t} />
        <g transform="translate(1000 760)">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-60 + (i % 2) * 60 + fall * (i - 1.5) * 80} y={-80 + Math.floor(i / 2) * 40 + fall * (60 + i * 10)} width={60} height={40} fill={['#e8ecf2', '#5a5e68', CYAN, RED][i]} stroke={INK} strokeWidth={4} transform={`rotate(${fall * (i - 1.5) * 40})`} />
          ))}
        </g>
        {fall > 0.2 ? <Smoke t={t} x={1000} y={760} scale={0.8} n={6} rate={1.2} color="#8a8a92" opacity={0.7} /> : null}
        {Array.from({length: 9}).map((_, i) => (
          <g key={i} transform={`translate(${-40 + i * 250} ${1080 + (i % 2) * 30 - (fall > 0.5 ? Math.abs(Math.sin(t * 0.4 + i)) * 12 : 0)})`}>
            <circle cx={0} cy={-60} r={64} fill="#0c0818" />
            <rect x={-80} y={-10} width={160} height={200} rx={40} fill="#0c0818" />
          </g>
        ))}
      </SvgLayer>
      <Screen>
        <Bubble x={1500} y={600} text="HA HA HA" t={t} at={22} w={320} size={50} tail="left" />
      </Screen>
    </Stage>
  );
};

/** that's how you know it's working: soot-faced grin, thumbs up */
const ItsWorking: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.1, y: -20}, {z: 1.0})}>
    <SvgLayer depth={0.4}>
      <Fill c="#ffcf6a" />
      <Rays t={t} x={960} y={440} color="#ffffff" opacity={0.35} n={18} spread={360} angle={t} len={1500} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead id="work" pose={AP.cheer(t, 1, 4)} outfit={ALEX} x={960} y={1300} s={1000} t={t} tint="#2a1a10" amount={0.25} />
    </SvgLayer>
  </Stage>
);

/** the second try: a little drone soars into the sunset, Alex cheers below */
const SecondFlight: React.FC<{t: number; d: number}> = ({t: t0, d}) => {
  const t = Math.min(t0, 150);
  const fx = 1100 + t * 4;
  const fy = 700 - t * 4 + Math.sin(t * 0.1) * 20;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08, y: -30})}>
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="sfsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3a8a" />
            <stop offset="0.65" stopColor="#ff8a5a" />
            <stop offset="1" stopColor="#ffd88a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#sfsky)" />
        <circle cx={1300} cy={820} r={180} fill="#fff2c8" />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <path d="M -400 860 Q 600 780 1400 850 T 2400 830 L 2400 1500 L -400 1500 Z" fill="#2a3a3a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(${fx} ${fy})`}>
          <rect x={-60} y={-24} width={120} height={48} rx={16} fill="#e8ecf2" stroke={INK} strokeWidth={5} />
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <line x1={sd * 60} y1={-14} x2={sd * 110} y2={-44} stroke={INK} strokeWidth={6} />
              <ellipse cx={sd * 110} cy={-48} rx={50} ry={8} fill="#5a5e68" opacity={0.6} />
            </g>
          ))}
          <circle cx={0} cy={0} r={10} fill={CYAN} />
        </g>
        <Lead id="sfA" pose={AP.cheer(t, 1, 5)} outfit={ALEX} x={620} y={1060} s={560} t={t} rim="#ffd88a" />
      </SvgLayer>
      <Screen>
        <Confetti t={t} n={30} k={kk(t, 20, 40) * 0.6} />
      </Screen>
    </Stage>
  );
};

export const skillsShots = (): Shot[] => {
  const k9n = fAt('k9', 'Not');
  const k9b = fAt('k9b');
  const k13 = fAt('k13');
  const beats = [fAt('k13', 'Break') - k13, fAt('k13', 'Fix') - k13, fAt('k13', 'Fail') - k13, fAt('k13', 'try') - k13];
  const k5 = fAt('k5');
  return [
    {at: fAt('k1') - 30, tr: 'dip', name: 'formula breaks', render: (t, d) => <FormulaBreaks t={t} d={d} />, amb: 'factory', hits: [[10, 'snap'], [14, 'crash']]},
    {at: fAt('k1', 'what'), tr: 'whip', name: 'crossroads', render: (t, d) => <Crossroads t={t} d={d} />, amb: 'wind', hits: [[0, 'pop'], [5, 'pop'], [10, 'pop'], [15, 'pop']]},
    {at: fAt('k2'), tr: 'zoom', name: 'five locked', render: (t, d) => <FiveLocked t={t} d={d} />, amb: 'void', hits: [[4, 'lock'], [10, 'lock'], [16, 'lock'], [22, 'lock'], [28, 'lock']]},
    {at: fAt('k2b'), tr: 'whip', name: 'no certificate', render: (t, d) => <NoCertificate t={t} d={d} />, amb: 'void', hits: [[34, 'stamp']]},
    {at: fAt('k3'), tr: 'flash', name: 'skill 1', render: (t, d) => <SkillCard t={t} d={d} n={1} name="CRITICAL THINKING" color="#5ab0ff" icon={ICONS.lens} />, amb: 'void', hits: [[0, 'boom'], [8, 'whoosh']]},
    {at: fAt('k4'), tr: 'whip', name: 'info storm', render: (t, d) => <InfoStorm t={t} d={d} />, amb: 'wind', hits: [[0, 'whoosh']]},
    {at: fAt('k4', 'Knowing'), tr: 'flash', name: 'superpower', render: (t, d) => <InfoStorm t={t} d={d} hero />, amb: 'cheer', hits: [[0, 'swell'], [20, 'sparkle']]},
    {at: k5, tr: 'whip', name: 'confidently wrong', render: (t, d) => <ConfidentlyWrong t={t} d={d} shades={fAt('k5', 'Very') - k5} />, amb: 'room', hits: [[fAt('k5', 'Very') - k5, 'boing']]},
    {at: fAt('k6'), tr: 'flash', name: 'skill 2', render: (t, d) => <SkillCard t={t} d={d} n={2} name="CREATIVITY" color={GOLD} icon={ICONS.bulb} />, amb: 'void', hits: [[0, 'boom'], [8, 'whoosh']]},
    {at: fAt('k7'), tr: 'whip', name: 'thousand ideas', render: (t, d) => <ThousandIdeas t={t} d={d} />, amb: 'servers', hits: [[0, 'pop'], [10, 'pop'], [20, 'pop']]},
    {at: fAt('k7', 'Someone'), tr: 'whip', name: 'golden bulb', render: (t, d) => <GoldenBulb t={t} d={d} />, amb: 'void', hits: [[12, 'swell'], [30, 'sparkle']]},
    {at: fAt('k8'), tr: 'flash', name: 'skill 3', render: (t, d) => <SkillCard t={t} d={d} n={3} name="COMMUNICATION" color="#ff7ac8" icon={ICONS.mega} />, amb: 'void', hits: [[0, 'boom'], [8, 'whoosh']]},
    {at: fAt('k9'), tr: 'whip', name: 'scribble', render: (t, d) => <Scribble t={t} d={d} />, amb: 'office', hits: [[0, 'marker']]},
    {at: k9n, tr: 'cut', name: 'confused', render: (t, d) => <Scribble t={t} d={d} groups={[0, fAt('k9', 'not', 1) - k9n, fAt('k9', 'not', 2) - k9n]} />, amb: 'office', hits: [[4, 'pop'], [fAt('k9', 'not', 1) - k9n + 4, 'pop'], [fAt('k9', 'not', 2) - k9n + 4, 'pop']]},
    {at: k9b, tr: 'zoom', name: 'chain', render: (t, d) => <Chain t={t} d={d} b={fAt('k9b', 'products') - k9b} c={fAt('k9b', 'careers') - k9b} />, amb: 'void', hits: [[0, 'ding'], [fAt('k9b', 'products') - k9b, 'ding'], [fAt('k9b', 'careers') - k9b, 'ding']]},
    {at: fAt('k10'), tr: 'flash', name: 'skill 4', render: (t, d) => <SkillCard t={t} d={d} n={4} name="ADAPTABILITY" color="#7ad84a" icon={ICONS.cycle} />, amb: 'void', hits: [[0, 'boom'], [8, 'whoosh']]},
    {at: fAt('k11'), tr: 'whip', name: 'dusty tools', render: (t, d) => <DustyTools t={t} d={d} />, amb: 'room', hits: [[22, 'flip'], [44, 'flip'], [66, 'flip']]},
    {at: fAt('k11', 'The', 1), tr: 'flash', name: 'learn again', render: (t, d) => <LearnAgain t={t} d={d} />, amb: 'cheer', hits: [[0, 'swell']]},
    {at: fAt('k12'), tr: 'flash', name: 'skill 5', render: (t, d) => <SkillCard t={t} d={d} n={5} name="REAL EXPERIENCE" color={ORANGE} icon={ICONS.tools} />, amb: 'void', hits: [[0, 'boom'], [8, 'whoosh']]},
    {at: k13, tr: 'whip', name: 'montage', render: (t, d) => <Montage t={t} d={d} beats={beats} />, amb: 'workshop', hits: [[0, 'clank'], [beats[0], 'crash'], [beats[1], 'ratchet'], [beats[2], 'fizzle'], [beats[3], 'rocket']]},
    {at: fAt('k14'), tr: 'whip', name: 'lesson learned', render: (t, d) => <LessonLearned t={t} d={d} />, amb: 'room', hits: [[10, 'ding']]},
    {at: fAt('k15'), tr: 'whip', name: 'embarrassing', render: (t, d) => <Embarrassing t={t} d={d} />, amb: 'crowd', hits: [[10, 'crash'], [22, 'laugh']]},
    {at: fAt('k15', 'That'), tr: 'cut', name: 'its working', render: (t, d) => <ItsWorking t={t} d={d} />, amb: 'cheer', hits: [[0, 'ding']]},
    {at: fEndPlus('k15', 30), tr: 'dip', name: 'second flight', render: (t, d) => <SecondFlight t={t} d={d} />, amb: 'dawn', hits: [[0, 'swell'], [20, 'cheer']]},
  ];
};
const fEndPlus = (id: string, f: number) => fAt(id, 'working') + f;
