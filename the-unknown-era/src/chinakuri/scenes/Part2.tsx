/** Chapters 4–7: before the disaster, 19 February 1958, the struggle to survive, the rescue. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, lerp} from '../../ww3doc/lib/math';
import {AMBER} from '../components/Atmos';
import {DateStamp, Memorial, Statement} from '../components/Cards';
import {Court} from '../components/Civic';
import {LoneLamp, SparkClose} from '../components/Extras';
import {BlastFront, Methane, PillarPlan, VentFan} from '../components/Machines';
import {Section} from '../components/Section';
import {Pithead} from '../components/Surface';
import {Tunnel} from '../components/Tunnel';
import {H, W} from '../lib/time';
import {Cam, CShot, fAt, fMid, OnDark, Rec, shot} from './kit';
import {cardShot} from './Part1';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {children}
  </svg>
);

export const part2 = (): CShot[] => [
  // ───────── Chapter 4 · before ─────────
  cardShot(4, 'ch4', 'p1'),
  shot(fAt('p1'), (t, d) => (
    <Cam t={t} d={d} z={[1.5, 1.5]} y={[300, -380]}>
      <Section t={t} shaft={clamp(t / (d * 0.8))} cage={clamp(t / d)} labels={0.8} />
    </Cam>
  ), 'dip', 'deep', [[0, 'cage']]),
  shot(fAt('p2'), (t, d) => <Section t={t} ruler={lerp(0, 0.62, clamp(t / d))} labels={0.6} />, 'fade', 'deep'),
  shot(fAt('p3'), (t, d) => <Section t={t} ruler={lerp(0.62, 1, clamp(t / (d * 0.8)))} labels={0.6} />, 'cut', 'deep', [[40, 'tick']]),
  shot(fAt('p4'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1, 1.06]} shakeK={0.05}>
        <Tunnel t={t} camZ={3 + t * 0.012} lamp="#ffa050" lamps={0.9} fog={0.6} figures={[{x: -0.3, z: 9.5, facing: 'toward', t, walk: false}]} />
      </Cam>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(255,80,20,0.12) 0%, rgba(120,20,0,0.3) 100%)', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  ), 'fade', 'mine', [[0, 'creak']]),
  shot(fAt('p5'), (t, d) => (
    <Cam t={t} d={d} z={[1.3, 1.5]} ox="65%" oy="80%">
      <Section t={t} gas={clamp(t / 60) * 0.5} labels={0} />
    </Cam>
  ), 'fade', 'deep'),
  shot(fAt('p6'), (t, d) => (
    <Cam t={t} d={d} z={[1.6, 1.8]} ox="70%" oy="80%">
      <Section t={t} gas={0.5} labels={1} />
    </Cam>
  ), 'cut', 'deep'),
  shot(fAt('p7'), (t, d) => (
    <Cam t={t} d={d} z={[1.8, 2.1]} ox="72%" oy="83%">
      <Section t={t} gas={lerp(0.5, 1, clamp(t / d))} labels={1} />
    </Cam>
  ), 'cut', 'deep', [[0, 'hiss']]),
  shot(fAt('p8'), (t, d) => (
    <Cam t={t} d={d} z={[2.4, 2.8]} ox="72%" oy="83%" shakeK={0.04}>
      <Section t={t} gas={1} outburst={0.05 + 0.03 * Math.sin(t * 0.2)} labels={0} />
    </Cam>
  ), 'fade', 'deep', [[0, 'creak']]),
  shot(fAt('p9'), (t, d) => <Tunnel t={t} camZ={10 + t * 0.02} lamps={0.6} figures={[{x: 0.3, z: 12 + t * 0.03, facing: 'away', t}]} />, 'dip', 'mine'),
  shot(fAt('p10'), (t, d) => (
    <Cam t={t} d={d + 140} z={[1, 1.12]} oy="35%">
      <Court t={t} />
    </Cam>
  ), 'fade', 'court'),

  // ───────── Chapter 5 · when disaster struck ─────────
  cardShot(5, 'ch5', 'd1'),
  shot(fAt('d1'), (t, d) => (
    <OnDark top="#140e0a" bottom="#020202">
      <DateStamp t={t} d={d} date="19 फ़रवरी 1958" sub="चिनाकुरी कोलियरी · पिट 1 और 2" />
    </OnDark>
  ), 'dip', 'void', [[0, 'hit']]),
  shot(fAt('d2'), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1.5, 1.75]} ox="66%" oy="80%">
        <Section t={t} gas={0.8} outburst={lerp(0, 0.6, clamp((t - d * 0.4) / (d * 0.6)))} labels={1} />
      </Cam>
    </Rec>
  ), 'fade', 'deep', [[Math.round(9.8 * 30 * 0.45), 'outburst']]),
  shot(fAt('d3'), (t, d) => (
    <Cam t={t} d={d} z={[1.75, 1.5]} ox="66%" oy="80%">
      <Section t={t} gas={1} outburst={lerp(0.6, 1, clamp(t / d))} labels={1} />
    </Cam>
  ), 'cut', 'deep'),
  shot(fAt('d4'), (t, d) => (
    <Rec t={t}>
      <Tunnel t={t} camZ={4 + t * 0.02} lamps={0.9} fog={0.8} figures={[{x: 0.5, z: 9 + t * 0.02, facing: 'away', t, walk: false}]} />
      <AbsoluteFill style={{background: `rgba(90,160,100,${0.12 * clamp(t / 40)})`, mixBlendMode: 'screen'}} />
      <Svg>
        <Methane t={t * 1.5} n={30} k={clamp(t / 30) * 0.7} />
      </Svg>
    </Rec>
  ), 'fade', 'mine', [[0, 'hiss']]),
  shot(fAt('d5'), (t, d) => <SparkClose t={t} first={Math.round(d * 0.55)} period={300} />, 'cut', 'mine', [[Math.round(3.4 * 30 * 0.55), 'spark']]),
  shot(fAt('d6', -0.1), (t, d) => (
    <Cam t={t} d={d} shakeK={clamp(1 - t / 70)}>
      <Tunnel t={t} camZ={4} lamps={t < 6 ? 1 : 0.3} farGlow={{color: '#ff8a30', k: clamp(1 - t / 60)}} embers={clamp(t / 20)} smoke={clamp(t / 50) * 0.5} />
      <BlastFront t={t} k={clamp(t / 30)} />
    </Cam>
  ), 'flash', 'fire', [[0, 'boom']]),
  shot(fAt('d7'), (t, d) => {
    const pulses = [0, 38, 80];
    const k = pulses.reduce((acc, p) => Math.max(acc, t >= p ? Math.exp(-(t - p) / 10) : 0), 0);
    return (
      <Cam t={t} d={d} z={[1.02, 1.08]} shakeK={0.2 + k * 0.8}>
        <Tunnel t={t} camZ={5} lamps={0.2} damage={0.9} embers={1} smoke={0.5} farGlow={{color: '#ff6a20', k: 0.35 + 0.65 * k}} />
      </Cam>
    );
  }, 'cut', 'fire', [[0, 'fireRoar'], [38, 'boomFar'], [80, 'boomFar']]),
  shot(fAt('d8'), (t, d) => (
    <Section t={t} gas={0} outburst={1} blast={clamp(t / (d * 0.5))} smoke={clamp((t - d * 0.45) / 40)} labels={0} miners={1} />
  ), 'cut', 'fire', [[0, 'rush']]),
  shot(fMid('d8', 0.52), (t, d) => (
    <Cam t={t} d={d} shakeK={0.35}>
      <Tunnel t={t * 1.6} camZ={4 - t * 0.05} lamps={0.15} smoke={0.9} embers={1.2} damage={1} farGlow={{color: '#ff6a20', k: 0.5}} />
    </Cam>
  ), 'cut', 'fire'),
  shot(fAt('d9'), (t, d) => (
    <OnDark top="#1a1612" bottom="#050404">
      <Cam t={t} d={d} z={[1.05, 1.15]}>
        <Svg>
          <VentFan t={t} spin={Math.max(0, 1 - t / (d * 0.8))} broken={clamp(t / 40)} x={W / 2} y={H / 2} s={1.1} />
        </Svg>
      </Cam>
    </OnDark>
  ), 'fade', 'surface58', [[0, 'fanStop']]),
  shot(fAt('d10'), (t, d) => (
    <AbsoluteFill>
      <Cam t={t} d={d} z={[1, 1.1]}>
        <Pithead t={t} era="1958" sky="dusk" workers={1.2} emergency={0.8} smoke={1.6} />
      </Cam>
    </AbsoluteFill>
  ), 'dip', 'surface58', [[0, 'bellAlarm']]),
  shot(fAt('d11'), (t, d) => <LoneLamp t={t} fade={clamp(t / (d + 70)) * 0.5} smoke={0.3} />, 'dip', 'void'),
  shot(fAt('d12'), (t) => <Memorial t={t} count={176} rate={0.9} />, 'fade', 'memorial', [[0, 'bell']]),

  // ───────── Chapter 6 · struggle for survival ─────────
  cardShot(6, 'ch6', 's1'),
  shot(fAt('s1'), (t, d) => (
    <Rec t={t}>
      <Tunnel t={t} camZ={3} lamps={0.3} smoke={0.6} damage={1} figures={[{x: 0.2, z: 7 - t * 0.006, facing: 'toward', t: t * 0.5}]} />
    </Rec>
  ), 'dip', 'mine', [[0, 'cough']]),
  shot(fAt('s2'), (t, d) => (
    <Cam t={t} d={d} z={[1.0, 1.06]} shakeK={0.5}>
      <Tunnel t={t} camZ={6 + t * 0.008} lamps={0.1} smoke={0.5} damage={1} dust={2} figures={[{x: -0.2, z: 11 + t * 0.008, facing: 'away', t, walk: false}]} />
    </Cam>
  ), 'cut', 'mine', [[0, 'debris']]),
  shot(fAt('s3'), (t, d) => (
    <AbsoluteFill>
      <Tunnel t={t} camZ={7 + t * 0.01} lamps={0.1} smoke={0.8} damage={1} />
      <AbsoluteFill style={{background: 'rgba(80,110,80,0.12)', mixBlendMode: 'screen'}} />
      <Svg>
        <Methane t={t} co n={20} k={clamp(t / 20)} />
      </Svg>
    </AbsoluteFill>
  ), 'fade', 'mine'),
  shot(fAt('s4'), (t, d) => <PillarPlan t={t} air={clamp(1 - t / (d * 0.6))} gas={clamp(t / d)} lamps={0.4} zoom={1.15} />, 'fade', 'mine'),
  shot(fAt('s5'), (t, d) => (
    <Rec t={t} tag={false}>
      <Tunnel
        t={t}
        camZ={2 + t * 0.03}
        lamps={0.1}
        smoke={0.55}
        damage={0.8}
        farGlow={{color: '#bcd8ff', k: 0.5 + 0.1 * Math.sin(t * 0.05)}}
        figures={[
          {x: -0.3, z: 5.5 + t * 0.04, facing: 'away', t},
          {x: 0.4, z: 7 + t * 0.04, facing: 'away', t, phase: 2},
        ]}
      />
    </Rec>
  ), 'fade', 'mine', [[0, 'steps']]),
  shot(fAt('s6'), (t, d) => (
    <Cam t={t} d={d} z={[1.04, 1.1]}>
      <Tunnel t={t} camZ={t * 0.04} lamps={0.1} smoke={0.8} damage={1} vx={Math.sin(t * 0.02) * 220} sway={2} figures={[{x: 0.1, z: 6 + t * 0.04, facing: 'away', t}]} />
    </Cam>
  ), 'cut', 'mine', [[0, 'heartbeat']]),
  shot(fAt('s7'), (t, d) => <Tunnel t={t} camZ={5} lamps={0.1} smoke={0.75} damage={1} figures={[{x: 0.05, z: 10.5 - t * 0.004, facing: 'toward', t: t * 0.6}]} />, 'cut', 'mine'),
  shot(fAt('s8'), (t, d) => <Tunnel t={t} camZ={12 + t * 0.008} lamps={0.25} smoke={0.4} fog={0.6} damage={0.5} />, 'dip', 'void'),
  shot(fAt('s9'), (t, d) => (
    <OnDark>
      <Statement t={t} d={d + 40} lines={['हम उनके शब्द नहीं गढ़ेंगे']} size={76} color="#e8dcc8" />
    </OnDark>
  ), 'dip', 'void'),
  shot(fAt('s10'), (t, d) => {
    const fade = clamp((t - (fAt('s11') - fAt('s10'))) / 50);
    return (
      <Tunnel
        t={t}
        camZ={3}
        lamps={1 - fade}
        fog={0.7}
        figures={[-0.9, -0.3, 0.3, 0.9].map((x, i) => ({x, z: 7.5 + i * 1.6, facing: 'toward' as const, t, walk: false, lamp: fade < 0.3 + i * 0.15}))}
      />
    );
  }, 'dip', 'memorial'),

  // ───────── Chapter 7 · rescue ─────────
  cardShot(7, 'ch7', 'r1'),
  shot(fAt('r1'), (t, d) => (
    <Cam t={t} d={d} z={[1.05, 1.15]} ox="45%">
      <Pithead t={t} era="1958" sky="night" workers={1.4} emergency={0.7} smoke={1.4} />
    </Cam>
  ), 'dip', 'surface58'),
  shot(fAt('r2'), (t, d) => (
    <Rec t={t}>
      <Tunnel
        t={t}
        camZ={2 + t * 0.02}
        lamps={0.15}
        smoke={0.6}
        damage={0.7}
        figures={[
          {x: -0.4, z: 5 + t * 0.03, facing: 'away', t, rescuer: true},
          {x: 0.35, z: 6.2 + t * 0.03, facing: 'away', t, rescuer: true, phase: 1.6},
          {x: 0, z: 7.8 + t * 0.03, facing: 'away', t, rescuer: true, phase: 3},
        ]}
      />
    </Rec>
  ), 'fade', 'mine', [[0, 'breath']]),
  shot(fAt('r3'), (t, d) => (
    <Cam t={t} d={d} shakeK={0.12}>
      <Tunnel t={t} camZ={6} lamps={0.1} smoke={0.85} embers={0.8} damage={1} farGlow={{color: '#ff6a20', k: 0.4}} figures={[{x: 0.1, z: 10.5, facing: 'away', t, rescuer: true, walk: false}]} />
    </Cam>
  ), 'cut', 'fire', [[0, 'breath']]),
  shot(fAt('r4'), (t, d) => (
    <Cam t={t} d={d} z={[1.2, 1.35]} ox="60%" oy="76%">
      <Section t={t} outburst={0} smoke={0.7} fire={1} labels={0} miners={0} />
    </Cam>
  ), 'fade', 'fire', [[30, 'boomFar']]),
  shot(fAt('r5'), (t, d) => (
    <Cam t={t} d={d} z={[1.1, 1.2]} oy="65%">
      <Pithead t={t} era="1958" sky="night" workers={0} families={0.4} emergency={0.5} smoke={1.8} />
    </Cam>
  ), 'dip', 'surface58'),
  shot(fAt('r6'), (t, d) => (
    <Cam t={t} d={d + 100} z={[1.15, 1.3]} ox="45%" oy="76%">
      <Section t={t} smoke={0.8} fire={clamp(1 - t / 60)} sealed={clamp(t / (d * 0.8))} labels={0} miners={0} />
    </Cam>
  ), 'fade', 'deep', [[10, 'thud'], [40, 'thud']]),
  shot(fAt('r7'), (t, d) => (
    <Cam t={t} d={d} z={[1.3, 1.3]} ox="45%" oy="76%">
      <Section t={t} smoke={0.5} sealed={1} flood={clamp(t / (d * 0.9))} labels={0} miners={0} />
    </Cam>
  ), 'cut', 'water', [[0, 'water']]),
  shot(fAt('r8'), (t, d) => (
    <Rec t={t}>
      <Cam t={t} d={d} z={[1.05, 1.2]} oy="85%">
        <Pithead t={t} era="1958" sky="dawn" workers={0} families={1} emergency={0.3} smoke={1} />
      </Cam>
    </Rec>
  ), 'dip', 'surface58'),
  shot(fAt('r9'), (t, d) => (
    <Cam t={t} d={d} z={[2.2, 2.5]} ox="42%" oy="28%">
      <Pithead t={t} era="1958" sky="dawn" workers={0} spin={2} smoke={0.6} />
    </Cam>
  ), 'fade', 'surface58', [[0, 'winder']]),
  shot(fAt('r10'), (t, d) => (
    <Cam t={t} d={d + 140} z={[1.7, 1.85]} ox="50%" oy="88%">
      <Pithead t={t} era="1958" sky="dawn" workers={0} families={1} smoke={0.6} />
    </Cam>
  ), 'fade', 'surface58', [[0, 'heartbeat']]),
];

export {AMBER, easeInOut};
