/**
 * CHAPTER 6 — Donald Trump and the Political Battle (6:58 – 8:26). The rivalry as a central theme; first-term
 * tariffs and the 2019 blacklisting of Huawei; January 2025: build at home; Stargate; the AI Action Plan;
 * the April 2025 tariff spike (145% / 125%) and the May step-back (30% / 10%); October rare-earth controls;
 * the Busan meeting and one-year truce; the May 2026 Beijing visit; a different path on chips: the
 * Biden-era diffusion rule rescinded; sales to China with a share for the U.S. government.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes, Smoke} from '../../ww3doc/components/FX';
import {Ocean} from '../../ww3doc/components/Nature';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, prog} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {TrumpLectern} from '../../aidoc/scenes/Intro';
import {ActionPlan, BuildSite, Colonnade, ExportAllies, Stargate} from '../../aidoc/scenes/Trump';
import {Shift} from '../../aidoc/scenes/China';
import {Crate} from '../../aidoc/components/Chips';
import {Doc, FONT, GOLD, MoneyFlow, Pill, PressFlashes, RED} from '../../aidoc/components/Kit';
import {CNFlag, USFlag} from '../../aidoc/components/Sets';
import {Airliner} from '../../aidoc/components/Vehicles';
import {fAt} from '../lib/time';
import {CN_RED, ContainerShip, GreatHall, HeroChip, Signpost, US_BLUE} from '../components/World';
import {AP, Lead_, TRUMP, XI, kk, Push} from './shared';
import {Blacklist} from './China';

/** a container ship docks; tariff tags slap onto its cargo */
const TariffShip: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, x: 60}, {z: 1.1, x: -40});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.2}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#f0b880" />
        <rect x={-400} y={-300} width={2720} height={700} fill="#8ab8e0" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <Ocean t={t} horizon={620} />
        {[200, 520, 1500, 1820].map((x) => (
          <g key={x}>
            <rect x={x - 12} y={280} width={24} height={360} fill="#c84a2a" stroke={INK} strokeWidth={4} />
            <rect x={x - 160} y={280} width={320} height={22} fill="#c84a2a" stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </SvgLayer>
      <SvgLayer depth={1}>
        <ContainerShip t={t} x={1100 - 160 * easeOut(clamp(t / 60))} y={760} s={1.15} tags={prog(t, 20, 60)} />
        <Pill x={960} y={120} text="TARIFFS ON CHINESE GOODS" color={RED} k={kk(t, 10, 22)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** thunder: two walls of containers slam together */
const TradeWar: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = easeOut(clamp(t / 16));
  const shake = t > 14 ? Math.exp(-(t - 14) / 8) : 0;
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.05}), t, 0.2, shake, 81);
  return (
    <Stage cam={cam} background="#06080e">
      <SvgLayer depth={1}>
        {[0, 1].map((side) =>
          Array.from({length: 18}).map((_, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = side ? 1920 - (300 + col * 150) * k - 150 : (300 + col * 150) * k - 150 - 150 * (1 - k);
            return <rect key={`${side}${i}`} x={side ? x - 140 : x} y={240 + row * 110} width={140} height={100} fill={side ? CN_RED : US_BLUE} stroke={INK} strokeWidth={5} opacity={0.9} />;
          }),
        )}
        <Glow x={960} y={560} r={300} color="#fff" opacity={0.3 * shake} />
        <text x={960} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#fff" letterSpacing={10} opacity={kk(t, 12, 24)} style={{filter: 'drop-shadow(0 6px 30px #000)'}}>
          TRADE WAR
        </text>
      </SvgLayer>
    </Stage>
  );
};

/** two tariff counters spike past 100%, then step back */
const TariffSpike: React.FC<{t: number; d: number; back: number}> = ({t, d, back}) => {
  const b = kk(t, back, back + 30);
  const us = Math.round(145 * kk(t, 4, 60) - (145 - 30) * b);
  const cn = Math.round(125 * kk(t, 10, 66) - (125 - 10) * b);
  const bars = [
    {label: 'U.S. TARIFFS ON CHINA', v: us, c: US_BLUE},
    {label: 'CHINA TARIFFS ON U.S.', v: cn, c: CN_RED},
  ];
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        <line x1={300} y1={300 + 0.0} x2={1620} y2={300} stroke="#fff" strokeWidth={3} strokeDasharray="12 10" opacity={0.0} />
        {bars.map((br, i) => {
          const x = 640 + i * 640;
          const h = (br.v / 150) * 560;
          return (
            <g key={i}>
              <rect x={x - 130} y={820 - h} width={260} height={h} rx={10} fill={br.c} stroke={INK} strokeWidth={5} />
              <text x={x} y={800 - h} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#fff">
                {br.v}%
              </text>
              <text x={x} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={br.c} letterSpacing={3}>
                {br.label}
              </text>
            </g>
          );
        })}
        <line x1={380} y1={820 - (100 / 150) * 560} x2={1540} y2={820 - (100 / 150) * 560} stroke="#fff" strokeWidth={3} strokeDasharray="14 10" opacity={0.5} />
        <text x={1560} y={826 - (100 / 150) * 560} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#c8ccd4">
          100%
        </text>
        <Pill x={960} y={120} text={b > 0.5 ? 'MAY 2025 · BOTH SIDES STEP BACK' : 'APRIL 2025'} color={GOLD} k={kk(t, 2, 12)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** October 2025: rare-earth crates at a port, locked */
const RareLock: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.1, y: 30});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a0c0e" />
        <rect x={-400} y={760} width={2720} height={700} fill="#24161a" />
        <CNFlag t={t} x={160} y={160} w={170} pole={600} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2, 3].map((i) => (
          <Crate key={i} x={640 + (i % 2) * 380} y={520 + Math.floor(i / 2) * 220} s={0.9} label="Nd · Dy" color="#8a6a3a" lock={kk(t, 16 + i * 6, 28 + i * 6)} />
        ))}
        <Crate x={1500} y={620} s={0.9} label="Tb · Pr" color="#8a6a3a" lock={kk(t, 40, 52)} />
        <Pill x={1100} y={140} text="RARE EARTH EXPORT CONTROLS EXPANDED" color={GOLD} k={kk(t, 6, 18)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** Trump and Xi shake hands between two flags */
const TrumpXi: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.02}, {z: 1.14, y: 20}), t, 0.3, 0, 83);
  const shake = Math.sin(t * 0.45) * 0.02;
  const pt = AP.stand(t, 4, 0.5, [0.5, 0]);
  const px = AP.stand(t, 6, 0.5, [0.5, 0]);
  reachTo(pt, [0.36, 0.5 + shake], 1, 'R');
  reachTo(px, [0.36, 0.5 - shake], 1, 'R');
  EXPR.smile(pt.face, 0.5);
  EXPR.smile(px.face, 0.4);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#e9e2d4" />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={-200 + i * 360} y={80} width={220} height={540} rx={6} fill="#d6cdb8" stroke="#b8ac90" strokeWidth={4} />
        ))}
        <USFlag t={t} x={300} y={220} w={170} pole={600} />
        <CNFlag t={t} x={1450} y={220} w={170} pole={600} />
        <rect x={-400} y={820} width={2720} height={600} fill="#7a2a2a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead_ id="txT" pose={pt} outfit={TRUMP} x={760} y={1040} s={580} t={t} />
        <Lead_ id="txX" pose={px} outfit={XI} x={1160} y={1040} s={570} t={t} facing={-1} />
        <PressFlashes t={t} n={12} y0={500} y1={900} seed={5} />
      </SvgLayer>
    </Stage>
  );
};

/** a one-year truce: a twelve-month ring fills */
const Truce: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 4, d - 6));
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        {Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const on = p * 12 > i;
          return <rect key={i} x={960 + Math.cos(a) * 300 - 40} y={520 + Math.sin(a) * 300 - 22} width={80} height={44} rx={8} fill={on ? GOLD : '#1a2230'} stroke={INK} strokeWidth={4} transform={`rotate(${(i / 12) * 360} ${960 + Math.cos(a) * 300} ${520 + Math.sin(a) * 300})`} />;
        })}
        <text x={960} y={505} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#fff">
          1-YEAR
        </text>
        <text x={960} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={GOLD} letterSpacing={8}>
          TRUCE
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** May 2026: a plane descends over Beijing at dusk */
const BeijingVisit: React.FC<{t: number; d: number}> = ({t, d}) => {
  const p = easeInOut(prog(t, 0, d));
  return (
    <Stage cam={camMove(t / d, {z: 1.05}, {z: 1.0})}>
      <SvgLayer depth={0.2}>
        <defs>
          <linearGradient id="bvSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a4a" />
            <stop offset="1" stopColor="#e8905a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#bvSky)" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        <GreatHall t={t} x={960} y={960} s={0.85} lit={0.6} />
        <rect x={-400} y={960} width={2720} height={500} fill="#2a1418" />
        <rect x={860} y={960} width={200} height={500} fill="#b02a2a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Airliner x={-200 + 1400 * p} y={180 + 160 * p} s={0.8} t={t} />
        <Pill x={1500} y={140} text="TRUMP VISITS BEIJING" color={GOLD} k={kk(t, 10, 22)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** a fork in the road: the predecessor's path and Trump's */
const TwoPaths: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.08, y: 20});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a2a3a" />
        <rect x={-400} y={560} width={2720} height={900} fill="#2a3a2a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d="M 860 1400 L 920 560 L 1000 560 L 1060 1400 Z" fill="#4a4a50" />
        <path d="M 920 700 L 300 560 L 380 560 L 960 680 Z" fill="#4a4a50" />
        <path d="M 1000 700 L 1620 560 L 1540 560 L 960 680 Z" fill="#4a4a50" />
        <Signpost x={960} y={760} left="RESTRICT WORLDWIDE" right="SELL, WITH A CUT" k={kk(t, 6, 20)} />
        <Lead_ id="tp" pose={AP.walk(t, 0.016, 2, 0.4)} outfit={TRUMP} x={960 + 2 * t} y={1060} s={360} t={t} facing={1} />
        <Pill x={480} y={300} text="PREDECESSOR" color="#8ab4ff" k={kk(t, 20, 32)} size={28} dark />
        <Pill x={1460} y={300} text="TRUMP" color={GOLD} k={kk(t, 26, 38)} size={28} dark />
      </SvgLayer>
    </Stage>
  );
};

/** the Biden-era AI diffusion rule: three tiers on a map, stamped rescinded, colours wash away */
const Diffusion: React.FC<{t: number; d: number; stamp: number; fadeAt: number}> = ({t, d, stamp, fadeAt}) => {
  const fade = 1 - kk(t, fadeAt, fadeAt + 30);
  const tier1 = ['United States of America', 'Japan', 'United Kingdom', 'France', 'Germany', 'Australia', 'Canada', 'South Korea', 'Netherlands', 'Taiwan'];
  const tier3 = ['China', 'Russia', 'Iran', 'North Korea'];
  const tier2 = ['India', 'Brazil', 'Mexico', 'Saudi Arabia', 'United Arab Emirates', 'Indonesia', 'Turkey', 'Poland', 'Israel', 'Egypt', 'Nigeria', 'Argentina', 'Vietnam', 'Thailand', 'Malaysia', 'Philippines', 'Pakistan', 'Kazakhstan', 'South Africa', 'Colombia'];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[10, 20]} zoom={1.05} regions={[...tier1.map((n) => ({name: n, color: US_BLUE, a: 0.7 * fade})), ...tier2.map((n) => ({name: n, color: GOLD, a: 0.5 * fade})), ...tier3.map((n) => ({name: n, color: CN_RED, a: 0.7 * fade}))]} cityLights={0.4} borders={0.4} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={kk(t, 0, 10)}>
          <Doc x={1360} y={300} w={420} h={540} t={t} title="AI DIFFUSION RULE" sub="BIDEN ERA · JAN 2025" lines={8} stamp="RESCINDED" stampAt={stamp} stampColor={RED} rot={3} />
        </g>
        <g opacity={fade}>
          <Pill x={300} y={860} text="TIER 1" color={US_BLUE} size={26} dark />
          <Pill x={520} y={860} text="TIER 2" color={GOLD} size={26} dark />
          <Pill x={740} y={860} text="TIER 3" color={CN_RED} size={26} dark />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** a share of the money: coins flow from chip crates into a U.S. Treasury vault */
const Share: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#0a0e18'}}>
    <svg width={1920} height={1080}>
      {[0, 1, 2].map((i) => (
        <Crate key={i} x={1460 + (i - 1) * 40} y={760 - i * 150} s={0.75} label="CHIPS" />
      ))}
      <path d="M 1300 820 L 1800 820" stroke="#2a3446" strokeWidth={8} />
      <g transform="translate(460 600)">
        <rect x={-230} y={-200} width={460} height={380} rx={20} fill="#2a3446" stroke={INK} strokeWidth={8} />
        <circle r={110} fill="#3a4a5a" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos(i + t * 0.02) * 90} y2={Math.sin(i + t * 0.02) * 90} stroke="#8a96a4" strokeWidth={8} />
        ))}
        <text y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={3}>
          U.S. GOVERNMENT
        </text>
      </g>
      <MoneyFlow t={t} from={[1400, 500]} to={[560, 520]} n={14} color={GOLD} lift={180} k={kk(t, 6, 20)} />
      <Pill x={960} y={150} text="A SHARE OF THE MONEY" color={GOLD} k={kk(t, 10, 22)} size={36} dark />
    </svg>
  </AbsoluteFill>
);

/** the most controversial chip: a slow push into one chip under red light */
const Ominous: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a0a0c 0%, #020102 70%)'}}>
    <svg width={1920} height={1080}>
      <Motes t={t} n={40} color="#ff8a7a" opacity={0.3} />
      <Smoke t={t} x={960} y={1000} n={6} color="#5a2a2a" opacity={0.3} drift={1} scale={2} />
      <g transform={`translate(960 560) scale(${0.9 + 0.3 * easeInOut(t / d)}) translate(-960 -560)`}>
        <HeroChip t={t} x={960} y={520} s={0.8} color={RED} />
      </g>
    </svg>
  </AbsoluteFill>
);

export const trumpShots = (): Shot[] => {
  const p7 = fAt('p7');
  const p12 = fAt('p12');
  return [
    {at: fAt('p1') - 32, tr: 'dip', amb: 'press', hits: [[0, 'whoosh'], [20, 'slam']], render: (t, d) => <TrumpLectern t={t} d={d} />},
    {at: fAt('p2'), tr: 'whip', amb: 'ocean', hits: [[24, 'stamp'], [32, 'stamp'], [40, 'stamp']], render: (t, d) => <TariffShip t={t} d={d} />},
    {at: fAt('p2', 'added'), tr: 'cut', amb: 'office', hits: [[26, 'stamp']], render: (t, d) => <Blacklist t={t} d={d} />},
    {at: fAt('p3'), tr: 'dip', amb: 'footsteps', render: (t, d) => <Colonnade t={t} d={d} />},
    {at: fAt('p3', 'build'), tr: 'whip', amb: 'construction', render: (t, d) => <BuildSite t={t} d={d} fast />},
    {at: fAt('p4'), tr: 'whip', amb: 'press', hits: [[fAt('p4', 'five') - fAt('p4'), 'impact']], render: (t, d) => <Stargate t={t} d={d} five={fAt('p4', 'dollars') - fAt('p4')} />},
    {at: fAt('p5'), tr: 'whipL', amb: 'office', render: (t, d) => <ActionPlan t={t} d={d} />},
    {at: fAt('p5', 'american'), tr: 'zoom', amb: 'map', render: (t, d) => <ExportAllies t={t} d={d} />},
    {at: fAt('p6') - 4, tr: 'flash', amb: 'tension', hits: [[0, 'thunder'], [14, 'slam']], render: (t, d) => <TradeWar t={t} d={d} />},
    {at: p7, tr: 'cut', amb: 'tension', hits: [[4, 'riser'], [fAt('p7', 'before') - p7, 'whoosh']], render: (t, d) => <Push t={t} d={d}><TariffSpike t={t} d={d} back={fAt('p7', 'before') - p7} /></Push>},
    {at: fAt('p8'), tr: 'whip', amb: 'industrial', hits: [[18, 'lock'], [30, 'lock'], [42, 'lock']], render: (t, d) => <RareLock t={t} d={d} />},
    {at: fAt('p9'), tr: 'dip', amb: 'press', render: (t, d) => <TrumpXi t={t} d={d} />},
    {at: fAt('p9', 'agreed'), tr: 'zoom', amb: 'clock', render: (t, d) => <Truce t={t} d={d} />},
    {at: fAt('p10'), tr: 'whip', amb: 'jets', hits: [[0, 'jet']], render: (t, d) => <BeijingVisit t={t} d={d} />},
    {at: fAt('p11'), tr: 'dip', amb: 'wind', render: (t, d) => <TwoPaths t={t} d={d} />},
    {at: p12, tr: 'whipL', amb: 'map', hits: [[16, 'stamp']], render: (t, d) => <Push t={t} d={d}><Diffusion t={t} d={d} stamp={14} fadeAt={fAt('p12', 'world') - p12} /></Push>},
    {at: fAt('p13'), tr: 'whip', amb: 'room', hits: [[30, 'lever']], render: (t, d) => <Shift t={t} d={d} />},
    {at: fAt('p13', 'share'), tr: 'cut', amb: 'room', hits: [[6, 'coins']], render: (t, d) => <Share t={t} d={d} />},
    {at: fAt('p14'), tr: 'dip', amb: 'tension', hits: [[0, 'heartbeat'], [30, 'heartbeat'], [60, 'riser']], render: (t, d) => <Ominous t={t} d={d} />},
  ];
};

