/**
 * CHAPTER 4 — America vs China (4:13 – 5:27). Designed in the US, made in Taiwan; export controls since
 * 2022; DeepSeek (Jan 2025) and Nvidia's one-day loss; H200 sales with a 25% cut (Dec 2025); Beijing's
 * push for domestic chips; the December 2026 indictment (allegations, labelled as such); Nvidia not
 * charged; tighter rules.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AICore} from '../../ww3doc/components/AIInterface';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {ChapterTag, Glow} from '../../ww3doc/components/FX';
import {Globe} from '../../ww3doc/components/Globe';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, mixColor, prog} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {AP, CLEANROOM, ENGINEER, STAFF, TRUMP} from '../cast';
import {Crate, DataHall, FabLine, GpuDie, Wafer} from '../components/Chips';
import {BLUE, Counter, Doc, FONT, GOLD, MoneyFlow, NV, Pie, Pill, RED, StockChart} from '../components/Kit';
import {CNFlag, Courthouse, USFlag} from '../components/Sets';
import {fAt} from '../lib/time';
import {Lead, kk} from './common';

const PAC: [number, number] = [-178, 30];

/** the globe swings from America to China; a tension line across the Pacific */
export const Front: React.FC<{t: number; d: number}> = ({t, d}) => {
  const lon = -100 + 205 * easeInOut(prog(t, 0, d));
  const line = easeOut(prog(t, 20, d - 10));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Globe
          t={t}
          cx={960}
          cy={560}
          r={430}
          lon={lon}
          lat={30}
          mood="night"
          cityLights={1}
          graticule={0}
          points={[
            {lon: -98, lat: 39, k: 1, color: BLUE, ring: true},
            {lon: 105, lat: 35, k: kk(t, d * 0.5, d * 0.7), color: RED, ring: true},
          ]}
          lines={[{from: [-98, 39], to: [105, 35], p: line, color: GOLD, width: 4}]}
        />
      </svg>
      <ChapterTag num={4} title="America vs China" t={t} d={Math.min(d, 140)} />
    </AbsoluteFill>
  );
};

/** designed in America: an engineer at a glowing chip blueprint */
export const Designed: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.08, x: 40}, {z: 1.0, x: -40});
  const p = AP.ponder(t, 3, 0.5);
  return (
    <Stage cam={cam} background="#04101c">
      <SvgLayer depth={0.5}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#06121e" />
        {Array.from({length: 30}).map((_, i) => (
          <line key={i} x1={-400 + i * 100} y1={-300} x2={-400 + i * 100} y2={1400} stroke={BLUE} strokeOpacity={0.06} strokeWidth={2} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <g opacity={0.9}>
          <rect x={860} y={140} width={760} height={600} fill="none" stroke={BLUE} strokeWidth={4} strokeDasharray="20 10" />
          <GpuDie t={t} cx={1240} cy={440} s={380} color={BLUE} on={kk(t, 0, 30)} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={900} x2={900 + 680 * kk(t, i * 8, 30 + i * 8)} y1={170 + i * 180} y2={170 + i * 180} stroke={BLUE} strokeWidth={2} strokeOpacity={0.6} />
          ))}
        </g>
        <Lead id="des" pose={p} outfit={ENGINEER[0]} x={520} y={1060} s={560} t={t} rim={BLUE} />
        <Pill x={1240} y={850} text="DESIGNED IN THE U.S." color={BLUE} k={kk(t, 8, 20)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** made in Taiwan: a cleanroom line with wafers and robot arms */
export const MadeTW: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, x: 40}), t, 0.3, 0, 81);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.8}>
        <FabLine t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Wafer t={t} cx={1500} cy={360} r={170} />
        {[300, 700].map((x, i) => (
          <Lead key={x} id={`cr${i}`} pose={(() => { const q = AP.stand(t, i * 4, 0.5); reachTo(q, [0.34, 0.55], 1, 'R'); return q; })()} outfit={CLEANROOM} x={x} y={1060} s={480} t={t} />
        ))}
        <Pill x={960} y={980} text="MOSTLY MADE IN TAIWAN" color={GOLD} k={kk(t, 4, 16)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** export controls: a wall rises in the Pacific; crates stop and lock */
export const Wall: React.FC<{t: number; d: number; tools?: boolean}> = ({t, d, tools}) => {
  const rise = easeOut(prog(t, 4, 30));
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={PAC} zoom={1.7} regions={[{name: 'United States of America', color: BLUE, a: 0.7}, {name: 'China', color: RED, a: 0.7}, {name: 'Taiwan', color: GOLD, a: 0.8}]} cityLights={0.5} borders={0.5} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(1000 ${600 + (1 - rise) * 500})`}>
          <rect x={-30} y={-420} width={60} height={700} fill="#3a4250" stroke={INK} strokeWidth={6} />
          {Array.from({length: 9}).map((_, i) => (
            <rect key={i} x={-30} y={-420 + i * 78} width={60} height={10} fill={i % 2 ? RED : '#f2efe8'} />
          ))}
          <rect x={-46} y={-440} width={92} height={30} rx={6} fill="#5a6270" stroke={INK} strokeWidth={5} />
        </g>
        {[0, 1, 2].map((i) => {
          const u = clamp(prog(t, 10 + i * 14, 40 + i * 14));
          const x = 1500 - 420 * easeOut(u);
          return <Crate key={i} x={x} y={340 + i * 170} s={0.55} label={tools && i === 1 ? 'TOOLS' : 'CHIPS'} lock={kk(t, 40 + i * 14, 52 + i * 14)} />;
        })}
        {tools ? (
          <g opacity={kk(t, 50, 70)} transform="translate(1260 250)">
            <path d="M 0 -110 L 100 -70 L 100 20 Q 100 90 0 130 Q -100 90 -100 20 L -100 -70 Z" fill={mixColor('#0a1022', BLUE, 0.2)} stroke={BLUE} strokeWidth={8} />
            <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} letterSpacing={3} fill="#fff">
              SECURITY
            </text>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/** DeepSeek: its assistant app climbs the U.S. app-store chart (it reached No. 1 in late Jan 2025) */
export const NewModel: React.FC<{t: number; d: number}> = ({t, d}) => {
  const rows = ['APP A', 'APP B', 'APP C', 'APP D'];
  const climb = easeInOut(prog(t, 20, d * 0.75));
  const myRow = 4 - 4 * climb;
  return (
    <AbsoluteFill style={{background: '#08060a', transform: `scale(${1 + 0.05 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <AICore t={t} cx={480} cy={520} r={220} color="#ff6a5a" open={kk(t, 0, 24)} id="ds" />
        <rect x={900} y={180} width={860} height={720} rx={18} fill="#100c12" stroke="#3a2a30" strokeWidth={6} />
        <text x={1330} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} letterSpacing={8} fill="#c8b8c0">
          TOP FREE APPS · U.S.
        </text>
        {rows.map((r, i) => {
          const slot = i + clamp(i + 1 - myRow);
          return (
            <g key={r} transform={`translate(940 ${300 + slot * 120})`}>
              <rect width={780} height={96} rx={12} fill="#1e1820" />
              <text x={30} y={62} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#8a7a84">
                {Math.round(slot) + 1}. {r}
              </text>
            </g>
          );
        })}
        <g transform={`translate(940 ${300 + myRow * 120})`}>
          <rect width={780} height={96} rx={12} fill="#3a1418" stroke={RED} strokeWidth={5} style={{filter: `drop-shadow(0 0 20px ${RED})`}} />
          <text x={30} y={62} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">
            {Math.round(myRow) + 1}. DEEPSEEK
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** "it said cost far less to train": two cost bars; the small one is the company's claim */
export const CostClaim: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(prog(t, 4, 30));
  return (
    <AbsoluteFill style={{background: '#08060a'}}>
      <svg width={1920} height={1080}>
        <rect x={660} y={760 - 520 * k} width={260} height={520 * k} rx={12} fill="#3a4a5a" stroke={INK} strokeWidth={6} />
        <rect x={1200} y={760 - 100 * k} width={260} height={100 * k} rx={12} fill={RED} stroke={INK} strokeWidth={6} />
        <line x1={520} x2={1600} y1={760} y2={760} stroke="#8a96a6" strokeWidth={6} />
        <text x={790} y={820} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={4} fill="#9aa8b8">
          TYPICAL RIVALS
        </text>
        <text x={1330} y={820} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={4} fill="#ff8a7a">
          DEEPSEEK
        </text>
        <text x={1060} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} letterSpacing={8} fill="#fff" opacity={kk(t, 10, 22)}>
          TRAINING COST
        </text>
        <Pill x={1330} y={600} text="COMPANY'S CLAIM" color={GOLD} k={kk(t, 20, 32)} size={28} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** the one-day drop: traders watch a red line fall */
export const Crash: React.FC<{t: number; d: number; six: number}> = ({t, d, six}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12}), t, 0.4, prog(t, 10, 24) * (1 - prog(t, 24, 50)) * 0.4, 83);
  const vals = [0.82, 0.84, 0.86, 0.85, 0.87, 0.3, 0.26, 0.28, 0.25];
  return (
    <Stage cam={cam} background="#0a0608">
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0c080a" />
        <rect x={180} y={80} width={1560} height={620} rx={12} fill="#100a0c" stroke="#3a2026" strokeWidth={8} />
        <StockChart t={t} x={240} y={140} w={1440} h={500} values={vals} p={kk(t, 0, six)} color={NV} crashFrom={4} />
        <Counter t={t} from={0} to={589} a={10} b={six} x={1640} y={250} size={100} prefix="−$" suffix="B" anchor="end" color={RED} glow={RED} />
        <text x={1640} y={300} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={6} fill="#ff8a7a" opacity={kk(t, six, six + 10)}>
          NVIDIA · ONE DAY · JAN 27, 2025
        </text>
      </SvgLayer>
      <SvgLayer depth={1}>
        {[360, 760, 1160, 1560].map((x, i) => {
          const p = AP.stand(t, i * 3, 0.3, [0, -0.4]);
          p.face.back = false;
          EXPR.shock(p.face, kk(t, 20 + i * 4, 34 + i * 4));
          if (i % 2) reachTo(p, [0.12, 0.8], kk(t, 30, 40), 'R');
          return <Lead key={x} id={`tr${i}`} pose={p} outfit={STAFF[i]} x={x} y={1160} s={560} t={t} rim={RED} />;
        })}
      </SvgLayer>
    </Stage>
  );
};

/** policy shift: at the desk, Trump turns the lever; on the map a gate opens */
export const Shift: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.1, y: 20});
  const pull = easeInOut(prog(t, 30, 70));
  const p = AP.stand(t, 3, 0.5, [0.6, 0.2]);
  reachTo(p, [0.36, 0.6 - 0.12 * pull], 1, 'R');
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0e1428" />
        <USFlag t={t} x={140} y={160} w={200} pole={700} />
        <rect x={860} y={120} width={900} height={520} rx={10} fill="#04101c" stroke="#2a3a5a" strokeWidth={8} />
        <svg x={860} y={120} width={900} height={520} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <WorldMap t={t} style="night" center={PAC} zoom={1.7} regions={[{name: 'United States of America', color: BLUE, a: 0.7}, {name: 'China', color: RED, a: 0.7}]} cityLights={0.4} borders={0.4} detail="110m" />
          <g transform="translate(1000 600)">
            <rect x={-30} y={-420} width={60} height={420 - pull * 300} fill="#3a4250" stroke={INK} strokeWidth={6} />
            <rect x={-30} y={180 + pull * 100} width={60} height={240 - pull * 100} fill="#3a4250" stroke={INK} strokeWidth={6} />
          </g>
        </svg>
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="shT" pose={p} outfit={TRUMP} x={520} y={1080} s={600} t={t} />
        <g transform="translate(780 760)">
          <rect x={-60} y={0} width={120} height={60} rx={10} fill="#3a3a44" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${-40 + 80 * pull})`}>
            <rect x={-8} y={-160} width={16} height={160} fill="#8a8a92" stroke={INK} strokeWidth={4} />
            <circle cy={-170} r={24} fill={RED} stroke={INK} strokeWidth={5} />
          </g>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** approved H200 crates roll through the gate, each with a check */
export const H200Flow: React.FC<{t: number; d: number; cut?: boolean}> = ({t, d, cut}) => (
  <AbsoluteFill style={{background: '#020a14'}}>
    <WorldMap t={t} style="night" center={PAC} zoom={1.7} regions={[{name: 'United States of America', color: BLUE, a: 0.7}, {name: 'China', color: RED, a: 0.7}]} cityLights={0.4} borders={0.4} detail="110m" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <g transform="translate(1000 600)">
        <rect x={-30} y={-420} width={60} height={120} fill="#3a4250" stroke={INK} strokeWidth={6} />
        <rect x={-30} y={280} width={60} height={140} fill="#3a4250" stroke={INK} strokeWidth={6} />
      </g>
      {Array.from({length: 5}).map((_, i) => {
        const u = (t * 0.008 + i / 5) % 1;
        const x = 1600 - u * 1100;
        return (
          <g key={i}>
            <Crate x={x} y={560 + Math.sin(u * 6) * 10} s={0.5} label="H200" color="#b8946a" />
            {u > 0.45 ? <path d={`M ${x - 26} ${440} l 14 14 l 30 -32`} stroke={NV} strokeWidth={10} fill="none" /> : null}
          </g>
        );
      })}
      {cut ? (
        <g>
          <MoneyFlow t={t} from={[800, 600]} to={[1500, 300]} n={10} lift={160} k={kk(t, 6, 20)} />
          <g transform="translate(1560 260)" opacity={kk(t, 4, 16)}>
            <Pie cx={0} cy={0} r={120} share={0.25 * kk(t, 10, 40)} color={GOLD} base="#1a2236" />
            <text y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={GOLD}>
              25%
            </text>
          </g>
        </g>
      ) : (
        <Pill x={960} y={120} text="APPROVED BUYERS ONLY" color={NV} k={kk(t, 10, 22)} size={30} dark />
      )}
    </svg>
  </AbsoluteFill>
);

/** Beijing pushes domestic chips: a red-lit data hall, imported crates left waiting */
export const Domestic: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.15}), t, 0.3, 0, 85);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <DataHall t={t} color="#ff5a4a" rows={9} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <CNFlag t={t} x={150} y={160} w={220} pole={760} />
        {[0, 1].map((i) => (
          <Crate key={i} x={1460 + i * 180} y={900} s={0.6} label="H200" color="#8a7a6a" />
        ))}
        <Pill x={1550} y={760} text="ON HOLD" color={GOLD} k={kk(t, 20, 32)} size={28} dark />
        <Pill x={960} y={120} text="BUY CHINESE-MADE CHIPS" color={RED} k={kk(t, 8, 20)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** scandal: thunder over a federal building */
export const Scandal: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, y: 40}, {z: 1.0}), t, 0.4, 0, 87);
  const flash = t % 70 < 4 || (t > 10 && t < 14) ? 1 : 0;
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <Courthouse t={t} rain={1.2} night />
        <rect x={-400} y={-300} width={2720} height={1700} fill="#dfe8ff" opacity={0.35 * flash} />
      </SvgLayer>
    </Stage>
  );
};

/** the indictment: three unnamed figures, the word ALLEGED */
export const Indictment: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#0c0a0e', transform: `scale(${1.06 - 0.06 * (t / d)})`}}>
    <svg width={1920} height={1080}>
      <Doc x={1080} y={90} w={640} h={860} t={t} title="INDICTMENT" sub="UNITED STATES · S.D.N.Y. · DEC 2026" lines={12} stamp="ALLEGED" stampAt={18} stampColor={GOLD} seal />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${300 + i * 260} 600)`} opacity={kk(t, 6 + i * 6, 20 + i * 6)}>
          <circle cy={-200} r={90} fill="#1a1820" stroke="#3a3640" strokeWidth={6} />
          <rect x={-110} y={-110} width={220} height={300} rx={60} fill="#1a1820" stroke="#3a3640" strokeWidth={6} />
          <text y={-170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#5a5664">
            ?
          </text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

/** the alleged route: US → Southeast Asia → China, crates on a dotted path, value counter */
export const Route: React.FC<{t: number; d: number; worth: number}> = ({t, d, worth}) => {
  const p = easeInOut(prog(t, 4, d * 0.5));
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap
        t={t}
        style="night"
        center={[-185, 18]}
        zoom={1.7}
        regions={[{name: 'United States of America', color: BLUE, a: 0.5}, {name: 'China', color: RED, a: 0.6}, {name: 'Malaysia', color: GOLD, a: 0.5 * kk(t, 20, 40)}, {name: 'Thailand', color: GOLD, a: 0.5 * kk(t, 20, 40)}]}
        arcs={[
          {from: [-118.2, 34], to: [103.8, 1.35], p: clamp(p * 2), color: GOLD, width: 4, lift: 0.04},
          {from: [103.8, 1.35], to: [113, 28], p: clamp(p * 2 - 1), color: RED, width: 4, lift: 0.2},
        ]}
        markers={[{lon: 103.8, lat: 1.35, color: GOLD, r: 9, at: 30, ring: true}]}
        cityLights={0.3}
        borders={0.5}
        detail="110m"
      />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={520} y={640} text="SOUTHEAST ASIA" color={GOLD} k={kk(t, 30, 42)} size={28} dark />
        <g opacity={kk(t, worth - 6, worth + 6)}>
          <rect x={1260} y={80} width={560} height={180} rx={14} fill="rgba(10,4,6,0.85)" stroke={GOLD} strokeWidth={4} />
          <Counter t={t} from={0} to={2.5} a={worth} b={worth + 30} x={1540} y={200} size={100} prefix="$" suffix="B+" decimals={1} color="#fff" glow={GOLD} />
        </g>
        <Pill x={1540} y={300} text="ALLEGED" color={GOLD} k={kk(t, worth + 10, worth + 22)} size={26} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** Nvidia not charged; it says it is cooperating: folders travel from HQ to the federal building */
export const NotCharged: React.FC<{t: number; d: number; coop: number}> = ({t, d, coop}) => {
  const cam = camMove(t / d, {z: 1.0, x: -40}, {z: 1.08, x: 40});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0a1410" />
        <rect x={-400} y={820} width={2720} height={600} fill="#1a201c" />
        <path d="M 160 820 L 260 220 L 860 220 L 960 820 Z" fill="#14281c" stroke={NV} strokeOpacity={0.6} strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => (
          <line key={i} x1={190 + i * 16} y1={820 - i * 100} x2={930 - i * 16} y2={820 - i * 100} stroke={NV} strokeOpacity={0.3} strokeWidth={4} />
        ))}
        <Glow x={560} y={520} r={360} color={NV} opacity={0.12} />
        <text x={560} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={10} fill={NV} opacity={0.8}>
          NVIDIA
        </text>
        <defs>
          <clipPath id="chqClip">
            <rect x={1017} y={417} width={806} height={453} />
          </clipPath>
        </defs>
        <g clipPath="url(#chqClip)">
          <g transform="translate(1420 820) scale(0.42) translate(-960 -960)">
            <Courthouse t={t} />
          </g>
        </g>
        <rect x={1017} y={417} width={806} height={453} fill="none" stroke="#c8d0d8" strokeWidth={8} />
        <path d="M 900 600 Q 1150 420 1360 600" stroke="#ffffff" strokeOpacity={0.25 * kk(t, coop, coop + 10)} strokeWidth={4} strokeDasharray="12 12" fill="none" />
        {Array.from({length: 4}).map((_, i) => {
          const u = ((t - coop) * 0.012 + i / 4) % 1;
          if (t < coop) return null;
          const x = 900 + 460 * u;
          const y = 600 - Math.sin(u * Math.PI) * 140;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={Math.sin(u * Math.PI)}>
              <rect x={-40} y={-30} width={80} height={60} rx={4} fill="#e8c878" stroke={INK} strokeWidth={4} />
              <rect x={-40} y={-40} width={34} height={14} rx={3} fill="#e8c878" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={1}>
        <Pill x={960} y={110} text="NVIDIA: NOT CHARGED" color={NV} k={kk(t, 4, 16)} size={34} dark />
        <Pill x={1420} y={200} text="SAYS IT IS COOPERATING" color="#ffffff" k={kk(t, coop, coop + 12)} size={26} dark />
      </SvgLayer>
    </Stage>
  );
};

/** tightening: a vise closes around a crate of chips */
export const Tighten: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeInOut(prog(t, 6, d - 10));
  const gap = 420 - 200 * k;
  return (
    <AbsoluteFill style={{background: '#0a0e18', transform: `scale(${1 + 0.06 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <Glow x={960} y={560} r={500} color={BLUE} opacity={0.1} />
        <Crate x={960} y={600} s={1.1} label="CHIPS" />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${960 + sd * gap} 560)`}>
            <rect x={sd < 0 ? -140 : 0} y={-200} width={140} height={400} rx={14} fill="#5a6270" stroke={INK} strokeWidth={8} />
            <rect x={sd < 0 ? -40 : 0} y={-180} width={40} height={360} fill="#3a4250" />
          </g>
        ))}
        <rect x={960 + gap} y={540} width={420} height={40} fill="#8a929c" stroke={INK} strokeWidth={6} />
        <g transform={`translate(${960 + gap + 420} 560) rotate(${t * 6})`}>
          <rect x={-10} y={-120} width={20} height={240} rx={8} fill="#c8ccd4" stroke={INK} strokeWidth={5} />
        </g>
        <USFlag t={t} x={160} y={120} w={200} pole={0} />
        <Pill x={960} y={980} text="NEW EXPORT RULES" color={BLUE} k={kk(t, 10, 22)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

export const ch4Shots = (): Shot[] => [
  {at: fAt('c1') - 10, tr: 'dip', amb: 'space', hits: [[0, 'whoosh'], [30, 'riser']], render: (t, d) => <Front t={t} d={d} />},
  {at: fAt('c2'), tr: 'whip', amb: 'office', render: (t, d) => <Designed t={t} d={d} />},
  {at: fAt('c2', 'and'), tr: 'whipL', amb: 'fab', render: (t, d) => <MadeTW t={t} d={d} />},
  {at: fAt('c3'), tr: 'zoom', amb: 'map', hits: [[8, 'rumble'], [40, 'lock'], [54, 'lock'], [68, 'lock']], render: (t, d) => <Wall t={t} d={d} />},
  {at: fAt('c3', 'and'), tr: 'cut', amb: 'map', hits: [[50, 'impact']], render: (t, d) => <Wall t={t} d={d} tools />},
  {at: fAt('c4'), tr: 'glitch', amb: 'ai', hits: [[20, 'riser']], render: (t, d) => <NewModel t={t} d={d} />},
  {at: fAt('c4', 'it'), tr: 'cut', amb: 'ai', render: (t, d) => <CostClaim t={t} d={d} />},
  {at: fAt('c5'), tr: 'flash', amb: 'alarm', hits: [[10, 'crash']], render: (t, d) => <Crash t={t} d={d} six={fAt('c5', 'dollars') - fAt('c5')} />},
  {at: fAt('c6'), tr: 'whip', amb: 'room', hits: [[30, 'lever']], render: (t, d) => <Shift t={t} d={d} />},
  {at: fAt('c6', 'he'), tr: 'cut', amb: 'map', render: (t, d) => <H200Flow t={t} d={d} />},
  {at: fAt('c6', 'with'), tr: 'cut', amb: 'map', hits: [[10, 'coins']], render: (t, d) => <H200Flow t={t} d={d} cut />},
  {at: fAt('c7'), tr: 'whipL', amb: 'servers', render: (t, d) => <Domestic t={t} d={d} />},
  {at: fAt('c8'), tr: 'flash', amb: 'rain', hits: [[0, 'thunder']], render: (t, d) => <Scandal t={t} d={d} />},
  {at: fAt('c8', 'federal'), tr: 'cut', amb: 'tension', hits: [[18, 'stamp']], render: (t, d) => <Indictment t={t} d={d} />},
  {at: fAt('c8', 'diverting'), tr: 'zoom', amb: 'map', render: (t, d) => <Route t={t} d={d} worth={fAt('c8', 'worth') - fAt('c8', 'diverting')} />},
  {at: fAt('c9'), tr: 'dip', amb: 'city', render: (t, d) => <NotCharged t={t} d={d} coop={fAt('c9', 'says') - fAt('c9')} />},
  {at: fAt('c10'), tr: 'whip', amb: 'tension', hits: [[10, 'clamp']], render: (t, d) => <Tighten t={t} d={d} />},
];

