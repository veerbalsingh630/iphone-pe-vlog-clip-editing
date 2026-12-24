import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Tunnel} from '../components/Tunnel';
import {Miner, Woman, Child} from '../components/Figures';
import {Finish, Dark} from '../components/Atmos';
import {Section} from '../components/Section';
import {Pithead} from '../components/Surface';
import {MapView} from '../components/MapView';
import {CageRide, CoalFace, PillarPlan, GasGauge, Methane, BlastFront, VentFan} from '../components/Machines';
import {Court, Parliament, Report, Conference, ShiftChange} from '../components/Civic';
import {TitleCard, ChapterCard, Timeline, Memorial, TollCompare, NameCard, Caption, DateStamp, EndCard} from '../components/Cards';
import {loadFonts} from '../lib/fonts';

loadFonts();

const S: Record<string, (t: number) => React.ReactNode> = {
  tunnel: (t) => <Tunnel t={t} camZ={t * 0.03} figures={[{x: -0.5, z: 9 - t * 0.02, facing: 'toward', t}, {x: 0.7, z: 14, facing: 'away', t, phase: 2}]} />,
  blast: (t) => (
    <>
      <Tunnel t={t} camZ={4} lamps={0.6} farGlow={{color: '#ff8a30', k: 0.7}} />
      <BlastFront t={t} k={0.4} />
    </>
  ),
  rescue: (t) => <Tunnel t={t} camZ={4} lamp="#cfe3ff" lamps={0.3} smoke={0.5} damage={0.8} water={0.8} figures={[{x: 0.2, z: 8, facing: 'toward', t, rescuer: true}, {x: -0.6, z: 11, facing: 'toward', t, rescuer: true, phase: 2}]} />,
  section: (t) => <Section t={t} ruler={0.95} gas={0.6} />,
  outburst: (t) => <Section t={t} gas={1} outburst={0.6} blast={0.35} zoom={1.4} fx={1200} fy={820} />,
  pit58: (t) => <Pithead t={t} era="1958" workers={1} />,
  pit26: (t) => <Pithead t={t} era="2026" workers={0.6} families={1} emergency={1} />,
  map: (t) => <MapView t={t} zoom={0.6} field={1} marks={[{id: 'kolkata', k: 1}, {id: 'asansol', k: 1}, {id: 'raniganj', k: 1, hot: true}]} />,
  cage: (t) => <CageRide t={t} />,
  face: (t) => <CoalFace t={t} />,
  plan: (t) => <PillarPlan t={t} air={1} />,
  gas: (t) => (
    <>
      <Dark />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Methane t={t} area={[100, 100, 1100, 880]} />
        <GasGauge t={t} level={9} />
      </svg>
    </>
  ),
  fan: (t) => (
    <>
      <Dark />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <VentFan t={t} broken={0.6} />
      </svg>
    </>
  ),
  court: (t) => <Court t={t} />,
  parl: (t) => <Parliament t={t} />,
  report: (t) => <Report t={t} stamp="फ़रवरी 1959" stampAt={30} />,
  conf: (t) => <Conference t={t} />,
  shift: (t) => <ShiftChange t={t} />,
  title: (t) => <TitleCard t={t} d={300} />,
  chapter: (t) => <ChapterCard t={t} d={300} n={3} title="खदान के अंदर की ज़िंदगी" en="Life inside the coal mine" />,
  timeline: (t) => <Timeline t={t} items={[{year: '1774', label: 'सम्नर और हीटली', at: 0}, {year: '1835', label: 'द्वारकानाथ टैगोर', at: 30}, {year: '1843', label: 'बंगाल कोल कंपनी', at: 60}, {year: '1958', label: 'चिनाकुरी विस्फोट', at: 200, hot: true}]} />,
  memorial: (t) => <Memorial t={t * 3} count={176} text="176" sub="1958 · चिनाकुरी" />,
  toll: (t) => <TollCompare t={t} values={['175', '176', '182', '183']} hi={1} note="अलग-अलग स्रोत, अलग-अलग आँकड़े" />,
  name: (t) => (
    <>
      <Dark top="#2a2016" bottom="#0a0806" />
      <NameCard t={t} name="द्वारकानाथ टैगोर" role="रवीन्द्रनाथ टैगोर के दादा" year="1835" />
      <Caption t={t} d={300} text="1835 · द्वारकानाथ टैगोर" />
    </>
  ),
  date: (t) => (
    <>
      <Dark />
      <DateStamp t={t} d={300} date="19 फ़रवरी 1958" sub="चिनाकुरी पिट 1 और 2" />
    </>
  ),
  end: (t) => <EndCard t={t} />,
  sheet: (t) => (
    <>
      <Dark top="#2a2620" bottom="#0a0908" />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {(['walk', 'stand', 'dig', 'push', 'carry', 'sit', 'crouch', 'shovel', 'look'] as const).map((p, i) => (
          <Miner key={p} x={140 + i * 200} y={520} s={1.4} t={t} pose={p} tool={p === 'dig' ? 'pick' : p === 'shovel' ? 'shovel' : p === 'carry' ? 'basket' : p === 'look' ? 'lantern' : undefined} />
        ))}
        <Miner x={300} y={900} s={1.4} t={t} pose="walk" rescuer />
        <Woman x={700} y={900} s={1.5} t={t} />
        <Child x={790} y={900} s={1.4} t={t} />
        <Woman x={1000} y={900} s={1.5} t={t} pose="grieve" facing={-1} />
      </svg>
    </>
  ),
};

export const Dev: React.FC<{scene: string}> = ({scene}) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      {S[scene]?.(t)}
      <Finish t={t} />
    </AbsoluteFill>
  );
};
