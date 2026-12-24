import React from 'react';
import {AbsoluteFill, random, Sequence, useCurrentFrame} from 'remotion';
import {Camera, Layer, Stage} from '../components/CameraMovement';
import {Dust, Flash, Fog, GlitchBurst, Glow, LensStreak, Rain} from '../components/Effects';
import {AIEyeDisplay, Beam, Flyers, Skyline} from '../components/environment/City';
import {Walker} from '../components/characters/Walker';
import {FaceMorph} from '../components/characters/Faces';
import {SceneTitle, Hud} from '../components/Typography';
import {DataNoise} from '../components/Transitions';
import {blink, ease, kf, shake} from '../lib/anim';
import {SHOTS} from '../timeline';

const S = SHOTS.s1;

/* 1A — Darkness. A red AI eye opens on a mega-screen; the city fades up; crane down. */
const AerialEye: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const reveal = kf(f, [2, 34], [0, 1], ease.soft);
  const open = kf(f, [3, 20], [0, 1], ease.out);
  const sk = shake('1a', f, 4);
  return (
    <Camera x={sk.x + kf(f, [0, 66], [-30, 40])} y={kf(f, [0, 66], [-420, 60], ease.inOut) + sk.y} zoom={kf(f, [0, 66], [1.22, 1.0], ease.inOut)} background="#000">
      <Layer depth={0.05}>
        <Stage>
          <defs>
            <linearGradient id="s1a-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#010205" />
              <stop offset="0.55" stopColor="#0a1626" />
              <stop offset="1" stopColor="#1a2a40" />
            </linearGradient>
            <radialGradient id="s1a-glow">
              <stop offset="0" stopColor="#ff2a3a" stopOpacity={0.55} />
              <stop offset="0.35" stopColor="#ff2a3a" stopOpacity={0.22} />
              <stop offset="1" stopColor="#ff2a3a" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-500} y={-500} width={2100} height={2900} fill="url(#s1a-sky)" opacity={reveal} />
        </Stage>
      </Layer>
      <Layer depth={0.25} opacity={reveal * 0.9}>
        <Stage>
          <Skyline id="s1a-far" seed="far1" baseY={1500} minH={300} maxH={780} top="#1a3550" bottom="#0b1a2a" windowOpacity={0.35} neonChance={0.08} t={t} />
        </Stage>
      </Layer>
      {/* mega tower with the AI eye */}
      <Layer depth={0.45}>
        <Stage>
          <g opacity={0.3 + 0.7 * reveal}>
            <path d="M 300 2600 L 330 250 L 540 120 L 750 250 L 780 2600 Z" fill="#0a111b" />
            <path d="M 540 120 L 540 -120" stroke="#0a111b" strokeWidth={14} />
            <circle cx={540} cy={-124} r={7} fill="#ff2a3a" opacity={Math.sin(t * 6) > 0 ? 1 : 0.2} />
            {new Array(40).fill(0).map((_, i) => (
              <rect key={i} x={345} y={860 + i * 44} width={390} height={4} fill="#3fe3ff" opacity={0.08 + 0.08 * (i % 3)} />
            ))}
          </g>
          <ellipse cx={540} cy={555} rx={760} ry={700} fill="url(#s1a-glow)" opacity={open * (0.85 + 0.15 * Math.sin(t * 9))} />
          <g transform="translate(345 330)">
            <AIEyeDisplay id="s1a-eye" w={390} h={450} open={open} t={t} lookX={Math.sin(t * 1.6) * 0.5} />
          </g>
          <Beam id="s1a-b1" x={540} y={760} angle={kf(f, [10, 66], [28, -18])} length={1500} width={520} opacity={0.22 * open} />
          <Beam id="s1a-b2" x={540} y={760} angle={kf(f, [10, 66], [-30, 12])} length={1500} width={420} opacity={0.15 * open} />
        </Stage>
      </Layer>
      <Layer depth={0.62} opacity={reveal}>
        <Stage>
          <Skyline id="s1a-mid" seed="mid1" baseY={1800} minH={350} maxH={900} gap={[330, 760]} top="#13243a" bottom="#060b12" windowOpacity={0.6} t={t} />
        </Stage>
      </Layer>
      <Layer depth={0.7} opacity={reveal}>
        <Fog y={1450} height={600} opacity={0.4} color="70,120,170" />
      </Layer>
      <Layer depth={0.85} opacity={reveal}>
        <Stage>
          <Flyers seed="fl1" count={9} y0={700} y1={1350} t={t} scale={1.1} />
        </Stage>
      </Layer>
      <Layer depth={1.3} opacity={reveal}>
        <Stage>
          <Skyline id="s1a-near" seed="near1" baseY={2500} minH={1900} maxH={2500} x0={-560} x1={140} minW={180} maxW={260} top="#0b131e" bottom="#020407" windowOpacity={0.5} edge="#3fe3ff" t={t} />
          <Skyline id="s1a-near2" seed="near2" baseY={2500} minH={1800} maxH={2400} x0={930} x1={1600} minW={180} maxW={260} top="#0b131e" bottom="#020407" windowOpacity={0.5} edge="#ff2a6a" t={t} />
        </Stage>
      </Layer>
      <Rain opacity={0.28 * reveal} count={110} seed="r1a" />
      <Flash at={17} color="#ff2a3a" dur={9} peak={0.16} />
    </Camera>
  );
};

/* 1B — Street level: thousands walk while the screens scan every face. */
const Crowd: React.FC<{row: number; n: number; y: number; scale: number; t: number; body: string; rim: string; reticles?: number[]; f: number}> = ({row, n, y, scale, t, body, rim, reticles = [], f}) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const seed = `c${row}-${i}`;
      const dir = random(seed + 'dir') > 0.5 ? 1 : -1;
      const hm = 0.92 + random(seed + 's') * 0.16;
      const speed = 250 * scale * hm * 0.95;
      const span = 2200;
      const x0 = random(seed + 'x') * span;
      const x = ((((x0 + dir * speed * t) % span) + span) % span) - 560;
      const hasRet = reticles.includes(i);
      const hx = x + dir * 20 * scale * hm;
      const hy = y - 312 * scale * hm;
      const lock = kf(f, [8 + i * 3, 18 + i * 3], [1.8, 1], ease.out);
      return (
        <g key={i}>
          <Walker t={t} x={x} y={y} scale={scale} dir={dir as 1 | -1} seed={seed} body={body} rim={rim} rimWidth={2.4 / scale} />
          {hasRet ? (
            <g transform={`translate(${hx} ${hy}) scale(${lock})`} opacity={kf(f, [8 + i * 3, 12 + i * 3], [0, 1])}>
              {[
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
              ].map(([sx, sy], k) => (
                <path key={k} d={`M ${sx * 46} ${sy * 30} L ${sx * 46} ${sy * 52} L ${sx * 24} ${sy * 52}`} transform={`translate(0 ${0})`} stroke="#ff2a3a" strokeWidth={4} fill="none" />
              ))}
              <line x1={-60} y1={0} x2={60} y2={0} stroke="#ff2a3a" strokeWidth={1.5} opacity={0.6} />
            </g>
          ) : null}
        </g>
      );
    })}
  </>
);

const Street: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30 + 2.2;
  const sk = shake('1b', f, 5, 0.05);
  return (
    <Camera x={kf(f, [0, 72], [-140, 140], ease.linear) + sk.x} y={sk.y + kf(f, [0, 72], [20, -10])} zoom={kf(f, [0, 72], [1.08, 1.02])} rot={sk.r} background="#03050a">
      <Layer depth={0.15}>
        <Stage>
          <rect x={-500} y={-500} width={2100} height={2900} fill="#060b14" />
          <Skyline id="s1b-wall" seed="wall1b" baseY={1300} minH={900} maxH={1500} minW={200} maxW={340} top="#101c2c" bottom="#05080e" windowOpacity={0.55} neonChance={0.4} t={t} />
          <g transform="translate(-180 260)">
            <rect x={-20} y={-20} width={600} height={500} fill="#020306" />
            <AIEyeDisplay id="s1b-eye" w={560} h={460} open={1} t={t} lookX={Math.sin(t * 1.3)} />
          </g>
          <g transform="translate(720 330)">
            <rect x={-20} y={-20} width={520} height={420} fill="#020306" />
            <AIEyeDisplay id="s1b-eye2" w={480} h={380} open={0.85} t={t + 3} color="#ff3b4a" lookX={-Math.sin(t * 1.1)} />
          </g>
          <Beam id="s1b-b1" x={100} y={720} angle={kf(f, [0, 72], [-25, 10])} length={1300} width={460} opacity={0.2} />
          <Beam id="s1b-b2" x={960} y={710} angle={kf(f, [0, 72], [30, -6])} length={1300} width={380} opacity={0.18} />
        </Stage>
      </Layer>
      <Layer depth={0.35}>
        <Stage>
          <Crowd row={0} n={22} y={1240} scale={0.42} t={t} body="#0b1220" rim="#5aa7c7" f={f} />
        </Stage>
      </Layer>
      <Layer depth={0.45}>
        <Fog y={1180} height={380} opacity={0.45} color="90,150,200" seed="f1b" />
      </Layer>
      <Layer depth={0.6}>
        <Stage>
          <Crowd row={1} n={15} y={1420} scale={0.62} t={t} body="#090f1a" rim="#6fd8f5" f={f} />
        </Stage>
      </Layer>
      <Layer depth={0.85}>
        <Stage>
          <defs>
            <linearGradient id="s1b-wet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14283a" />
              <stop offset="1" stopColor="#020407" />
            </linearGradient>
          </defs>
          <rect x={-500} y={1640} width={2100} height={900} fill="url(#s1b-wet)" />
          {new Array(18).fill(0).map((_, i) => (
            <rect key={i} x={-400 + i * 120} y={1650} width={10 + (i % 3) * 8} height={500} fill={i % 4 === 0 ? '#ff2a3a' : '#3fe3ff'} opacity={0.12} />
          ))}
          <Crowd row={2} n={9} y={1660} scale={0.92} t={t} body="#070c15" rim="#8ff0ff" reticles={[1, 4, 6]} f={f} />
        </Stage>
      </Layer>
      <Layer depth={1.6} blur={5}>
        <Stage>
          <Crowd row={3} n={4} y={2250} scale={1.7} t={t} body="#020306" rim="#1a3446" f={f} />
        </Stage>
      </Layer>
      <Rain opacity={0.3} count={120} seed="r1b" />
      <Hud x={80} y={300} text="◉ SURVEILLANCE GRID · ACTIVE" color="#ff3b4a" size={28} opacity={kf(f, [6, 14], [0, 1]) * (f % 16 < 12 ? 1 : 0.4)} />
      <Hud x={80} y={340} text={`SUBJECTS ANALYZED: ${Math.floor(kf(f, [6, 72], [10442, 98810], ease.linear)).toLocaleString('en-US')}`} color="#9fe9ff" size={26} opacity={kf(f, [10, 18], [0, 1])} />
    </Camera>
  );
};

/* 1C — The human face is scanned and becomes a machine. */
const FaceShot: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30 + 4.6;
  const p = kf(f, [6, 46], [0, 1], ease.inOut);
  const sk = shake('1c', f, 3);
  return (
    <Camera zoom={kf(f, [0, 72], [1.0, 1.2], ease.soft)} rot={kf(f, [0, 72], [0, 1.6])} x={sk.x} y={sk.y + kf(f, [0, 72], [0, 60])} background="#02040a">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 55%, #0d2a3d 0%, #03060c 70%)'}} />
        <Dust count={60} seed="d1c" color="#7fe9ff" opacity={0.5} />
      </Layer>
      <Layer depth={0.5}>
        <Glow x={540} y={1050} r={700} color={p > 0.5 ? '63,227,255' : '255,180,120'} opacity={0.35} />
      </Layer>
      <Layer depth={1}>
        <Stage>
          <g transform="translate(120 560) scale(1.4)">
            <FaceMorph
              id="s1c"
              progress={p}
              t={t}
              expr={{blink: blink(f + 40, 'b1c', 60), lookY: kf(f, [0, 30], [-2, -6]), lookX: Math.sin(f * 0.15) * 3, browInner: kf(f, [10, 34], [0, 8]), mouthOpen: kf(f, [20, 40], [0, 0.25])}}
            />
          </g>
        </Stage>
      </Layer>
      <LensStreak x={540} y={1037} width={1300} opacity={kf(f, [44, 50, 64], [0, 1, 0.4])} />
      <DataNoise from={10} dur={36} seed="dn1c" />
      <GlitchBurst from={0} dur={6} seed="g1c" />
      <Flash at={13} color="#bff6ff" dur={8} peak={0.5} />
    </Camera>
  );
};

export const Scene01: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="1A Aerial · AI eye" from={S[0]} durationInFrames={S[1] - S[0]}>
      <AerialEye />
    </Sequence>
    <Sequence name="1B Street · surveillance" from={S[1]} durationInFrames={S[2] - S[1]}>
      <Street />
    </Sequence>
    <Sequence name="1C Face · human to machine" from={S[2]} durationInFrames={S[3] - S[2]}>
      <FaceShot />
    </Sequence>
    <Sequence name="Title · WHAT IF AI BECOMES SMARTER" from={S[2] + 13} durationInFrames={S[3] - S[2] - 13}>
      <SceneTitle
        dur={S[3] - S[2] - 13}
        top={210}
        size={104}
        stagger={2}
        lines={[
          [{text: 'WHAT'}, {text: 'IF'}, {text: 'AI', hl: true}, {text: 'BECOMES'}],
          [{text: 'SMARTER', hl: true}, {text: 'THAN'}, {text: 'US?'}],
        ]}
      />
    </Sequence>
  </AbsoluteFill>
);
