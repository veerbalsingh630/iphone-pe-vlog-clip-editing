import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Camera, Layer, Stage} from '../components/CameraMovement';
import {Dust, Flash, Fog, GlitchBurst, LensStreak, LightRays, Rain} from '../components/Effects';
import {HumanProfile, RobotProfile} from '../components/characters/Profiles';
import {RobotEye} from '../components/characters/Robot';
import {HumanFace} from '../components/characters/Faces';
import {Walker} from '../components/characters/Walker';
import {MonitorWall} from '../components/environment/Tech';
import {NeuralNetwork} from '../components/environment/Networks';
import {AIEyeDisplay, Flyers, Skyline} from '../components/environment/City';
import {Hud, SceneTitle, ScenarioTag} from '../components/Typography';
import {DataNoise} from '../components/Transitions';
import {blink, ease, kf, shake} from '../lib/anim';
import {COLORS} from '../lib/fonts';
import {SHOTS} from '../timeline';

const S = SHOTS.s4;
const T0 = 32;

/* 4A — Face to face. A human and a machine, inches apart, backlit; slow push into the gap. */
const FaceOff: React.FC = () => {
  const f = useCurrentFrame();
  const push = kf(f, [0, 102], [0, 1], ease.soft);
  const tilt = kf(f, [38, 52], [0, -7], ease.inOut); // servo at 33.4 s
  const glow = kf(f, [0, 6, 40, 46], [0.2, 0.7, 0.7, 1.2]);
  const sk = shake('4a', f, 1.6);
  return (
    <Camera x={sk.x} y={sk.y + kf(f, [0, 102], [20, -10])} zoom={1.0 + push * 0.22} background="#000">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 30% 45% at 50% 46%, #2a3946 0%, #0c1218 45%, #000 100%)'}} />
      </Layer>
      <LightRays x={540} y={-120} color="200,230,255" count={9} spread={26} length={2000} opacity={0.22} seed="4a-r" angle={0} />
      <Layer depth={0.4}>
        <Dust count={50} seed="4a-d" color="#cfe6ff" opacity={0.45} size={2.2} drift={0.4} />
      </Layer>
      <Layer depth={1}>
        <Stage>
          {/* human, left, facing right */}
          <g transform={`translate(${-150 + push * 24} 470) scale(1.32)`}>
            <HumanProfile id="4a-h" rim="#ffcf9a" blink={blink(f, '4a', 46)} />
          </g>
          {/* machine, right, facing left */}
          <g transform={`translate(${1230 - push * 24} 470) scale(-1.32 1.32)`}>
            <g transform={`rotate(${tilt} 330 640)`}>
              <RobotProfile id="4a-r" eye="#ff2a3a" glow={glow} rim="#9fe9ff" />
            </g>
          </g>
        </Stage>
      </Layer>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 74%, #000 87%)'}} />
      {/* the gap between them: a thin line of light */}
      <AbsoluteFill style={{background: 'linear-gradient(90deg, transparent 48%, rgba(220,240,255,0.10) 50%, transparent 52%)'}} />
      <Layer depth={1.6} blur={8} opacity={0.6}>
        <Dust count={14} seed="4a-fg" color="#ffffff" opacity={0.6} size={5} drift={0.8} />
      </Layer>
      <Hud x={80} y={262} text="◉ CONTACT  ·  ANALYZING HUMAN" color={COLORS.red} size={24} opacity={kf(f, [44, 52], [0, 0.9])} />
    </Camera>
  );
};

/* 4B — Macro on the machine's eye: the aperture contracts as it "decides". */
const Eye: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[1] + f) / 30;
  const ap = kf(f, [0, 8, 30, 46, 63], [0.05, 0.9, 0.55, 0.18, 0.3], ease.inOut);
  const sk = shake('4b', f, 2.4);
  return (
    <Camera x={sk.x + kf(f, [0, 63], [30, -30])} y={sk.y} zoom={kf(f, [0, 63], [1.0, 1.28], ease.in)} rot={kf(f, [0, 63], [-3, 2])} background="#000">
      <Layer depth={0.3}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, #2a0508 0%, #070103 55%, #000 100%)'}} />
      </Layer>
      <Layer depth={1}>
        <Stage>
          {/* robot face plating around the eye */}
          <path d="M -420 520 C 100 430 980 430 1500 520 L 1500 600 C 980 520 100 520 -420 600 Z" fill="#1b222c" />
          <path d="M -420 1300 C 100 1420 980 1420 1500 1300 L 1500 1380 C 980 1500 100 1500 -420 1380 Z" fill="#141a22" />
          <g transform="translate(540 900)">
            <RobotEye id="4b-eye" t={t} aperture={ap} color="#ff2a3a" r={430} />
          </g>
          {/* data reflected in the lens */}
          <g opacity={0.35} transform="translate(540 900)">
            {new Array(7).fill(0).map((_, i) => (
              <rect key={i} x={-180 + ((i * 53 + f * 4) % 300)} y={-170 + i * 46} width={60 + (i % 3) * 40} height={6} fill="#ffd0d0" />
            ))}
          </g>
        </Stage>
      </Layer>
      <LensStreak x={540} y={900} width={1400} color="255,60,70" opacity={kf(f, [0, 6, 30], [0, 1, 0.3])} />
      <Hud x={540} y={1460} text="DECISION PATH  ·  NOT INTERPRETABLE" align="center" color={COLORS.red} size={26} opacity={kf(f, [20, 28], [0, 0.9])} />
      <Flash at={0} color="#ff2a3a" dur={8} peak={0.5} />
    </Camera>
  );
};

/* 4C — A wall of screens: something evolving faster than anyone can follow. */
const Monitors: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[2] + f) / 30;
  const danger = kf(f, [10, 72], [0.05, 0.75], ease.in);
  const sk = shake('4c', f, 2);
  return (
    <Camera x={kf(f, [0, 72], [-110, 90], ease.inOut) + sk.x} y={sk.y + kf(f, [0, 72], [-40, 20])} zoom={kf(f, [0, 72], [1.05, 1.16])} background="#000">
      <Layer depth={0.75}>
        <Stage margin={500}>
          <rect x={-500} y={-500} width={2080} height={2920} fill="#020407" />
          <MonitorWall id="4c-wall" t={t * 1.6} danger={danger} cols={4} rows={5} x={-340} y={60} w={1760} h={1640} />
        </Stage>
      </Layer>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,42,58,${danger * 0.18}) 0%, transparent 70%)`}} />
      {/* a lone person stands before the wall, backlit */}
      <Layer depth={1.15}>
        <Stage margin={500}>
          <rect x={-500} y={1700} width={2080} height={700} fill="#010203" />
          <g transform="translate(470 1720) scale(1.9)">
            <path d="M 0 0 L 6 -150 C 4 -200 -4 -228 -30 -232 L -40 -232 C -62 -224 -66 -200 -66 -150 L -60 0 Z" fill="#010203" />
            <path d="M -18 -232 C -46 -232 -52 -262 -52 -278 C -52 -306 -36 -322 -16 -322 C 6 -322 20 -306 20 -280 C 20 -258 8 -232 -18 -232 Z" fill="#010203" />
            <path d="M -16 -322 C 6 -322 20 -306 20 -280 C 20 -258 8 -232 -18 -232" fill="none" stroke={danger > 0.4 ? '#ff6a6a' : '#8df0ff'} strokeWidth={2.2} opacity={0.8} />
            <path d="M -30 -232 C -4 -228 4 -200 6 -150 L 0 0" fill="none" stroke={danger > 0.4 ? '#ff6a6a' : '#8df0ff'} strokeWidth={2.2} opacity={0.7} />
          </g>
        </Stage>
      </Layer>
      <Hud x={80} y={262} text="CAPABILITY  ·  ACCELERATING" color={danger > 0.4 ? COLORS.red : COLORS.cyan} size={26} opacity={kf(f, [2, 10], [0, 0.9])} />
      <GlitchBurst from={36} dur={5} seed="4c-g" intensity={0.6} />
      <DataNoise from={0} dur={10} seed="4c-n" color="255,60,70" />
    </Camera>
  );
};

/* 4D — The human: confused, lit red by the screens. */
const Doubt: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[3] + f) / 30;
  const worry = kf(f, [0, 50], [0.2, 1], ease.inOut);
  const sk = shake('4d', f, 2.2);
  return (
    <Camera x={sk.x + kf(f, [0, 87], [-20, 20])} y={sk.y + kf(f, [0, 87], [30, -40])} zoom={kf(f, [0, 87], [1.02, 1.3], ease.inOut)} rot={kf(f, [0, 87], [1.5, -1.5])} background="#000">
      <Layer depth={0.3}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 46%, #2a070b 0%, #080204 60%, #000 100%)'}} />
        <Stage>
          <NeuralNetwork seed="4d-bg" count={60} cx={540} cy={900} rx={900} ry={1100} t={t} links={2} nodeSize={3} lineWidth={1} color="#ff2a3a" pulseColor="#ffd0d0" opacity={0.35} />
        </Stage>
      </Layer>
      <Layer depth={1}>
        <Stage>
          <g transform="translate(105 360) scale(1.45)">
            <HumanFace
              id="4d-face"
              blink={blink(f + 10, '4d', 40)}
              lookX={Math.sin(f * 0.21) * 5}
              lookY={-2}
              browInner={worry * 9}
              browKnit={worry * 0.9}
              mouthOpen={kf(f, [40, 60], [0, 0.3])}
              rim="#ff5a5a"
              screenLight="#ff2a3a"
              screenAmount={0.12 + worry * 0.2 + 0.05 * Math.sin(t * 22)}
              sweat={kf(f, [30, 70], [0, 1])}
            />
          </g>
        </Stage>
      </Layer>
      {/* flicker of the screens on his face */}
      <AbsoluteFill style={{background: '#ff2a3a', mixBlendMode: 'overlay', opacity: 0.08 + 0.05 * Math.sin(t * 31)}} />
      <Layer depth={1.6} blur={10} opacity={0.6}>
        <Stage>
          {new Array(6).fill(0).map((_, i) => (
            <rect key={i} x={-200 + i * 260} y={-300 + ((i * 410 + f * 12) % 2400)} width={140} height={260} fill="#ff2a3a" opacity={0.35} />
          ))}
        </Stage>
      </Layer>
    </Camera>
  );
};

/* 4E — The network spreads across the whole city, red. CAN WE CONTROL WHAT WE CREATE? */
const Spread: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[4] + f) / 30;
  const reveal = kf(f, [0, 90], [0.05, 1], ease.soft);
  const sk = shake('4e', f, 3);
  return (
    <Camera x={sk.x + kf(f, [0, 126], [0, 30])} y={kf(f, [0, 126], [140, -60], ease.inOut) + sk.y} zoom={kf(f, [0, 126], [1.0, 1.14], ease.soft)} rot={kf(f, [0, 126], [0, -2])} background="#000">
      <Layer depth={0.1}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #040108 0%, #1a0409 55%, #3a0a10 100%)'}} />
      </Layer>
      <Layer depth={0.3}>
        <Stage>
          <Skyline id="4e-far" seed="far4" baseY={1500} minH={300} maxH={760} top="#2a0b12" bottom="#120408" windowColor="#ff6a5a" windowOpacity={0.3} neonChance={0.05} neonColors={['#ff2a3a']} t={t} />
        </Stage>
      </Layer>
      <Layer depth={0.5}>
        <Stage>
          <NeuralNetwork seed="4e-net" count={170} cx={540} cy={900} rx={1000} ry={820} t={t} reveal={reveal} links={3} nodeSize={5} lineWidth={1.8} color="#ff2a3a" pulseColor="#ffd0d0" origin={[540, 1180]} opacity={0.95} />
        </Stage>
      </Layer>
      <Layer depth={0.62}>
        <Stage>
          <Skyline id="4e-mid" seed="mid4" baseY={1840} minH={380} maxH={980} gap={[400, 680]} top="#1a0a10" bottom="#060205" windowColor="#ff8a7a" windowOpacity={0.55} neonColors={['#ff2a3a', '#ff6a3a']} neonChance={0.12} t={t} />
          <g transform="translate(405 860)">
            <AIEyeDisplay id="4e-eye" w={270} h={300} open={kf(f, [6, 24], [0, 1], ease.out)} t={t} lookX={Math.sin(t) * 0.4} />
          </g>
        </Stage>
      </Layer>
      <Layer depth={0.75} opacity={0.6}>
        <Fog y={1350} height={700} opacity={0.5} color="120,30,40" />
      </Layer>
      <Layer depth={0.9}>
        <Stage>
          <Flyers seed="4e-fl" count={8} y0={600} y1={1300} t={t} scale={1.1} />
        </Stage>
      </Layer>
      <Layer depth={1.25}>
        <Stage>
          <rect x={-500} y={1880} width={2100} height={600} fill="#030103" />
          {new Array(9).fill(0).map((_, i) => (
            <Walker key={i} t={t + i * 0.37} x={-300 + ((i * 290 + (t - T0) * 120 * (i % 2 ? 1 : -1)) % 1800 + 1800) % 1800} y={1890} scale={1.05} seed={`4e-w${i}`} dir={i % 2 ? 1 : -1} rim="#ff6a6a" />
          ))}
        </Stage>
      </Layer>
      <Rain opacity={0.25} count={90} seed="4e-rain" color="#ffb0b0" />
      <Flash at={0} color="#ff2a3a" dur={10} peak={0.5} />
      <GlitchBurst from={0} dur={7} seed="4e-g" intensity={1} />
    </Camera>
  );
};

export const Scene04: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="4A Face to face" from={S[0]} durationInFrames={S[1] - S[0]}>
      <FaceOff />
    </Sequence>
    <Sequence name="4B Robot eye macro" from={S[1]} durationInFrames={S[2] - S[1]}>
      <Eye />
    </Sequence>
    <Sequence name="4C Monitor wall" from={S[2]} durationInFrames={S[3] - S[2]}>
      <Monitors />
    </Sequence>
    <Sequence name="4D Confused human" from={S[3]} durationInFrames={S[4] - S[3]}>
      <Doubt />
    </Sequence>
    <Sequence name="4E Network takes the city" from={S[4]} durationInFrames={S[5] - S[4]}>
      <Spread />
    </Sequence>
    <Sequence name="Tag · speculative scenario" from={6} durationInFrames={S[4] - 6}>
      <ScenarioTag text="SPECULATIVE SCENARIO" dur={S[4] - 6} />
    </Sequence>
    <Sequence name="Title · CAN WE CONTROL WHAT WE CREATE?" from={S[4] + 2} durationInFrames={S[5] - S[4] - 2}>
      <SceneTitle
        dur={S[5] - S[4] - 2}
        top={200}
        size={112}
        stagger={3}
        lines={[[{text: 'CAN'}, {text: 'WE'}, {text: 'CONTROL', hl: true}], [{text: 'WHAT'}, {text: 'WE'}, {text: 'CREATE?'}]]}
      />
    </Sequence>
  </AbsoluteFill>
);
