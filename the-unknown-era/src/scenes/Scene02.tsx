import React from 'react';
import {AbsoluteFill, random, Sequence, useCurrentFrame} from 'remotion';
import {Camera, Layer, Stage} from '../components/CameraMovement';
import {Dust, Flash, GlitchBurst, LensStreak, LightRays} from '../components/Effects';
import {ElonPortrait} from '../components/characters/Elon';
import {DigitalBrain, NeuralNetwork} from '../components/environment/Networks';
import {DataCenter} from '../components/environment/DataCenter';
import {FactChip, Hud, LowerThird, SceneTitle} from '../components/Typography';
import {DataNoise} from '../components/Transitions';
import {blink, ease, kf, shake} from '../lib/anim';
import {SHOTS} from '../timeline';
import {COLORS} from '../lib/fonts';

const S = SHOTS.s2;
const T0 = 7; // scene start, seconds on the master timeline

/** Elon's blazer continues past the portrait box so close-ups never show an edge. */
const Shoulders: React.FC = () => <path d="M -40 820 L -420 1500 L 1020 1500 L 640 820 Z" fill="#0b0e12" />;

/* 2A — Elon emerges from shadow; a neural network grows around his silhouette. */
const Emerge: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + f / 30;
  const key = kf(f, [4, 40], [0, 1], ease.soft);
  const net = kf(f, [6, 84], [0, 1], ease.soft);
  const sk = shake('2a', f, 2.5);
  return (
    <Camera x={kf(f, [0, 108], [46, -34], ease.inOut) + sk.x} y={kf(f, [0, 108], [30, -10]) + sk.y} zoom={kf(f, [0, 108], [1.05, 1.16], ease.soft)} background="#020309">
      <Layer depth={0.15}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 42%, #0d2336 0%, #050a14 55%, #010205 100%)'}} />
      </Layer>
      <Layer depth={0.3} opacity={0.65}>
        <Stage>
          {/* far perspective grid: hint of a vast compute floor behind him */}
          {new Array(18).fill(0).map((_, i) => {
            const y = 1240 + Math.pow(i / 17, 1.8) * 900;
            return <line key={i} x1={-400} x2={1480} y1={y} y2={y} stroke="#1d5a7a" strokeWidth={1 + i * 0.12} opacity={0.18 + i * 0.02} />;
          })}
          {new Array(24).fill(0).map((_, i) => (
            <line key={i} x1={540} y1={1240} x2={-1200 + i * 150} y2={2400} stroke="#1d5a7a" strokeWidth={1.2} opacity={0.22} />
          ))}
        </Stage>
      </Layer>
      <Layer depth={0.45}>
        <Stage>
          <NeuralNetwork
            seed="s2a-net"
            count={130}
            cx={540}
            cy={820}
            rx={760}
            ry={900}
            t={t}
            reveal={net}
            links={3}
            nodeSize={4.5}
            lineWidth={1.5}
            opacity={0.9}
            exclude={{cx: 540, cy: 860, rx: 300, ry: 560}}
            origin={[540, 760]}
          />
        </Stage>
      </Layer>
      <Layer depth={0.6} opacity={0.6}>
        <Stage>
          <NeuralNetwork seed="s2a-net2" count={60} cx={540} cy={700} rx={900} ry={1100} t={t + 3} reveal={kf(f, [30, 100], [0, 1])} links={2} nodeSize={3} lineWidth={1} color="#8df0ff" pulseColor="#ffd21f" exclude={{cx: 540, cy: 860, rx: 330, ry: 600}} />
        </Stage>
      </Layer>
      <LightRays x={180} y={300} color="63,227,255" count={7} spread={50} length={1700} opacity={0.18 * net} seed="s2a-rays" angle={28} />
      <Layer depth={1}>
        <Stage>
          <g transform="translate(75 372) scale(1.55)">
            <Shoulders />
            <ElonPortrait
              id="s2a-elon"
              keyAmount={key}
              rimAmount={kf(f, [0, 26], [0, 1])}
              blink={blink(f, 's2a', 78)}
              lookX={kf(f, [20, 60], [-4, 1])}
              lookY={-1}
              turn={kf(f, [0, 108], [-0.35, 0.05], ease.inOut)}
              smile={0.12}
            />
          </g>
        </Stage>
      </Layer>
      {/* emerge from shadow */}
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 60%)', opacity: 1 - key * 0.75}} />
      <AbsoluteFill style={{background: '#000', opacity: kf(f, [0, 16], [0.9, 0])}} />
      <Layer depth={1.5} blur={7} opacity={0.6}>
        <Dust count={26} seed="s2a-fg" color="#8df0ff" opacity={0.9} size={3.5} drift={1.4} />
      </Layer>
      <LensStreak x={260} y={560} width={1200} opacity={kf(f, [8, 20, 60], [0, 0.8, 0.25])} />
    </Camera>
  );
};

/* 2B — Extreme close-up, lateral track across his eyes; data reflected in them. */
const CloseUp: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[1] + f) / 30;
  const meanwhile = S[1] + f >= 155 - 3; // "Meanwhile" at 12.16 s
  const turnP = kf(f, [44, 70], [0, 1], ease.inOut);
  const sk = shake('2b', f, 2);
  return (
    <Camera x={kf(f, [0, 92], [70, -70], ease.linear) + sk.x} y={kf(f, [0, 92], [-20, 24]) + sk.y} zoom={kf(f, [0, 92], [1.0, 1.1], ease.soft)} rot={kf(f, [0, 92], [0.8, -0.8])} background="#020309">
      <Layer depth={0.25}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 40% 40%, #0c2033 0%, #02050b 80%)'}} />
        <Stage>
          <NeuralNetwork seed="s2b-bg" count={80} cx={540} cy={900} rx={900} ry={1200} t={t} reveal={1} links={2} nodeSize={3} lineWidth={1} opacity={0.45} />
        </Stage>
      </Layer>
      <Layer depth={1}>
        <Stage>
          <g transform="translate(-330 -214) scale(2.9)">
            <Shoulders />
            <ElonPortrait
              id="s2b-elon"
              keyAmount={1}
              rimAmount={1}
              blink={blink(f + 20, 's2b', 70)}
              lookX={kf(f, [0, 40, 50, 92], [-5, -5, 3, 3])}
              lookY={kf(f, [0, 92], [-1, 1])}
              turn={kf(turnP, [0, 1], [0.05, 0.28])}
              rim={meanwhile ? '#ffb347' : '#3fe3ff'}
              smile={0.08}
            />
          </g>
        </Stage>
      </Layer>
      {/* holographic data band sweeping over the face */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(63,227,255,0) 0%, rgba(63,227,255,0.16) 48%, rgba(220,250,255,0.35) 50%, rgba(63,227,255,0.12) 52%, rgba(63,227,255,0) 100%)',
          transform: `translateY(${kf(f, [6, 40], [-1100, 1100], ease.inOut)}px)`,
          mixBlendMode: 'screen',
        }}
      />
      <Layer depth={1.7} blur={9} opacity={0.75}>
        <Stage>
          {new Array(10).fill(0).map((_, i) => (
            <circle key={i} cx={random(`s2b-b${i}`) * 1400 - 160} cy={random(`s2b-by${i}`) * 2000} r={14 + random(`s2b-br${i}`) * 26} fill={i % 3 === 0 ? '#ffb347' : '#3fe3ff'} opacity={0.35} />
          ))}
        </Stage>
      </Layer>
      <Hud x={80} y={330} text="◉ ARCHIVE  ·  PUBLIC REMARKS ON AI RISK" color={COLORS.cyan} size={24} opacity={kf(f, [2, 10, 80, 90], [0, 0.85, 0.85, 0])} />
      <GlitchBurst from={44} dur={6} seed="s2b-g" intensity={0.7} />
    </Camera>
  );
};

/* 2C — Dolly down an endless data-center aisle: the scale of modern AI compute. */
const DataHall: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[2] + f) / 30;
  const sk = shake('2c', f, 3, 0.07);
  return (
    <Camera x={sk.x} y={sk.y} zoom={kf(f, [0, 60], [1.0, 1.08])} rot={kf(f, [0, 60], [-1.4, 0.6])} background="#01030a">
      <Layer depth={1}>
        <Stage>
          <DataCenter id="s2c-dc" t={t} zc={kf(f, [0, 60], [0, 7.5], ease.linear)} vpX={540 + Math.sin(f * 0.05) * 30} vpY={880} accent="#3fe3ff" />
        </Stage>
      </Layer>
      <LightRays x={540} y={420} color="140,240,255" count={9} spread={70} length={1600} opacity={0.14} seed="s2c-rays" angle={0} />
      <Layer depth={1.4} blur={5} opacity={0.7}>
        <Dust count={40} seed="s2c-d" color="#bff6ff" opacity={0.8} drift={2.6} />
      </Layer>
      <Hud x={80} y={414} text="AI DATA CENTER  ·  ILLUSTRATION" color={COLORS.cyanSoft} size={22} opacity={kf(f, [6, 14], [0, 0.75])} />
      <DataNoise from={0} dur={8} seed="s2c-n" />
    </Camera>
  );
};

/** One "racing" light trail climbing toward the brain. */
const RaceStream: React.FC<{i: number; f: number}> = ({i, f}) => {
  const sx = 60 + random(`rs-x${i}`) * 960;
  const c1x = sx + (random(`rs-c${i}`) - 0.5) * 900;
  const d = `M ${sx} 2150 C ${c1x} 1700 ${1080 - c1x} 1250 540 860`;
  const speed = 0.014 + random(`rs-s${i}`) * 0.012;
  const delay = random(`rs-d${i}`) * 14;
  const p = Math.min(1.25, Math.max(0, (f - delay) * speed));
  const colors = ['#3fe3ff', '#ffb347', '#ff2a3a', '#f4f7fb', '#9a7bff', '#3fe3ff', '#ffd21f'];
  const col = colors[i % colors.length];
  const seg = 0.22;
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeOpacity={0.08} strokeWidth={2} />
      <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${seg} 3`} strokeDashoffset={seg - p} opacity={0.35} filter="url(#s2d-blur)" />
      <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={`${seg} 3`} strokeDashoffset={seg - p} />
    </g>
  );
};

/* 2D — A digital brain grows over rows of servers while light trails race into it. */
const Race: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[3] + f) / 30;
  const sk = shake('2d', f, 2.5);
  const surge = kf(f, [40, 57], [0, 1], ease.in); // "...powerful AI."
  return (
    <Camera x={sk.x + kf(f, [0, 70], [-30, 20])} y={kf(f, [0, 70], [180, -40], ease.inOut) + sk.y} zoom={kf(f, [0, 52, 70], [1.0, 1.12, 1.32], ease.inOut)} background="#010208">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 42%, #0f2a40 0%, #040a16 50%, #010206 100%)'}} />
        <Dust count={50} seed="s2d-st" color="#8df0ff" opacity={0.45} size={2} drift={0.3} />
      </Layer>
      <Layer depth={0.55}>
        <Stage>
          <defs>
            <filter id="s2d-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <radialGradient id="s2d-core">
              <stop offset="0" stopColor="#bff6ff" stopOpacity={0.55} />
              <stop offset="0.4" stopColor="#3fe3ff" stopOpacity={0.18} />
              <stop offset="1" stopColor="#3fe3ff" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={540} cy={860} rx={620 + surge * 160} ry={560 + surge * 140} fill="url(#s2d-core)" opacity={0.6 + surge * 0.4} />
          <DigitalBrain seed="s2d-brain" t={t} cx={540} cy={860} size={400 + surge * 40} rotY={0.6 + f * 0.022} rotX={0.12} fire={0.5 + surge * 0.5} build={kf(f, [0, 28], [0.35, 1], ease.out)} />
        </Stage>
      </Layer>
      {/* server rows: massive compute below the brain */}
      {[0, 1, 2].map((row) => (
        <Layer key={row} depth={0.8 + row * 0.35}>
          <Stage>
            {new Array(11 - row * 2).fill(0).map((_, i) => {
              const n = 11 - row * 2;
              const w = 150 + row * 70;
              const gap = (1080 + 700 - n * w) / (n - 1);
              const x = -350 + i * (w + gap);
              const y = 1520 + row * 190;
              const h = 520 + row * 220;
              return (
                <g key={i}>
                  <rect x={x} y={y} width={w} height={h} fill={row === 2 ? '#020409' : '#060c16'} stroke="#173248" strokeWidth={2} />
                  {new Array(12).fill(0).map((__, k) => (
                    <rect
                      key={k}
                      x={x + 14}
                      y={y + 20 + k * (24 + row * 6)}
                      width={w - 28}
                      height={4 + row}
                      fill={random(`led-${row}-${i}-${k}-${Math.floor(f / 3)}`) > 0.82 ? '#ffb347' : '#3fe3ff'}
                      opacity={0.25 + 0.6 * random(`led-${row}-${i}-${k}-${Math.floor(f / 2)}`)}
                    />
                  ))}
                </g>
              );
            })}
          </Stage>
        </Layer>
      ))}
      <Layer depth={0.9}>
        <Stage>
          {new Array(7).fill(0).map((_, i) => (
            <RaceStream key={i} i={i} f={f} />
          ))}
        </Stage>
      </Layer>
      <Hud x={540} y={300} text="THE AI RACE" align="center" color={COLORS.amber} size={30} opacity={kf(f, [4, 12, 60, 68], [0, 0.9, 0.9, 0])} />
      <Flash at={57} color="#9fefff" dur={9} peak={0.22} />
      <GlitchBurst from={63} dur={7} seed="s2d-g" intensity={0.9} />
    </Camera>
  );
};

export const Scene02: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="2A Elon emerges · neural network" from={S[0]} durationInFrames={S[1] - S[0]}>
      <Emerge />
    </Sequence>
    <Sequence name="2B Close-up · eyes" from={S[1]} durationInFrames={S[2] - S[1]}>
      <CloseUp />
    </Sequence>
    <Sequence name="2C Data center dolly" from={S[2]} durationInFrames={S[3] - S[2]}>
      <DataHall />
    </Sequence>
    <Sequence name="2D Digital brain · the race" from={S[3]} durationInFrames={S[4] - S[3]}>
      <Race />
    </Sequence>

    <Sequence name="Title · ELON MUSK'S AI WARNING" from={4} durationInFrames={100}>
      <SceneTitle
        dur={100}
        top={190}
        size={112}
        stagger={3}
        lines={[[{text: "ELON MUSK'S"}], [{text: 'AI', hl: true}, {text: 'WARNING'}]]}
      />
    </Sequence>
    <Sequence name="Lower third · Elon Musk" from={S[1] + 4} durationInFrames={84}>
      <LowerThird name="ELON MUSK" role="FOUNDER OF xAI · CEO OF TESLA & SPACEX" top={1440} dur={84} />
    </Sequence>
    <Sequence name="Fact chip · xAI founded 2023" from={S[2] + 4} durationInFrames={56}>
      <FactChip label="xAI" value="FOUNDED 2023" top={300} dur={56} />
    </Sequence>
  </AbsoluteFill>
);
