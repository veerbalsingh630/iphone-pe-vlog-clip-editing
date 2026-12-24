/** Chapters 1–3: the hook (2026 → 1958), the history of Raniganj and Chinakuri, life inside the mine. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, easeOut, lerp} from '../../ww3doc/lib/math';
import {COLD, Dark, Fog} from '../components/Atmos';
import {ChapterCard, DateStamp, Memorial, NameCard, Statement, Timeline, TitleCard} from '../components/Cards';
import {CornerTag, EarlyPits, Hearth, HotSurface, LoneLamp, OpenFlame, SparkClose, SplitEras, Village, YearRoll} from '../components/Extras';
import {MapView} from '../components/MapView';
import {BlastFront, CageRide, CoalFace, GasGauge, Methane, PillarPlan, VentFan} from '../components/Machines';
import {Section} from '../components/Section';
import {Factories, OldCity, Pithead, SkyBG, SteamTrain, Steamship} from '../components/Surface';
import {Tunnel} from '../components/Tunnel';
import {Parliament} from '../components/Civic';
import {chapter, H, W} from '../lib/time';
import {Cam, CShot, fAt, fEnd, fMid, OnDark, Rec, shot} from './kit';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {children}
  </svg>
);

/** full-screen chapter card placed in the silence before a chapter's first sentence */
export const cardShot = (n: number, id: string, firstSentence: string, lead = 138): CShot => {
  const ch = chapter(id);
  return shot(fAt(firstSentence) - lead, (t, d) => <ChapterCard t={t} d={d} n={n} title={ch.title} en={ch.titleEn} />, 'dip', 'void', [[0, 'card']]);
};

export const part1 = (): CShot[] => [
  // ───────── Chapter 1 · hook ─────────
  shot(
    0,
    (t, d) => (
      <Rec t={t}>
        <Cam t={t} d={d} z={[1.6, 1.6]} y={[384, -430]}>
          <Section t={t} reveal={0.25 + t / 200} shaft={clamp(t / 230)} cage={clamp((t - 40) / 260)} labels={0} miners={clamp((t - 200) / 40)} />
        </Cam>
        <CornerTag t={t - 20} d={260} n={1} title="अँधेरा ज़मीन के नीचे" />
      </Rec>
    ),
    'cut',
    'deep',
    [[0, 'drone'], [70, 'cage']],
  ),
  shot(fAt('h2'), (t, d) => <Rec t={t} tag={false}><Tunnel t={t} camZ={t * 0.05} lamps={0.8} figures={[{x: 0.4, z: 5 + t * 0.035, facing: 'away', t}]} /></Rec>, 'fade', 'mine'),
  shot(fAt('h3'), (t, d) => <Tunnel t={t} camZ={2 + t * 0.02} lamps={0.12} fog={0.6} dust={0.6} />, 'cut', 'mine'),
  shot(fMid('h3', 0.21), (t, d) => (
    <Cam t={t} d={d} z={[1.15, 1.25]}>
      <CoalFace t={t} workers={0} pan={200 + t * 0.6} dust={0.5} />
    </Cam>
  ), 'cut', 'mine'),
  shot(fMid('h3', 0.4), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={6 + t * 0.02} lamps={0.5} />
      <Svg>
        <Methane t={t} n={22} k={clamp(t / 30) * 0.85} />
      </Svg>
    </AbsoluteFill>
  ), 'fade', 'mine'),
  shot(fAt('h4'), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1, 1.08]}>
        <CoalFace t={t} pan={120} />
        <Svg>
          <Methane t={t} n={14} k={0.22} seed={9} />
        </Svg>
      </Cam>
    </Rec>
  ), 'fade', 'mine', [[10, 'pick']]),
  shot(fAt('h5'), (t, d) => <SparkClose t={t} first={Math.round(d * 0.42)} period={60} />, 'cut', 'mine', [[0, 'pick']]),
  shot(fAt('h6', -0.3), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1.05, 1.12]}>
        <Pithead t={t} era="2026" sky="night" workers={0.3} smoke={0.5} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.55)'}} />
      <DateStamp t={t} d={d + 20} date="13 दिसंबर 2026" sub="शाम लगभग 7:30" color="#e6eeff" />
    </AbsoluteFill>
  ), 'dip', 'night26', [[0, 'hit']]),
  shot(fAt('h7'), (t, d) => {
    const k = clamp(t / (d * 0.95));
    return (
      <MapView
        t={t}
        zoom={lerp(0.15, 1.18, easeInOut(k))}
        rivers={clamp(t / 80)}
        field={clamp((k - 0.4) * 2)}
        marks={[
          {id: 'kolkata', k: clamp((k - 0.1) * 4)},
          {id: 'asansol', k: clamp((k - 0.45) * 4), left: true},
          {id: 'chinakuri', k: clamp((k - 0.7) * 4), hot: true, label: 'चिनाकुरी नं. 3'},
        ]}
      />
    );
  }, 'fade', 'map'),
  shot(fMid('h7', 0.76), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1, 1.04]} shakeK={Math.max(0, 1 - t / 60)}>
        <Tunnel t={t} camZ={3} lamp={COLD} lamps={t < 10 ? 1 : 0.4} farGlow={{color: '#ff8a30', k: clamp(1 - t / 50)}} smoke={clamp(t / 40) * 0.6} embers={0.6} />
        <BlastFront t={t} k={clamp(t / 34)} />
      </Cam>
    </Rec>
  ), 'flash', 'fire', [[0, 'boom']]),
  shot(fAt('h8'), (t, d) => (
    <Rec t={t} tag={false}>
      <Cam t={t} d={d} z={[1.02, 1.1]} shakeK={0.15}>
        <Tunnel t={t} camZ={3.4} lamp={COLD} lamps={0.25} smoke={0.75} damage={0.9} embers={0.4} emergency={0.7} figures={[{x: 0.3, z: 8.5, facing: 'toward', t, walk: false}]} />
      </Cam>
    </Rec>
  ), 'cut', 'fire', [[0, 'rumble']]),
  shot(fEnd('h8', 0.25), (t, d) => (
    <Cam t={t} d={d} z={[1.1, 1.18]} oy="70%">
      <Pithead t={t} era="2026" sky="night" workers={0.2} families={0.8} emergency={1} smoke={0.6} />
    </Cam>
  ), 'cut', 'night26', [[0, 'siren']]),
  shot(fAt('h9'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1, 1.08]}>
        <Pithead t={t} era="1958" sky="sepia" workers={0.8} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.22)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'dip', 'surface58', [[0, 'whoosh']]),
  shot(fAt('h10'), (t) => <YearRoll t={t} from={2026} to={1958} dur={75} />, 'fade', 'void', [[0, 'rewind']]),
  shot(fMid('h10', 0.32), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1.3, 1.45]} ox="62%" oy="74%">
        <Section t={t} gas={0.6} outburst={clamp(t / 80)} blast={clamp((t - 90) / 70)} labels={0} smoke={clamp((t - 150) / 30)} />
      </Cam>
    </Rec>
  ), 'dip', 'deep', [[90, 'boomFar']]),
  shot(fMid('h10', 0.7), (t) => <Memorial t={t} count={176} rate={1.4} />, 'fade', 'memorial', [[0, 'bell']]),
  shot(fAt('h11'), (t) => <SplitEras t={t} />, 'wipe', 'void', [[0, 'whoosh']]),
  shot(fAt('h12'), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={1 + t * 0.015} lamps={0.45} fog={0.8} />
      <AbsoluteFill style={{background: 'rgba(60,120,70,0.12)', mixBlendMode: 'screen'}} />
      <Svg>
        <Methane t={t} n={26} k={clamp(t / 30)} />
      </Svg>
    </AbsoluteFill>
  ), 'fade', 'mine'),
  shot(fAt('h13'), (t, d) => <Tunnel t={t} camZ={8 + t * 0.03} lamps={clamp(1 - t / (d * 1.1)) * 0.9 + 0.08} fog={0.7} />, 'dip', 'mine'),
  shot(fAt('h14'), (t, d) => <LoneLamp t={t} fade={clamp(t / (d + 60)) * 0.7} />, 'fade', 'mine', [[0, 'heartbeat']]),
  shot(fEnd('h14', 0.3), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={t * 0.01} lamps={0.18} embers={0.5} dust={0.5} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.55)'}} />
      <TitleCard t={t} d={d} />
    </AbsoluteFill>
  ), 'dip', 'void', [[0, 'title']]),

  // ───────── Chapter 2 · history ─────────
  cardShot(2, 'ch2', 'b1', 102),
  shot(fAt('b1'), (t) => <YearRoll t={t} from={2026} to={1774} dur={110} />, 'dip', 'history', [[0, 'rewind']]),
  shot(fAt('b2'), (t, d) => {
    const k = clamp(t / d);
    return (
      <MapView
        t={t}
        zoom={easeInOut(k) * 1.0}
        rivers={clamp((t - 30) / 100)}
        field={clamp((k - 0.45) * 2.5)}
        marks={[
          {id: 'kolkata', k: clamp((k - 0.15) * 4)},
          {id: 'raniganj', k: clamp((k - 0.55) * 4), hot: true},
          {id: 'durgapur', k: clamp((k - 0.8) * 4)},
        ]}
      />
    );
  }, 'fade', 'map'),
  shot(fAt('b4'), (t, d) => (
    <Rec t={t}>
      <EarlyPits t={t} pan={lerp(0, 360, easeInOut(clamp(t / d)))} />
    </Rec>
  ), 'dip', 'history'),
  shot(fAt('b5'), (t, d) => <EarlyPits t={t} failed={1} sky="storm" pan={420 + t * 0.4} />, 'dip', 'history', [[0, 'wind']]),
  shot(fAt('b6'), (t, d) => (
    <Cam t={t} d={d} z={[1.2, 1.35]}>
      <CoalFace t={t} workers={0} pan={500 - t * 0.8} dust={0.4} />
    </Cam>
  ), 'fade', 'mine'),
  shot(fAt('b7'), (t, d) => (
    <AbsoluteFill>
      <SkyBG t={t} sky="sepia" />
      <Cam t={t} d={d} z={[1, 1.06]}>
        <Svg>
          <OldCity t={t} y={800} />
          <Steamship t={t} x={300 + t * 1.2} y={900} s={0.8} />
        </Svg>
      </Cam>
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.2)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'dip', 'history'),
  shot(fMid('b7', 0.36), (t) => (
    <OnDark top="#2a2016" bottom="#0a0806">
      <NameCard t={t} name="द्वारकानाथ टैगोर" role="कलकत्ता के उद्योगपति · रवीन्द्रनाथ टैगोर के दादा" year="1835" />
    </OnDark>
  ), 'fade', 'history', [[0, 'hit']]),
  shot(fAt('b8'), (t) => (
    <OnDark top="#1e170f" bottom="#060504">
      <Timeline
        t={t}
        items={[
          {year: '1774', label: 'सम्नर और हीटली', at: 0},
          {year: '1835', label: 'द्वारकानाथ टैगोर', at: 12},
          {year: '1843', label: 'बंगाल कोल कंपनी', at: 36},
          {year: '1958', label: 'चिनाकुरी · बंगाल कोल कंपनी', at: fAt('b9') - fAt('b8') + 24, hot: true},
        ]}
      />
    </OnDark>
  ), 'dip', 'history', [[36, 'tick'], [fAt('b9') - fAt('b8') + 24, 'tick']]),
  shot(fAt('b10'), (t) => (
    <AbsoluteFill>
      <SkyBG t={t} sky="sepia" />
      <Svg>
        <rect x={0} y={860} width={W} height={220} fill="#120d08" />
        <rect x={0} y={856} width={W} height={6} fill="#3a2e22" />
        <SteamTrain t={t} x={-900 + t * 22} y={860} s={1.1} />
      </Svg>
    </AbsoluteFill>
  ), 'whip', 'history', [[0, 'train']]),
  shot(fMid('b10', 0.36), (t) => (
    <AbsoluteFill>
      <SkyBG t={t} sky="sepia" />
      <Cam t={t} d={60} z={[1.08, 1]}>
        <Svg>
          <Factories t={t} y={900} />
          <rect x={0} y={900} width={W} height={180} fill="#120d08" />
        </Svg>
      </Cam>
    </AbsoluteFill>
  ), 'whip', 'history'),
  shot(fMid('b10', 0.7), (t) => (
    <AbsoluteFill>
      <SkyBG t={t} sky="sepia" />
      <Svg>
        <rect x={0} y={860} width={W} height={220} fill="#3a3024" />
        <Steamship t={t} x={1400 - t * 3} y={880} s={1.3} />
      </Svg>
    </AbsoluteFill>
  ), 'whip', 'history', [[0, 'horn']]),
  shot(fAt('b11'), (t, d) => (
    <AbsoluteFill>
      <Pithead t={t} era="1958" sky="sepia" workers={1.5} pan={lerp(-150, 250, easeInOut(clamp(t / d)))} />
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.2)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'fade', 'surface58'),
  shot(fAt('b12'), (t, d) => {
    const k = clamp(t / d);
    return <MapView t={t} zoom={lerp(1.15, 1.5, easeInOut(k))} rivers={1} field={0.6} marks={[{id: 'asansol', k: clamp(t / 15)}, {id: 'chinakuri', k: clamp((t - 15) / 15), hot: true, left: true}]} />;
  }, 'fade', 'map'),
  shot(fMid('b12', 0.42), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.1]}>
      <Parliament t={t} />
    </Cam>
  ), 'dip', 'room'),
  shot(fMid('b12', 0.72), (t, d) => (
    <Cam t={t} d={d + 60} z={[1.0, 1.25]} ox="40%" oy="55%">
      <Pithead t={t} era="1958" sky="dusk" workers={1} />
    </Cam>
  ), 'fade', 'surface58'),

  // ───────── Chapter 3 · life inside ─────────
  cardShot(3, 'ch3', 'l1'),
  shot(fAt('l1'), (t, d) => <Pithead t={t} era="1958" sky="night" workers={1.3} pan={lerp(0, 120, clamp(t / d))} />, 'dip', 'surface58'),
  shot(fAt('l2'), (t, d) => (
    <Cam t={t} d={d} z={[1.6, 2.1]} ox="42%" oy="30%">
      <Pithead t={t} era="1958" sky="night" workers={0.6} spin={3} />
    </Cam>
  ), 'fade', 'surface58', [[0, 'winder']]),
  shot(fMid('l2', 0.36), (t) => <Rec t={t}><CageRide t={t} speed={10} /></Rec>, 'cut', 'deep', [[0, 'cage']]),
  shot(fAt('l3'), (t) => (
    <Tunnel
      t={t}
      camZ={t * 0.06}
      lamps={1}
      figures={[
        {x: -0.6, z: 7.5 - t * 0.02, facing: 'toward', t},
        {x: 0.5, z: 9 + t * 0.03, facing: 'away', t, phase: 1},
        {x: -0.2, z: 14 - t * 0.02, facing: 'toward', t, phase: 2.5},
      ]}
    />
  ), 'fade', 'mine'),
  shot(fAt('l4'), (t, d) => <PillarPlan t={t} reveal={clamp(t / (d * 0.6))} zoom={lerp(1.3, 1.0, easeOut(clamp(t / d)))} />, 'fade', 'mine'),
  shot(fAt('l5'), (t, d) => (
    <Rec t={t}>
      <CoalFace t={t} dust={1.5} pan={lerp(0, 220, clamp(t / d))} />
    </Rec>
  ), 'fade', 'mine', [[8, 'pick'], [40, 'pick']]),
  shot(fMid('l5', 0.58), (t) => <Tunnel t={t} camZ={2} lamps={0.25} figures={[{x: 0.1, z: 6.5 - t * 0.008, facing: 'toward', t}]} />, 'cut', 'mine'),
  shot(fAt('l6'), (t, d) => (
    <OnDark top="#1a1612" bottom="#050404">
      <Cam t={t} d={d} z={[1, 1.1]}>
        <Svg>
          <VentFan t={t} x={W / 2} y={H / 2} s={1.1} />
        </Svg>
      </Cam>
    </OnDark>
  ), 'fade', 'surface58', [[0, 'fan']]),
  shot(fMid('l6', 0.5), (t, d) => <PillarPlan t={t} air={clamp(t / 20)} zoom={1.1} />, 'fade', 'mine', [[0, 'air']]),
  shot(fAt('l7'), (t, d) => (
    <OnDark>
      <Svg>
        <Methane t={t} n={24} k={clamp(t / 30)} />
      </Svg>
      <Statement t={t - 20} d={d} lines={['मीथेन · CH₄']} size={110} color="#c8f0cc" />
    </OnDark>
  ), 'fade', 'mine'),
  shot(fAt('l9'), (t, d) => (
    <OnDark>
      <Svg>
        <Methane t={t} n={Math.round(8 + 20 * clamp(t / (d * 0.6)))} k={1} area={[80, 120, 1150, 860]} />
        <GasGauge t={t} level={lerp(0.5, 9, easeInOut(clamp(t / (d * 0.65))))} />
      </Svg>
    </OnDark>
  ), 'fade', 'mine', [[Math.round(10 * 30 * 0.4), 'alarm']]),
  shot(fAt('l10'), (t) => <SparkClose t={t} first={8} period={200} />, 'cut', 'mine', [[8, 'pick']]),
  shot(fMid('l10', 0.27), (t) => <HotSurface t={t} />, 'cut', 'fire'),
  shot(fMid('l10', 0.5), (t) => <OpenFlame t={t} />, 'cut', 'fire'),
  shot(fMid('l10', 0.75), (t) => (
    <Cam t={t} d={60} shakeK={clamp(1 - t / 40)}>
      <Tunnel t={t} camZ={2} lamps={0.4} farGlow={{color: '#ff8a30', k: clamp(1 - t / 40)}} />
      <BlastFront t={t} k={clamp(t / 30)} />
    </Cam>
  ), 'flash', 'fire', [[0, 'boom']]),
  shot(fAt('l11'), (t) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={4 + t * 0.01} lamps={0.3} smoke={0.8} damage={0.6} />
      <AbsoluteFill style={{background: 'rgba(80,110,80,0.12)', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  ), 'dip', 'mine'),
  shot(fAt('l12'), (t) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={5 + t * 0.01} lamps={0.3} smoke={0.7} damage={0.6} />
      <Svg>
        <Methane t={t} n={18} co k={clamp(t / 20)} />
      </Svg>
    </AbsoluteFill>
  ), 'fade', 'mine'),
  shot(fAt('l13'), (t, d) => <LoneLamp t={t} smoke={0.6} fade={clamp(t / d) * 0.6} />, 'dip', 'mine', [[0, 'heartbeat']]),
  shot(fAt('l14'), (t, d) => (
    <Rec t={t}>
      <Village t={t} pan={lerp(0, 200, clamp(t / d))} />
    </Rec>
  ), 'dip', 'village'),
  shot(fAt('l15'), (t, d) => (
    <Cam t={t} d={d + 140} z={[1, 1.12]} ox="65%" oy="70%">
      <Hearth t={t} />
    </Cam>
  ), 'fade', 'village'),
];

export {Dark, Fog};
