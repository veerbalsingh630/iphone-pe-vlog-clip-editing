/**
 * CHAPTER 7 — The Nvidia H200 Controversy (8:27 – 10:05). What the H200 is; ANNOUNCED (Dec 2025): sales to
 * approved Chinese buyers with 25% to the U.S.; IN FORCE (Jan 2026): case-by-case licences and a 25% tariff;
 * supporters vs critics; 879,000+ approved (congressional committee data), far fewer delivered; Beijing held
 * back; Nvidia stopped shipping (Nov 2026); the alleged diversion case (Nvidia not charged); a package
 * PASSED BY CONGRESS (Dec 21, 2026) and NOT YET LAW; one chip, two capitals, no final answer.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Rays} from '../../ww3doc/components/FX';
import {Stars} from '../../ww3doc/components/Globe';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {easeInOut, easeOut, prog} from '../../ww3doc/lib/math';
import {Domestic, H200Flow, Indictment, NotCharged, Route} from '../../aidoc/scenes/China';
import {Crate} from '../../aidoc/components/Chips';
import {BLUE, CalendarFlip, Counter, Doc, FONT, GOLD, NV, Pill, RED} from '../../aidoc/components/Kit';
import {BigDesk, CapitolDome} from '../../aidoc/components/Sets';
import {fAt} from '../lib/time';
import {CN_RED, GreatHall, HeroChip, Hourglass, US_BLUE} from '../components/World';
import {kk, Push} from './shared';

/** the H200 under a spotlight; its generation named */
const H200Hero: React.FC<{t: number; d: number; gen: number}> = ({t, d, gen}) => {
  const cam = handheld(camMove(t / d, {z: 1.12, y: 30}, {z: 1.0}), t, 0.25, 0, 91);
  return (
    <Stage cam={cam} background="#020503">
      <SvgLayer depth={0.5}>
        <Rays t={t} x={960} y={-200} color={NV} opacity={0.22} n={9} spread={36} angle={90} len={1500} />
        <Motes t={t} n={50} color={NV} opacity={0.35} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Glow x={960} y={500} r={460} color={NV} opacity={0.18} />
        <HeroChip t={t} x={960} y={530} s={0.8} color={NV} label="H200" />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={kk(t, gen, gen + 14)}>
          <rect x={560} y={880} width={360} height={80} rx={14} fill="rgba(6,12,8,0.9)" stroke={NV} strokeWidth={4} />
          <text x={740} y={932} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={NV} letterSpacing={3}>
            HOPPER
          </text>
          <text x={960} y={934} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#c8ccd4">
            →
          </text>
          <rect x={1000} y={880} width={360} height={80} rx={14} fill="rgba(6,12,8,0.9)" stroke="#5a6a5a" strokeWidth={4} />
          <text x={1180} y={932} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#8a9a8a" letterSpacing={3}>
            NEWER CHIPS
          </text>
        </g>
      </svg>
    </Stage>
  );
};

/** in force: an export licence stamped case-by-case, and a tariff proclamation */
const InForce: React.FC<{t: number; d: number; tariff: number}> = ({t, d, tariff}) => (
  <AbsoluteFill style={{background: '#14100c'}}>
    <svg width={1920} height={1080}>
      <g transform={`translate(${-30 * (t / d)} 0)`}>
        <Doc x={330} y={110} w={540} h={700} t={t} title="EXPORT LICENSE" sub="U.S. COMMERCE DEPARTMENT" lines={10} stamp="CASE-BY-CASE" stampAt={20} stampColor={BLUE} rot={-3} />
      </g>
      <g opacity={kk(t, tariff - 6, tariff + 8)} transform={`translate(${40 * (1 - kk(t, tariff - 6, tariff + 8))} 0)`}>
        <Doc x={1100} y={150} w={560} h={740} t={t} title="PROCLAMATION" sub="25% TARIFF · ADVANCED CHIPS" lines={10} stamp="IN FORCE · JAN 2026" stampAt={tariff + 16} stampColor={RED} rot={2} seal />
      </g>
    </svg>
  </AbsoluteFill>
);

/** supporters on one side, critics on the other */
const Debate: React.FC<{t: number; d: number; crit: number}> = ({t, d, crit}) => {
  const s = kk(t, 4, 18);
  const c = kk(t, crit - 4, crit + 10);
  const card = (x: number, k: number, color: string, head: string, lines: string[]) => (
    <g transform={`translate(${x} 540) scale(${0.9 + 0.1 * k})`} opacity={0.25 + 0.75 * k}>
      <rect x={-380} y={-330} width={760} height={660} rx={30} fill="#0a0e14" stroke={color} strokeWidth={6} />
      <text y={-240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={color} letterSpacing={6}>
        {head}
      </text>
      {lines.map((l, i) => (
        <g key={i} opacity={kk(t, (head === 'CRITICS' ? crit : 0) + 14 + i * 16, (head === 'CRITICS' ? crit : 0) + 26 + i * 16)}>
          <circle cx={-300} cy={-104 + i * 210} r={16} fill={color} />
          <text x={-260} y={-92 + i * 210} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">
            {l.split('\n').map((ln, j) => (
              <tspan key={j} x={-260} dy={j === 0 ? 0 : 54}>
                {ln}
              </tspan>
            ))}
          </text>
        </g>
      ))}
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <svg width={1920} height={1080}>
        {card(500, s, NV, 'SUPPORTERS', ['Keeps Chinese firms\non U.S. technology', 'Brings money back\nto America'])}
        {card(1420, c, RED, 'CRITICS', ['Warnings from\nboth parties', 'Could boost China\u2019s\nAI computing power'])}
      </svg>
    </AbsoluteFill>
  );
};

/** 879,000+ approved: crates stack up in a vast grid */
const Approved: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.floor(60 * easeOut(prog(t, 6, d * 0.7)));
  return (
    <AbsoluteFill style={{background: '#06090c'}}>
      <svg width={1920} height={1080}>
        {Array.from({length: n}).map((_, i) => (
          <Crate key={i} x={240 + (i % 12) * 130} y={360 + Math.floor(i / 12) * 110} s={0.38} color="#3a5a2a" />
        ))}
        <rect x={460} y={70} width={1000} height={190} rx={20} fill="rgba(6,10,8,0.92)" stroke={NV} strokeWidth={5} />
        <Counter t={t} from={0} to={879000} a={8} b={d * 0.7} x={960} y={190} size={100} suffix="+" anchor="middle" glow={NV} />
        <text x={960} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={NV} letterSpacing={4}>
          CHIPS APPROVED FOR CHINA · DEC 2025 – MAY 2026
        </text>
        <text x={1840} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#7a8494" letterSpacing={2}>
          SOURCE: HOUSE FOREIGN AFFAIRS COMMITTEE (COMMERCE LICENSE DATA)
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** far fewer delivered: the grid greys out, only a few crates leave */
const FewDelivered: React.FC<{t: number; d: number}> = ({t, d}) => {
  const g = kk(t, 0, 20);
  return (
    <AbsoluteFill style={{background: '#06090c'}}>
      <svg width={1920} height={1080}>
        {Array.from({length: 60}).map((_, i) => {
          const moving = i === 5 || i === 30 || i === 47;
          const x = 240 + (i % 12) * 130 + (moving ? easeInOut(prog(t, 10, d)) * 1200 : 0);
          return (
            <g key={i} opacity={moving ? 1 : 1 - 0.75 * g}>
              <Crate x={x} y={360 + Math.floor(i / 12) * 110} s={0.38} color={moving ? '#3a5a2a' : '#3a3e44'} />
            </g>
          );
        })}
        <Pill x={960} y={170} text="FAR FEWER DELIVERED" color={GOLD} k={kk(t, 6, 18)} size={44} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** November 2026: the conveyor stops under a red light */
const Halt: React.FC<{t: number; d: number}> = ({t, d}) => {
  const tt = t < 30 ? t : 30 + 10 * (1 - Math.exp(-(t - 30) / 6));
  const stop = kk(t, 28, 40);
  return (
    <AbsoluteFill style={{background: '#08060a'}}>
      <svg width={1920} height={1080}>
        <rect x={0} y={700} width={1920} height={50} fill="#2a323e" stroke={INK} strokeWidth={5} />
        {Array.from({length: 7}).map((_, i) => (
          <Crate key={i} x={((tt * 7 + i * 300) % 2100) - 100} y={630} s={0.5} label="H200" color="#3a5a2a" />
        ))}
        <g transform="translate(1600 330)">
          <rect x={-60} y={-160} width={120} height={300} rx={20} fill="#14161c" stroke={INK} strokeWidth={6} />
          <circle cy={-90} r={42} fill={stop > 0.5 ? RED : '#3a1414'} />
          <circle cy={-90} r={90} fill={RED} opacity={0.25 * stop * (0.7 + 0.3 * Math.sin(t * 0.5))} />
          <circle cy={30} r={42} fill={stop > 0.5 ? '#143a14' : NV} />
        </g>
        <CalendarFlip t={t} x={360} y={330} s={1.1} month="NOV 2026" from={1} to={19} a={0} b={30} color={RED} />
        <Pill x={1100} y={880} text="NVIDIA: H200 SHIPMENTS TO CHINA STOPPED" color={RED} k={kk(t, 34, 46)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** Congress passes the package: the Capitol at night, a tally board turns green */
const CongressPass: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, y: 20}, {z: 1.1, y: 0});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#060a18" />
        <Stars t={t} n={120} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <CapitolDome t={t} x={760} y={850} s={0.95} lit={1} />
        <rect x={-400} y={850} width={2720} height={600} fill="#0a0e18" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <g transform="translate(1520 470)">
          <rect x={-250} y={-250} width={500} height={460} rx={20} fill="rgba(6,10,18,0.92)" stroke="#3a4a5a" strokeWidth={5} />
          {['HOUSE', 'SENATE'].map((h, i) => {
            const k = kk(t, 10 + i * 14, 22 + i * 14);
            return (
              <g key={h} transform={`translate(0 ${-130 + i * 150})`}>
                <text x={-200} y={14} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" letterSpacing={3}>
                  {h}
                </text>
                <rect x={60} y={-34} width={150} height={60} rx={12} fill={k > 0.5 ? '#1a6a2a' : '#2a3446'} stroke={INK} strokeWidth={4} />
                <text x={135} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" opacity={k}>
                  PASSED
                </text>
              </g>
            );
          })}
          <text y={170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={GOLD} letterSpacing={3}>
            AI CHIP EXPORT PACKAGE
          </text>
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** not law yet: the bill waits on the president's desk */
const Awaiting: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.12, y: 30});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.5}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a1612" />
        <rect x={360} y={60} width={1200} height={560} fill="#2a2420" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={420 + i * 380} y={100} width={320} height={480} rx={8} fill="#3a4a6a" opacity={0.4} />
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <BigDesk x={960} y={760} s={1.1} />
        <Doc x={760} y={560} w={360} h={200} t={t} title="H.R. · AI CHIP EXPORTS" lines={3} rot={-2} />
        <rect x={1150} y={700} width={150} height={10} rx={4} fill="#1a1a1a" transform="rotate(-12 1150 700)" />
        <Hourglass t={t} x={1450} y={560} s={0.7} p={prog(t, 0, d * 1.5)} />
        <Pill x={960} y={150} text="NOT YET LAW · AWAITING THE PRESIDENT'S DECISION" color={GOLD} k={kk(t, 30, 44)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** one chip, two capitals, a question mark */
const OneChip: React.FC<{t: number; d: number; two: number; q: number}> = ({t, d, two, q}) => {
  const c = kk(t, two - 4, two + 12);
  return (
    <AbsoluteFill style={{background: '#030408'}}>
      <svg width={1920} height={1080}>
        <g opacity={c} transform={`translate(${-80 * (1 - c)} 0)`}>
          <circle cx={330} cy={560} r={340} fill={US_BLUE} opacity={0.1} />
          <CapitolDome t={t} x={330} y={840} s={0.7} lit={0.6} />
        </g>
        <g opacity={c} transform={`translate(${80 * (1 - c)} 0)`}>
          <circle cx={1590} cy={560} r={340} fill={CN_RED} opacity={0.1} />
          <GreatHall t={t} x={1590} y={840} s={0.42} lit={0.6} />
        </g>
        <HeroChip t={t} x={960} y={500} s={0.55} color={NV} />
        <g opacity={kk(t, q, q + 12)} transform={`translate(960 180) scale(${0.8 + 0.2 * kk(t, q, q + 12)})`}>
          <circle r={80} fill="#0a0e16" stroke={GOLD} strokeWidth={6} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={GOLD}>
            ?
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const h200Shots = (): Shot[] => {
  const x1 = fAt('x1');
  const x3 = fAt('x3');
  const x4 = fAt('x4');
  const x14 = fAt('x14');
  return [
    {at: x1 - 32, tr: 'dip', amb: 'hum', hits: [[0, 'whoosh'], [24, 'title']], render: (t, d) => <H200Hero t={t} d={d} gen={fAt('x1', 'previous') - x1 + 32} />},
    {at: fAt('x2'), tr: 'zoom', amb: 'map', hits: [[30, 'ping']], render: (t, d) => <H200Flow t={t} d={d} />},
    {at: fAt('x2', 'with'), tr: 'cut', amb: 'map', hits: [[10, 'coins']], render: (t, d) => <H200Flow t={t} d={d} cut />},
    {at: x3, tr: 'whip', amb: 'office', hits: [[20, 'stamp'], [fAt('x3', 'and') - x3 + 16, 'stamp']], render: (t, d) => <InForce t={t} d={d} tariff={fAt('x3', 'and') - x3} />},
    {at: x4, tr: 'dip', amb: 'meeting', hits: [[fAt('x5') - x4, 'whoosh']], render: (t, d) => <Push t={t} d={d}><Debate t={t} d={d} crit={fAt('x5') - x4} /></Push>},
    {at: fAt('x6'), tr: 'zoom', amb: 'industrial', hits: [[8, 'riser']], render: (t, d) => <Push t={t} d={d}><Approved t={t} d={d} /></Push>},
    {at: fAt('x7'), tr: 'cut', amb: 'industrial', render: (t, d) => <FewDelivered t={t} d={d} />},
    {at: fAt('x8'), tr: 'whip', amb: 'servers', render: (t, d) => <Domestic t={t} d={d} />},
    {at: fAt('x9'), tr: 'flash', amb: 'industrial', hits: [[30, 'clamp'], [36, 'impact']], render: (t, d) => <Push t={t} d={d}><Halt t={t} d={d} /></Push>},
    {at: fAt('x10'), tr: 'dip', amb: 'tension', hits: [[18, 'stamp']], render: (t, d) => <Indictment t={t} d={d} />},
    {at: fAt('x10', 'diverting'), tr: 'zoom', amb: 'map', render: (t, d) => <Route t={t} d={d} worth={fAt('x10', 'two') - fAt('x10', 'diverting')} />},
    {at: fAt('x11'), tr: 'dip', amb: 'city', render: (t, d) => <NotCharged t={t} d={d} coop={9999} />},
    {at: fAt('x12'), tr: 'whip', amb: 'night', hits: [[16, 'ping'], [30, 'ping']], render: (t, d) => <CongressPass t={t} d={d} />},
    {at: fAt('x13'), tr: 'cut', amb: 'clock', render: (t, d) => <Awaiting t={t} d={d} />},
    {at: x14, tr: 'zoom', amb: 'tension', hits: [[0, 'thud'], [fAt('x14', 'two') - x14, 'thud'], [fAt('x14', 'and') - x14 + 10, 'impact']], render: (t, d) => <OneChip t={t} d={d} two={fAt('x14', 'two') - x14} q={fAt('x14', 'and') - x14 + 10} />},
  ];
};

