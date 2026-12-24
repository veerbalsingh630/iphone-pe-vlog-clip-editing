/**
 * CHAPTER 2 — Elon Musk's AI Ambition (1:52 – 3:05). Warnings about AI; co-founding OpenAI (2015) and
 * leaving its board (2018); ChatGPT and the boom; xAI and Grok (2023); Colossus in Memphis and the
 * "122 days" the company reports; Tesla, robots, satellites; SpaceX acquires xAI (Feb 2026); the lawsuit
 * and the May 2026 verdict. Claims and allegations are labelled as such.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore, DataStreams, Panel} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {ChapterTag, Glow, Rays} from '../../ww3doc/components/FX';
import {Globe} from '../../ww3doc/components/Globe';
import {PhoneStreet} from '../../ww3doc/components/Places';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeIn, easeInOut, easeOut, expoOut, mixColor, prog, rng} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {AP, ENGINEER, MUSK, P, STAFF, heldMic, talking} from '../cast';
import {DataHall} from '../components/Chips';
import {BLUE, Counter, Doc, FONT, GOLD, NV, Pill, PressFlashes, RED} from '../components/Kit';
import {Boardroom, Chair, Courthouse, Courtroom, Gavel, LabRoom, Table, Warehouse} from '../components/Sets';
import {EVCar, Humanoid, NightRoad, Rocket, Swarm} from '../components/Vehicles';
import {fAt} from '../lib/time';
import {Lead, NightSky, kk} from './common';

/** on a conference stage, mic in hand; a red-eyed AI looms on the screen behind */
export const Warning: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15, x: -60}), t, 0.3, 0, 41);
  const p = AP.speak(t, 3, 0.25);
  reachTo(p, [0.16, 0.62], 1, 'L');
  return (
    <Stage cam={cam} background="#04060a">
      <SvgLayer depth={0.6}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#05070c" />
        <rect x={360} y={80} width={1200} height={620} rx={12} fill="#08060a" stroke="#2a1a1e" strokeWidth={8} />
        <svg x={360} y={80} width={1200} height={620} viewBox="360 80 1200 620">
          <DataStreams t={t} cx={960} cy={390} n={30} color={RED} radius={700} speed={0.02} opacity={0.5} />
          <AICore t={t} cx={960} cy={390} r={200} alert={0.4 + 0.6 * kk(t, 30, 70)} open={expoOut(prog(t, 0, 24))} look={[0.3 * Math.sin(t * 0.03), 0.2]} />
        </svg>
        <path d="M -100 860 L 2020 860 L 1800 760 L 120 760 Z" fill="#14181e" stroke={INK} strokeWidth={6} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="warn" pose={p} outfit={MUSK} x={760} y={880} s={430} t={t} rim={RED} heldL={heldMic} />
        <Chair x={1260} y={880} s={0.5} color="#3a3a44" />
      </SvgLayer>
      <ChapterTag num={2} title="Elon Musk's AI Ambition" t={t} d={Math.min(d, 140)} />
    </Stage>
  );
};

/** 2015: a small team around a whiteboard sketching a neural network */
export const Founding: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 40}, {z: 1.12, x: -40}), t, 0.3, 0, 43);
  const m = AP.ponder(t, 2, 0.5);
  const a = P.point(t, [0.6, 0.85], 1, 4);
  a.face.turn = -0.4;
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <LabRoom t={t} draw={kk(t, 0, d * 0.8)}>
          <Lead id="fd1" pose={a} outfit={ENGINEER[0]} x={420} y={1040} s={520} t={t} />
          <Lead id="fdM" pose={m} outfit={MUSK} x={1500} y={1060} s={560} t={t} facing={-1} />
          <Lead id="fd2" pose={AP.crossed(t, 6, -0.5)} outfit={ENGINEER[1]} x={1180} y={1040} s={500} t={t} facing={-1} />
        </LabRoom>
        <Pill x={960} y={80} text="2015 · NONPROFIT AI LAB" color={BLUE} k={kk(t, 10, 22)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** 2018: he stands up and walks out of the boardroom */
export const LeavesBoard: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.05}, {z: 1.0, x: 80});
  const k = prog(t, 12, d);
  const p = k > 0 ? AP.walk(t, 0.016, 3, 0.6) : AP.stand(t, 3, 0.6);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Boardroom t={t} night={false} rain={0}>
          <Table y={800} />
          {[420, 700, 1220].map((x, i) => (
            <Lead key={x} id={`lb${i}`} pose={P.seatedLook(t, i, 0.5)} outfit={STAFF[i]} x={x} y={1010} s={430} t={t} facing={1} />
          ))}
          <Chair x={1500} y={1010} s={0.55} />
          <Lead id="lbM" pose={p} outfit={MUSK} x={1500 + 700 * easeIn(k)} y={1030} s={460} t={t} />
        </Boardroom>
        <Pill x={960} y={120} text="2018 · LEAVES THE BOARD" color={BLUE} k={kk(t, 6, 18)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** the chatbot boom: a street of glowing phones and speech bubbles */
export const ChatBoom: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, y: -30}), t, 0.3, 0, 45);
  const r = rng(17);
  return (
    <Stage cam={cam}>
      <PhoneStreet t={t} n={7} />
      <SvgLayer depth={1.2}>
        {Array.from({length: 22}).map((_, i) => {
          const x = r() * 1920;
          const born = r() * d * 0.7;
          const age = t - born;
          if (age < 0) return null;
          const k = easeOut(clamp(age / 12));
          return (
            <g key={i} transform={`translate(${x} ${640 - age * 2.2 - r() * 200}) scale(${k * (0.6 + r() * 0.5)})`} opacity={clamp(2 - age / 40)}>
              <rect x={-70} y={-36} width={140} height={72} rx={24} fill={i % 3 ? '#ffffff' : NV} />
              <path d="M -30 36 l -10 22 l 26 -22 Z" fill={i % 3 ? '#ffffff' : NV} />
              {[0, 1, 2].map((q) => (
                <circle key={q} cx={-28 + q * 28} cy={0} r={8} fill="#1a2030" />
              ))}
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** critic: posts fly from his phone toward a glowing lab tower (no words shown) */
export const Critic: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.08, x: -40}, {z: 1.0, x: 30}), t, 0.4, 0, 47);
  const p = AP.stand(t, 2, 0.5, [0.4, 0.6]);
  reachTo(p, [0.22, 0.62], 1, 'R');
  reachTo(p, [0.18, 0.6], 1, 'L');
  EXPR.focus(p.face, 0.7);
  return (
    <Stage cam={cam} background="#05070c">
      <SvgLayer depth={0.5}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#06080e" />
        <rect x={1300} y={160} width={360} height={760} fill="#0e1622" stroke={BLUE} strokeOpacity={0.4} strokeWidth={4} />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={1330} y={200 + i * 60} width={300} height={20} fill="#ffffff" opacity={0.15 + 0.15 * Math.sin(t * 0.1 + i)} />
        ))}
        <Glow x={1480} y={400} r={300} color="#ffffff" opacity={0.1} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="crit" pose={p} outfit={MUSK} x={520} y={1060} s={600} t={t} rim={BLUE} />
        {Array.from({length: 8}).map((_, i) => {
          const u = (t * 0.02 + i / 8) % 1;
          const x = 700 + u * 640;
          const y = 640 - Math.sin(u * Math.PI) * 220;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${-10 + u * 20})`} opacity={Math.sin(u * Math.PI)}>
              <rect x={-60} y={-40} width={120} height={80} rx={10} fill="#f2f4f8" stroke={INK} strokeWidth={4} />
              <rect x={-46} y={-24} width={70} height={10} fill="#8a96a6" />
              <rect x={-46} y={-6} width={90} height={10} fill="#8a96a6" />
              <circle cx={38} cy={-20} r={12} fill={RED} />
              <rect x={36} y={-28} width={4} height={10} fill="#fff" />
            </g>
          );
        })}
      </SvgLayer>
    </Stage>
  );
};

/** xAI: a new core boots, a chat window opens */
export const Rival: React.FC<{t: number; d: number}> = ({t, d}) => {
  const z = 1 + 0.12 * easeInOut(t / d);
  const boot = expoOut(prog(t, 30, 60));
  return (
    <AbsoluteFill style={{background: '#020308', transform: `scale(${z})`}}>
      <svg width={1920} height={1080}>
        <DataStreams t={t} cx={760} cy={540} n={50} color="#dfe6ff" inward radius={900} speed={0.02} opacity={0.5 * boot} />
        <AICore t={t} cx={760} cy={540} r={260} color="#dfe6ff" open={boot} look={[0.5, 0]} id="xai" />
        <Panel x={1180} y={260} w={580} h={560} color="#dfe6ff" opacity={kk(t, 60, 80)}>
          <rect x={1210} y={300} width={300} height={56} rx={22} fill="#2a3040" opacity={kk(t, 70, 80)} />
          <rect x={1420} y={390} width={310} height={92} rx={22} fill="#dfe6ff" opacity={kk(t, 90, 100)} />
          <rect x={1210} y={520} width={360} height={56} rx={22} fill="#2a3040" opacity={kk(t, 110, 120)} />
          {[0, 1, 2].map((q) => (
            <circle key={q} cx={1460 + q * 30} cy={660} r={9} fill="#dfe6ff" opacity={t > 120 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 0.2 + q)) : 0} />
          ))}
        </Panel>
        <Pill x={760} y={120} text="xAI · GROK · 2023" color="#dfe6ff" k={kk(t, 34, 46)} size={34} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** Memphis, Tennessee on the US map */
export const Memphis: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#020a14'}}>
    <WorldMap t={t} style="night" center={[-92, 37]} zoom={5.2 + 1.5 * easeInOut(t / d)} regions={[{name: 'United States of America', color: BLUE, a: 0.35}]} markers={[{lon: -90.05, lat: 35.15, color: BLUE, r: 10, at: 8, ring: true}]} cityLights={0.8} borders={0.8} rivers={1} detail="50m" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Pill x={1180} y={470} text="MEMPHIS, TENNESSEE" color={BLUE} k={kk(t, 14, 26)} size={32} dark />
    </svg>
  </AbsoluteFill>
);

/** the Colossus building at dusk: generators, trucks */
export const ColossusOutside: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: -40}, {z: 1.1, x: 60}), t, 0.3, 0, 49);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Warehouse t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** inside: the hall full of green-lit chips */
export const ColossusInside: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.25}), t, 0.3, 0, 51);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.8}>
        <DataHall t={t} color={NV} rows={11} />
      </SvgLayer>
    </Stage>
  );
};

/** time-lapse: an empty building fills with racks; the day counter runs to 122 */
export const Days122: React.FC<{t: number; d: number; end: number}> = ({t, d, end}) => {
  const k = prog(t, 6, end);
  const sun = (t * 0.25) % 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <DataHall t={t} color={NV} rows={10} build={k} fill={0.4 + 0.6 * k} floor="#0c1014" />
        <rect width={1920} height={1080} fill={sun < 0.5 ? '#ffd890' : '#2a3a6a'} opacity={0.06} />
        <rect x={1280} y={70} width={540} height={190} rx={16} fill="rgba(4,8,12,0.8)" stroke={NV} strokeWidth={4} />
        <text x={1330} y={130} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={8} fill="#9ad88a">
          DAY
        </text>
        <Counter t={t} from={0} to={122} a={6} b={end} x={1330} y={232} size={100} anchor="start" color="#fff" glow={NV} />
        <text x={1550} y={232} fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={3} fill="#9ad88a" opacity={kk(t, end, end + 10)}>
          COMPANY FIGURE
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** self-driving car at night with sensor sweeps */
export const SelfDriving: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.08}, {z: 1.0}), t, 0.5, 0.05, 53);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <NightRoad t={t} speed={1.2} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <EVCar t={t} x={900} y={930} s={1.3} sense={1} color="#e8ecf0" />
        {[
          [1500, 820, 120, 160],
          [260, 820, 100, 140],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y - h} width={w} height={h} fill="none" stroke="#46e2ff" strokeWidth={4} strokeDasharray="16 8" opacity={0.6 + 0.4 * Math.sin(t * 0.3 + i)} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** humanoid robots walking through a bright factory */
export const Robots: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, x: -60}, {z: 1.08, x: 60});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#d8dde2" />
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={-300 + i * 220} y={-300} width={140} height={600} fill="#ffffff" opacity={0.5} />
        ))}
        <rect x={-400} y={760} width={2720} height={700} fill="#9aa2aa" />
        <rect x={-400} y={700} width={2720} height={60} fill="#5a626a" stroke={INK} strokeWidth={5} />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={-200 + ((i * 360 + t * 2) % 2600)} y={640} width={160} height={60} fill="#c8a24a" stroke={INK} strokeWidth={4} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <Humanoid key={i} t={t} x={300 + i * 620 + t * 1.2} y={1010} s={1.25 - i * 0.05} seed={i * 2} />
        ))}
      </SvgLayer>
    </Stage>
  );
};

/** thousands of satellites around the Earth */
export const Satellites: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <svg width={1920} height={1080}>
      <NightSky t={t} glow="#000" />
      <Swarm t={t} cx={960} cy={540} rx={520} ry={160} n={90} k={kk(t, 0, 50)} />
      <Globe t={t} cx={960} cy={540} r={400 + 30 * (t / d)} lon={-80 + t * 0.2} lat={20} mood="night" cityLights={1} graticule={0} />
      <g transform="translate(960 540) scale(1 -1) translate(-960 -540)">
        <Swarm t={t + 300} cx={960} cy={540} rx={540} ry={200} n={60} k={kk(t, 10, 60)} />
      </g>
    </svg>
  </AbsoluteFill>
);

/** a rocket launch at night */
export const Launch: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, y: 40}, {z: 0.9, y: -180}), t, 0.6, 0.3 * prog(t, 10, 40), 55);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <NightSky t={t} glow="#3a2a1a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={980} width={2720} height={500} fill="#0a0a0c" />
        <Rocket t={t} x={960} y={1000} s={1.0} launch={prog(t, 10, d * 1.5)} />
        <Glow x={960} y={980} r={600} color="#ffb04a" opacity={0.35 * prog(t, 10, 30)} />
      </SvgLayer>
    </Stage>
  );
};

/** rocket, satellite and AI icons slide together under one roof */
export const OneRoof: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 0, d * 0.55));
  const roof = easeOut(prog(t, d * 0.5, d * 0.75));
  const items = [
    {x0: 260, c: '#ffb04a', kind: 'rocket'},
    {x0: 960, c: '#dfe6ff', kind: 'sat'},
    {x0: 1660, c: BLUE, kind: 'ai'},
  ];
  return (
    <AbsoluteFill style={{background: '#04060c'}}>
      <svg width={1920} height={1080}>
        <Rays t={t} x={960} y={600} color={GOLD} opacity={0.1 * roof} n={12} spread={360} len={1200} />
        {items.map((it, i) => {
          const x = it.x0 + (960 + (i - 1) * 300 - it.x0) * k;
          return (
            <g key={i} transform={`translate(${x} 640)`}>
              <circle r={130} fill={mixColor('#0a0e16', it.c, 0.15)} stroke={it.c} strokeWidth={6} />
              {it.kind === 'rocket' ? (
                <g transform="scale(0.5) translate(0 140)">
                  <rect x={-40} y={-300} width={80} height={260} fill="#eef0f2" stroke={INK} strokeWidth={8} />
                  <path d="M -40 -300 Q 0 -400 40 -300 Z" fill="#eef0f2" stroke={INK} strokeWidth={8} />
                  <path d="M -24 -40 Q 0 60 24 -40 Z" fill="#ffb04a" />
                </g>
              ) : null}
              {it.kind === 'sat' ? (
                <g>
                  <rect x={-100} y={-16} width={70} height={32} fill="#4a6ab0" stroke={INK} strokeWidth={5} />
                  <rect x={30} y={-16} width={70} height={32} fill="#4a6ab0" stroke={INK} strokeWidth={5} />
                  <rect x={-28} y={-30} width={56} height={60} rx={8} fill="#dfe6ff" stroke={INK} strokeWidth={5} />
                </g>
              ) : null}
              {it.kind === 'ai' ? <AICore t={t} cx={0} cy={0} r={90} color={BLUE} open={1} id="roofai" /> : null}
            </g>
          );
        })}
        <path d={`M ${960 - 560 * roof} 460 Q 960 ${460 - 260 * roof} ${960 + 560 * roof} 460`} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" opacity={roof} style={{filter: `drop-shadow(0 0 20px ${GOLD})`}} />
        <rect x={960 - 560 * roof} y={820} width={1120 * roof} height={10} fill={GOLD} opacity={roof} />
      </svg>
    </AbsoluteFill>
  );
};

/** the lawsuit: rain on the courthouse; a filing lands */
export const Lawsuit: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, y: 0}, {z: 1.12, y: 40});
  const land = easeOut(prog(t, 20, 40));
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Courthouse t={t} rain={1} night />
        <g transform={`translate(0 ${(1 - land) * -900})`} opacity={land}>
          <Doc x={1240} y={420} w={420} h={560} t={t} title="MUSK v. OPENAI" sub="CIVIL COMPLAINT" lines={9} rot={8} />
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** the accusation: "nonprofit mission" on one side of a scale, money on the other (labelled as his claim) */
export const Accusation: React.FC<{t: number; d: number}> = ({t, d}) => {
  const tip = easeInOut(prog(t, 10, d * 0.7));
  const ang = (-16 * tip * Math.PI) / 180;
  const arm = 380;
  const lx = 960 - Math.cos(ang) * arm;
  const ly = 400 - Math.sin(ang) * arm;
  const rx = 960 + Math.cos(ang) * arm;
  const ry = 400 + Math.sin(ang) * arm;
  return (
    <AbsoluteFill style={{background: '#0a0c12'}}>
      <svg width={1920} height={1080}>
        <Glow x={960} y={500} r={600} color={GOLD} opacity={0.08} />
        <rect x={948} y={400} width={24} height={480} fill="#b8904a" stroke={INK} strokeWidth={5} />
        <rect x={820} y={870} width={280} height={40} rx={10} fill="#8a6a3a" stroke={INK} strokeWidth={5} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d8b04a" strokeWidth={16} strokeLinecap="round" />
        {[
          [lx, ly, 'NONPROFIT'],
          [rx, ry, '$'],
        ].map(([x, y, lab], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <line x1={-120} y1={180} x2={0} y2={0} stroke="#8a7a5a" strokeWidth={4} />
            <line x1={120} y1={180} x2={0} y2={0} stroke="#8a7a5a" strokeWidth={4} />
            <path d="M -150 180 Q 0 260 150 180 Z" fill="#d8b04a" stroke={INK} strokeWidth={6} />
            {i === 0 ? (
              <g transform="translate(0 150)">
                <path d="M -20 0 C -60 -40 -10 -80 0 -40 C 10 -80 60 -40 20 0 L 0 20 Z" fill={BLUE} stroke={INK} strokeWidth={5} />
                <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={4} fill="#fff">
                  {lab}
                </text>
              </g>
            ) : (
              <g transform="translate(0 150)">
                {Array.from({length: 5}).map((_, k) => (
                  <ellipse key={k} cx={(k % 3) * 40 - 40} cy={-k * 16} rx={32} ry={12} fill={GOLD} stroke={INK} strokeWidth={4} />
                ))}
                <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={GOLD}>
                  {lab}
                </text>
              </g>
            )}
          </g>
        ))}
        <Pill x={960} y={140} text="MUSK'S CLAIM" color={GOLD} k={kk(t, 4, 16)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** the verdict: jury, judge, gavel */
export const Verdict: React.FC<{t: number; d: number; hit: number}> = ({t, d, hit}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12, y: 20}), t, 0.3, prog(t, hit, hit + 4) * (1 - prog(t, hit + 4, hit + 16)) * 0.6, 57);
  const judge = AP.stand(t, 3, 0.05, [0, 0.4]);
  EXPR.focus(judge.face, 0.6);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Courtroom t={t}>
          <Lead id="judge" pose={judge} outfit={{body: '#141418', bodyShade: '#0a0a0e', sleeve: true, shoes: '#111', hair: '#4a3a2a'}} x={960} y={700} s={440} t={t} shadow={0} />
          <rect x={620} y={400} width={680} height={300} fill="#5a3a22" stroke={INK} strokeWidth={8} />
          <rect x={600} y={380} width={720} height={40} fill="#6a4a2e" stroke={INK} strokeWidth={8} />
          <Gavel t={t} x={1120} y={370} s={0.8} hit={hit} />
          <rect x={1400} y={720} width={520} height={60} fill="#5a3a22" stroke={INK} strokeWidth={6} />
          <Lead id="vM" pose={(() => { const p = P.seatedLook(t, 4, -0.5); p.face.back = false; return p; })()} outfit={MUSK} x={1620} y={1080} s={480} t={t} facing={-1} />
        </Courtroom>
        <Pill x={960} y={70} text="JURY SIDES WITH OPENAI" color={GOLD} k={kk(t, hit + 4, hit + 16)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** "too late": a timeline with a deadline line; the claims land past it */
export const TooLate: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 4, d * 0.6));
  return (
    <AbsoluteFill style={{background: '#0a0c12'}}>
      <svg width={1920} height={1080}>
        <line x1={160} x2={1760} y1={600} y2={600} stroke="#8a96a6" strokeWidth={8} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={160 + i * 266} x2={160 + i * 266} y1={580} y2={620} stroke="#8a96a6" strokeWidth={6} />
        ))}
        <rect x={980} y={300} width={10} height={420} fill={RED} />
        <text x={985} y={280} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} letterSpacing={6} fill={RED}>
          TIME LIMIT
        </text>
        <rect x={160} y={560} width={820} height={80} fill={BLUE} opacity={0.12} />
        <g transform={`translate(${300 + 1150 * k} 600)`}>
          <circle r={34} fill={GOLD} stroke={INK} strokeWidth={6} />
          <text y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={4} fill={GOLD}>
            CLAIMS
          </text>
        </g>
        {k > 0.62 ? (
          <text x={1450} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} letterSpacing={6} fill={RED} opacity={kk(t, d * 0.45, d * 0.6)}>
            TOO LATE
          </text>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/** he leaves through the press; says he will appeal */
export const Appeal: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.1, x: -40}, {z: 1.0, x: 40}), t, 0.5, 0, 59);
  const p = AP.walk(t, 0.014, 5, 0.55);
  talking(p, t, 5, 0.6);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <Courthouse t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="ap" pose={p} outfit={MUSK} x={600 + t * 3} y={1040} s={520} t={t} />
        {[200, 1300, 1600].map((x, i) => (
          <Lead key={x} id={`pr${i}`} pose={(() => { const q = AP.stand(t, i * 4, i ? -0.6 : 0.6); reachTo(q, [0.25, 0.78], 1, 'R'); return q; })()} outfit={STAFF[(i + 1) % 4]} x={x} y={1080} s={460} t={t} facing={i ? -1 : 1} />
        ))}
        <PressFlashes t={t} n={12} y0={700} y1={900} seed={4} />
        <Pill x={960} y={120} text="MUSK: WILL APPEAL" color={GOLD} k={kk(t, 6, 18)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

export const ch2Shots = (): Shot[] => [
  {at: fAt('m1') - 9, tr: 'dip', amb: 'crowd', hits: [[0, 'whoosh'], [30, 'riser']], render: (t, d) => <Warning t={t} d={d} />},
  {at: fAt('m2'), tr: 'whip', amb: 'office', hits: [[10, 'marker']], render: (t, d) => <Founding t={t} d={d} />},
  {at: fAt('m2', 'in', 1), tr: 'cut', amb: 'room', render: (t, d) => <LeavesBoard t={t} d={d} />},
  {at: fAt('m3'), tr: 'glitch', amb: 'city', hits: [[0, 'ping'], [16, 'ping'], [30, 'ping']], render: (t, d) => <ChatBoom t={t} d={d} />},
  {at: fAt('m3', 'musk'), tr: 'whipL', amb: 'night', render: (t, d) => <Critic t={t} d={d} />},
  {at: fAt('m3', 'and'), tr: 'zoom', amb: 'ai', hits: [[30, 'boot']], render: (t, d) => <Rival t={t} d={d} />},
  {at: fAt('m4'), tr: 'whip', amb: 'map', hits: [[8, 'ping']], render: (t, d) => <Memphis t={t} d={d} />},
  {at: fAt('m4', 'built'), tr: 'cut', amb: 'industrial', render: (t, d) => <ColossusOutside t={t} d={d} />},
  {at: fAt('m4', 'filled'), tr: 'zoom', amb: 'servers', render: (t, d) => <ColossusInside t={t} d={d} />},
  {at: fAt('m5'), tr: 'flash', amb: 'timelapse', hits: [[fAt('m5', 'days') - fAt('m5'), 'impact']], render: (t, d) => <Days122 t={t} d={d} end={fAt('m5', 'days') - fAt('m5') + 6} />},
  {at: fAt('m6'), tr: 'whip', amb: 'road', render: (t, d) => <SelfDriving t={t} d={d} />},
  {at: fAt('m6', 'humanoid'), tr: 'whipL', amb: 'factory', render: (t, d) => <Robots t={t} d={d} />},
  {at: fAt('m6', 'spacex'), tr: 'zoom', amb: 'space', render: (t, d) => <Satellites t={t} d={d} />},
  {at: fAt('m7'), tr: 'flash', amb: 'launch', hits: [[10, 'rumble']], render: (t, d) => <Launch t={t} d={d} />},
  {at: fAt('m7', 'putting'), tr: 'whip', amb: 'ai', hits: [[0, 'whoosh']], render: (t, d) => <OneRoof t={t} d={d} />},
  {at: fAt('m8'), tr: 'dip', amb: 'rain', hits: [[30, 'impact']], render: (t, d) => <Lawsuit t={t} d={d} />},
  {at: fAt('m8', 'accusing'), tr: 'cut', amb: 'tension', render: (t, d) => <Accusation t={t} d={d} />},
  {at: fAt('m9'), tr: 'whipL', amb: 'court', hits: [[fAt('m9', 'sided') - fAt('m9'), 'gavel']], render: (t, d) => <Verdict t={t} d={d} hit={fAt('m9', 'sided') - fAt('m9')} />},
  {at: fAt('m9', 'finding'), tr: 'cut', amb: 'clock', render: (t, d) => <TooLate t={t} d={d} />},
  {at: fAt('m9', 'musk'), tr: 'whip', amb: 'press', render: (t, d) => <Appeal t={t} d={d} />},
];
