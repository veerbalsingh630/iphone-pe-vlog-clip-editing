/**
 * The five vertical Shorts cut from "चिनाकुरी: ज़मीन के नीचे का सच" (scripts/build-chinakuri-shorts.py).
 * Same layout as src/shorts/VerticalShort.tsx, in Devanagari: the film plays full width in a band over a blurred copy
 * of itself, the Short's one-line hook sits above it, word-by-word Hindi captions below, and the film's end card closes it.
 */
import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {F, loadFonts} from '../chinakuri/lib/fonts';
import type {ShortData} from '../shorts/VerticalShort';
import data from './shorts.json';

loadFonts();

export const CHINAKURI_SHORTS = data.shorts as ShortData[];

const W = 1080;
const BAND_Y = 600;
const BAND_H = Math.round((W * 1080) / 1920); // 608
const RED = '#ff3b30';
const GOLD = '#ffcf5a';
const OUTLINE = '0 0 2px #000, 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 0 8px 24px rgba(0,0,0,0.85)';
const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Title: React.FC<{s: ShortData; f: number}> = ({s, f}) => {
  const settle = interpolate(f, [0, 10], [1.05, 1], clampOpt);
  const maxLen = Math.max(...s.title.map((l) => l.length));
  const fs = Math.min(104, Math.floor(1900 / maxLen));
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 170, textAlign: 'center', transform: `scale(${settle})`}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: GOLD, textShadow: '0 2px 10px #000', marginBottom: 14}}>
        चिनाकुरी · सच्ची कहानी
      </div>
      {s.title.map((line, i) => (
        <div key={i} style={{fontFamily: F.title, fontSize: fs, lineHeight: 1.28, color: '#fff', textShadow: OUTLINE, whiteSpace: 'nowrap'}}>
          {line.split(' ').map((w, j) => (
            <span key={j} style={{color: s.accent.includes(w) ? RED : '#fff'}}>
              {j > 0 ? ' ' : ''}
              {w}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

const Captions: React.FC<{s: ShortData; f: number}> = ({s, f}) => {
  if (f >= s.outroFrom) return null;
  const c = s.chunks.find((k) => f >= k.from && f < k.to);
  if (!c) return null;
  const t = f - c.from;
  const pop = interpolate(t, [0, 4], [0.84, 1], clampOpt);
  const op = interpolate(t, [0, 3], [0, 1], clampOpt);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: BAND_Y + BAND_H + 90, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 92, lineHeight: 1.3, opacity: op, transform: `scale(${pop})`}}>
      {c.words.map((w, i) => {
        const on = f >= w.s && f < Math.max(w.e, w.s + 4);
        return (
          <span key={i} style={{color: on ? '#ffd23f' : '#fff', textShadow: OUTLINE, display: 'inline-block', transform: `scale(${on ? 1.05 : 1})`, margin: '0 14px'}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

const Outro: React.FC<{s: ShortData; f: number}> = ({s, f}) => {
  const t = f - s.outroFrom;
  if (t < 0) return null;
  const a = interpolate(t, [0, 10], [0, 1], clampOpt);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: BAND_Y + BAND_H + 80, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: GOLD, textShadow: '0 2px 10px #000'}}>पूरी डॉक्यूमेंट्री चैनल पर देखें</div>
      <div style={{fontFamily: F.title, fontSize: 84, lineHeight: 1.3, color: '#fff', marginTop: 10, textShadow: OUTLINE}}>चिनाकुरी:</div>
      <div style={{fontFamily: F.title, fontSize: 74, lineHeight: 1.3, color: GOLD, textShadow: OUTLINE}}>ज़मीन के नीचे का सच</div>
    </div>
  );
};

export const ChinakuriShort: React.FC<{id: string}> = ({id}) => {
  const s = CHINAKURI_SHORTS.find((x) => x.id === id) ?? CHINAKURI_SHORTS[0];
  const f = useCurrentFrame();
  const progress = Math.min(1, f / s.outroFrom);
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <OffthreadVideo src={staticFile(s.bg)} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(3,4,6,0.78) 0%, rgba(3,4,6,0.3) 28%, rgba(3,4,6,0.15) 55%, rgba(3,4,6,0.6) 78%, rgba(3,4,6,0.85) 100%)'}} />
      <div style={{position: 'absolute', left: 0, top: BAND_Y, width: W, height: BAND_H, boxShadow: '0 30px 90px rgba(0,0,0,0.75), 0 0 0 2px rgba(255,255,255,0.10)', overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(s.fg)} style={{width: W, height: BAND_H, display: 'block'}} />
      </div>
      {f < s.outroFrom ? <div style={{position: 'absolute', left: 0, top: BAND_Y + BAND_H, height: 6, width: W * progress, background: RED, boxShadow: `0 0 14px ${RED}`}} /> : null}
      <Title s={s} f={f} />
      <Captions s={s} f={f} />
      <Outro s={s} f={f} />
    </AbsoluteFill>
  );
};
