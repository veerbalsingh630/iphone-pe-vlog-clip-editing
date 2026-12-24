import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CLAMP, kf} from '../lib/anim';
import {interpolate} from 'remotion';
import {HEIGHT, WIDTH} from '../timeline';

/** Animated 35mm-style grain (pre-rendered textures, a new one every frame). */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.075}) => {
  const f = useCurrentFrame();
  const i = f % 6;
  const ox = Math.floor(random('gx' + f) * 60) - 30;
  const oy = Math.floor(random('gy' + f) * 60) - 30;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <Img
        src={staticFile(`textures/grain-${i}.png`)}
        style={{
          position: 'absolute',
          left: -40 + ox,
          top: -40 + oy,
          width: WIDTH + 80,
          height: HEIGHT + 80,
          imageRendering: 'pixelated',
        }}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.78}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Teal/orange documentary grade + crushed blacks. */
export const ColorGrade: React.FC<{tint?: string; amount?: number}> = ({tint = '#0b3a4a', amount = 0.35}) => (
  <>
    <AbsoluteFill style={{pointerEvents: 'none', background: tint, mixBlendMode: 'soft-light', opacity: amount}} />
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: 'linear-gradient(180deg, rgba(0,8,18,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(0,4,10,0.7) 100%)',
      }}
    />
  </>
);

export const Scanlines: React.FC<{opacity?: number; size?: number}> = ({opacity = 0.12, size = 4}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity,
      background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent ${size}px)`,
    }}
  />
);

/** Diagonal rain streaks (SVG), drawn in frame coordinates. */
export const Rain: React.FC<{count?: number; seed?: string; opacity?: number; speed?: number; angle?: number; color?: string; length?: number}> = ({
  count = 120,
  seed = 'rain',
  opacity = 0.35,
  speed = 46,
  angle = 12,
  color = '#9fdcff',
  length = 70,
}) => {
  const f = useCurrentFrame();
  const drops = new Array(count).fill(0).map((_, i) => {
    const x0 = random(seed + 'x' + i) * (WIDTH + 400) - 200;
    const y0 = random(seed + 'y' + i) * (HEIGHT + 300);
    const v = speed * (0.7 + random(seed + 'v' + i) * 0.6);
    const len = length * (0.6 + random(seed + 'l' + i) * 0.8);
    const y = ((y0 + f * v) % (HEIGHT + 300)) - 150;
    const dx = Math.tan((angle * Math.PI) / 180) * len;
    const x = x0 - Math.tan((angle * Math.PI) / 180) * y;
    const o = 0.25 + random(seed + 'o' + i) * 0.75;
    return <line key={i} x1={x} y1={y} x2={x - dx} y2={y + len} stroke={color} strokeWidth={1.4} strokeOpacity={o} strokeLinecap="round" />;
  });
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, opacity}}>
      {drops}
    </svg>
  );
};

/** Floating dust / ash motes with soft glow. */
export const Dust: React.FC<{count?: number; seed?: string; color?: string; opacity?: number; drift?: number; size?: number}> = ({
  count = 50,
  seed = 'dust',
  color = '#cfefff',
  opacity = 0.6,
  drift = 0.6,
  size = 3,
}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, opacity}}>
      <defs>
        <radialGradient id={`dg-${seed}`}>
          <stop offset="0" stopColor={color} stopOpacity="1" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(seed + 'x' + i) * WIDTH + noise2D(seed + i, f * 0.006, 0) * 90 + f * drift * (random(seed + 'd' + i) - 0.3);
        const y = random(seed + 'y' + i) * HEIGHT + noise2D(seed + i, 0, f * 0.006) * 90 - f * drift * 0.6;
        const r = size * (0.4 + random(seed + 'r' + i) * 1.6);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i));
        return <circle key={i} cx={((x % WIDTH) + WIDTH) % WIDTH} cy={((y % HEIGHT) + HEIGHT) % HEIGHT} r={r * 3} fill={`url(#dg-${seed})`} opacity={tw} />;
      })}
    </svg>
  );
};

/** Slow drifting fog banks built from soft radial gradients (no blur filters). */
export const Fog: React.FC<{color?: string; opacity?: number; seed?: string; y?: number; height?: number; speed?: number}> = ({
  color = '120,190,230',
  opacity = 0.35,
  seed = 'fog',
  y = 1100,
  height = 700,
  speed = 0.5,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {new Array(6).fill(0).map((_, i) => {
        const w = 900 + random(seed + 'w' + i) * 900;
        const x = ((random(seed + 'x' + i) * 1800 + f * speed * (0.5 + random(seed + 's' + i))) % 2400) - 900;
        const yy = y + (random(seed + 'y' + i) - 0.5) * height;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: yy - height / 2,
              width: w,
              height,
              background: `radial-gradient(ellipse at center, rgba(${color},0.55) 0%, rgba(${color},0.18) 40%, rgba(${color},0) 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Volumetric light shafts from a source point. */
export const LightRays: React.FC<{x: number; y: number; color?: string; count?: number; spread?: number; length?: number; opacity?: number; seed?: string; angle?: number}> = ({
  x,
  y,
  color = '#9fe9ff',
  count = 7,
  spread = 60,
  length = 2200,
  opacity = 0.25,
  seed = 'rays',
  angle = 90,
}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, opacity, mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`lr-${seed}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {new Array(count).fill(0).map((_, i) => {
        const a = angle - spread / 2 + (spread * (i + 0.5)) / count + noise2D(seed + i, f * 0.01, 0) * 3;
        const w = 4 + random(seed + 'w' + i) * 9;
        const flick = 0.5 + 0.5 * noise2D(seed + 'f' + i, f * 0.03, 0);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} opacity={0.35 + 0.65 * flick}>
            <polygon points={`0,0 ${length},${-length * Math.tan((w * Math.PI) / 360)} ${length},${length * Math.tan((w * Math.PI) / 360)}`} fill={`url(#lr-${seed})`} />
          </g>
        );
      })}
    </svg>
  );
};

/** Anamorphic lens flare streak. */
export const LensStreak: React.FC<{x: number; y: number; width?: number; color?: string; opacity?: number}> = ({x, y, width = 1400, color = '63,227,255', opacity = 1}) => (
  <div style={{position: 'absolute', left: x - width / 2, top: y - 40, width, height: 80, opacity, pointerEvents: 'none', mixBlendMode: 'screen'}}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 37,
        height: 6,
        background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},0.55) 35%, rgba(255,255,255,0.95) 50%, rgba(${color},0.55) 65%, rgba(${color},0) 100%)`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: width * 0.3,
        width: width * 0.4,
        top: 0,
        height: 80,
        background: `radial-gradient(ellipse at center, rgba(${color},0.45) 0%, rgba(${color},0) 70%)`,
      }}
    />
  </div>
);

/** Full-frame flash (white/cyan) peaking at `at` (local frame). */
export const Flash: React.FC<{at: number; color?: string; dur?: number; peak?: number}> = ({at, color = '#ffffff', dur = 10, peak = 0.85}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 2, at, at + dur], [0, peak, 0], CLAMP);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

/** Digital glitch bars + RGB slices for a short window. */
export const GlitchBurst: React.FC<{from: number; dur?: number; seed?: string; intensity?: number}> = ({from, dur = 8, seed = 'g', intensity = 1}) => {
  const f = useCurrentFrame();
  const local = f - from;
  if (local < 0 || local > dur) return null;
  const k = Math.sin((local / dur) * Math.PI) * intensity;
  const bars = new Array(9).fill(0).map((_, i) => {
    const r = random(`${seed}-${f}-${i}`);
    if (r > 0.75 * k + 0.1) return null;
    const y = random(`${seed}-y-${f}-${i}`) * HEIGHT;
    const h = 6 + random(`${seed}-h-${f}-${i}`) * 90 * k;
    const x = (random(`${seed}-x-${f}-${i}`) - 0.5) * 300 * k;
    const c = ['rgba(63,227,255,0.55)', 'rgba(255,42,58,0.5)', 'rgba(255,255,255,0.4)', 'rgba(0,0,0,0.8)'][i % 4];
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: WIDTH * 1.2, height: h, background: c, mixBlendMode: i % 4 === 3 ? 'normal' : 'screen'}} />;
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {bars}
      <AbsoluteFill style={{background: 'rgba(63,227,255,0.08)', opacity: k, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** Black fade in/out helper. */
export const FadeBlack: React.FC<{inFrames?: number; outStart?: number; outFrames?: number}> = ({inFrames = 0, outStart, outFrames = 10}) => {
  const f = useCurrentFrame();
  let o = 0;
  if (inFrames > 0) o = Math.max(o, kf(f, [0, inFrames], [1, 0]));
  if (outStart !== undefined) o = Math.max(o, kf(f, [outStart, outStart + outFrames], [0, 1]));
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: '#000', opacity: o, pointerEvents: 'none'}} />;
};

/** Soft glowing orb (cheap bloom). */
export const Glow: React.FC<{x: number; y: number; r: number; color?: string; opacity?: number}> = ({x, y, r, color = '63,227,255', opacity = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      opacity,
      background: `radial-gradient(circle, rgba(${color},0.75) 0%, rgba(${color},0.25) 35%, rgba(${color},0) 70%)`,
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    }}
  />
);
