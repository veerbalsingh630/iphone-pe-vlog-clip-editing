/**
 * Vertical 1080x1920 YouTube Short cut from one of the documentaries (same layout as src/ww3shorts/Short.tsx).
 * The film plays full width in a band, over a blurred copy of itself. Above it sits the Short's title, below it
 * word-by-word captions from the Kokoro word timings, and the film's end card closes it with a call to the full documentary.
 * Clips and caption data come from scripts/build-degree-shorts.py and scripts/build-aidoc-shorts.py.
 */
import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';

type Word = {w: string; s: number; e: number};
type Chunk = {from: number; to: number; words: Word[]};
export type ShortData = {
  id: string;
  slug: string;
  youtube: string;
  title: string[];
  accent: string[];
  badge?: string | null;
  duration: number;
  outroFrom: number;
  fg: string;
  bg: string;
  chunks: Chunk[];
};

const W = 1080;
const BAND_Y = 560;
const BAND_H = Math.round((W * 1080) / 1920); // 608
const FONT = 'Inter, Arial, sans-serif';
const RED = '#ff4a3d';
const GOLD = '#ffcf5a';
const OUTLINE = '0 0 2px #000, 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 0 8px 24px rgba(0,0,0,0.85)';

const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Title: React.FC<{s: ShortData; f: number}> = ({s, f}) => {
  const maxLen = Math.max(...s.title.map((l) => l.length));
  const fs = Math.min(96, Math.floor(1000 / (maxLen * 0.72)));
  const settle = interpolate(f, [0, 10], [1.05, 1], clampOpt);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${settle})`}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: 12, color: GOLD, textShadow: '0 2px 10px #000', marginBottom: 18}}>
        THE UNKNOWN ERA
      </div>
      {s.title.map((line, i) => (
        <div key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.08, color: '#fff', textShadow: OUTLINE, letterSpacing: 1}}>
          {line.split(' ').map((w, j) => (
            <span key={j} style={{color: s.accent.includes(w) ? RED : '#fff'}}>
              {j > 0 ? ' ' : ''}
              {w}
            </span>
          ))}
        </div>
      ))}
      {s.badge ? (
        <div
          style={{
            display: 'inline-block',
            marginTop: 22,
            padding: '8px 18px',
            borderRadius: 8,
            background: 'rgba(0,0,0,0.55)',
            border: '1.5px solid rgba(255,255,255,0.35)',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            color: '#e8edf3',
          }}
        >
          {s.badge}
        </div>
      ) : null}
    </div>
  );
};

const Captions: React.FC<{s: ShortData; f: number}> = ({s, f}) => {
  if (f >= s.outroFrom) return null;
  const c = s.chunks.find((k) => f >= k.from && f < k.to);
  if (!c) return null;
  const t = f - c.from;
  const pop = interpolate(t, [0, 4], [0.82, 1], clampOpt);
  const op = interpolate(t, [0, 3], [0, 1], clampOpt);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: BAND_Y + BAND_H + 70,
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 78,
        lineHeight: 1.12,
        opacity: op,
        transform: `scale(${pop})`,
      }}
    >
      {c.words.map((w, i) => {
        const on = f >= w.s && f < Math.max(w.e, w.s + 4);
        const said = f >= w.s;
        return (
          <span
            key={i}
            style={{
              color: on ? '#ffd23f' : said ? '#fff' : 'rgba(255,255,255,0.92)',
              textShadow: OUTLINE,
              display: 'inline-block',
              // a long highlighted word grows by 2.5% each side; the 18 px margins keep the space between words visible
              transform: `scale(${on ? 1.05 : 1})`,
              margin: '0 18px',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

const Outro: React.FC<{s: ShortData; f: number; lines: [string, string]}> = ({s, f, lines}) => {
  const t = f - s.outroFrom;
  if (t < 0) return null;
  const a = interpolate(t, [0, 10], [0, 1], clampOpt);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: BAND_Y + BAND_H + 70, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 8, color: GOLD, textShadow: '0 2px 10px #000'}}>WATCH THE FULL DOCUMENTARY</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#fff', marginTop: 14, textShadow: OUTLINE}}>{lines[0]}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: GOLD, textShadow: OUTLINE}}>{lines[1]}</div>
    </div>
  );
};

/** one Short: `s` from a film's shorts.json, `outro` the two lines naming the full documentary */
export const VerticalShort: React.FC<{s: ShortData; outro: [string, string]}> = ({s, outro}) => {
  const f = useCurrentFrame();
  const progress = Math.min(1, f / s.outroFrom);
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <OffthreadVideo src={staticFile(s.bg)} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(3,5,9,0.75) 0%, rgba(3,5,9,0.25) 26%, rgba(3,5,9,0.15) 55%, rgba(3,5,9,0.55) 78%, rgba(3,5,9,0.8) 100%)',
        }}
      />
      <div style={{position: 'absolute', left: 0, top: BAND_Y, width: W, height: BAND_H, boxShadow: '0 30px 90px rgba(0,0,0,0.75), 0 0 0 2px rgba(255,255,255,0.10)', overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(s.fg)} style={{width: W, height: BAND_H, display: 'block'}} />
      </div>
      {f < s.outroFrom ? (
        <div style={{position: 'absolute', left: 0, top: BAND_Y + BAND_H, height: 6, width: W * progress, background: RED, boxShadow: `0 0 14px ${RED}`}} />
      ) : null}
      <Title s={s} f={f} />
      <Captions s={s} f={f} />
      <Outro s={s} f={f} lines={outro} />
    </AbsoluteFill>
  );
};
