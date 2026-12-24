/**
 * INTRO — The Battle for AI Supremacy (0:00 – 0:38). Three silhouettes under three spotlights; the chip,
 * the data hall and the White House; name tags; hardware / software / politics; 2026; the title.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GlyphRows, Panel} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Rays} from '../../ww3doc/components/FX';
import {Globe, GlobeLine, Stars} from '../../ww3doc/components/Globe';
import {CITIES} from '../../ww3doc/components/geo';
import {Shot} from '../../ww3doc/components/Shots';
import {easeIn, easeInOut, easeOut, expoOut, mixColor, prog} from '../../ww3doc/lib/math';
import {AP, JENSEN, MUSK, TRUMP, heldChip} from '../cast';
import {DataHall, GpuDie, NeuralNet} from '../components/Chips';
import {BLUE, Doc, FONT, GOLD, NV, NameTag, PressFlashes, StockChart} from '../components/Kit';
import {CapitolDome, Lectern, USFlag} from '../components/Sets';
import {Rocket} from '../components/Vehicles';
import {fAt} from '../lib/time';
import {BigTitle, Lead, NightSky, PortraitBG, SpotCone, kk} from './common';

const LEADS = [
  {o: JENSEN, c: NV},
  {o: MUSK, c: BLUE},
  {o: TRUMP, c: GOLD},
];

/** three men under three spotlights that drop one by one */
export const ThreeSpots: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.18, y: 40}, {z: 1.0, y: 0}), t, 0.4, 0, 3);
  const at = [30, 44, 58];
  const power = kk(t, 80, 110);
  return (
    <Stage cam={cam} background="#020304">
      <SvgLayer depth={0.4}>
        <Motes t={t} n={50} color="#ffffff" opacity={0.25} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {LEADS.map((L, i) => {
          const x = 560 + i * 400;
          const k = t >= at[i] ? Math.min(1, (t - at[i]) / 3) * (0.85 + 0.15 * Math.sin(t * 0.7 + i)) : 0;
          return (
            <g key={i}>
              <SpotCone x={x} y={900} k={k} color={mixColor('#ffffff', L.c, power)} />
              <ellipse cx={x} cy={905} rx={240} ry={34} fill={L.c} opacity={0.35 * power} />
              <Lead id={`spot${i}`} pose={AP.stand(t, i, [0.3, 0.1, -0.2][i], [0, 0.2])} outfit={L.o} x={x} y={900} s={430} t={t} tint="#000" amount={1 - k * 0.75} rim={L.c} shadow={0.2 * k} />
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** Jensen holds a chip up into the light */
export const ChipInHand: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 0}, {z: 1.25, x: -120, y: 60}), t, 0.3, 0, 5);
  const k = kk(t, 0, 24);
  return (
    <AbsoluteFill>
      <PortraitBG t={t} color={NV} base="#04100a" rays />
      <Stage cam={cam}>
        <SvgLayer depth={1}>
          <Lead id="cih" pose={AP.holdUp(t + 10, k, 2, 0.35)} outfit={JENSEN} x={820} y={1560} s={1150} t={t} rim={NV} heldR={heldChip(0.5 + 0.5 * Math.sin(t * 0.2))} />
        </SvgLayer>
      </Stage>
    </AbsoluteFill>
  );
};

/** macro flight over the die */
export const DieMacro: React.FC<{t: number; d: number}> = ({t, d}) => {
  const z = 1 + 1.6 * easeIn(t / d);
  return (
    <AbsoluteFill style={{background: '#010402'}}>
      <AbsoluteFill style={{transform: `scale(${z}) rotate(${-8 + 10 * (t / d)}deg)`}}>
        <svg width={1920} height={1080}>
          <GpuDie t={t} cx={960} cy={540} s={720} on={expoOut(prog(t, 0, 20))} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,0.85) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Musk from behind, walking down a blue-lit data hall */
export const MuskHall: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 0}, {z: 1.22, y: -30}), t, 0.4, 0, 7);
  const p = AP.walk(t, 0.012, 1, 0.5);
  p.face.back = true;
  return (
    <Stage cam={cam} background="#02060c">
      <SvgLayer depth={0.6}>
        <DataHall t={t} color={BLUE} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="mh" pose={p} outfit={MUSK} x={960} y={1060} s={560} t={t} rim={BLUE} tint="#02060c" amount={0.55} />
      </SvgLayer>
    </Stage>
  );
};

/** Trump at a lectern under press flashes */
export const TrumpLectern: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, y: 40}), t, 0.4, 0, 9);
  return (
    <Stage cam={cam} background="#0a0f1e">
      <SvgLayer depth={0.5}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0c1428" />
        <rect x={420} y={80} width={1080} height={700} fill="#1a2a5a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={420 + i * 216} y={80} width={10} height={700} fill="#d8b04a" opacity={0.35} />
        ))}
        <USFlag t={t} x={180} y={160} w={260} pole={700} />
        <USFlag t={t + 30} x={1480} y={160} w={260} pole={700} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="tl" pose={AP.lectern(t, 3, kk(t, 40, 60) * (1 - kk(t, 90, 110)))} outfit={TRUMP} x={960} y={1200} s={820} t={t} rim={GOLD} />
        <Lectern x={960} y={1180} s={1.05} />
        <PressFlashes t={t} n={10} y0={700} y1={1000} />
      </SvgLayer>
    </Stage>
  );
};

/** a hand signs a page (rules) */
export const SigningHand: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.1, y: 20}, {z: 1.25, y: 40}), t, 0.3, 0, 11);
  const px = 860 + ((t * 4) % 220);
  return (
    <Stage cam={cam} background="#2a1c12">
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#3a2414" />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-400} y={-300 + i * 160} width={2720} height={6} fill="#4a3020" />
        ))}
        <Doc x={620} y={160} w={680} h={860} t={t} title="EXECUTIVE ORDER" lines={11} write={kk(t, 0, 80)} seal />
        <path d={`M 840 870 C 900 830 940 900 990 860 S ${px - 20} 840 ${px} 860`} stroke="#14142a" strokeWidth={7} fill="none" opacity={t > 20 ? 1 : 0} />
        <PenHand x={px} y={860} sleeve="#1f2b4a" />
      </SvgLayer>
    </Stage>
  );
};
const INK_ = '#1b1620';

/** a fist holding a pen whose tip is at (x, y); the sleeve runs off the bottom-right of the frame */
export const PenHand: React.FC<{x: number; y: number; sleeve: string; s?: number}> = ({x, y, sleeve, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 150 -150 L 700 300 L 560 460 L 40 -20 Z" fill={sleeve} stroke={INK_} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 60 -40 L 170 -170 L 210 -130 L 100 0 Z" fill="#f6f4ee" stroke={INK_} strokeWidth={6} />
    <g transform="rotate(-35)">
      <rect x={-9} y={-300} width={20} height={300} rx={8} fill="#1a1a22" stroke={INK_} strokeWidth={4} />
      <rect x={-9} y={-300} width={20} height={70} rx={8} fill="#d8b04a" />
      <path d="M -9 0 L 1 26 L 11 0 Z" fill="#d8b04a" stroke={INK_} strokeWidth={3} />
    </g>
    <ellipse cx={-10} cy={-150} rx={92} ry={78} fill="#f7f3ec" stroke={INK_} strokeWidth={8} transform="rotate(-35 -10 -150)" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-70 + i * 34} ${-200 + i * 22} q 20 10 30 -6`} fill="none" stroke="#d8d0c4" strokeWidth={6} />
    ))}
  </g>
);

/** medium close-up with a name tag */
export const Portrait: React.FC<{t: number; d: number; who: 0 | 1 | 2}> = ({t, d, who}) => {
  const L = LEADS[who];
  const cam = camMove(t / d, {z: 1.06, x: who === 1 ? 30 : -30}, {z: 1.0, x: 0}, easeOut);
  const pose = who === 0 ? AP.stand(t, 2, 0.35, [-0.2, 0]) : who === 1 ? AP.crossed(t, 4, -0.3) : AP.stand(t, 6, 0.25, [-0.1, 0]);
  if (who === 0) pose.face = {...pose.face, mouth: {...pose.face.mouth, smile: 0.6}};
  const tags = [
    ['JENSEN HUANG', 'CO-FOUNDER & CEO, NVIDIA'],
    ['ELON MUSK', 'TESLA · SPACEX · xAI'],
    ['DONALD TRUMP', '47TH U.S. PRESIDENT'],
  ];
  return (
    <AbsoluteFill>
      <PortraitBG t={t} color={L.c} base={['#06120a', '#050a16', '#120e06'][who]} rays />
      <Stage cam={cam}>
        <SvgLayer depth={1}>
          <Lead id={`pt${who}`} pose={pose} outfit={L.o} x={who === 1 ? 1180 : 1240} y={1480} s={1300} t={t} rim={L.c} facing={who === 1 ? -1 : 1} />
        </SvgLayer>
      </Stage>
      <NameTag t={t} name={tags[who][0]} role={tags[who][1]} accent={L.c} x={120} y={760} />
    </AbsoluteFill>
  );
};

/** hardware / software / politics as three live panels */
export const Triptych: React.FC<{t: number; d: number; cues: number[]}> = ({t, d, cues}) => {
  const panels = [
    {c: NV, label: 'HARDWARE'},
    {c: BLUE, label: 'SOFTWARE'},
    {c: GOLD, label: 'POLITICS'},
  ];
  const push = 1 + 0.06 * easeInOut(t / d);
  return (
    <AbsoluteFill style={{background: '#020305', transform: `scale(${push})`}}>
      {panels.map((P, i) => {
        const k = kk(t, cues[i] - 4, cues[i] + 12);
        const x = 40 + i * 627;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 60, width: 600, height: 960, overflow: 'hidden', opacity: 0.25 + 0.75 * k, transform: `translateY(${(1 - k) * 60}px)`, border: `3px solid ${P.c}`, boxShadow: k > 0.5 ? `0 0 40px ${P.c}66` : undefined}}>
            <svg width={600} height={960} viewBox="0 0 600 960">
              <rect width={600} height={960} fill={mixColor('#05070a', P.c, 0.08)} />
              {i === 0 ? <GpuDie t={t} cx={300} cy={430} s={330} on={k} /> : null}
              {i === 1 ? (
                <g>
                  <NeuralNet t={t} x={80} y={180} w={440} h={440} color={BLUE} build={k} />
                  <GlyphRows x={60} y={680} w={480} h={140} t={t} color={BLUE} rows={5} />
                </g>
              ) : null}
              {i === 2 ? (
                <g>
                  <rect width={600} height={960} fill="#0a1022" />
                  <CapitolDome t={t} x={300} y={760} s={0.42} lit={k} />
                  <USFlag t={t} x={360} y={160} w={150} pole={80} />
                </g>
              ) : null}
              <text x={300} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} letterSpacing={10} fill={P.c} opacity={k}>
                {P.label}
              </text>
            </svg>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 2026: the globe lights up with connections; a market line and headlines flicker past */
export const Year2026: React.FC<{t: number; d: number; yearAt: number}> = ({t, d, yearAt}) => {
  const lines: GlobeLine[] = CITIES.slice(0, 30).map((c, i) => ({from: c, to: CITIES[(i * 7 + 5) % 30], p: easeOut(prog(t, 4 + i * 2, 40 + i * 2)), color: i % 3 === 0 ? NV : i % 3 === 1 ? BLUE : GOLD, width: 2.5}));
  const yk = kk(t, yearAt - 6, yearAt + 8);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={260} />
        <Globe t={t} cx={960} cy={1100} r={760} lon={-100 + t * 0.15} lat={30} mood="night" lines={lines} cityLights={1} graticule={0} />
        <g opacity={yk}>
          <text x={960} y={430} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={300 * (1.3 - 0.3 * yk)} fill="#fff" letterSpacing={20} style={{filter: 'drop-shadow(0 0 40px rgba(255,210,120,0.6))'}}>
            2026
          </text>
        </g>
        <g opacity={kk(t, yearAt + 20, yearAt + 34)}>
          <StockChart t={t} x={120} y={140} w={420} h={200} values={[0.5, 0.62, 0.7, 0.85, 0.95, 0.7, 0.55, 0.62, 0.5]} p={prog(t, yearAt + 20, d)} color={NV} crashFrom={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** title: the three on pedestals around a giant glowing chip; the camera cranes up */
export const TitleShot: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.15, y: 120}, {z: 1.0, y: -20});
  return (
    <AbsoluteFill>
      <Stage cam={cam} background="#020305">
        <SvgLayer depth={0.3}>
          <Rays t={t} x={960} y={420} color={GOLD} opacity={0.12} n={14} spread={360} len={1400} />
        </SvgLayer>
        <SvgLayer depth={1}>
          <g transform="translate(960 900) scale(1 0.3)">
            <GpuDie t={t} cx={0} cy={0} s={900} on={1} />
          </g>
          {LEADS.map((L, i) => {
            const x = [460, 960, 1460][i];
            const pose = i === 0 ? AP.holdUp(t, 0.6, 2, 0.6) : i === 1 ? AP.crossed(t, 2, 0) : AP.speak(t, 6, -0.5);
            return <Lead key={i} id={`tt${i}`} pose={pose} outfit={L.o} x={x} y={i === 1 ? 830 : 930} s={i === 1 ? 360 : 420} t={t} rim={L.c} facing={i === 2 ? -1 : 1} heldR={i === 0 ? heldChip() : undefined} />;
          })}
          <Glow x={960} y={900} r={700} color={GOLD} opacity={0.12} />
        </SvgLayer>
      </Stage>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 45%, transparent 60%)'}} />
      <BigTitle t={t} at={10} y={70} size={110} lines={[['THE BATTLE FOR', '#ffffff'], ['AI SUPREMACY', GOLD]]} />
    </AbsoluteFill>
  );
};

/** the rocket-and-satellite world of Musk, briefly, at "racing" */
export const RaceRocket: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, y: -60}), t, 0.4, prog(t, 0, 30) * 0.6, 13);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <NightSky t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={960} width={2720} height={400} fill="#0a0c10" />
        <Rocket t={t} x={1260} y={980} s={0.95} launch={prog(t, 0, d * 1.6)} />
        <Lead id="rr" pose={AP.lookUp(t, 2, 0.7)} outfit={MUSK} x={560} y={1040} s={440} t={t} rim="#ffb04a" tint="#05070c" amount={0.5} />
      </SvgLayer>
    </Stage>
  );
};

/** live panels over the hall (software) */
export const CodePanels: React.FC<{t: number}> = ({t}) => (
  <svg width={1920} height={1080} style={{position: 'absolute'}}>
    <Panel x={1380} y={120} w={440} h={240} color={BLUE}>
      <GlyphRows x={1400} y={140} w={400} h={200} t={t} color={BLUE} rows={7} />
    </Panel>
  </svg>
);

export const introShots = (): Shot[] => [
  {at: 0, amb: 'black', hits: [[30, 'spot'], [44, 'spot'], [58, 'spot'], [84, 'riser']], render: (t, d) => <ThreeSpots t={t} d={d} />},
  {at: fAt('i3'), tr: 'flash', amb: 'hum', render: (t, d) => <ChipInHand t={t} d={d} />},
  {at: fAt('i3', 'power'), tr: 'zoom', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <DieMacro t={t} d={d} />},
  {at: fAt('i4'), tr: 'whip', amb: 'servers', render: (t, d) => <AbsoluteFill><MuskHall t={t} d={d} /><CodePanels t={t} /></AbsoluteFill>},
  {at: fAt('i4', 'build'), tr: 'cut', amb: 'launch', hits: [[0, 'rumble']], render: (t, d) => <RaceRocket t={t} d={d} />},
  {at: fAt('i5'), tr: 'whipL', amb: 'press', render: (t, d) => <TrumpLectern t={t} d={d} />},
  {at: fAt('i5', 'country'), tr: 'cut', amb: 'room', hits: [[4, 'pen']], render: (t, d) => <SigningHand t={t} d={d} />},
  {at: fAt('i6') - 4, tr: 'flash', amb: 'hum', hits: [[4, 'impact']], render: (t, d) => <Portrait t={t} d={d} who={0} />},
  {at: fAt('i6', 'elon') - 4, tr: 'whip', hits: [[0, 'impact']], render: (t, d) => <Portrait t={t} d={d} who={1} />},
  {at: fAt('i6', 'donald') - 4, tr: 'whip', hits: [[0, 'impact']], render: (t, d) => <Portrait t={t} d={d} who={2} />},
  {at: fAt('i7'), tr: 'glitch', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <Triptych t={t} d={d} cues={[fAt('i7', 'hardware') - fAt('i7'), fAt('i7', 'software') - fAt('i7'), fAt('i7', 'politics') - fAt('i7')]} />},
  {at: fAt('i7', 'most'), tr: 'zoom', amb: 'space', render: (t, d) => <Year2026 t={t} d={d} yearAt={fAt('i8', 'twenty') - fAt('i7', 'most')} />},
  {at: fAt('i9') - 6, tr: 'flash', amb: 'title', hits: [[6, 'boom'], [16, 'title']], render: (t, d) => <TitleShot t={t} d={d} />},
];

