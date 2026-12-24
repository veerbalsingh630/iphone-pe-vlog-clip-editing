/**
 * CHAPTER 9 — The Hidden Battle for Energy and Data (11:20 – 12:30). Electricity; data centres ~1.5% of world
 * electricity in 2025 (IEA), roughly Germany's use; nearly double by 2030 (IEA base case); heat, cooling and
 * water; China added roughly ten times the new power capacity of the U.S. in 2025; chips vs power; household
 * bills (PJM independent market monitor); jobs debate; the race for power plants.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Glow, Smoke} from '../../ww3doc/components/FX';
import {Globe, Stars} from '../../ww3doc/components/Globe';
import {INK} from '../../ww3doc/components/Props';
import {Shot} from '../../ww3doc/components/Shots';
import {WorldMap, useProjection} from '../../ww3doc/components/WorldMap';
import {clamp, easeInOut, easeOut, prog} from '../../ww3doc/lib/math';
import {BuildSite} from '../../aidoc/scenes/Trump';
import {DataHall, GpuDie} from '../../aidoc/components/Chips';
import {Counter, FONT, GOLD, NV, Pill, RED} from '../../aidoc/components/Kit';
import {fAt} from '../lib/time';
import {BarPair, CN_RED, CoolingTower, Houses, PowerLines, Pylon, SolarField, SplitSeam, US_BLUE, WindTurbine} from '../components/World';
import {AP, ENGINEER, Lead_, kk, Push} from './shared';

/** a bolt of lightning, then pylons hum into the night */
const Bolt: React.FC<{t: number; d: number}> = ({t, d}) => {
  const flash = t < 8 ? 1 - t / 8 : 0;
  const xs = [-200, 380, 960, 1540, 2120];
  return (
    <Stage cam={handheld(camMove(t / d, {z: 1.12}, {z: 1.0}), t, 0.2, flash * 0.6, 111)}>
      <SvgLayer depth={0.2}>
        <rect x={-400} y={-300} width={2720} height={1700} fill="#05070e" />
        <Stars t={t} n={140} />
        <rect x={-400} y={-300} width={2720} height={1700} fill="#cfe0ff" opacity={flash * 0.6} />
      </SvgLayer>
      <SvgLayer depth={0.5}>
        <path d="M 1100 -100 L 1040 180 L 1110 200 L 1010 470 L 1080 480 L 960 760" stroke="#fff" strokeWidth={10} fill="none" opacity={t < 10 ? 1 : 0} style={{filter: 'drop-shadow(0 0 30px #9ac8ff)'}} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={880} width={2720} height={600} fill="#0a0c12" />
        {xs.map((x) => (
          <Pylon key={x} x={x} y={900} s={1.1} />
        ))}
        <PowerLines t={t} xs={xs} y={900} s={1.1} flow={kk(t, 4, 20)} speed={0.02} />
      </SvgLayer>
    </Stage>
  );
};

/** a glowing slice of the globe's electricity: 1.5%, roughly Germany */
const Share: React.FC<{t: number; d: number; ger: number}> = ({t, d, ger}) => {
  const g = kk(t, ger, ger + 16);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={200} />
        <Globe t={t} cx={700} cy={560} r={400} lon={10 + t * 0.15} lat={30} mood="night" cityLights={1} graticule={0} />
        <rect x={1180} y={260} width={600} height={260} rx={22} fill="rgba(6,10,18,0.92)" stroke={GOLD} strokeWidth={5} />
        <Counter t={t} from={0} to={1.5} a={10} b={60} x={1480} y={410} size={120} suffix="%" decimals={1} anchor="middle" glow={GOLD} />
        <text x={1480} y={480} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#c8ccd4" letterSpacing={3}>
          OF WORLD ELECTRICITY · 2025
        </text>
        <g opacity={g} transform={`translate(0 ${30 * (1 - g)})`}>
          <rect x={1180} y={580} width={600} height={140} rx={22} fill="rgba(6,10,18,0.92)" stroke="#8a96a4" strokeWidth={4} />
          <text x={1480} y={668} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#fff" letterSpacing={3}>
            ≈ GERMANY
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** IEA: nearly double by 2030 */
const Double: React.FC<{t: number; d: number}> = ({t, d}) => {
  const a = easeOut(prog(t, 6, 30));
  const b = easeOut(prog(t, 26, 70));
  const bar = (x: number, v: number, k: number, label: string, val: string, color: string) => (
    <g>
      <rect x={x - 140} y={880 - 600 * v * k} width={280} height={600 * v * k} rx={12} fill={color} stroke={INK} strokeWidth={5} />
      <text x={x} y={860 - 600 * v * k - 20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff" opacity={k}>
        {val}
      </text>
      <text x={x} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#c8ccd4">
        {label}
      </text>
    </g>
  );
  return (
    <AbsoluteFill style={{background: '#06080e'}}>
      <svg width={1920} height={1080}>
        <line x1={460} y1={880} x2={1460} y2={880} stroke="#3a4a5a" strokeWidth={5} />
        {bar(700, 0.5, a, '2025', '~485 TWh', '#5a7ab0')}
        {bar(1220, 0.97, b, '2030', '~945 TWh', GOLD)}
        <path d={`M 860 ${560} Q 960 ${360} 1060 ${300}`} stroke="#fff" strokeWidth={6} fill="none" strokeDasharray={400} strokeDashoffset={400 * (1 - kk(t, 40, 64))} markerEnd="" />
        <Pill x={960} y={110} text="DATA CENTER ELECTRICITY USE · IEA BASE CASE" color={GOLD} k={kk(t, 2, 14)} size={30} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** heat: a hall of racks glowing orange; cooling towers steam; water pipes run */
const Heat: React.FC<{t: number; d: number; cool: number}> = ({t, d, cool}) => {
  const c = kk(t, cool, cool + 20);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: 1 - c, transform: `scale(${1.1 - 0.1 * (t / d)})`}}>
        <svg width={1920} height={1080}>
          <DataHall t={t} color="#ff7a3a" />
          <rect width={1920} height={1080} fill="#ff5a1a" opacity={0.1 + 0.05 * Math.sin(t * 0.2)} />
          {Array.from({length: 14}).map((_, i) => {
            const y = (((1000 - t * 4 - i * 80) % 1000) + 1000) % 1000;
            return <path key={i} d={`M ${180 + i * 120} ${y} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#ffb07a" strokeWidth={4} fill="none" opacity={0.35} />;
          })}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: c}}>
        <Stage cam={camMove(t / d, {z: 1.05}, {z: 1.0})}>
          <SvgLayer depth={0.3}>
            <rect x={-400} y={-300} width={2720} height={1700} fill="#1a2436" />
            <rect x={-400} y={840} width={2720} height={600} fill="#141a24" />
          </SvgLayer>
          <SvgLayer depth={1}>
            <CoolingTower t={t} x={560} y={860} s={1.1} seed={2} />
            <CoolingTower t={t} x={1000} y={860} s={0.9} seed={5} />
            <rect x={1220} y={640} width={560} height={220} fill="#2a3446" stroke={INK} strokeWidth={6} />
            <text x={1500} y={770} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#8ab4ff" letterSpacing={3}>
              DATA CENTER
            </text>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={-100} y={900 + i * 40} width={1900} height={22} rx={10} fill="#2a5a8a" stroke={INK} strokeWidth={3} />
                {Array.from({length: 10}).map((_, j) => (
                  <circle key={j} cx={((j * 200 + t * 6 + i * 70) % 2000) - 100} cy={911 + i * 40} r={6} fill="#9ad8ff" />
                ))}
              </g>
            ))}
            <Pill x={960} y={130} text="COOLING · OFTEN WITH WATER" color="#8ab4ff" k={kk(t, cool + 6, cool + 18)} size={30} dark />
          </SvgLayer>
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** China's map fills with power icons */
const ChinaPower: React.FC<{t: number; d: number}> = ({t, d}) => {
  const center: [number, number] = [106, 34];
  const zoom = 3.4;
  const proj = useProjection(center, zoom);
  const pts: [number, number][] = [
    [116, 40], [121.5, 31.2], [113.3, 23.1], [104, 30.6], [108.9, 34.3], [114.3, 30.6], [87.6, 43.8], [91.1, 29.6], [126.6, 45.8], [117.2, 39.1], [112.5, 37.9], [102.7, 25], [106.6, 26.6], [120.2, 30.3], [111.7, 40.8], [94.9, 36.4], [100, 38], [109.5, 18.3],
  ];
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={center} zoom={zoom + 0.2 * (t / d)} regions={[{name: 'China', color: CN_RED, a: 0.4}]} cityLights={0.7} borders={0.5} detail="110m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {pts.map((p, i) => {
          const xy = proj(p);
          const k = easeOut(clamp((t - 6 - i * 3) / 8));
          if (!xy || k <= 0) return null;
          const icon = i % 3;
          return (
            <g key={i} transform={`translate(${xy[0]} ${xy[1]}) scale(${k})`}>
              <circle r={24} fill={icon === 0 ? '#ffd84a' : icon === 1 ? '#9ad8ff' : '#5aff9a'} opacity={0.25} />
              {icon === 0 ? <path d="M 4 -18 L -8 2 L 0 2 L -4 18 L 10 -4 L 2 -4 Z" fill="#ffd84a" /> : icon === 1 ? <g stroke="#9ad8ff" strokeWidth={4}><line x1={0} y1={14} x2={0} y2={-6} /><line x1={0} y1={-6} x2={14} y2={-14} /><line x1={0} y1={-6} x2={-14} y2={-14} /><line x1={0} y1={-6} x2={0} y2={-20} /></g> : <rect x={-14} y={-10} width={28} height={20} fill="#2a5a8a" stroke="#5aff9a" strokeWidth={3} />}
            </g>
          );
        })}
        <Pill x={960} y={980} text="AN EDGE IN ELECTRICITY · MANY ANALYSTS" color={GOLD} k={kk(t, 20, 32)} size={28} dark />
      </svg>
    </AbsoluteFill>
  );
};

/** new power capacity in 2025: China vs U.S., about ten to one */
const TenX: React.FC<{t: number; d: number}> = ({t, d}) => (
  <AbsoluteFill style={{background: '#06080e'}}>
    <svg width={1920} height={1080}>
      <text x={960} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#fff" letterSpacing={4}>
        NEW POWER CAPACITY ADDED · 2025
      </text>
      <BarPair x={360} y={360} w={1200} k={easeOut(prog(t, 6, 50))} h={110} rows={[
        {label: 'CHINA', v: 1.0, color: CN_RED, note: '~540 GW'},
        {label: 'UNITED STATES', v: 0.1, color: US_BLUE, note: '~55 GW'},
      ]} />
      <g opacity={kk(t, 50, 62)} transform={`translate(960 860) scale(${0.85 + 0.15 * kk(t, 50, 62)})`}>
        <rect x={-180} y={-80} width={360} height={130} rx={20} fill="rgba(6,10,18,0.92)" stroke={GOLD} strokeWidth={5} />
        <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={GOLD}>
          ≈10×
        </text>
      </g>
      <text x={1840} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#7a8494" letterSpacing={2}>
        APPROXIMATE · BASED ON OFFICIAL AND INDUSTRY DATA
      </text>
    </svg>
  </AbsoluteFill>
);

/** split: America has the chips, short on power; China has the power, short on chips */
const ChipsVsPower: React.FC<{t: number; d: number; second: number}> = ({t, d, second}) => {
  const r = kk(t, second - 6, second + 8);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, background: '#081428'}}>
        <svg width={960} height={1080}>
          <Glow x={480} y={420} r={300} color={NV} opacity={0.2} />
          <GpuDie t={t} cx={480} cy={420} s={300} />
          <g transform="translate(480 760)">
            <rect x={-150} y={-50} width={300} height={100} rx={14} fill="#1a2230" stroke={INK} strokeWidth={5} />
            <rect x={-136} y={-36} width={272 * (0.3 + 0.05 * Math.sin(t * 0.2))} height={72} rx={8} fill={RED} />
            <rect x={150} y={-20} width={18} height={40} fill="#1a2230" />
          </g>
          <text x={480} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={US_BLUE} letterSpacing={3}>
            AMERICA
          </text>
          <text x={480} y={950} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#c8ccd4" letterSpacing={2}>
            BEST CHIPS · SHORT ON POWER
          </text>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: '#200a0c', opacity: 0.25 + 0.75 * r}}>
        <svg width={960} height={1080}>
          <g transform="translate(480 420)">
            <Glow x={0} y={0} r={300} color="#ffd84a" opacity={0.15} />
            <rect x={-150} y={-150} width={300} height={300} rx={20} fill="#3a1a14" stroke="#8a4a3a" strokeWidth={6} />
            <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#8a6a5a">
              ?
            </text>
          </g>
          <g transform="translate(480 760)">
            <rect x={-150} y={-50} width={300} height={100} rx={14} fill="#1a2230" stroke={INK} strokeWidth={5} />
            <rect x={-136} y={-36} width={272} height={72} rx={8} fill="#5aff9a" />
            <rect x={150} y={-20} width={18} height={40} fill="#1a2230" />
          </g>
          <text x={480} y={900} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={CN_RED} letterSpacing={3}>
            CHINA
          </text>
          <text x={480} y={950} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#c8ccd4" letterSpacing={2}>
            POWER · SHORT ON BEST CHIPS
          </text>
        </svg>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <SplitSeam t={t} k={1} />
      </svg>
    </AbsoluteFill>
  );
};

/** dusk on an American street; a data-centre glow behind the houses */
const Families: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={camMove(t / d, {z: 1.0, x: 30}, {z: 1.08, x: -20})}>
    <SvgLayer depth={0.2}>
      <defs>
        <linearGradient id="fam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1a3a" />
          <stop offset="1" stopColor="#d8805a" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1700} fill="url(#fam)" />
    </SvgLayer>
    <SvgLayer depth={0.45}>
      <rect x={300} y={420} width={1300} height={320} fill="#1a2030" stroke={INK} strokeWidth={5} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={340 + i * 104} y={460} width={70} height={240} fill="#0c1218" stroke={NV} strokeWidth={2} strokeOpacity={0.5} />
      ))}
      <ellipse cx={950} cy={420} rx={760} ry={120} fill={NV} opacity={0.08} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <rect x={-400} y={880} width={2720} height={600} fill="#2a2a24" />
      <Houses t={t} y={900} n={6} lit={kk(t, 10, 60)} />
    </SvgLayer>
  </Stage>
);

/** PJM: the grid's states light up; a monthly bill climbs */
const Grid: React.FC<{t: number; d: number; bill: number}> = ({t, d, bill}) => {
  const pjm: [number, number][] = [
    [-77.04, 38.9],
    [-75.16, 39.95],
    [-82.99, 39.96],
    [-87.63, 41.88],
    [-74.17, 40.73],
    [-77.44, 37.54],
    [-80.0, 40.44],
    [-76.61, 39.29],
    [-77.49, 39.04],
  ];
  const b = kk(t, bill, bill + 14);
  return (
    <AbsoluteFill style={{background: '#020a14'}}>
      <WorldMap t={t} style="night" center={[-80, 39.5]} zoom={7.5} markers={pjm.map(([lon, lat], i) => ({lon, lat, color: GOLD, r: 12, at: 4 + i * 4, ring: true}))} cityLights={0.8} borders={0.7} detail="50m" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pill x={480} y={140} text="PJM · LARGEST U.S. POWER GRID" color={GOLD} k={kk(t, 6, 18)} size={30} dark />
        <g opacity={b} transform={`translate(${1500} ${640 + 30 * (1 - b)})`}>
          <rect x={-240} y={-260} width={480} height={560} rx={16} fill="#f4f2ec" stroke={INK} strokeWidth={6} />
          <text y={-190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#1a1a1a" letterSpacing={3}>
            ELECTRIC BILL
          </text>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-190} y={-140 + i * 50} width={300 - i * 40} height={16} rx={6} fill="#c8c4b8" />
          ))}
          <line x1={-200} y1={90} x2={200} y2={90} stroke="#1a1a1a" strokeWidth={4} />
          <text x={-200} y={160} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#1a1a1a">
            CAPACITY COSTS
          </text>
          <path d={`M 160 230 L 160 ${230 - 60 * kk(t, bill + 10, bill + 40)}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <path d={`M 140 ${200 - 60 * kk(t, bill + 10, bill + 40)} L 160 ${172 - 60 * kk(t, bill + 10, bill + 40)} L 180 ${200 - 60 * kk(t, bill + 10, bill + 40)}`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        <text x={1840} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#7a8494" letterSpacing={2}>
          SOURCE: PJM INDEPENDENT MARKET MONITOR
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** a finished hall at night: one worker walks its long corridor */
const EmptyHall: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Stage cam={camMove(t / d, {z: 1.0}, {z: 1.12, y: 20})}>
    <SvgLayer depth={0.6}>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#05080c" />
      <DataHall t={t} color={NV} />
    </SvgLayer>
    <SvgLayer depth={1}>
      <Lead_ id="eh" pose={AP.walk(t, 0.014, 2, 0.4)} outfit={ENGINEER[0]} x={760 + t * 1.2} y={900} s={260} t={t} />
      <Pill x={960} y={130} text="RELATIVELY FEW PERMANENT JOBS · CRITICS" color="#c8ccd4" k={kk(t, 10, 22)} size={26} dark />
    </SvgLayer>
  </Stage>
);

/** power plants rise across the horizon: turbines, solar, cooling towers */
const PlantsRise: React.FC<{t: number; d: number}> = ({t, d}) => {
  const up = (i: number) => easeOut(clamp((t - 6 - i * 8) / 18));
  return (
    <Stage cam={camMove(easeInOut(t / d), {z: 1.1, y: 30}, {z: 0.95, y: 0})}>
      <SvgLayer depth={0.2}>
        <defs>
          <linearGradient id="pr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#14203a" />
            <stop offset="1" stopColor="#e8a05a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1700} fill="url(#pr)" />
      </SvgLayer>
      <SvgLayer depth={0.6}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(0 ${400 * (1 - up(i))})`}>
            <WindTurbine t={t} x={120 + i * 170} y={820} s={0.8} seed={i} />
          </g>
        ))}
        <g transform={`translate(0 ${400 * (1 - up(3))})`}>
          <CoolingTower t={t} x={1000} y={840} s={0.95} seed={3} steam={up(3)} />
          <CoolingTower t={t} x={1300} y={840} s={0.8} seed={6} steam={up(4)} />
        </g>
        <Smoke t={t} x={1600} y={700} n={4} color="#c8ccd4" opacity={0.15} drift={1} scale={1.5} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <rect x={-400} y={840} width={2720} height={600} fill="#1a1a14" />
        <SolarField x={1400} y={900} w={700} rows={4} k={up(5)} />
        <SolarField x={-200} y={920} w={800} rows={3} k={up(2)} />
        <Pill x={960} y={150} text="A RACE FOR POWER PLANTS" color={GOLD} k={kk(t, 30, 44)} size={36} dark />
      </SvgLayer>
    </Stage>
  );
};

export const energyShots = (): Shot[] => {
  const e2 = fAt('e2');
  const e4 = fAt('e4');
  const e7 = fAt('e7');
  const e9 = fAt('e9');
  return [
    {at: fAt('e1') - 20, tr: 'flash', amb: 'night', hits: [[0, 'thunder'], [10, 'boot']], render: (t, d) => <Bolt t={t} d={d} />},
    {at: e2, tr: 'zoom', amb: 'space', hits: [[10, 'riser']], render: (t, d) => <Share t={t} d={d} ger={fAt('e2', 'roughly') - e2} />},
    {at: fAt('e3'), tr: 'whip', amb: 'map', hits: [[26, 'whoosh']], render: (t, d) => <Push t={t} d={d}><Double t={t} d={d} /></Push>},
    {at: e4, tr: 'dip', amb: 'servers', hits: [[fAt('e4', 'giant') - e4, 'whoosh']], render: (t, d) => <Heat t={t} d={d} cool={fAt('e4', 'giant') - e4} />},
    {at: fAt('e5'), tr: 'whipL', amb: 'map', render: (t, d) => <ChinaPower t={t} d={d} />},
    {at: fAt('e6'), tr: 'cut', amb: 'tension', hits: [[50, 'impact']], render: (t, d) => <Push t={t} d={d}><TenX t={t} d={d} /></Push>},
    {at: e7, tr: 'wipe', amb: 'tension', hits: [[fAt('e7', 'china') - e7, 'whoosh']], render: (t, d) => <Push t={t} d={d}><ChipsVsPower t={t} d={d} second={fAt('e7', 'china') - e7} /></Push>},
    {at: fAt('e8'), tr: 'dip', amb: 'birds', render: (t, d) => <Families t={t} d={d} />},
    {at: e9, tr: 'zoom', amb: 'map', hits: [[fAt('e9', 'billions') - e9, 'coins']], render: (t, d) => <Grid t={t} d={d} bill={fAt('e9', 'billions') - e9} />},
    {at: fAt('e10'), tr: 'whip', amb: 'construction', render: (t, d) => <BuildSite t={t} d={d} />},
    {at: fAt('e10', 'critics'), tr: 'dip', amb: 'servers', render: (t, d) => <EmptyHall t={t} d={d} />},
    {at: fAt('e11'), tr: 'zoom', amb: 'construction', hits: [[0, 'riser'], [30, 'impact']], render: (t, d) => <PlantsRise t={t} d={d} />},
  ];
};

