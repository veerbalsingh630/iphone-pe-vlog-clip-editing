/**
 * CHAPTER 3 — Donald Trump and AI Politics (3:05 – 4:13). Inauguration (Jan 2025); revoking EO 14110;
 * Stargate; the AI Action Plan (July 2025); the Intel stake; Musk (campaign, DOGE, June 2025 split) and
 * Huang at the White House; Nvidia's US build-out pledge.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {ChapterTag, Glow, Motes} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, noise, prog, rng} from '../../ww3doc/lib/math';
import {EXPR, reachTo} from '../../stickdoc/rig';
import {AP, JENSEN, MUSK, P, STAFF, TRUMP} from '../cast';
import {DataHall} from '../components/Chips';
import {BLUE, Counter, Doc, FONT, GOLD, NV, Pie, Pill, PressFlashes, RED, RedTape} from '../components/Kit';
import {BigDesk, CapitolDome, Lectern, RallyStage, USFlag, WhiteHouseFront} from '../components/Sets';
import {fAt} from '../lib/time';
import {Lead, kk} from './common';

/** inauguration: the Capitol, flags, a crowd */
export const Inauguration: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, y: 60}, {z: 1.0, y: 0}), t, 0.3, 0, 61);
  const r = rng(5);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#9cc4e4" />
        <rect x={-400} y={500} width={2720} height={500} fill="#cfe2f0" opacity={0.6} />
      </SvgLayer>
      <SvgLayer depth={0.8}>
        <CapitolDome t={t} x={960} y={800} s={0.95} />
        {[260, 520, 1400, 1660].map((x, i) => (
          <USFlag key={x} t={t + i * 20} x={x} y={300} w={140} pole={440} />
        ))}
        <rect x={-400} y={800} width={2720} height={600} fill="#7a8a7a" />
      </SvgLayer>
      <SvgLayer depth={1.2}>
        {Array.from({length: 46}).map((_, i) => {
          const x = -200 + (i % 23) * 105 + r() * 30;
          const y = 1010 + Math.floor(i / 23) * 70 + r() * 20;
          return (
            <g key={i}>
              <circle cx={x} cy={y - 50} r={40} fill="#14161c" />
              <rect x={x - 48} y={y - 14} width={96} height={140} rx={28} fill="#14161c" />
              {i % 5 === 0 ? (
                <g transform={`translate(${x + 30} ${y - 140 - Math.abs(Math.sin(t * 0.15 + i)) * 20})`}>
                  <rect width={60} height={36} fill="#c8262a" />
                  <rect y={12} width={60} height={8} fill="#f6f4ee" />
                  <rect width={24} height={20} fill="#2a3a7a" />
                </g>
              ) : null}
            </g>
          );
        })}
      </SvgLayer>
      <ChapterTag num={3} title="Trump & AI Politics" t={t} d={Math.min(d, 140)} />
    </Stage>
  );
};

/** he moves fast: striding down a colonnade, aides hurrying behind */
export const Colonnade: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 0}, {z: 1.0, x: 260}), t, 0.6, 0, 63);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={3200} height={1700} fill="#cfe2c4" />
        <rect x={-400} y={-300} width={3200} height={240} fill="#f4f2ec" />
        {Array.from({length: 16}).map((_, i) => (
          <rect key={i} x={-300 + i * 200} y={-60} width={50} height={860} fill="#f4f2ec" stroke={INK} strokeWidth={5} />
        ))}
        <rect x={-400} y={800} width={3200} height={600} fill="#b8b0a0" />
      </SvgLayer>
      <SvgLayer depth={1}>
        {[0, 1, 2].map((i) => (
          <Lead key={i} id={`aide${i}`} pose={AP.walk(t, 0.024, i * 3, 0.5)} outfit={STAFF[i]} x={420 - i * 190 + t * 5} y={1030 - (i % 2) * 20} s={440} t={t} />
        ))}
        <Lead id="tw" pose={(() => { const p = AP.walk(t, 0.022, 9, 0.6); EXPR.focus(p.face, 0.4); return p; })()} outfit={TRUMP} x={720 + t * 5} y={1040} s={480} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** seated at the desk, signing */
export const Signing: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0}, {z: 1.08, y: 20});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#e8dcc0" />
        <rect x={360} y={80} width={420} height={560} fill="#f6f2e8" stroke={INK} strokeWidth={6} />
        <rect x={1140} y={80} width={420} height={560} fill="#f6f2e8" stroke={INK} strokeWidth={6} />
        <path d="M 360 80 L 780 80 L 780 640 M 1140 80 L 1560 80" stroke="#d8b04a" strokeWidth={10} fill="none" />
        <USFlag t={t} x={160} y={160} w={180} pole={600} />
        <rect x={1700} y={160} width={8} height={600} fill="#8a8a92" />
        <rect x={1708} y={160} width={150} height={100} fill="#1a2a5a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="sg" pose={AP.sign(t, 2)} outfit={TRUMP} x={960} y={900} s={560} t={t} />
        <BigDesk x={960} y={820} s={1.05} />
        <rect x={860} y={770} width={200} height={14} fill="#f6f2e8" />
        <PressFlashes t={t} n={6} y0={300} y1={700} seed={7} />
      </SvgLayer>
    </Stage>
  );
};

/** Executive Order 14110 is stamped revoked */
export const Revoked: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#20160e', transform: `scale(${1.08 - 0.08 * easeOut(t / d)})`}}>
    <svg width={1920} height={1080}>
      <rect width={1920} height={1080} fill="#3a2414" />
      <Doc x={640} y={90} w={640} h={900} t={t} title="EXECUTIVE ORDER 14110" sub="SAFE, SECURE AND TRUSTWORTHY AI · 2023" lines={12} stamp="REVOKED" stampAt={10} seal />
    </svg>
  </AbsoluteFill>
);

/** Stargate: at a lectern, business leaders behind; the screen counts to $500B */
export const Stargate: React.FC<{t: number; d: number; five: number}> = ({t, d, five}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.12, y: 30}), t, 0.3, 0, 65);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0e1428" />
        <rect x={260} y={60} width={1400} height={560} rx={10} fill="#050a14" stroke="#2a3a5a" strokeWidth={8} />
        <svg x={260} y={60} width={1400} height={560} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <DataHall t={t} color={BLUE} rows={8} fill={0.8} />
        </svg>
        <rect x={260} y={60} width={1400} height={560} rx={10} fill="#000" opacity={0.35} />
        <Counter t={t} from={0} to={500} a={10} b={five} x={960} y={330} size={150} prefix="$" suffix="B" color="#fff" glow={GOLD} />
        <text x={960} y={400} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={10} fill={GOLD} opacity={kk(t, 20, 34)}>
          UP TO · PRIVATE INVESTMENT
        </text>
      </SvgLayer>
      <SvgLayer depth={1}>
        {[560, 1360, 1560].map((x, i) => (
          <Lead key={x} id={`sgb${i}`} pose={AP.stand(t, i * 3, i ? -0.3 : 0.3)} outfit={STAFF[i + 1]} x={x} y={900} s={360} t={t} facing={i ? -1 : 1} tint="#0e1428" amount={0.35} />
        ))}
        <Lead id="sgT" pose={AP.lectern(t, 7, 0.5 + 0.5 * Math.sin(t * 0.04))} outfit={TRUMP} x={960} y={1150} s={600} t={t} rim={GOLD} />
        <Lectern x={960} y={1130} s={0.85} />
        <PressFlashes t={t} n={8} y0={760} y1={1000} seed={3} />
      </SvgLayer>
    </Stage>
  );
};

/** a huge data-centre construction site in open country, cranes swinging */
export const BuildSite: React.FC<{t: number; d: number; fast?: boolean}> = ({t, d, fast}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: -60}, {z: 1.1, x: 60}), t, 0.3, 0, 67);
  const grow = fast ? easeInOut(prog(t, 0, d)) : 0.4 + 0.3 * (t / d);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1100} fill={fast ? '#f0c89a' : '#9ccaea'} />
        <circle cx={1500} cy={220} r={90} fill="#fff4d0" opacity={0.9} />
      </SvgLayer>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={680} width={2720} height={800} fill="#c8a878" />
        {Array.from({length: 5}).map((_, i) => {
          const h = 260 * clamp(grow * 5 - i * 0.6);
          return (
            <g key={i}>
              <rect x={120 + i * 340} y={680 - h} width={300} height={h} fill="#d8dce2" stroke={INK} strokeWidth={5} />
              {h > 60 ? <rect x={130 + i * 340} y={690 - h} width={280} height={20} fill="#8a96a6" /> : null}
              {h > 120 ? <rect x={140 + i * 340} y={640 - h * 0.4} width={260} height={14} fill={BLUE} opacity={0.6} /> : null}
            </g>
          );
        })}
        {[400, 1200].map((cx, i) => {
          const sw = Math.sin(t * 0.03 + i * 2) * 14;
          return (
            <g key={cx} transform={`translate(${cx} 680)`}>
              <rect x={-10} y={-560} width={20} height={560} fill="#e8b84a" stroke={INK} strokeWidth={4} />
              <g transform={`translate(0 -560) rotate(${sw})`}>
                <rect x={-120} y={-12} width={520} height={20} fill="#e8b84a" stroke={INK} strokeWidth={4} />
                <line x1={320} y1={8} x2={320} y2={200} stroke="#3a3a40" strokeWidth={4} />
                <rect x={290} y={200} width={60} height={40} fill="#8a96a6" stroke={INK} strokeWidth={3} />
              </g>
            </g>
          );
        })}
      </SvgLayer>
      <SvgLayer depth={1.2}>
        {Array.from({length: 3}).map((_, i) => (
          <g key={i} transform={`translate(${((t * 2.4 + i * 700) % 2400) - 300} 900)`}>
            <rect x={-120} y={-80} width={180} height={80} fill="#e8b84a" stroke={INK} strokeWidth={5} />
            <rect x={60} y={-60} width={70} height={60} fill="#3a3a40" stroke={INK} strokeWidth={4} />
            <circle cx={-80} cy={4} r={22} fill="#1a1a1e" />
            <circle cx={90} cy={4} r={22} fill="#1a1a1e" />
          </g>
        ))}
        <Motes t={t} n={30} color="#e8d0a0" opacity={0.4} />
      </SvgLayer>
    </Stage>
  );
};

/** the action plan document unfolds into three pillars */
export const ActionPlan: React.FC<{t: number; d: number}> = ({t, d}) => {
  const open = easeOut(prog(t, 6, 30));
  return (
    <AbsoluteFill style={{background: '#0a1022', transform: `scale(${1 + 0.06 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <Glow x={960} y={540} r={700} color={GOLD} opacity={0.1} />
        <g transform={`translate(1300 540) scale(${0.6 + 0.4 * open}) translate(-1300 -540)`}>
          <Doc x={960} y={100} w={680} h={860} t={t} title="AMERICA'S AI ACTION PLAN" sub="JULY 2025" lines={12} write={kk(t, 14, 60)} seal />
        </g>
        {['BUILD', 'DEREGULATE', 'EXPORT'].map((w, i) => (
          <Pill key={w} x={480} y={300 + i * 170} text={w} color={GOLD} k={kk(t, 40 + i * 12, 54 + i * 12)} size={40} dark />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** "cut regulation": scissors snip red tape */
export const CutTape: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#0e1220'}}>
    <svg width={1920} height={1080}>
      <Doc x={760} y={120} w={400} h={520} t={t} title="RULES" lines={8} rot={-4} />
      <RedTape t={t} x={360} y={360} w={1200} k={prog(t, 8, d - 4)} />
    </svg>
  </AbsoluteFill>
);

/** "export American AI to allies": arcs from the US to partner countries */
export const ExportAllies: React.FC<{t: number; d: number}> = ({t, d}) => {
  const us: [number, number] = [-98, 39];
  const allies: [number, number][] = [
    [-2, 52],
    [10, 51],
    [2.5, 47],
    [12.5, 42.5],
    [19, 52],
    [54, 24],
    [45, 24],
    [35, 31.5],
  ];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[-30, 35]} zoom={1.6} regions={[{name: 'United States of America', color: GOLD, a: 0.8}]} arcs={allies.map((a, i) => ({from: us, to: a, p: easeOut(prog(t, 4 + i * 5, 34 + i * 5)), color: GOLD, width: 4, lift: 0.1}))} markers={allies.map((a, i) => ({lon: a[0], lat: a[1], color: BLUE, r: 7, at: 30 + i * 5}))} cityLights={0.5} borders={0.6} detail="110m" />
    </AbsoluteFill>
  );
};

/** the Intel stake: a fab beside the Capitol; a 10% slice fills */
export const IntelStake: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.08}, {z: 1.0});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#0c1426" />
        <rect x={-400} y={800} width={2720} height={600} fill="#1a2030" />
        {/* fab building */}
        <rect x={160} y={420} width={760} height={380} fill="#c8ccd4" stroke={INK} strokeWidth={6} />
        <rect x={140} y={400} width={800} height={30} fill="#a8acb4" stroke={INK} strokeWidth={6} />
        {Array.from({length: 6}).map((_, i) => (
          <g key={i}>
            <rect x={200 + i * 120} y={470} width={80} height={40} fill="#4a6a9a" />
            <rect x={200 + i * 120} y={560} width={80} height={40} fill="#4a6a9a" />
          </g>
        ))}
        {[260, 400, 760].map((x, i) => (
          <g key={x}>
            <rect x={x} y={260} width={50} height={140} fill="#9aa2ac" stroke={INK} strokeWidth={5} />
            <circle cx={x + 25} cy={220 - ((t * 0.8 + i * 20) % 60)} r={24 + ((t * 0.8 + i * 20) % 60) * 0.5} fill="#dfe6ee" opacity={0.4 * (1 - ((t * 0.8 + i * 20) % 60) / 60)} />
          </g>
        ))}
        <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={12} fill="#3a4250">
          CHIP FAB
        </text>
        <Pie cx={1420} cy={460} r={250} share={0.1 * easeOut(prog(t, 20, 70))} color={BLUE} base="#2a3442" />
        <Counter t={t} from={0} to={10} a={20} b={70} x={1420} y={830} size={110} suffix="%" color="#fff" glow={BLUE} />
        <text x={1420} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={6} fill={BLUE} opacity={kk(t, 60, 74)}>
          ROUGHLY · U.S. GOVERNMENT STAKE
        </text>
        <g transform="translate(1420 460) scale(0.18) translate(-960 -760)">
          <CapitolDome t={t} lit={1} />
        </g>
      </SvgLayer>
    </Stage>
  );
};

/** dusk: the two other leads walk up toward the White House */
export const ToWhiteHouse: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.05, y: 20}, {z: 1.15, y: -20});
  const pj = AP.walk(t, 0.012, 1, 0.5);
  const pm = AP.walk(t, 0.012, 4, 0.5);
  pj.face.back = true;
  pm.face.back = true;
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.8}>
        <WhiteHouseFront t={t} mood="dusk" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <path d="M 860 1100 L 930 760 L 990 760 L 1060 1100 Z" fill="#d8d0c0" opacity={0.5} />
        <Lead id="wj" pose={pj} outfit={JENSEN} x={860} y={1080 - t * 0.9} s={440 - t * 0.6} t={t} />
        <Lead id="wm" pose={pm} outfit={MUSK} x={1080} y={1090 - t * 0.9} s={460 - t * 0.6} t={t} />
      </SvgLayer>
    </Stage>
  );
};

/** campaign rally: Musk joins Trump on stage */
export const Rally: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1, y: 20}), t, 0.4, 0, 69);
  const pt = AP.speak(t, 3, 0.3, true);
  const pm = AP.stand(t, 6, -0.3);
  const jump = Math.max(0, Math.sin(t * 0.18)) * 0.06;
  pm.root = [0, jump];
  reachTo(pm, [0.12, 1.05], 1, 'R');
  reachTo(pm, [-0.05, 1.02], 1, 'L');
  EXPR.smile(pm.face, 0.8);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <RallyStage t={t}>
          <Lead id="rT" pose={pt} outfit={TRUMP} x={760} y={730} s={420} t={t} rim={GOLD} />
          <Lead id="rM" pose={pm} outfit={MUSK} x={1180} y={730} s={430} t={t} facing={-1} />
        </RallyStage>
        <Pill x={960} y={80} text="2024 CAMPAIGN" color={GOLD} k={kk(t, 6, 18)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** DOGE: budget lines get cut at a desk piled with paper */
export const Doge: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.0}, {z: 1.1}), t, 0.3, 0, 71);
  const p = P.typing(t, 4, 0.5, 1.4);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={1}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#1a1e26" />
        <rect x={980} y={120} width={760} height={560} rx={12} fill="#0c1018" stroke="#3a4250" strokeWidth={8} />
        {Array.from({length: 8}).map((_, i) => {
          const full = 560 - i * 30;
          const cut = clamp(prog(t, 10 + i * 6, 30 + i * 6)) * (0.3 + 0.4 * ((i * 37) % 10) / 10);
          return (
            <g key={i}>
              <rect x={1020} y={160 + i * 62} width={full * (1 - cut)} height={36} rx={6} fill={GOLD} opacity={0.85} />
              <rect x={1020 + full * (1 - cut)} y={160 + i * 62} width={full * cut} height={36} rx={6} fill={RED} opacity={0.4 * (1 - prog(t, 40 + i * 6, 60 + i * 6))} />
            </g>
          );
        })}
        <rect x={300} y={780} width={1300} height={40} fill="#3a3024" stroke={INK} strokeWidth={5} />
        {[0, 1].map((sd) =>
          Array.from({length: 8}).map((_, i) => <rect key={`${sd}${i}`} x={sd ? 1340 : 340} y={760 - i * 22} width={180} height={20} fill={i % 2 ? '#f2ead8' : '#e0d8c4'} stroke={INK} strokeWidth={3} />),
        )}
        <Lead id="doge" pose={p} outfit={MUSK} x={820} y={1080} s={560} t={t} />
        <Pill x={1360} y={80} text="DOGE · 2025" color={GOLD} k={kk(t, 6, 18)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

/** the public split: a cracked split screen, posts flying across */
export const Split: React.FC<{t: number; d: number}> = ({t, d}) => {
  const crack = easeOut(prog(t, 10, 26));
  const pt = AP.stand(t, 2, 0.5, [0.6, 0.1]);
  const pm = AP.stand(t, 5, 0.5, [0.6, 0.1]);
  EXPR.focus(pt.face, 0.8);
  EXPR.focus(pm.face, 0.8);
  reachTo(pt, [0.2, 0.62], 1, 'R');
  reachTo(pm, [0.2, 0.62], 1, 'R');
  const jag = 'M 960 0 L 930 180 L 990 360 L 920 540 L 1000 720 L 940 900 L 970 1080';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <rect x={0} y={0} width={960} height={1080} fill="#2a1a10" />
        <rect x={960} y={0} width={960} height={1080} fill="#0a1424" />
        <Glow x={480} y={500} r={500} color={GOLD} opacity={0.15} />
        <Glow x={1440} y={500} r={500} color={BLUE} opacity={0.15} />
        <Lead id="spT" pose={pt} outfit={TRUMP} x={520} y={1180} s={820} t={t} />
        <Lead id="spM" pose={pm} outfit={MUSK} x={1400} y={1180} s={820} t={t} facing={-1} />
        {Array.from({length: 6}).map((_, i) => {
          const u = (t * 0.025 + i / 6) % 1;
          const dir = i % 2 ? 1 : -1;
          const x = 960 - dir * 420 + dir * u * 840;
          return (
            <g key={i} transform={`translate(${x} ${300 + (i % 3) * 120 - Math.sin(u * Math.PI) * 60})`} opacity={Math.sin(u * Math.PI)}>
              <rect x={-70} y={-40} width={140} height={80} rx={10} fill="#f2f4f8" stroke={INK} strokeWidth={4} />
              <rect x={-54} y={-22} width={80} height={10} fill="#8a96a6" />
              <rect x={-54} y={-2} width={100} height={10} fill="#8a96a6" />
              <circle cx={44} cy={-20} r={12} fill={RED} />
            </g>
          );
        })}
        <path d={jag} stroke="#fff" strokeWidth={10 * crack} fill="none" opacity={crack} />
        <path d={jag} stroke={RED} strokeWidth={30 * crack} fill="none" opacity={0.3 * crack} />
        <g opacity={kk(t, 20, 32)}>
          <Pill x={960} y={980} text="JUNE 2025 · PUBLIC FEUD" color={RED} k={1} size={32} dark />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** back and forth: the two on a see-saw */
export const SeeSaw: React.FC<{t: number; d: number}> = ({t, d}) => {
  const ang = Math.sin(t * 0.07) * 14;
  const a = (ang * Math.PI) / 180;
  const L = 560;
  const lx = 960 - Math.cos(a) * L;
  const ly = 720 - Math.sin(a) * L;
  const rx = 960 + Math.cos(a) * L;
  const ry = 720 + Math.sin(a) * L;
  const pt = AP.stand(t, 2, 0.5, [0.5, 0]);
  const pm = AP.stand(t, 5, 0.5, [0.5, 0]);
  if (ang > 4) EXPR.smile(pm.face, 0.6);
  if (ang < -4) EXPR.smile(pt.face, 0.6);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#1a2440, #0a0e1a)', transform: `scale(${1.04 - 0.04 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        <path d="M 900 900 L 960 720 L 1020 900 Z" fill="#8a96a6" stroke={INK} strokeWidth={6} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#c8a24a" strokeWidth={26} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
        <Lead id="ssT" pose={pt} outfit={TRUMP} x={960 - Math.cos(a) * (L - 70)} y={720 - Math.sin(a) * (L - 70) - 12} s={380} t={t} />
        <Lead id="ssM" pose={pm} outfit={MUSK} x={960 + Math.cos(a) * (L - 70)} y={720 + Math.sin(a) * (L - 70) - 12} s={390} t={t} facing={-1} />
        <rect x={-10} y={900} width={1940} height={200} fill="#0a0c12" />
      </svg>
    </AbsoluteFill>
  );
};

/** Huang at a White House event: handshake under chandeliers */
export const Handshake: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.05}, {z: 1.15, y: 20}), t, 0.3, 0, 73);
  const shake = Math.sin(t * 0.45) * 0.02;
  const pj = AP.stand(t, 1, 0.5, [0.5, 0]);
  const pt = AP.stand(t, 4, 0.5, [0.5, 0]);
  reachTo(pj, [0.36, 0.5 + shake], 1, 'R');
  reachTo(pt, [0.36, 0.5 - shake], 1, 'R');
  EXPR.smile(pj.face, 0.8);
  EXPR.smile(pt.face, 0.7);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.7}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#efe6d2" />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={-200 + i * 360} y={60} width={200} height={560} rx={6} fill="#d8c8a0" stroke="#b8a070" strokeWidth={4} />
        ))}
        {[460, 1460].map((x) => (
          <g key={x}>
            <line x1={x} y1={-300} x2={x} y2={60} stroke="#b8904a" strokeWidth={4} />
            <circle cx={x} cy={90} r={50} fill="#ffe8a0" opacity={0.7} />
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={x - 60 + i * 20} cy={110 + (i % 2) * 10} r={7} fill="#fff6d8" />
            ))}
          </g>
        ))}
        <USFlag t={t} x={180} y={200} w={160} pole={600} />
        <rect x={-400} y={820} width={2720} height={600} fill="#8a2a2a" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <Lead id="hsJ" pose={pj} outfit={JENSEN} x={760} y={1040} s={560} t={t} />
        <Lead id="hsT" pose={pt} outfit={TRUMP} x={1160} y={1040} s={580} t={t} facing={-1} />
        <PressFlashes t={t} n={10} y0={500} y1={900} seed={9} />
      </SvgLayer>
    </Stage>
  );
};

/** "AI supercomputers in the United States": a factory line assembling racks under a US flag */
export const USFactory: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.0, x: -80}, {z: 1.1, x: 80});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#d4d8de" />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-300 + i * 260} y={-300} width={180} height={500} fill="#ffffff" opacity={0.5} />
        ))}
        <USFlag t={t} x={760} y={60} w={420} pole={0} />
        <rect x={-400} y={780} width={2720} height={700} fill="#8a9298" />
        <rect x={-400} y={740} width={2720} height={50} fill="#4a5258" stroke={INK} strokeWidth={5} />
      </SvgLayer>
      <SvgLayer depth={1}>
        {Array.from({length: 7}).map((_, i) => {
          const x = ((i * 340 + t * 3) % 2380) - 300;
          return (
            <g key={i} transform={`translate(${x} 740)`}>
              <rect x={-90} y={-420} width={180} height={420} rx={8} fill="#1a1e24" stroke={INK} strokeWidth={6} />
              {Array.from({length: 12}).map((_, j) => (
                <rect key={j} x={-74} y={-400 + j * 33} width={148} height={14} fill={NV} opacity={0.4 + 0.5 * (noise(t * 0.2 + i * 3 + j, 2) > 0 ? 1 : 0.2)} />
              ))}
            </g>
          );
        })}
        {[300, 1600].map((x, i) => {
          const p = AP.stand(t, i * 3, i ? -0.5 : 0.5);
          reachTo(p, [0.32, 0.6 + 0.04 * Math.sin(t * 0.3 + i)], 1, 'R');
          return <Lead key={x} id={`fw${i}`} pose={p} outfit={{body: '#3a6fa8', bodyShade: '#2c5888', sleeve: true, pockets: true, shoes: '#2b2222', hat: {kind: 'helmet', color: '#f2f4f6', strap: '#2a2a30'}}} x={x} y={1060} s={500} t={t} facing={i ? -1 : 1} />;
        })}
        <Pill x={960} y={1000} text="BUILT IN THE U.S." color={NV} k={kk(t, 10, 22)} size={32} dark />
      </SvgLayer>
    </Stage>
  );
};

export const ch3Shots = (): Shot[] => [
  {at: fAt('t1') - 12, tr: 'dip', amb: 'crowd', hits: [[0, 'whoosh'], [20, 'cheer']], render: (t, d) => <Inauguration t={t} d={d} />},
  {at: fAt('t1', 'he'), tr: 'whip', amb: 'footsteps', render: (t, d) => <Colonnade t={t} d={d} />},
  {at: fAt('t2'), tr: 'cut', amb: 'press', hits: [[6, 'pen']], render: (t, d) => <Signing t={t} d={d} />},
  {at: fAt('t2', 'revoked'), tr: 'flash', amb: 'room', hits: [[10, 'stamp']], render: (t, d) => <Revoked t={t} d={d} />},
  {at: fAt('t3'), tr: 'whip', amb: 'press', hits: [[fAt('t3', 'five') - fAt('t3'), 'impact']], render: (t, d) => <Stargate t={t} d={d} five={fAt('t3', 'dollars') - fAt('t3')} />},
  {at: fAt('t3', 'for'), tr: 'whipL', amb: 'construction', render: (t, d) => <BuildSite t={t} d={d} />},
  {at: fAt('t4'), tr: 'dip', amb: 'room', hits: [[6, 'paper']], render: (t, d) => <ActionPlan t={t} d={d} />},
  {at: fAt('t4', 'build'), tr: 'whip', amb: 'construction', render: (t, d) => <BuildSite t={t} d={d} fast />},
  {at: fAt('t4', 'cut'), tr: 'cut', amb: 'room', hits: [[10, 'snip']], render: (t, d) => <CutTape t={t} d={d} />},
  {at: fAt('t4', 'and'), tr: 'zoom', amb: 'map', hits: [[4, 'whoosh']], render: (t, d) => <ExportAllies t={t} d={d} />},
  {at: fAt('t5'), tr: 'whip', amb: 'industrial', hits: [[70, 'impact']], render: (t, d) => <IntelStake t={t} d={d} />},
  {at: fAt('t6'), tr: 'dip', amb: 'night', render: (t, d) => <ToWhiteHouse t={t} d={d} />},
  {at: fAt('t7'), tr: 'flash', amb: 'crowd', hits: [[0, 'cheer']], render: (t, d) => <Rally t={t} d={d} />},
  {at: fAt('t7', 'briefly'), tr: 'whip', amb: 'office', hits: [[10, 'snip'], [30, 'snip']], render: (t, d) => <Doge t={t} d={d} />},
  {at: fAt('t7', 'before'), tr: 'glitch', amb: 'tension', hits: [[12, 'crack']], render: (t, d) => <Split t={t} d={d} />},
  {at: fAt('t8'), tr: 'whipL', amb: 'tension', render: (t, d) => <SeeSaw t={t} d={d} />},
  {at: fAt('t9'), tr: 'whip', amb: 'press', render: (t, d) => <Handshake t={t} d={d} />},
  {at: fAt('t9', 'as'), tr: 'cut', amb: 'factory', render: (t, d) => <USFactory t={t} d={d} />},
];

