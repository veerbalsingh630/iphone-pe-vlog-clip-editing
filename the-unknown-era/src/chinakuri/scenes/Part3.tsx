/** Chapters 8–10: the human cost, the inquiry and its aftermath, 13 December 2026 and what must not be forgotten. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, lerp} from '../../ww3doc/lib/math';
import {COLD} from '../components/Atmos';
import {DateStamp, EndCard, Memorial, Timeline, TollCompare} from '../components/Cards';
import {Conference, Court, Parliament, Report, ShiftChange} from '../components/Civic';
import {Checklist, Hearth, NoteCard, OrgChart, SparkClose, SplitEras, Village} from '../components/Extras';
import {BlastFront, CoalFace, GasGauge, Methane, PillarPlan} from '../components/Machines';
import {MapView} from '../components/MapView';
import {Section} from '../components/Section';
import {Factories, Pithead, SkyBG, SteamTrain} from '../components/Surface';
import {Tunnel} from '../components/Tunnel';
import {H, TOTAL_FRAMES, W} from '../lib/time';
import {Cam, CShot, fAt, fEnd, fMid, OnDark, Rec, shot} from './kit';
import {cardShot} from './Part1';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {children}
  </svg>
);

const SITE58: [number, number] = [86.931, 23.641];
const SITE26: [number, number] = [86.943, 23.643];

export const part3 = (): CShot[] => [
  // ───────── Chapter 8 · human cost ─────────
  cardShot(8, 'ch8', 'c1'),
  shot(fAt('c1'), (t) => <Report t={t} title="सरकारी रिकॉर्ड" stamp="176" stampAt={70} />, 'dip', 'room', [[70, 'stamp']]),
  shot(fAt('c2'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1.05, 1.15]}>
        <Report t={t + 200} title="सरकारी रिकॉर्ड" stamp="176" stampAt={0} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />
    </AbsoluteFill>
  ), 'cut', 'room'),
  shot(fAt('c3'), (t) => (
    <OnDark>
      <TollCompare t={t} values={['175', '176', '182', '183']} hi={1} note="अलग-अलग स्रोत, अलग-अलग आँकड़े" />
    </OnDark>
  ), 'fade', 'room', [[0, 'tick'], [14, 'tick'], [28, 'tick'], [42, 'tick']]),
  shot(fAt('c4'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.1]}>
      <Parliament t={t} />
    </Cam>
  ), 'dip', 'room'),
  shot(fAt('c5'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.1]} oy="70%">
      <Memorial t={t + 400} count={176} />
    </Cam>
  ), 'dip', 'memorial'),
  shot(fAt('c6'), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1, 1.1]} ox="65%" oy="70%">
        <Hearth t={t} />
      </Cam>
    </Rec>
  ), 'fade', 'village'),
  shot(fAt('c7'), (t, d) => <Village t={t} dusk walkers={0} hearths={clamp(1 - t / (d * 0.9))} pan={lerp(0, 160, clamp(t / d))} />, 'dip', 'village'),
  shot(fAt('c8'), (t, d) => (
    <AbsoluteFill>
      <SkyBG t={t} sky="sepia" />
      <Svg>
        <Factories t={t} y={860} />
        <rect x={0} y={860} width={W} height={220} fill="#120d08" />
        <SteamTrain t={t} x={-1000 + t * 9} y={1000} s={0.8} />
      </Svg>
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.2)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'dip', 'history', [[0, 'train']]),
  shot(fAt('c9'), (t, d) => (
    <Cam t={t} d={d} z={[1.05, 1]}>
      <AbsoluteFill>
        <SkyBG t={t} sky="dusk" />
        <Svg>
          <Factories t={t} y={900} />
          <rect x={0} y={900} width={W} height={180} fill="#0c0906" />
        </Svg>
      </AbsoluteFill>
    </Cam>
  ), 'fade', 'history'),
  shot(fMid('c9', 0.5), (t, d) => (
    <Rec t={t}>
      <CoalFace t={t} pan={lerp(250, 450, clamp(t / d))} />
    </Rec>
  ), 'fade', 'mine', [[10, 'pick']]),
  shot(fAt('c10'), (t, d) => <Tunnel t={t} camZ={t * 0.03} lamps={0.6} figures={[{x: 0.2, z: 5.5 + t * 0.04, facing: 'away', t}]} />, 'dip', 'mine'),

  // ───────── Chapter 9 · investigation and aftermath ─────────
  cardShot(9, 'ch9', 'q1'),
  shot(fAt('q1'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.15]} oy="35%">
      <Court t={t} />
    </Cam>
  ), 'dip', 'court'),
  shot(fAt('q2'), (t) => <Report t={t} title="कोर्ट ऑफ़ इन्क्वायरी" stamp="संसद में पेश" stampAt={60} />, 'fade', 'room', [[60, 'stamp']]),
  shot(fAt('q3'), (t, d) => (
    <Cam t={t} d={d} z={[1.5, 1.7]} ox="68%" oy="80%">
      <Section t={t} gas={1} outburst={0.4} labels={1} />
    </Cam>
  ), 'fade', 'deep'),
  shot(fAt('q4'), (t, d) => (
    <AbsoluteFill>
      <SparkClose t={t} first={30} period={70} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.45)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontFamily: "'Rozha One', serif", fontSize: 360, color: 'rgba(255,220,170,0.85)', opacity: clamp((t - 40) / 30)}}>?</div>
    </AbsoluteFill>
  ), 'fade', 'mine'),
  shot(fAt('q5'), (t, d) => (
    <Cam t={t} d={d} z={[1.05, 1.15]}>
      <Parliament t={t} />
    </Cam>
  ), 'dip', 'room'),
  shot(fAt('q6'), (t) => <Conference t={t} />, 'fade', 'room'),
  shot(fAt('q7'), (t) => <Report t={t} title="नई जाँच की माँग" stamp="अस्वीकार" stampAt={50} />, 'cut', 'room', [[50, 'stamp']]),
  shot(fAt('q8'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1, 1.08]}>
        <Pithead t={t} era="1958" sky="sepia" workers={0.4} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.25)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'dip', 'surface58'),
  shot(fAt('q9'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.1]}>
      <Conference t={t} />
    </Cam>
  ), 'fade', 'room'),
  shot(fAt('q10'), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={3 + t * 0.02} lamps={0.9} figures={[{x: -0.3, z: 6.2 + t * 0.03, facing: 'away', t}, {x: 0.4, z: 7 + t * 0.03, facing: 'away', t, phase: 1.5}]} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
      <Checklist
        t={t}
        title="1958 · राष्ट्रीय सम्मेलन की सिफ़ारिशें"
        items={[
          {text: 'मज़दूरों के चुने प्रतिनिधि करें निरीक्षण', at: Math.round(10.7 * 30 * 0.45)},
          {text: 'गैस वाली खदानें: सिर्फ़ अनुभवी मैनेजर', at: fAt('q11') - fAt('q10') + 20},
        ]}
      />
    </AbsoluteFill>
  ), 'fade', 'mine', [[Math.round(10.7 * 30 * 0.45), 'tick'], [fAt('q11') - fAt('q10') + 20, 'tick']]),
  shot(fAt('q12'), (t) => (
    <OnDark top="#141210" bottom="#050505">
      <Timeline
        t={t}
        items={[
          {year: '1958', label: 'चिनाकुरी विस्फोट', at: 0, hot: true},
          {year: '1971–73', label: 'कोयला खदानों का राष्ट्रीयकरण', at: 30},
          {year: '1975', label: 'ईस्टर्न कोलफ़ील्ड्स लिमिटेड', at: Math.round(11.8 * 30 * 0.6)},
        ]}
        span={460}
      />
    </OnDark>
  ), 'dip', 'history', [[30, 'tick'], [Math.round(11.8 * 30 * 0.6), 'tick']]),
  shot(fAt('q13'), (t, d) => (
    <MapView t={t} zoom={lerp(1.2, 1.5, easeInOut(clamp(t / d)))} field={0.5} marks={[{id: 'chinakuri', k: clamp(t / 15), hot: true, label: 'चिनाकुरी · सोदपुर एरिया (ECL)', left: true}, {id: 'asansol', k: 1}]} />
  ), 'fade', 'map'),
  shot(fAt('q14'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.06]}>
      <Pithead t={t} era="2026" sky="dawn" workers={1} smoke={0.4} />
    </Cam>
  ), 'dip', 'surface26'),
  shot(fAt('q15'), (t, d) => (
    <Cam t={t} d={d + 90} z={[1, 1.25]}>
      <Tunnel t={t} camZ={2 + t * 0.04} lamps={clamp(1 - t / 80) * 0.8 + 0.05} />
    </Cam>
  ), 'cut', 'mine', [[0, 'heartbeat']]),

  // ───────── Chapter 10 · what history should never forget ─────────
  cardShot(10, 'ch10', 'f1'),
  shot(fAt('f1'), (t, d) => (
    <OnDark top="#070a12" bottom="#020203">
      <DateStamp t={t} d={d} date="13 दिसंबर 2026" sub="चिनाकुरी नंबर 3 खदान" color="#e6eeff" />
    </OnDark>
  ), 'dip', 'void', [[0, 'hit']]),
  shot(fAt('f2'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1, 1.08]}>
        <Pithead t={t} era="2026" sky="night" workers={0.8} smoke={0.5} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.5)'}} />
      <OrgChart t={t - 20} />
    </AbsoluteFill>
  ), 'fade', 'night26'),
  shot(fAt('f3'), (t) => <ShiftChange t={t} />, 'dip', 'night26'),
  shot(fMid('f3', 0.62), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} shakeK={clamp(1 - t / 60)}>
        <Tunnel t={t} camZ={4} lamp={COLD} lamps={t < 8 ? 1 : 0.3} farGlow={{color: '#ff8a30', k: clamp(1 - t / 50)}} smoke={clamp(t / 40) * 0.6} embers={0.5} />
        <BlastFront t={t} k={clamp(t / 30)} />
      </Cam>
    </Rec>
  ), 'flash', 'fire', [[0, 'boom']]),
  shot(fAt('f4'), (t, d) => {
    const k = clamp(t / d);
    return (
      <MapView
        t={t}
        zoom={lerp(1.0, 1.95, easeInOut(clamp(k * 1.4)))}
        rivers={1}
        marks={[
          {id: 's58', ll: SITE58, label: '1958', k: clamp((k - 0.35) * 5), left: true},
          {id: 's26', ll: SITE26, label: '2026', k: clamp((k - 0.45) * 5), hot: true},
        ]}
        link={{a: SITE58, b: SITE26, k: clamp((k - 0.55) * 3), label: 'लगभग 1.3 किमी'}}
      />
    );
  }, 'fade', 'map'),
  shot(fAt('f5'), (t, d) => (
    <Rec t={t}>
      <Tunnel t={t} camZ={5 + t * 0.01} lamp={COLD} lamps={0.15} smoke={0.7} damage={1} figures={[{x: -0.4, z: 10.5, facing: 'toward', t, walk: false}, {x: 0.5, z: 12.5, facing: 'toward', t, walk: false, lamp: false}]} />
    </Rec>
  ), 'fade', 'mine'),
  shot(fAt('f6'), (t, d) => (
    <Cam t={t} d={d} z={[1.05, 1.2]} oy="80%">
      <Pithead t={t} era="2026" sky="night" workers={0.3} families={1} emergency={1} smoke={0.5} />
    </Cam>
  ), 'dip', 'night26', [[0, 'siren']]),
  shot(fAt('f7'), (t, d) => (
    <Rec t={t}>
      <Tunnel
        t={t}
        camZ={3}
        lamp={COLD}
        lamps={0.2}
        smoke={0.4}
        water={1}
        damage={1}
        figures={[
          {x: -0.3, z: 8.5 - t * 0.01, facing: 'toward', t, rescuer: true},
          {x: 0.45, z: 10 - t * 0.01, facing: 'toward', t, rescuer: true, phase: 2},
        ]}
      />
    </Rec>
  ), 'fade', 'water', [[0, 'pump']]),
  shot(fAt('f8'), (t, d) => <PillarPlan t={t} gas={clamp(t / (d * 0.55))} air={clamp(1 - (t - d * 0.6) / (d * 0.3))} lamps={0.6} zoom={1.12} />, 'fade', 'mine', [[0, 'hiss']]),
  shot(fAt('f9'), (t, d) => (
    <AbsoluteFill>
      <ShiftChange t={t} />
      <NoteCard t={t - 30} lines={['एक मज़दूर संगठन का दावा', 'दावे की जाँच अभी जारी है']} y={170} />
    </AbsoluteFill>
  ), 'dip', 'night26'),
  shot(fAt('f10'), (t) => (
    <AbsoluteFill>
      <Report t={t} title="जाँच जारी" />
      <AbsoluteFill style={{background: 'rgba(30,50,90,0.25)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  ), 'fade', 'room'),
  shot(fAt('f11'), (t, d) => (
    <Cam t={t} d={d} z={[1, 1.12]} oy="35%">
      <Court t={t} sepia={0} />
    </Cam>
  ), 'dip', 'court'),
  shot(fAt('f12'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[2.0, 2.3]} oy="18%">
        <Court t={t} sepia={0} />
      </Cam>
      <NoteCard t={t - 20} lines={['FIR में नामज़द 10 आरोपी गिरफ़्तार', 'आरोप अभी अदालत में साबित होने बाक़ी']} y={640} color="#9cc4ff" />
    </AbsoluteFill>
  ), 'fade', 'court'),
  shot(fAt('f13'), (t, d) => (
    <Cam t={t} d={d} z={[1.05, 1.15]} oy="85%">
      <Pithead t={t} era="2026" sky="dawn" workers={0} families={0.8} smoke={0.4} />
    </Cam>
  ), 'dip', 'surface26'),
  shot(fAt('f14'), (t) => <SplitEras t={t} mid="68 साल" />, 'wipe', 'void', [[0, 'whoosh']]),
  shot(fAt('f15'), (t) => (
    <OnDark top="#121214" bottom="#040405">
      <Timeline
        t={t}
        span={380}
        items={[
          {year: '1958', label: 'चिनाकुरी', at: 0, hot: true},
          {year: '1959', label: 'जाँच · बहस', at: 18},
          {year: '1975', label: 'ECL', at: 40},
          {year: '2026', label: 'चिनाकुरी नं. 3', at: 64, hot: true},
        ]}
      />
    </OnDark>
  ), 'fade', 'history', [[18, 'tick'], [40, 'tick'], [64, 'tick']]),
  shot(fAt('f16'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1.5, 1.6]} ox="66%" oy="80%">
        <Section t={t} era="2026" gas={1} labels={0} />
      </Cam>
      <Svg>
        <Methane t={t} n={16} k={clamp(t / 30) * 0.8} />
      </Svg>
    </AbsoluteFill>
  ), 'dip', 'deep'),
  shot(fAt('f17'), (t, d) => (
    <OnDark>
      <Svg>
        <Methane t={t} n={26} k={1} area={[80, 120, 1150, 860]} />
        <GasGauge t={t} level={9 + Math.sin(t * 0.05)} />
      </Svg>
    </OnDark>
  ), 'fade', 'mine', [[0, 'alarm']]),
  shot(fAt('f18'), (t, d) => (
    <Cam t={t} d={d} z={[1.1, 1.0]} oy="70%">
      <Memorial t={t + 500} count={176} />
    </Cam>
  ), 'dip', 'memorial'),
  shot(fAt('f19'), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={t * 0.03} lamp={COLD} lamps={1} figures={[{x: 0.4, z: 6 + t * 0.03, facing: 'away', t}]} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
      <Checklist
        t={t}
        items={[
          {text: 'गैस की लगातार निगरानी', at: 10},
          {text: 'सही वेंटिलेशन', at: Math.round(11.9 * 30 * 0.22)},
          {text: 'मज़दूरों की चेतावनी को गंभीरता से लेना', at: Math.round(11.9 * 30 * 0.36)},
        ]}
      />
    </AbsoluteFill>
  ), 'fade', 'mine', [[10, 'tick'], [Math.round(11.9 * 30 * 0.22), 'tick'], [Math.round(11.9 * 30 * 0.36), 'tick']]),
  shot(fAt('f20'), (t, d) => <Memorial t={t} count={176} rate={1.1} text="1958 · 2026" sub="चिनाकुरी के दिवंगत खनिकों की स्मृति में" />, 'dip', 'memorial', [[0, 'bell']]),
  shot(fAt('f21'), (t, d) => {
    const k = clamp((t - 30) / (d - 60));
    return (
      <AbsoluteFill>
        <Pithead t={t} era="1958" sky="sepia" workers={0.6} />
        <AbsoluteFill style={{background: 'rgba(120,80,30,0.25)', mixBlendMode: 'multiply'}} />
        <AbsoluteFill style={{opacity: k}}>
          <Pithead t={t} era="2026" sky="night" workers={0.6} emergency={0.6} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }, 'fade', 'void', [[0, 'whoosh']]),
  shot(fAt('f22'), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={2 + t * 0.01} lamps={clamp(t / 60)} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.4)'}} />
      <NoteCard t={t - 30} lines={['आपके इलाक़े की कोई भूली हुई घटना?', 'कमेंट में ज़रूर बताइए']} y={380} />
    </AbsoluteFill>
  ), 'dip', 'mine'),
  shot(fAt('f23', -0.3), (t) => <EndCard t={t} />, 'dip', 'void', [[0, 'title']]),
];

export const END = TOTAL_FRAMES;
export {fEnd};
