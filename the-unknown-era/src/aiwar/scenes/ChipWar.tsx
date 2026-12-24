/**
 * CHAPTER 5 — The Chip War (5:16 – 6:57). The hardest manufacturing job on Earth; American designs and
 * design software; ASML's EUV machines; TSMC in Taiwan; the strait; Beijing's claim; a fragile point in the
 * global economy; U.S. export controls (Oct 2022) and their stated aim; Dutch and Japanese limits; China's
 * money and rare-earth leverage; TSMC Arizona (+$100B, Dec 2026); still made overwhelmingly in Taiwan.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Motes} from '../../ww3doc/components/FX';
import {Stars} from '../../ww3doc/components/Globe';
import {Jet, Radar} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap, useProjection} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, prog} from '../../ww3doc/lib/math';
import {Wall} from '../../aidoc/scenes/China';
import {Crate, FabLine, GpuDie} from '../../aidoc/components/Chips';
import {BLUE, Counter, FONT, GOLD, MoneyFlow, NV, Pie, Pill, RED} from '../../aidoc/components/Kit';
import {fAt} from '../lib/time';
import {CN_RED, Desert, EUVMachine, FabBuilding, OrePile, RobotArm, TW_GOLD, US_BLUE} from '../components/World';
import {AP, CLEANROOM, ENGINEER, Lead_, P, kk} from './shared';

const TW: [number, number] = [121, 23.7];

/** a cleanroom: suited workers, robot arms, yellow light */
const Cleanroom: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = handheld(camMove(t / d, {z: 1.15, x: -80}, {z: 1.0, x: 60}), t, 0.3, 0, 61);
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.6}>
        <FabLine t={t} />
      </SvgLayer>
      <SvgLayer depth={0.9}>
        <RobotArm t={t} x={300} y={760} s={1} a={0.5 + 0.5 * Math.sin(t * 0.1)} />
        <RobotArm t={t} x={1640} y={760} s={1} a={0.5 + 0.5 * Math.sin(t * 0.1 + 1.5)} seed={3} />
      </SvgLayer>
      <SvgLayer depth={1.1}>
        <Lead_ id="cr1" pose={AP.walk(t, 0.016, 1, 0.5)} outfit={CLEANROOM} x={500 + t * 2} y={1030} s={430} t={t} />
        <Lead_ id="cr2" pose={AP.stand(t, 4, 0.5, [-0.4, 0.3])} outfit={CLEANROOM} x={1300} y={1050} s={460} t={t} facing={-1} />
      </SvgLayer>
    </Stage>
  );
};

/** American chip designs on a design-software screen */
const DesignTools: React.FC<{t: number; d: number; sw: number}> = ({t, d, sw}) => {
  const k = easeOut(prog(t, 0, d * 0.7));
  return (
    <AbsoluteFill style={{background: '#06090e'}}>
      <svg width={1920} height={1080}>
        <rect x={360} y={120} width={1200} height={700} rx={20} fill="#0c121c" stroke="#3a4a5a" strokeWidth={8} />
        <rect x={380} y={140} width={1160} height={44} fill="#1a2230" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={410 + i * 30} cy={162} r={9} fill={['#ff5a5a', '#ffcf5a', '#5aff9a'][i]} />
        ))}
        <g transform="translate(960 500)">
          {Array.from({length: 26}).map((_, i) => {
            const u = clamp(k * 1.6 - i * 0.03);
            const y = -260 + i * 20;
            return <line key={i} x1={-500} y1={y} x2={-500 + 1000 * u} y2={y} stroke={i % 5 === 0 ? GOLD : i % 3 === 0 ? '#ff8ad0' : '#46b8ff'} strokeWidth={i % 5 === 0 ? 6 : 3} opacity={0.75} />;
          })}
          {Array.from({length: 30}).map((_, i) => {
            const u = clamp(k * 1.8 - 0.4 - i * 0.02);
            const x = -480 + i * 33;
            return <line key={`v${i}`} x1={x} y1={-260} x2={x} y2={-260 + 520 * u} stroke="#46e2ff" strokeWidth={2} opacity={0.35} />;
          })}
        </g>
        {['NVIDIA', 'AMD', 'APPLE'].map((n, i) => (
          <Pill key={n} x={620 + i * 340} y={900} text={n} color={US_BLUE} k={kk(t, 10 + i * 10, 22 + i * 10)} size={36} dark />
        ))}
        <Pill x={960} y={1000} text="DESIGN SOFTWARE · LARGELY AMERICAN" color={GOLD} k={kk(t, sw, sw + 12)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** ASML's EUV machine, cut away; then the price */
const EUV: React.FC<{t: number; d: number; price: number}> = ({t, d, price}) => {
  const cam = handheld(camMove(t / d, {z: 1.0, x: 0}, {z: 1.15, x: 40, y: 20}), t, 0.25, 0, 63);
  return (
    <Stage cam={cam} background="#070a10">
      <SvgLayer depth={0.6}>
        <Motes t={t} n={40} color="#c890ff" opacity={0.25} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <EUVMachine t={t} x={960} y={600} s={1.0} cut={kk(t, 4, 24)} />
        <Pill x={960} y={110} text="EUV LITHOGRAPHY · ASML · NETHERLANDS" color="#ff9a3a" k={kk(t, 10, 24)} size={30} dark />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={kk(t, price, price + 12)}>
          <rect x={1260} y={810} width={560} height={130} rx={20} fill="rgba(8,10,16,0.92)" stroke={GOLD} strokeWidth={5} />
          <text x={1540} y={850} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={GOLD} letterSpacing={4}>
            EACH MACHINE
          </text>
          <Counter t={t} from={0} to={100} a={price} b={price + 30} x={1540} y={920} size={64} prefix="$" suffix="M+" anchor="middle" glow={GOLD} />
        </g>
      </svg>
    </Stage>
  );
};

/** Taiwan's advanced fabs light up; most cutting-edge chips come from here */
const TaiwanFabs: React.FC<{t: number; d: number; share: number}> = ({t, d, share}) => {
  const fabs: [number, number][] = [
    [121.0, 24.78],
    [120.62, 24.21],
    [120.27, 23.1],
  ];
  const pk = kk(t, share, share + 20);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[120.3 + 0.6 * pk, 23.8]} zoom={34 - 6 * easeInOut(t / d)} regions={[{name: 'Taiwan', color: TW_GOLD, a: 0.35}]} markers={fabs.map(([lon, lat], i) => ({lon, lat, color: TW_GOLD, r: 12, at: 8 + i * 10, ring: true}))} cityLights={0.7} borders={0.6} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={1300} y={240} text="TSMC" color={TW_GOLD} k={kk(t, 16, 30)} size={44} dark />
        <g opacity={pk} transform={`translate(1500 620) scale(${0.8 + 0.2 * pk})`}>
          <circle r={230} fill="rgba(6,10,18,0.9)" />
          <Pie cx={0} cy={0} r={190} share={0.9 * pk} color={TW_GOLD} />
          <text y={290} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" letterSpacing={2}>
            MOST CUTTING-EDGE CHIPS
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** the Taiwan Strait: roughly a hundred miles */
const Strait: React.FC<{t: number; d: number}> = ({t, d}) => {
  const center: [number, number] = [120.0, 24.8];
  const zoom = 20;
  const proj = useProjection(center, zoom);
  const a = proj([119.45, 25.45]);
  const b = proj([120.85, 24.75]);
  const k = kk(t, 10, 40);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={center} zoom={zoom} regions={[{name: 'China', color: CN_RED, a: 0.45}, {name: 'Taiwan', color: TW_GOLD, a: 0.5}]} cityLights={0.7} borders={0.6} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {a && b ? (
          <g>
            <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke="#fff" strokeWidth={6} strokeDasharray="18 12" />
            <circle cx={a[0]} cy={a[1]} r={12} fill="#fff" />
            {k > 0.98 ? <circle cx={b[0]} cy={b[1]} r={12} fill="#fff" /> : null}
            <Pill x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 - 60} text="~100 MILES" color="#ffffff" k={kk(t, 36, 50)} size={40} dark />
          </g>
        ) : null}
        <Pill x={360} y={300} text="CHINA" color={CN_RED} k={kk(t, 4, 16)} size={34} dark />
        <Pill x={1620} y={780} text="TAIWAN" color={TW_GOLD} k={kk(t, 8, 20)} size={34} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** Beijing's claim: a dashed outline pulses around the self-governed island */
const Claim: React.FC<{t: number; d: number}> = ({t, d}) => {
  const center: [number, number] = [117, 27];
  const proj = useProjection(center, 4.2);
  const tw = proj(TW);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={center} zoom={4.2 + 0.3 * (t / d)} regions={[{name: 'China', color: CN_RED, a: 0.55}, {name: 'Taiwan', color: TW_GOLD, a: 0.6}]} cityLights={0.5} borders={0.6} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {tw ? <ellipse cx={tw[0]} cy={tw[1]} rx={90 + 10 * Math.sin(t * 0.15)} ry={150 + 10 * Math.sin(t * 0.15)} fill="none" stroke={CN_RED} strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-t * 2} opacity={kk(t, 10, 26)} /> : null}
        <Pill x={560} y={880} text="BEIJING CLAIMS TAIWAN" color={CN_RED} k={kk(t, 16, 30)} size={30} dark />
        <Pill x={1380} y={880} text="TAIWAN GOVERNS ITSELF" color={TW_GOLD} k={kk(t, 30, 44)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** a fragile point: chip routes run from Taiwan to every corner of the world economy */
const Chokepoint: React.FC<{t: number; d: number}> = ({t, d}) => {
  const to: [number, number][] = [
    [-122, 37],
    [-74, 40.7],
    [-97, 32.8],
    [8.7, 50.1],
    [2.3, 48.9],
    [-0.1, 51.5],
    [139.7, 35.7],
    [127, 37.5],
    [77.6, 13],
    [103.8, 1.35],
    [151.2, -33.9],
    [114.1, 22.4],
    [55.3, 25.2],
  ];
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.25);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[160, 20]} zoom={1.05} arcs={to.map((c, i) => ({from: TW, to: c, p: kk(t, 4 + i * 3, 40 + i * 3), color: TW_GOLD, width: 2.5, lift: 0.2}))} markers={[{lon: TW[0], lat: TW[1], color: RED, r: 10 + 6 * pulse, ring: true}]} cityLights={0.6} borders={0.4} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={960} y={980} text="ONE OF THE MOST FRAGILE POINTS IN THE GLOBAL ECONOMY" color={GOLD} k={kk(t, 40, 56)} size={28} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** the stated aim: keep the most powerful computing away from the military */
const KeepAway: React.FC<{t: number; d: number}> = ({t, d}) => {
  const bar = kk(t, 16, 30);
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        <g transform="translate(420 560)">
          <Glow x={0} y={0} r={260} color={NV} opacity={0.2} />
          <GpuDie t={t} cx={0} cy={0} s={300} />
          <text y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" letterSpacing={3}>
            ADVANCED COMPUTING
          </text>
        </g>
        <g opacity={bar}>
          <rect x={930} y={180 + 400 * (1 - bar)} width={40} height={760} fill={RED} opacity={0.9} />
          <rect x={900} y={180 + 400 * (1 - bar)} width={100} height={760} fill={RED} opacity={0.15} />
        </g>
        <g transform="translate(1500 560)" opacity={0.85}>
          <rect x={-300} y={-260} width={600} height={520} rx={20} fill="#12100c" stroke="#5a5a4a" strokeWidth={5} />
          <Jet t={t} x={-100} y={-120} s={0.9} color="#6a7060" trail={0} burner={false} />
          <Jet t={t} x={120} y={-60} s={0.7} color="#6a7060" trail={0} burner={false} />
          <Radar t={t} x={0} y={150} s={0.8} />
          <text y={320} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#c8c0a8" letterSpacing={3}>
            CHINA'S MILITARY
          </text>
        </g>
        <Pill x={960} y={110} text="WASHINGTON'S STATED AIM" color={GOLD} k={kk(t, 4, 16)} size={32} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** the Netherlands and Japan add their own limits: two maps, two locks */
const Allies: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {[0, 1].map((i) => {
      const k = kk(t, 6 + i * 14, 24 + i * 14);
      return (
        <div key={i} style={{position: 'absolute', left: i * 960, top: 0, width: 960, height: 1080, overflow: 'hidden', opacity: k}}>
          <div style={{position: 'absolute', left: -480, top: 0, width: 1920, height: 1080}}>
            <WorldMap t={t} style="night" center={i ? [138, 37] : [5.3, 52.2]} zoom={i ? 6.5 : 14} regions={[{name: i ? 'Japan' : 'Netherlands', color: i ? '#ff7a8a' : '#ff9a3a', a: 0.6}]} cityLights={0.6} borders={0.6} detail="50m" />
          </div>
          <svg width={960} height={1080} style={{position: 'absolute'}}>
            <Crate x={480} y={560} s={0.9} label="TOOLS" color="#6a5a8a" lock={kk(t, 20 + i * 14, 34 + i * 14)} />
            <Pill x={480} y={900} text={i ? 'JAPAN' : 'NETHERLANDS'} color={i ? '#ff7a8a' : '#ff9a3a'} k={k} size={40} dark />
          </svg>
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 958, top: 0, width: 4, height: 1080, background: '#fff', opacity: 0.6}} />
  </AbsoluteFill>
);

/** China's answer: money pours into new fabs */
const BigFund: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cam = camMove(t / d, {z: 1.08, y: 20}, {z: 1.0});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.3}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#200c10" />
        <circle cx={960} cy={300} r={500} fill={CN_RED} opacity={0.08} />
        <rect x={-400} y={860} width={2720} height={600} fill="#1a0a0c" />
      </SvgLayer>
      <SvgLayer depth={1}>
        <FabBuilding t={t} x={1200} y={860} s={0.95} build={prog(t, 0, d)} color={CN_RED} />
        <MoneyFlow t={t} from={[240, 260]} to={[1100, 640]} n={18} color={GOLD} lift={200} k={kk(t, 4, 20)} />
        <Pill x={480} y={180} text="STATE CHIP FUNDS · TENS OF BILLIONS" color={GOLD} k={kk(t, 10, 24)} size={30} dark />
      </SvgLayer>
    </Stage>
  );
};

/** rare earths: ore and element tiles, then the map */
const RareEarths: React.FC<{t: number; d: number; dom: number}> = ({t, d, dom}) => {
  const m = kk(t, dom - 4, dom + 14);
  return (
    <AbsoluteFill style={{background: '#0e0a08'}}>
      <svg width={1920} height={1080} style={{opacity: 1 - m}}>
        <Glow x={960} y={620} r={600} color={GOLD} opacity={0.12} />
        <OrePile t={t} x={960} y={900} s={1.25} tiles={kk(t, 6, 40)} />
        <Pill x={960} y={130} text="RARE EARTH MINERALS" color={GOLD} k={kk(t, 4, 16)} size={36} dark />
      </svg>
      <AbsoluteFill style={{opacity: m}}>
        <WorldMap t={t} style="night" center={[104, 34]} zoom={3.2} regions={[{name: 'China', color: GOLD, a: 0.6}]} cityLights={0.5} borders={0.5} detail="110m" />
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Pill x={1400} y={300} text="CHINA DOMINATES SUPPLY" color={GOLD} k={kk(t, dom + 6, dom + 18)} size={32} dark />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** TSMC in the Arizona desert; then the new investment */
const Arizona: React.FC<{t: number; d: number; money: number}> = ({t, d, money}) => {
  const cam = camMove(t / d, {z: 1.05, x: 40}, {z: 1.0, x: -30});
  return (
    <Stage cam={cam}>
      <SvgLayer depth={0.4}>
        <Desert t={t} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <FabBuilding t={t} x={760} y={900} s={0.9} build={0.45 + 0.55 * prog(t, 0, d)} color={TW_GOLD} />
        <FabBuilding t={t} x={1420} y={930} s={0.55} build={0.2 + 0.4 * prog(t, 0, d)} color={TW_GOLD} />
        <Lead_ id="azw" pose={P.point(t, [0.9, 0.2], 1, 2)} outfit={ENGINEER[1]} x={1800} y={1030} s={340} t={t} facing={-1} />
        <Pill x={760} y={140} text="TSMC · ARIZONA" color={BLUE} k={kk(t, 6, 18)} size={36} dark />
      </SvgLayer>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={kk(t, money, money + 10)}>
          <rect x={1300} y={160} width={480} height={150} rx={20} fill="rgba(8,10,16,0.92)" stroke={GOLD} strokeWidth={5} />
          <Counter t={t} from={0} to={100} a={money} b={money + 26} x={1540} y={262} size={80} prefix="+$" suffix="B" anchor="middle" glow={GOLD} />
        </g>
      </svg>
    </Stage>
  );
};

/** back to Taiwan: the island glows, the camera pulls back to the globe */
const BackToTaiwan: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${2.2 - 1.2 * easeOut(clamp(t / d))})`}}>
      <WorldMap t={t} style="night" center={[121, 24]} zoom={6} regions={[{name: 'Taiwan', color: TW_GOLD, a: 0.85}, {name: 'China', color: CN_RED, a: 0.25}]} markers={[{lon: TW[0], lat: TW[1], color: TW_GOLD, r: 14, ring: true}]} cityLights={0.8} borders={0.6} detail="50m" />
    </AbsoluteFill>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <Stars t={t} n={0} />
      <Pill x={960} y={140} text="STILL MADE OVERWHELMINGLY IN TAIWAN" color={TW_GOLD} k={kk(t, 20, 34)} size={32} dark />
    </svg>
  </AbsoluteFill>
);

export const chipWarShots = (): Shot[] => {
  const w2 = fAt('w2');
  const w3 = fAt('w3');
  const w4 = fAt('w4');
  const w12 = fAt('w12');
  const w13 = fAt('w13');
  return [
    {at: fAt('w1') - 32, tr: 'dip', amb: 'fab', hits: [[0, 'whoosh']], render: (t, d) => <Cleanroom t={t} d={d} />},
    {at: w2, tr: 'whip', amb: 'office', hits: [[0, 'typing']], render: (t, d) => <DesignTools t={t} d={d} sw={fAt('w2', 'using') - w2} />},
    {at: w3, tr: 'zoom', amb: 'fab', hits: [[0, 'boot'], [fAt('w3', 'each') - w3 + 4, 'coins']], render: (t, d) => <EUV t={t} d={d} price={fAt('w3', 'each') - w3} />},
    {at: w4, tr: 'whipL', amb: 'map', hits: [[8, 'ping'], [18, 'ping'], [28, 'ping']], render: (t, d) => <TaiwanFabs t={t} d={d} share={fAt('w4', 'vast') - w4} />},
    {at: fAt('w5'), tr: 'zoom', amb: 'ocean', hits: [[36, 'ping']], render: (t, d) => <Strait t={t} d={d} />},
    {at: fAt('w6'), tr: 'cut', amb: 'tension', render: (t, d) => <Claim t={t} d={d} />},
    {at: fAt('w7'), tr: 'zoom', amb: 'map', hits: [[0, 'whoosh'], [40, 'heartbeat']], render: (t, d) => <Chokepoint t={t} d={d} />},
    {at: fAt('w8'), tr: 'dip', amb: 'map', hits: [[8, 'rumble'], [40, 'lock'], [54, 'lock'], [68, 'lock']], render: (t, d) => <Wall t={t} d={d} />},
    {at: fAt('w8', 'chipmaking'), tr: 'cut', amb: 'map', hits: [[50, 'impact']], render: (t, d) => <Wall t={t} d={d} tools />},
    {at: fAt('w9'), tr: 'whip', amb: 'tension', hits: [[16, 'slam']], render: (t, d) => <KeepAway t={t} d={d} />},
    {at: fAt('w10'), tr: 'whipL', amb: 'map', hits: [[20, 'lock'], [34, 'lock']], render: (t, d) => <Allies t={t} d={d} />},
    {at: fAt('w11'), tr: 'flash', amb: 'construction', hits: [[4, 'coins']], render: (t, d) => <BigFund t={t} d={d} />},
    {at: w12, tr: 'whip', amb: 'industrial', hits: [[6, 'ping']], render: (t, d) => <RareEarths t={t} d={d} dom={fAt('w12', 'dominates') - w12} />},
    {at: w13, tr: 'dip', amb: 'construction', hits: [[fAt('w13', 'another') - w13 + 6, 'coins']], render: (t, d) => <Arizona t={t} d={d} money={fAt('w13', 'another') - w13} />},
    {at: fAt('w14'), tr: 'zoom', amb: 'map', hits: [[20, 'riser']], render: (t, d) => <BackToTaiwan t={t} d={d} />},
  ];
};
