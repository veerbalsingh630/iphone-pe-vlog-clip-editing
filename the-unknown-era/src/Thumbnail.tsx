import React from 'react';
import {AbsoluteFill, Interactive} from 'remotion';
import {ElonPortrait} from './components/characters/Elon';
import {RobotFace} from './components/characters/Faces';
import {NeuralNetwork} from './components/environment/Networks';
import {FilmGrain, Vignette} from './components/Effects';
import {anton, COLORS} from './lib/fonts';

/**
 * Thumbnails for "What Happens When AI Becomes Smarter Than Us?"
 * Same visual language as the video: illustrated Elon Musk (left, cyan rim)
 * facing the machine (right, red optics), split by a glowing fault line.
 * No quotes are attributed to anyone; the text is the video's question.
 */

/** Jagged vertical fault line through x at the given y-range. */
const crack = (x: number, y0: number, y1: number, lean: number, seed: number) => {
  const pts: [number, number][] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const jag = i === 0 || i === n ? 0 : Math.sin(i * 2.7 + seed) * 16 + (i % 2 ? 9 : -9);
    pts.push([x + lean * (u - 0.5) + jag, y0 + (y1 - y0) * u]);
  }
  return pts;
};

const Split: React.FC<{
  id: string;
  w: number;
  h: number;
  pts: [number, number][];
  elon: string;
  robot: string;
  netScale?: number;
}> = ({id, w, h, pts, elon, robot, netScale = 1}) => {
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  const first = pts[0];
  const last = pts[pts.length - 1];
  const left = `M -20 -20 L ${first[0]} -20 ${line.replace('M', 'L')} L ${last[0]} ${h + 20} L -20 ${h + 20} Z`;
  const right = `M ${w + 20} -20 L ${first[0]} -20 ${line.replace('M', 'L')} L ${last[0]} ${h + 20} L ${w + 20} ${h + 20} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={`${id}-l`}>
          <path d={left} />
        </clipPath>
        <clipPath id={`${id}-r`}>
          <path d={right} />
        </clipPath>
        <radialGradient id={`${id}-bgl`} cx="0.3" cy="0.55" r="0.75">
          <stop offset="0" stopColor="#123a52" />
          <stop offset="0.6" stopColor="#061420" />
          <stop offset="1" stopColor="#02060b" />
        </radialGradient>
        <radialGradient id={`${id}-bgr`} cx="0.75" cy="0.55" r="0.75">
          <stop offset="0" stopColor="#5a0a12" />
          <stop offset="0.6" stopColor="#1c0306" />
          <stop offset="1" stopColor="#060102" />
        </radialGradient>
        <filter id={`${id}-blur`} x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation={10 * netScale} />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-l)`}>
        <rect width={w} height={h} fill={`url(#${id}-bgl)`} />
        <NeuralNetwork seed={`${id}-nl`} count={70} cx={w * 0.3} cy={h * 0.5} rx={w * 0.55} ry={h * 0.6} t={1.2} links={3} nodeSize={4 * netScale} lineWidth={1.4 * netScale} opacity={0.55} />
        <g transform={elon}>
          <path d="M -40 820 L -420 1500 L 1020 1500 L 640 820 Z" fill="#0b0e12" />
          <ElonPortrait id={`${id}-elon`} lookX={4} lookY={-1} turn={0.32} keyAmount={1} rimAmount={1} smile={0.02} />
        </g>
      </g>
      <g clipPath={`url(#${id}-r)`}>
        <rect width={w} height={h} fill={`url(#${id}-bgr)`} />
        <NeuralNetwork seed={`${id}-nr`} count={70} cx={w * 0.72} cy={h * 0.5} rx={w * 0.55} ry={h * 0.6} t={2.4} links={3} nodeSize={4 * netScale} lineWidth={1.4 * netScale} color="#ff2a3a" pulseColor="#ffd0d0" opacity={0.55} />
        <g transform={robot}>
          <RobotFace id={`${id}-robot`} eyeColor="#ff2a3a" glow={1.4} mesh={0.55} t={0.8} />
        </g>
      </g>
      {/* the fault line */}
      <path d={line} stroke="#ffd21f" strokeWidth={34 * netScale} fill="none" opacity={0.55} filter={`url(#${id}-blur)`} />
      <path d={line} stroke="#fff6cc" strokeWidth={7 * netScale} fill="none" strokeLinejoin="round" />
    </svg>
  );
};

const Badge: React.FC<{size: number}> = ({size}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.4}}>
    <svg width={size * 2} height={size * 1.2} viewBox="-90 -55 180 110">
      <path d="M -84 0 C -46 -48 46 -48 84 0 C 46 48 -46 48 -84 0 Z" fill="none" stroke={COLORS.cyan} strokeWidth={8} />
      <circle r={26} fill="none" stroke={COLORS.white} strokeWidth={8} />
      <circle r={11} fill={COLORS.red} />
    </svg>
    <div style={{fontFamily: anton, fontSize: size, letterSpacing: size * 0.12, color: COLORS.white, textShadow: '0 3px 10px rgba(0,0,0,0.9)'}}>THE UNKNOWN ERA</div>
  </div>
);

const stroke = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px #000`,
  paintOrder: 'stroke fill',
});

/** 1080 x 1920 — Shorts cover. Key content kept out of the bottom 22 % (Shorts UI). */
export const ThumbnailVertical: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Split
      id="tv"
      w={1080}
      h={1920}
      pts={crack(548, 560, 1920, -70, 1)}
      elon="translate(-250 400) scale(1.95)"
      robot="translate(300 430) scale(1.78)"
      netScale={1.4}
    />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 26%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.75) 100%)'}} />
    <Vignette strength={0.6} />
    <Interactive.Div name="Thumbnail text" style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: COLORS.red, padding: '8px 28px 4px', transform: 'rotate(-2deg)', boxShadow: '0 8px 30px rgba(255,42,58,0.45)'}}>
        <div style={{fontFamily: anton, fontSize: 66, letterSpacing: 4, color: COLORS.white, lineHeight: 1.1}}>ELON MUSK&apos;S AI WARNING</div>
      </div>
      <div style={{fontFamily: anton, fontSize: 232, lineHeight: 0.98, marginTop: 26, color: COLORS.yellow, ...stroke(14), textShadow: '0 0 40px rgba(255,210,31,0.45), 0 14px 26px rgba(0,0,0,0.9)'}}>SMARTER</div>
      <div style={{fontFamily: anton, fontSize: 196, lineHeight: 0.98, color: COLORS.white, ...stroke(14), textShadow: '0 14px 26px rgba(0,0,0,0.9)'}}>THAN US?</div>
    </Interactive.Div>
    <FilmGrain opacity={0.05} />
  </AbsoluteFill>
);

/** 1280 x 720 — standard YouTube thumbnail (search, home feed, suggested). */
export const ThumbnailLandscape: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Split
      id="tl"
      w={1280}
      h={720}
      pts={crack(640, -20, 740, -60, 2)}
      elon="translate(-60 62) scale(1.12)"
      robot="translate(690 52) scale(1.08)"
      netScale={0.7}
    />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7) 100%)'}} />
    <Vignette strength={0.55} />
    <Interactive.Div name="Thumbnail text" style={{position: 'absolute', top: 26, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: COLORS.red, padding: '4px 18px 2px', transform: 'rotate(-1.5deg)', boxShadow: '0 6px 20px rgba(255,42,58,0.45)'}}>
        <div style={{fontFamily: anton, fontSize: 38, letterSpacing: 3, color: COLORS.white, lineHeight: 1.1}}>ELON MUSK&apos;S AI WARNING</div>
      </div>
    </Interactive.Div>
    <Interactive.Div name="Thumbnail hook" style={{position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24}}>
      <div style={{fontFamily: anton, fontSize: 140, lineHeight: 1, color: COLORS.yellow, ...stroke(10), textShadow: '0 0 30px rgba(255,210,31,0.45), 0 10px 20px rgba(0,0,0,0.9)'}}>SMARTER</div>
      <div style={{fontFamily: anton, fontSize: 120, lineHeight: 1, color: COLORS.white, ...stroke(10), textShadow: '0 10px 20px rgba(0,0,0,0.9)'}}>THAN US?</div>
    </Interactive.Div>
    <div style={{position: 'absolute', right: 22, top: 22}}>
      <Badge size={24} />
    </div>
    <FilmGrain opacity={0.05} />
  </AbsoluteFill>
);
