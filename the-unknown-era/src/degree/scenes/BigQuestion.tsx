/**
 * CHAPTER 8 — The Big Question (8:45 – 9:50). Not "will education become useless" but "can it change as fast as the
 * world"; the world-train leaves without the graduate; experts whose world quietly disappeared (switchboard operators,
 * typists, map makers) were not lazy: the world moved and the people who moved with it found new work; certificates,
 * grades and titles vs something much harder to frame on a wall; knowledge plus creativity, practical skill and the
 * courage to reinvent yourself; the danger is believing yesterday's success is automatic: the cartoon cliff.
 */
import React from 'react';
import {Shot} from '../../ww3doc/components/Shots';
import {Humanoid} from '../../aidoc/components/Vehicles';
import type {HeldProp} from '../../stickdoc/Stickman';
import {
  AP, ALEX, Bubble, CYAN, Fill, Floor, FONT, GOLD, GRAD, Glow, INK, Lead, Motes, OFFICE, OPERATOR, ORANGE, OldMap, PAPER, PopWord, RED, Rays, STUDENTS, Screen, SpotCone, Stage, SvgLayer, Switchboard, Sym, TableFront,
  Typewriter, clamp, easeIn, easeInOut, easeOut, fAt, heldPhone, kk, mixColor, push, Smoke, Vignette,
} from './shared';

/** the real question: a giant question mark lit from above; the word USELESS? is crossed out for CAN IT CHANGE? */
const RealQuestion: React.FC<{t: number; d: number; swap: number}> = ({t, d, swap}) => {
  const on = kk(t, 0, 20);
  const x = kk(t, swap, swap + 8);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.1, y: -20})}>
      <SvgLayer depth={0.3}>
        <Fill c="#05070e" />
        <SpotCone x={960} y={900} k={on} w={520} top={-300} color="#fff2d0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={on} transform={`translate(960 560) rotate(${Math.sin(t * 0.05) * 4})`}>
          <text x={0} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={620} fill={GOLD} stroke={INK} strokeWidth={14}>
            ?
          </text>
        </g>
        <Motes t={t} n={30} color="#fff2d0" opacity={0.3 * on} />
      </SvgLayer>
      <Screen>
        <g transform="translate(960 250)" opacity={kk(t, 20, 30)}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill="#9aa4b8" letterSpacing={4}>
            WILL IT BECOME USELESS?
          </text>
          <line x1={-480 * x} y1={-22} x2={480 * x} y2={-22} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Screen>
    </Stage>
  );
};

/** can education change as fast as the world: a school bus on a track racing a rocket labelled THE WORLD */
const Race: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rx = -300 + easeIn(clamp(t / 90)) * 2600;
  const bx = 160 + t * 2.2;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04}, 0.6, 7)}>
      <SvgLayer depth={0.4}>
        <Fill c="#8ad0ff" />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={((i * 760 - t * 6) % 2600) + 1900} cy={180 + i * 70} rx={160} ry={46} fill="#ffffff" />
        ))}
        <Floor y={760} c="#7ab85a" />
        <rect x={-400} y={790} width={2720} height={240} fill="#5a5e68" />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={((i * 220 - t * 12) % 3080) - 400} y={900} width={110} height={14} fill="#ffffff" />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(${rx} 470)`}>
          {Array.from({length: 6}).map((_, i) => (
            <line key={i} x1={-260 - i * 40} y1={-40 + i * 16} x2={-560 - i * 60} y2={-40 + i * 16} stroke="#ffffff" strokeWidth={6} opacity={0.7} />
          ))}
          <path d="M -220 -60 L 160 -60 Q 280 0 160 60 L -220 60 Z" fill="#f2f4f8" stroke={INK} strokeWidth={7} />
          <path d="M -220 -60 L -280 -110 L -180 -60 Z M -220 60 L -280 110 L -180 60 Z" fill={RED} stroke={INK} strokeWidth={6} />
          <path d={`M -220 -30 L ${-320 - Math.abs(Math.sin(t * 0.9)) * 40} 0 L -220 30 Z`} fill={ORANGE} />
          <text x={-40} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>
            THE WORLD
          </text>
        </g>
        <g transform={`translate(${bx} 860)`}>
          <rect x={-180} y={-150} width={360} height={130} rx={20} fill="#f2c23a" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-150 + i * 80} y={-130} width={60} height={48} rx={6} fill="#9ad8ff" stroke={INK} strokeWidth={4} />
          ))}
          <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>
            EDUCATION
          </text>
          {[-110, 110].map((wx) => (
            <circle key={wx} cx={wx} cy={-14} r={30} fill="#2a2a2e" stroke={INK} strokeWidth={5} />
          ))}
          <Smoke t={t} x={-200} y={-40} scale={0.5} n={5} rate={0.8} color="#8a8a92" opacity={0.6} />
        </g>
      </SvgLayer>
      <Screen>
        <PopWord text="VS" t={t} at={4} x={960} y={600} size={120} color={RED} rot={-6} />
      </Screen>
    </Stage>
  );
};

/** the world is not waiting for your graduation day: the WORLD train leaves; a graduate runs after it */
const TrainLeaves: React.FC<{t: number; d: number}> = ({t, d}) => {
  const go = easeIn(clamp((t - 6) / 80));
  const p = AP.walk(t, 0.09, 1);
  p.face.mouth = {open: 0.8, wide: 0.6, round: 0.3, teeth: 0, smile: -0.2, lipIn: 0};
  p.face.sweat = 1;
  return (
    <Stage cam={push(t, d, {z: 1.02}, {z: 1.0})}>
      <SvgLayer depth={0.4}>
        <Fill c="#c8d4e0" />
        <rect x={-400} y={120} width={2720} height={30} fill="#5a5e68" />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-200 + i * 320} y={150} width={24} height={640} fill="#7a7e88" />
        ))}
        <Floor y={790} c="#9aa0aa" />
        <rect x={-400} y={790} width={2720} height={40} fill="#f2c23a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(${700 + go * 2600} 0)`}>
          {[0, 1, 2].map((c) => (
            <g key={c} transform={`translate(${c * 640} 0)`}>
              <rect x={0} y={300} width={600} height={460} rx={30} fill={c === 0 ? '#2a5aa8' : '#3a6ab8'} stroke={INK} strokeWidth={8} />
              {[0, 1, 2].map((w) => (
                <rect key={w} x={50 + w * 180} y={360} width={140} height={120} rx={12} fill="#cfe8ff" stroke={INK} strokeWidth={5} />
              ))}
              {c === 0 ? (
                <text x={300} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#ffffff">
                  THE WORLD
                </text>
              ) : null}
              <circle cx={120} cy={770} r={40} fill="#2a2a2e" />
              <circle cx={480} cy={770} r={40} fill="#2a2a2e" />
            </g>
          ))}
        </g>
        <Lead id="runG" pose={p} outfit={GRAD} x={260 + t * 3.4} y={1040} s={520} t={t} heldR={heldPhone} />
      </SvgLayer>
      <Screen>
        <Bubble x={560} y={250} text="WAIT!! I GRADUATE NEXT WEEK!" t={t} at={20} w={720} size={44} tail="left" />
      </Screen>
    </Stage>
  );
};

/** history is full of experts whose world quietly disappeared: a museum hall of portraits fading to blank */
const Museum: React.FC<{t: number; d: number}> = ({t, d}) => {
  const jobs = ['LAMPLIGHTER', 'ICE CUTTER', 'TOWN CRIER', 'TELEGRAPHER'];
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -60}, {z: 1.06, x: 60})}>
      <SvgLayer depth={0.6}>
        <Fill c="#4a3a2a" />
        <rect x={-400} y={-300} width={2720} height={1000} fill="#6a5238" />
        <Floor y={820} c="#3a2a1e" />
        {jobs.map((j, i) => {
          const fade = kk(t, 20 + i * 18, 50 + i * 18);
          const x = 280 + i * 450;
          return (
            <g key={j}>
              <rect x={x - 150} y={180} width={300} height={380} fill="#c8a24a" stroke={INK} strokeWidth={7} />
              <rect x={x - 124} y={206} width={248} height={328} fill="#e8d8b8" />
              <g opacity={1 - fade}>
                <circle cx={x} cy={330} r={70} fill="#d8c09a" stroke="#5a3a22" strokeWidth={5} />
                <path d={`M ${x - 110} 534 Q ${x} 380 ${x + 110} 534 Z`} fill="#8a6a4a" stroke="#5a3a22" strokeWidth={5} />
              </g>
              <rect x={x - 120} y={590} width={240} height={50} fill="#2a1e14" />
              <text x={x} y={624} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={26} fill="#e8d8b8">
                {j}
              </text>
              <ellipse cx={x} cy={170} rx={70} ry={16} fill="#fff2c8" opacity={0.4} />
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="mus" pose={AP.idleLook(t, 3, 0.3, [0.3, 0.4])} outfit={ALEX} x={1500} y={1100} s={500} t={t} facing={-1} />
      </SvgLayer>
    </Stage>
  );
};

/** switchboard operators */
const Operators: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.06}, {z: 1.0})}>
    <SvgLayer depth={0.5}>
      <Fill c="#d8c4a0" />
      <Floor y={900} c="#8a6a4a" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <g filter="url(#sepiaQ)">
        <Switchboard t={t * 3} x={960} y={900} s={1.1} />
        <Lead id="opA" pose={AP.present(t, 1, 1, 0.6, 1)} outfit={OPERATOR} x={560} y={1080} s={560} t={t} />
        <Lead id="opB" pose={AP.present(t, 1, 2, -0.6, 1)} outfit={{...OPERATOR, hairStyle: 'bob', hair: '#5a3a22'}} x={1360} y={1080} s={560} t={t} facing={-1} />
      </g>
      <defs>
        <filter id="sepiaQ">
          <feColorMatrix type="matrix" values="0.5 0.5 0.2 0 0.04  0.4 0.45 0.2 0 0.02  0.3 0.35 0.2 0 0  0 0 0 1 0" />
        </filter>
      </defs>
    </SvgLayer>
    <Screen>
      <g transform="translate(220 130)">
        <rect x={-150} y={-46} width={300} height={92} rx={10} fill="#f2e6c8" stroke={INK} strokeWidth={5} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={52} fill={INK}>
          1925
        </text>
      </g>
    </Screen>
  </Stage>
);

/** typists */
const Typists: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
    <SvgLayer depth={0.5}>
      <Fill c="#cfd8c8" />
      <Floor y={880} c="#8a7a62" />
    </SvgLayer>
    <SvgLayer depth={1}>
      <g filter="url(#sepiaT)">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Lead id={`tp${i}`} pose={AP.study(t * 2 + i * 7, i, 0.2)} outfit={OFFICE[i]} x={200 + i * 620} y={1060} s={480} t={t} />
            <TableFront x={470 + i * 620} y={830} w={340} color="#6a4a2a" />
            <Typewriter t={t * 2 + i * 10} x={470 + i * 620} y={820} s={0.55} />
          </g>
        ))}
      </g>
      <defs>
        <filter id="sepiaT">
          <feColorMatrix type="matrix" values="0.5 0.5 0.2 0 0.04  0.4 0.45 0.2 0 0.02  0.3 0.35 0.2 0 0  0 0 0 1 0" />
        </filter>
      </defs>
    </SvgLayer>
    <Screen>
      <PopWord text="DING!" t={t} at={18} x={1500} y={260} size={90} color={GOLD} rot={8} />
    </Screen>
  </Stage>
);

/** map makers who never imagined a phone that knows every street */
const MapMaker: React.FC<{t: number; d: number; phone: number}> = ({t, d, phone}) => {
  const k = easeOut(clamp((t - phone) / 12));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#e2cfa8" />
        <Floor y={880} c="#8a6a4a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="mapM" pose={AP.ponder(t, 2, 0.3)} outfit={{...STUDENTS[5], glasses: true, hair: '#d8d8d8'}} x={420} y={1080} s={600} t={t} />
        <OldMap x={980} y={560} s={0.95} t={t} />
        <g transform={`translate(1520 ${540 + (1 - k) * 600}) rotate(${(1 - k) * 30})`} opacity={k}>
          <rect x={-150} y={-280} width={300} height={560} rx={40} fill="#1a1e26" stroke={INK} strokeWidth={8} />
          <rect x={-130} y={-250} width={260} height={500} rx={24} fill="#eaf2e4" />
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1={-130} y1={-220 + i * 70} x2={130} y2={-180 + i * 60} stroke="#ffffff" strokeWidth={12} />
          ))}
          {Array.from({length: 4}).map((_, i) => (
            <line key={i} x1={-90 + i * 70} y1={-250} x2={-60 + i * 60} y2={250} stroke="#ffffff" strokeWidth={12} />
          ))}
          <path d="M -60 160 L -20 40 L 50 -20 L 60 -120" fill="none" stroke="#2a7aff" strokeWidth={12} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - kk(t, phone + 10, phone + 40))} />
          <g transform={`translate(60 -150) translate(0 ${-Math.abs(Math.sin(t * 0.2)) * 12})`}>
            <path d="M 0 30 Q -36 -10 -26 -36 A 28 28 0 1 1 26 -36 Q 36 -10 0 30 Z" fill={RED} stroke={INK} strokeWidth={5} />
            <circle cy={-30} r={10} fill="#ffffff" />
          </g>
        </g>
      </SvgLayer>
      <Screen>
        <g opacity={kk(t, phone + 6, phone + 12)}>
          <Sym x={560} y={300} t={t} kind="!" at={phone + 6} />
        </g>
      </Screen>
    </Stage>
  );
};

/** they were not lazy: the three old experts work flat out, sweating */
const NotLazy: React.FC<{t: number; d: number}> = ({t, d}) => {
  const outfits = [OPERATOR, OFFICE[0], {...STUDENTS[5], glasses: true, hair: '#d8d8d8'}];
  return (
    <Stage cam={push(t, d, {z: 1.04}, {z: 1.0}, 0.5, 2)}>
      <SvgLayer depth={0.5}>
        <Fill c="#e8dcc0" />
        <Floor y={880} c="#a8865a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {outfits.map((o, i) => {
          const p = AP.study(t * 3 + i * 5, i, 0.2);
          p.face.sweat = 1;
          return <Lead key={i} id={`nl${i}`} pose={p} outfit={o} x={380 + i * 580} y={1060} s={540} t={t} />;
        })}
      </SvgLayer>
      <Screen>
        <PopWord text="NOT LAZY." t={t} at={6} x={960} y={200} size={120} color={INK} stroke="#ffffff" />
      </Screen>
    </Stage>
  );
};

/** the world simply moved: a moving walkway carries everyone; those who step on get new hats and new jobs */
const WorldMoved: React.FC<{t: number; d: number; found: number}> = ({t, d, found}) => {
  const k = easeInOut(clamp((t - found) / 16));
  const before = [OPERATOR, OFFICE[0], {...STUDENTS[5], glasses: true, hair: '#d8d8d8'}];
  const after = [
    {...OPERATOR, body: '#2a5aa8', bodyShade: '#1e4688'},
    {...OFFICE[0], body: '#2a2e38', bodyShade: '#1a1e26', glasses: true},
    {...STUDENTS[5], glasses: true, beard: '#d8d8d8', hair: '#d8d8d8', body: '#3a8a5a', bodyShade: '#2a6a44'},
  ];
  const tags = ['IT SUPPORT', 'PROGRAMMER', 'GPS DESIGNER'];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.04})}>
      <SvgLayer depth={0.4}>
        <Fill c={mixColor('#e8dcc0', '#cfe8ff', k)} />
        <Floor y={860} c={mixColor('#a8865a', '#7a8ab0', k)} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={950} width={2720} height={60} fill="#3a3e48" stroke={INK} strokeWidth={6} />
        {Array.from({length: 20}).map((_, i) => (
          <line key={i} x1={((i * 150 + t * 5) % 3000) - 400} y1={955} x2={((i * 150 + t * 5) % 3000) - 440} y2={1005} stroke="#6a6e78" strokeWidth={6} />
        ))}
        {before.map((o, i) => (
          <g key={i}>
            <Lead id={`wm${i}`} pose={k > 0.5 ? AP.cheer(t, 1, i) : AP.walk(t, 0.03, 1)} outfit={k > 0.5 ? after[i] : o} x={300 + i * 560 + t * 1.2} y={950} s={480} t={t} />
            <g transform={`translate(${300 + i * 560 + t * 1.2} 380)`} opacity={k}>
              <rect x={-150} y={-36} width={300} height={72} rx={36} fill="#ffffff" stroke={INK} strokeWidth={5} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2a7a4a">
                {tags[i]}
              </text>
            </g>
          </g>
        ))}
      </SvgLayer>
      <Screen>
        <PopWord text="NEW WORK!" t={t} at={found + 4} x={960} y={150} size={100} color="#2a9a4a" stroke="#ffffff" />
      </Screen>
    </Stage>
  );
};

/** we measured success with certificates, grades and titles: a wall fills with frames */
const WallOfFrames: React.FC<{t: number; d: number; g: number; ti: number}> = ({t, d, g, ti}) => {
  const frame = (x: number, y: number, at: number, w: number, h: number, inner: React.ReactNode) => {
    const k = easeOut(clamp((t - at) / 8));
    return (
      <g transform={`translate(${x} ${y - (1 - k) * 80}) rotate(${(1 - k) * 10})`} opacity={k}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#c8a24a" stroke={INK} strokeWidth={6} />
        <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} fill={PAPER} />
        {inner}
      </g>
    );
  };
  return (
    <Stage cam={push(t, d, {z: 1.1}, {z: 0.98})}>
      <SvgLayer depth={1}>
        <Fill c="#4a5a7a" />
        <Floor y={960} c="#2a3448" />
        {[0, 1, 2].map((i) =>
          frame(380 + i * 220, 320 + (i % 2) * 60, i * 5, 180, 140, <text y={10} textAnchor="middle" fontFamily="Georgia, serif" fontSize={22} fill={INK}>CERTIFICATE</text>),
        )}
        {frame(1060, 300, g, 220, 280, <text y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130} fill={RED}>A+</text>)}
        {frame(1300, 560, g + 6, 160, 200, <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#2a5aa8">A</text>)}
        {frame(1540, 330, ti, 320, 120, <text y={14} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={40} fill={INK}>Dr. · CEO · VP</text>)}
        {frame(700, 640, ti + 6, 300, 110, <text y={14} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill={INK}>EMPLOYEE OF THE MONTH</text>)}
      </SvgLayer>
    </Stage>
  );
};

/** something much harder to frame on a wall: Alex tries to frame a glowing cloud of ideas and it slips out */
const HardToFrame: React.FC<{t: number; d: number}> = ({t, d}) => {
  const slip = easeInOut(clamp((t - 40) / 30));
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#4a5a7a" />
        <Floor y={960} c="#2a3448" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(1200 420)">
          <rect x={-200} y={-160} width={400} height={320} fill="none" stroke="#c8a24a" strokeWidth={24} />
          <g transform={`translate(${slip * 260} ${-slip * 200})`}>
            <Glow x={0} y={0} r={200} color={CYAN} opacity={0.6} />
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={Math.cos(i + t * 0.05) * 90} cy={Math.sin(i * 1.7 + t * 0.06) * 70} r={30 + (i % 3) * 10} fill={['#ffe27a', CYAN, '#ff9ad8', '#9aff9a'][i % 4]} opacity={0.75} />
            ))}
          </g>
        </g>
        <Lead id="htf" pose={slip > 0.3 ? AP.shrug(t, 1, 2) : AP.holdUp(t, 1, 2, 0.3)} outfit={ALEX} x={640} y={1080} s={620} t={t} />
      </SvgLayer>
      <Screen>
        <Sym x={640} y={350} t={t} kind="?" at={50} />
      </Screen>
    </Stage>
  );
};

/** knowledge, creativity, practical skill: three items drop into a backpack */
const Backpack: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => {
  const items: [React.ReactNode, string][] = [
    [<g key="b"><rect x={-70} y={-50} width={140} height={100} rx={8} fill="#2a5aa8" stroke={INK} strokeWidth={6} /><rect x={-60} y={-40} width={10} height={80} fill="#ffffff" /></g>, 'KNOWLEDGE'],
    [<g key="l"><circle cy={-10} r={55} fill="#fff27a" stroke={INK} strokeWidth={6} /><rect x={-22} y={40} width={44} height={30} fill="#9aa0a8" stroke={INK} strokeWidth={5} /></g>, 'CREATIVITY'],
    [<g key="w" transform="rotate(-30)"><rect x={-14} y={-60} width={28} height={140} rx={10} fill="#c8d0d8" stroke={INK} strokeWidth={6} /><path d="M -50 -60 Q -50 -110 0 -110 Q 50 -110 50 -60 L 14 -56 L 14 -80 L -14 -80 L -14 -56 Z" fill="#c8d0d8" stroke={INK} strokeWidth={6} /></g>, 'PRACTICAL SKILL'],
  ];
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06})}>
      <SvgLayer depth={0.5}>
        <Fill c="#ffd88a" />
        <Rays t={t} x={960} y={700} color="#ffffff" opacity={0.25} n={14} spread={360} angle={t * 0.4} len={1400} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(960 760)">
          <path d="M -220 -200 Q -220 -280 0 -280 Q 220 -280 220 -200 L 240 180 Q 240 220 200 220 L -200 220 Q -240 220 -240 180 Z" fill="#c8562a" stroke={INK} strokeWidth={8} />
          <rect x={-150} y={0} width={300} height={150} rx={24} fill="#a8401e" stroke={INK} strokeWidth={6} />
          <path d="M -120 -280 Q 0 -400 120 -280" fill="none" stroke={INK} strokeWidth={14} />
        </g>
        {items.map(([g, label], i) => {
          const k = clamp((t - at[i]) / 14);
          const y = 120 + easeIn(k) * 520;
          const x = 560 + i * 400 + (960 - (560 + i * 400)) * easeIn(k);
          return (
            <g key={i}>
              <g transform={`translate(${x} ${y}) scale(${1 - 0.5 * k})`} opacity={k < 1 ? clamp((t - at[i] + 4) / 4) : 0}>
                {g}
              </g>
              <g opacity={kk(t, at[i], at[i] + 6)}>
                <PopWord text={label} t={t} at={at[i]} x={440 + i * 520} y={200 + (i % 2) * 70} size={56} color={INK} stroke="#ffffff" />
              </g>
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** the courage to reinvent yourself, again and again: Alex spins through outfits */
const Reinvent: React.FC<{t: number; d: number}> = ({t, d}) => {
  const looks = [ALEX, {...ALEX, body: '#2a5aa8', bodyShade: '#1e4688', glasses: true}, {...ALEX, body: '#3a8a5a', bodyShade: '#2a6a44', hat: {kind: 'helmet' as const, color: '#f2c23a'}}, {...ALEX, body: '#ffffff', bodyShade: '#d8dce4'}, {...ALEX, body: '#8a3ab8', bodyShade: '#6a2a98', hat: {kind: 'beret' as const, color: '#2a2a2e'}}];
  const idx = Math.floor(Math.max(0, t - 10) / 14) % looks.length;
  const spin = ((t - 10) % 14) / 14;
  const sx = t > 10 ? Math.abs(Math.cos(spin * Math.PI)) : 1;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.08})}>
      <SvgLayer depth={0.4}>
        <Fill c="#1a2a5a" />
        <Rays t={t} x={960} y={600} color={GOLD} opacity={0.25} n={18} spread={360} angle={t} len={1500} />
        <Floor y={960} c="#0e1630" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform={`translate(960 0) scale(${Math.max(0.08, sx)} 1) translate(-960 0)`}>
          <Lead id="reinv" pose={AP.cheer(t, 1, 3)} outfit={looks[idx]} x={960} y={1040} s={640} t={t} />
        </g>
        <Motes t={t} n={40} color={GOLD} opacity={0.5} />
      </SvgLayer>
      <Screen>
        <PopWord text="AGAIN" t={t} at={fAt('q7', 'again') - fAt('q7', 'and', 0) + 0} x={1520} y={300} size={80} color={GOLD} rot={6} />
        <PopWord text="& AGAIN" t={t} at={fAt('q7', 'again', 1) - fAt('q7', 'and', 0)} x={1540} y={420} size={70} color="#ffffff" rot={-4} />
      </Screen>
    </Stage>
  );
};

/** the danger is not only artificial intelligence: a dark robot silhouette, red eyes, thunder */
const NotOnlyAI: React.FC<{t: number; d: number}> = ({t, d}) => {
  const flash = Math.max(0, 1 - Math.abs(t - 22) / 4);
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.12, y: -30})}>
      <SvgLayer depth={0.3}>
        <Fill c="#06070c" />
        <Glow x={960} y={500} r={600} color={RED} opacity={0.15} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Humanoid t={t} x={960} y={1060} s={2.2} walk={0} color="#14141c" eye="#ff2a2a" />
        <Fill c="#ffffff" o={flash * 0.35} />
      </SvgLayer>
      <Screen>
        <Vignette amount={0.6} />
      </Screen>
    </Stage>
  );
};

/** the danger is believing yesterday's success is automatic: a proud champion walks with eyes shut, trophy high */
const TrophyWalk: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = AP.walk(t, 0.025, 1);
  p.face.eyes = 'happy';
  p.face.mouth = {open: 0, wide: 0.6, round: 0, teeth: 1, smile: 1, lipIn: 0};
  const trophy: HeldProp = (hand) => (
    <g transform={`translate(${hand[0]} ${hand[1]}) scale(0.0024)`}>
      <path d="M -50 -140 L 50 -140 Q 50 -40 0 -20 Q -50 -40 -50 -140 Z" fill={GOLD} stroke={INK} strokeWidth={8} />
      <rect x={-12} y={-20} width={24} height={30} fill={GOLD} stroke={INK} strokeWidth={6} />
      <rect x={-40} y={10} width={80} height={24} fill="#8a6a2a" stroke={INK} strokeWidth={6} />
    </g>
  );
  return (
    <Stage cam={push(t, d, {z: 1.0, x: -40}, {z: 1.04, x: 60})}>
      <SvgLayer depth={0.4}>
        <Fill c="#ffcf8a" />
        <Floor y={880} c="#c8a06a" />
        <g transform="translate(260 300)">
          <rect x={-160} y={-50} width={320} height={100} rx={12} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>
            YESTERDAY
          </text>
        </g>
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="trw" pose={p} outfit={{...OFFICE[1], tie: RED}} x={500 + t * 4} y={1060} s={600} t={t} heldR={trophy} />
      </SvgLayer>
      <Screen>
        <PopWord text="#1 FOREVER" t={t} at={10} x={1460} y={220} size={90} color={GOLD} rot={-5} stroke={INK} />
      </Screen>
    </Stage>
  );
};

/** ...will automatically make you successful tomorrow: the road ends; he keeps walking on air; looks down; drops */
const Cliff: React.FC<{t: number; d: number; look: number}> = ({t, d, look}) => {
  const walkX = Math.min(t, look) * 5;
  const fall = clamp((t - look - 22) / 24);
  const p = t < look ? AP.walk(t, 0.025, 1) : AP.stunned(t, 2, 0.2, 1);
  if (t < look) {
    p.face.eyes = 'happy';
    p.face.mouth = {open: 0, wide: 0.6, round: 0, teeth: 1, smile: 1, lipIn: 0};
  } else p.face.sweat = 1;
  return (
    <Stage cam={push(t, d, {z: 1.0}, {z: 1.06, y: 20})}>
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="clsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a6aa8" />
            <stop offset="1" stopColor="#ffb07a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#clsky)" />
        <path d="M 900 1400 L 1100 700 L 1400 900 L 1700 650 L 2300 1400 Z" fill="#7a6a9a" opacity={0.6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d="M -400 880 L 1000 880 L 1040 1000 L 980 1400 L -400 1400 Z" fill="#c8a06a" stroke={INK} strokeWidth={8} />
        <g transform="translate(860 700)">
          <rect x={-6} y={0} width={12} height={180} fill="#5a4030" />
          <rect x={-150} y={-40} width={300} height={80} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={RED}>
            TOMORROW →
          </text>
        </g>
        <g transform={`translate(0 ${fall * fall * 1200})`}>
          <Lead id="cliff" pose={p} outfit={{...OFFICE[1], tie: RED}} x={700 + walkX} y={1060 - 180} s={560} t={t} />
        </g>
      </SvgLayer>
      <Screen>
        <g opacity={t > look + 4 && fall < 0.1 ? 1 : 0}>
          <Sym x={700 + walkX} y={300} t={t} kind="!" at={look + 4} />
        </g>
        {fall > 0.05 ? <PopWord text="UH-OH." t={t} at={look + 22} x={1400} y={300} size={110} color={RED} stroke="#ffffff" /> : null}
      </Screen>
    </Stage>
  );
};

/** the dust settles: the trophy lies in the valley, a lone question mark */
const Aftermath: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={push(t, d, {z: 1.08}, {z: 1.0})}>
    <SvgLayer depth={1}>
      <Fill c="#05070e" />
      <SpotCone x={960} y={880} k={kk(t, 0, 20)} w={300} top={-300} color="#fff2d0" />
      <g transform={`translate(960 860) rotate(70)`}>
        <path d="M -50 -140 L 50 -140 Q 50 -40 0 -20 Q -50 -40 -50 -140 Z" fill={GOLD} stroke={INK} strokeWidth={8} />
        <rect x={-12} y={-20} width={24} height={30} fill={GOLD} stroke={INK} strokeWidth={6} />
        <rect x={-40} y={10} width={80} height={24} fill="#8a6a2a" stroke={INK} strokeWidth={6} />
      </g>
      <Smoke t={t} x={960} y={880} scale={1} n={6} rate={0.5} color="#5a5a62" opacity={0.5} />
    </SvgLayer>
  </Stage>
);

export const bigQuestionShots = (): Shot[] => {
  const q1 = fAt('q1') - 30;
  const q4 = fAt('q4');
  const q4b = fAt('q4b', 'The', 1);
  const q5 = fAt('q5');
  const q7 = fAt('q7');
  const q7r = fAt('q7', 'and', 0);
  const q9a = fAt('q9', 'automatically');
  return [
    {at: q1, tr: 'dip', name: 'real question', render: (t, d) => <RealQuestion t={t} d={d} swap={fAt('q1', 'useless') - q1} />, amb: 'void', hits: [[0, 'boom'], [fAt('q1', 'useless') - q1, 'scratch']]},
    {at: fAt('q2'), tr: 'whip', name: 'race', render: (t, d) => <Race t={t} d={d} />, amb: 'road', hits: [[0, 'rocket'], [4, 'pop']]},
    {at: fAt('q2b'), tr: 'whip', name: 'train leaves', render: (t, d) => <TrainLeaves t={t} d={d} />, amb: 'station', hits: [[0, 'whistle'], [20, 'pop']]},
    {at: fAt('q3'), tr: 'dip', name: 'museum', render: (t, d) => <Museum t={t} d={d} />, amb: 'hall', hits: [[0, 'swell']]},
    {at: q4, tr: 'whip', name: 'operators', render: (t, d) => <Operators t={t} d={d} />, amb: 'office', hits: [[0, 'phone']]},
    {at: fAt('q4', 'Typists'), tr: 'whip', name: 'typists', render: (t, d) => <Typists t={t} d={d} />, amb: 'office', hits: [[0, 'typing'], [18, 'ding']]},
    {at: fAt('q4', 'Map'), tr: 'whip', name: 'map maker', render: (t, d) => <MapMaker t={t} d={d} phone={fAt('q4', 'phone') - fAt('q4', 'Map')} />, amb: 'room', hits: [[0, 'paper'], [fAt('q4', 'phone') - fAt('q4', 'Map'), 'ping']]},
    {at: fAt('q4b'), tr: 'whip', name: 'not lazy', render: (t, d) => <NotLazy t={t} d={d} />, amb: 'office', hits: [[6, 'thump']]},
    {at: q4b, tr: 'whip', name: 'world moved', render: (t, d) => <WorldMoved t={t} d={d} found={fAt('q4b', 'found') - q4b} />, amb: 'city', hits: [[0, 'whoosh'], [fAt('q4b', 'found') - q4b, 'sparkle']]},
    {at: q5, tr: 'dip', name: 'wall of frames', render: (t, d) => <WallOfFrames t={t} d={d} g={fAt('q5', 'grades') - q5} ti={fAt('q5', 'titles') - q5} />, amb: 'room', hits: [[0, 'thump'], [5, 'thump'], [10, 'thump'], [fAt('q5', 'grades') - q5, 'thump'], [fAt('q5', 'titles') - q5, 'thump']]},
    {at: fAt('q6'), tr: 'whip', name: 'hard to frame', render: (t, d) => <HardToFrame t={t} d={d} />, amb: 'room', hits: [[40, 'poof']]},
    {at: q7, tr: 'flash', name: 'backpack', render: (t, d) => <Backpack t={t} d={d} at={[0, fAt('q7', 'creativity') - q7, fAt('q7', 'practical') - q7]} />, amb: 'cheer', hits: [[8, 'thump'], [fAt('q7', 'creativity') - q7 + 8, 'thump'], [fAt('q7', 'practical') - q7 + 8, 'thump']]},
    {at: q7r, tr: 'whip', name: 'reinvent', render: (t, d) => <Reinvent t={t} d={d} />, amb: 'cheer', hits: [[10, 'swoosh'], [24, 'swoosh'], [38, 'swoosh'], [52, 'swoosh']]},
    {at: fAt('q8'), tr: 'dip', name: 'not only ai', render: (t, d) => <NotOnlyAI t={t} d={d} />, amb: 'void', hits: [[0, 'drop'], [22, 'thunder']]},
    {at: fAt('q9'), tr: 'whip', name: 'trophy walk', render: (t, d) => <TrophyWalk t={t} d={d} />, amb: 'birds', hits: [[10, 'fanfare']]},
    {at: q9a, tr: 'cut', name: 'cliff', render: (t, d) => <Cliff t={t} d={d} look={fAt('q9', 'tomorrow') - q9a + 14} />, amb: 'wind', hits: [[fAt('q9', 'tomorrow') - q9a + 18, 'sting'], [fAt('q9', 'tomorrow') - q9a + 36, 'fall']]},
    {at: fAt('q9', 'tomorrow') + 100, tr: 'cut', name: 'aftermath', render: (t, d) => <Aftermath t={t} d={d} />, amb: 'void', hits: [[0, 'crash'], [20, 'riser']]},
  ];
};
