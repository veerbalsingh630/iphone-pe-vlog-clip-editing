import React from 'react';
import {AbsoluteFill, Interactive, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Camera, Layer, Stage} from '../components/CameraMovement';
import {Dust, Flash, GlitchBurst, LensStreak, LightRays} from '../components/Effects';
import {ElonSilhouette} from '../components/characters/Elon';
import {HumanHand, RobotHand} from '../components/characters/Hands';
import {DigitalBrain, NeuralNetwork} from '../components/environment/Networks';
import {Globe} from '../components/environment/Globe';
import {ease, kf, shake, CLAMP} from '../lib/anim';
import {anton, COLORS, rajdhani} from '../lib/fonts';
import {SHOTS} from '../timeline';

const S = SHOTS.s5;
const T0 = 47;
/** Master-timeline seconds -> frame local to scene 5. */
const L = (sec: number) => Math.round((sec - T0) * 30);

/* 5A — Elon, seen from behind, before a gigantic AI network. Slow push-in. */
const Colossus: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + f / 30;
  const grow = kf(f, [0, 110], [0.25, 1], ease.soft);
  const sk = shake('5a', f, 1.8);
  return (
    <Camera x={sk.x} y={kf(f, [0, 129], [60, -20], ease.inOut) + sk.y} zoom={kf(f, [0, 129], [1.0, 1.26], ease.soft)} background="#000">
      <Layer depth={0.1}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 50% at 50% 36%, #0e2b40 0%, #040b16 50%, #000 100%)'}} />
        <Dust count={70} seed="5a-st" color="#cfefff" opacity={0.5} size={1.8} drift={0.2} />
      </Layer>
      <Layer depth={0.25}>
        <Stage>
          <NeuralNetwork seed="5a-wide" count={150} cx={540} cy={700} rx={1150} ry={900} t={t} reveal={grow} links={3} nodeSize={3.6} lineWidth={1.2} opacity={0.7} origin={[540, 700]} />
        </Stage>
      </Layer>
      <Layer depth={0.4}>
        <Stage>
          <defs>
            <radialGradient id="5a-core">
              <stop offset="0" stopColor="#dffaff" stopOpacity={0.7} />
              <stop offset="0.3" stopColor="#3fe3ff" stopOpacity={0.25} />
              <stop offset="1" stopColor="#3fe3ff" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={540} cy={700} r={760} fill="url(#5a-core)" opacity={0.55 + 0.1 * Math.sin(t * 2)} />
          <DigitalBrain seed="5a-sphere" t={t} cx={540} cy={700} size={560} rotY={f * 0.012} rotX={0.25} fire={0.8} build={1} />
        </Stage>
      </Layer>
      <LightRays x={540} y={700} color="120,230,255" count={12} spread={80} length={1500} opacity={0.16} seed="5a-r" angle={180} />
      {/* platform */}
      <Layer depth={0.85}>
        <Stage>
          <defs>
            <linearGradient id="5a-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d2a3c" />
              <stop offset="1" stopColor="#010307" />
            </linearGradient>
          </defs>
          <rect x={-500} y={1640} width={2100} height={900} fill="url(#5a-floor)" />
          {new Array(16).fill(0).map((_, i) => (
            <line key={i} x1={540} y1={1640} x2={-1500 + i * 270} y2={2500} stroke="#3fe3ff" strokeOpacity={0.14} strokeWidth={1.5} />
          ))}
          {new Array(8).fill(0).map((_, i) => {
            const y = 1640 + Math.pow(i / 7, 1.7) * 800;
            return <line key={'h' + i} x1={-500} x2={1600} y1={y} y2={y} stroke="#3fe3ff" strokeOpacity={0.12} strokeWidth={1.5} />;
          })}
          <ellipse cx={540} cy={1650} rx={420} ry={40} fill="#3fe3ff" opacity={0.18} />
        </Stage>
      </Layer>
      <Layer depth={1}>
        <Stage>
          <g transform="translate(375 846) scale(0.55)">
            <ElonSilhouette id="5a-elon" rim="#8df0ff" glow={1} sway={Math.sin(t * 0.8) * 0.4} />
          </g>
        </Stage>
      </Layer>
      <Layer depth={1.7} blur={8} opacity={0.5}>
        <Dust count={16} seed="5a-fg" color="#8df0ff" opacity={0.9} size={4} drift={0.6} />
      </Layer>
      <LensStreak x={540} y={700} width={1300} opacity={kf(f, [0, 20, 129], [0, 0.6, 0.35])} />
    </Camera>
  );
};

/* 5B — "...our place in the world": connections spread across the whole planet. */
const Planet: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[1] + f) / 30;
  const sk = shake('5b', f, 1.5);
  return (
    <Camera x={sk.x} y={sk.y} zoom={kf(f, [0, 87], [1.32, 1.0], ease.soft)} rot={kf(f, [0, 87], [4, 0])} background="#000">
      <Layer depth={0.15}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 47%, #0b2236 0%, #02060d 45%, #000 100%)'}} />
        <Stage>
          {new Array(160).fill(0).map((_, i) => (
            <circle key={i} cx={random(`5b-s${i}`) * 1900 - 400} cy={random(`5b-sy${i}`) * 2700 - 400} r={0.8 + random(`5b-sr${i}`) * 1.8} fill="#dff4ff" opacity={0.25 + 0.5 * random(`5b-so${i}`)} />
          ))}
        </Stage>
      </Layer>
      <Layer depth={0.8}>
        <Stage>
          <Globe id="5b-globe" cx={540} cy={900} R={440} rot={0.95 + f * 0.012} tilt={-0.4} t={t} arcs={46} arcProgress={kf(f, [0, 70], [0.1, 1], ease.soft)} lights={1} seed="5b" />
        </Stage>
      </Layer>
      <Layer depth={1.1} opacity={0.55}>
        <Stage>
          <NeuralNetwork seed="5b-halo" count={60} cx={540} cy={900} rx={720} ry={720} t={t} reveal={kf(f, [10, 80], [0, 1])} links={2} nodeSize={3} lineWidth={1} exclude={{cx: 540, cy: 900, rx: 470, ry: 470}} origin={[540, 900]} />
        </Stage>
      </Layer>
      <LensStreak x={260} y={560} width={900} opacity={0.4} />
    </Camera>
  );
};

/* 5C — A human hand and a robot hand reach for each other. Slow fade to black. */
const Reach: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[2] + f) / 30;
  const r = kf(f, [0, 50], [0, 1], ease.soft);
  const fade = kf(f, [30, 54], [0, 1], ease.in);
  return (
    <Camera zoom={kf(f, [0, 60], [1.0, 1.1], ease.soft)} y={kf(f, [0, 60], [0, -10])} background="#000">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 30% at 50% 46%, #18344a 0%, #050b14 55%, #000 100%)'}} />
        <Dust count={50} seed="5c-d" color="#ffe6c8" opacity={0.4} size={2} drift={0.3} />
      </Layer>
      <Layer depth={1}>
        <Stage>
          <defs>
            <radialGradient id="5c-spark">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
              <stop offset="0.3" stopColor="#ffe7b0" stopOpacity={0.45} />
              <stop offset="1" stopColor="#3fe3ff" stopOpacity={0} />
            </radialGradient>
          </defs>
          <g transform={`translate(${kf(r, [0, 1], [-10, 130])} 900) rotate(-4) scale(1.42)`}>
            <HumanHand id="5c-h" reach={r} />
          </g>
          <g transform={`translate(${kf(r, [0, 1], [1090, 950])} 880) scale(-1.42 1.42) rotate(-4)`}>
            <RobotHand id="5c-r" reach={r} glow={0.8 + 0.2 * Math.sin(t * 6)} />
          </g>
          <circle cx={540} cy={868} r={60 + r * 90 + 10 * Math.sin(t * 5)} fill="url(#5c-spark)" opacity={r * 0.9} />
        </Stage>
      </Layer>
      <LightRays x={540} y={868} color="255,230,190" count={10} spread={180} length={900} opacity={0.14 * r} seed="5c-r" angle={0} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </Camera>
  );
};

/** One word of the final question, slammed in on its spoken syllable. */
const Word: React.FC<{text: string; at: number; size: number; color?: string; f: number}> = ({text, at, size, color = COLORS.white, f}) => {
  const p = interpolate(f, [at, at + 6], [0, 1], {...CLAMP, easing: ease.out});
  const jitter = f >= at && f < at + 5 ? (random(`w-${text}-${f}`) - 0.5) * 22 : 0;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: anton,
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: 2,
        color,
        opacity: p,
        transform: `translateX(${jitter}px) scale(${1.35 - 0.35 * p})`,
        textShadow: color === COLORS.yellow ? '0 0 28px rgba(255,210,31,0.55), 0 6px 0 rgba(0,0,0,0.6)' : '0 6px 0 rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.9)',
        margin: '0 14px',
      }}
    >
      {text}
    </span>
  );
};

/* 5D — WHO WILL CONTROL THE FUTURE? (word-synced) -> THE UNKNOWN ERA. */
const Final: React.FC = () => {
  const local = useCurrentFrame();
  const f = local + S[3]; // keep scene-5 frame numbers for word sync
  const t = T0 + f / 30;
  const logoAt = L(57.95);
  const lp = kf(f, [logoAt, logoAt + 12], [0, 1], ease.out);
  const qUp = kf(f, [logoAt - 2, logoAt + 14], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: kf(local, [0, 20], [0, 1])}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <NeuralNetwork seed="5d-bg" count={90} cx={540} cy={960} rx={720} ry={1100} t={t} links={2} nodeSize={3} lineWidth={1} opacity={0.22 + lp * 0.12} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 46%, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.85) 100%)'}} />
      {/* the question */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Interactive.Div
          name="Final question"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            translate: `0px ${-300 * qUp - 40}px`,
            scale: String(1 - 0.38 * qUp),
            opacity: 1 - 0.25 * qUp,
          }}
        >
          <div>
            <Word text="WHO" at={L(56.31)} size={150} f={f} />
            <Word text="WILL" at={L(56.43)} size={150} f={f} />
          </div>
          <div>
            <Word text="CONTROL" at={L(56.58)} size={196} color={COLORS.yellow} f={f} />
          </div>
          <div>
            <Word text="THE" at={L(57.11)} size={150} f={f} />
            <Word text="FUTURE?" at={L(57.23)} size={150} color={COLORS.yellow} f={f} />
          </div>
        </Interactive.Div>
      </AbsoluteFill>
      {/* channel mark */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Interactive.Div
          name="Channel logo"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            translate: `0px ${300 - 40 * lp}px`,
            opacity: lp,
            scale: String(1.25 - 0.25 * lp),
          }}
        >
          <svg width={180} height={110} viewBox="-90 -55 180 110" style={{marginBottom: 18}}>
            <path d="M -84 0 C -46 -48 46 -48 84 0 C 46 48 -46 48 -84 0 Z" fill="none" stroke={COLORS.cyan} strokeWidth={5} />
            <circle r={26} fill="none" stroke={COLORS.white} strokeWidth={5} />
            <circle r={9 + 3 * Math.sin(t * 4)} fill={COLORS.red} />
            <line x1={-90} y1={0} x2={-58} y2={0} stroke={COLORS.cyan} strokeWidth={3} />
            <line x1={58} y1={0} x2={90} y2={0} stroke={COLORS.cyan} strokeWidth={3} />
          </svg>
          <div style={{fontFamily: rajdhani, fontWeight: 700, fontSize: 40, letterSpacing: 22, color: COLORS.cyan, marginBottom: -4, paddingLeft: 22}}>THE</div>
          <div style={{fontFamily: anton, fontSize: 132, letterSpacing: 10, color: COLORS.white, lineHeight: 1.05, textShadow: '0 0 30px rgba(63,227,255,0.45)', paddingLeft: 10}}>UNKNOWN ERA</div>
          <div style={{width: 520 * lp, height: 4, background: COLORS.yellow, marginTop: 14, boxShadow: '0 0 18px rgba(255,210,31,0.7)'}} />
        </Interactive.Div>
      </AbsoluteFill>
      <Flash at={logoAt - S[3]} color="#dff8ff" dur={9} peak={0.3} />
      <GlitchBurst from={L(56.31) - S[3]} dur={3} seed="5d-g1" intensity={0.5} />
      <GlitchBurst from={L(56.58) - S[3]} dur={4} seed="5d-g2" intensity={0.7} />
      <GlitchBurst from={L(57.23) - S[3]} dur={4} seed="5d-g3" intensity={0.7} />
      <GlitchBurst from={logoAt - S[3]} dur={6} seed="5d-g4" intensity={1} />
    </AbsoluteFill>
  );
};

export const Scene05: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="5A Elon before the network" from={S[0]} durationInFrames={S[1] - S[0]}>
      <Colossus />
    </Sequence>
    <Sequence name="5B Connected planet" from={S[1]} durationInFrames={S[2] - S[1]}>
      <Planet />
    </Sequence>
    <Sequence name="5C Hands · fade to black" from={S[2]} durationInFrames={S[3] - S[2]}>
      <Reach />
    </Sequence>
    <Sequence name="5D Final question + logo" from={S[3]} durationInFrames={S[4] - S[3]}>
      <Final />
    </Sequence>
  </AbsoluteFill>
);
