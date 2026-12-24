/**
 * Shot sequencer + transitions. A chapter is a list of shots, each anchored to a frame
 * (usually a sentence or word start from the narration manifest). A shot lasts until the
 * next one starts; transitions overlap the two shots for a few frames.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, easeIn, easeOut, noise} from '../lib/math';

export type Transition = 'cut' | 'fade' | 'whip' | 'whipL' | 'flash' | 'glitch' | 'dip' | 'zoom' | 'wipe';

export type ShotRender = (t: number, d: number) => React.ReactNode;

export type Shot = {
  at: number; // global frame
  render: ShotRender;
  tr?: Transition; // transition INTO this shot
  name?: string;
  /** ambience bed for the sound design (see tts/sound_design.py) */
  amb?: string;
  /** sound hits: [frame relative to shot start, kind] */
  hits?: [number, string][];
};

const LEN: Record<Transition, number> = {cut: 0, fade: 14, whip: 10, whipL: 10, flash: 6, glitch: 8, dip: 16, zoom: 12, wipe: 14};

const WhipBlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      {[12, 30, 60, 90].map((s) => (
        <filter key={s} id={`whip${s}`} x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${s} 0`} />
        </filter>
      ))}
    </defs>
  </svg>
);

const whipFilter = (k: number) => {
  const s = k > 0.75 ? 90 : k > 0.5 ? 60 : k > 0.25 ? 30 : k > 0.08 ? 12 : 0;
  return s ? `url(#whip${s})` : undefined;
};

/**
 * Renders the active shots of a sequence. `offset` converts the composition frame into
 * the global timeline frame (so a chapter can be previewed on its own).
 */
export const ShotList: React.FC<{shots: Shot[]; end: number; offset?: number}> = ({shots, end, offset = 0}) => {
  const frame = useCurrentFrame() + offset;
  const sorted = [...shots].sort((a, b) => a.at - b.at);
  const items: React.ReactNode[] = [];
  let overlay: React.ReactNode = null;
  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i];
    const next = sorted[i + 1];
    const nextAt = next ? next.at : end;
    const trIn = s.tr ?? 'cut';
    const trOut = next?.tr ?? 'cut';
    const tail = LEN[trOut] / 2;
    const head = LEN[trIn] / 2;
    const from = s.at - head;
    const to = nextAt + tail;
    if (frame < from || frame >= to) continue;
    const t = frame - s.at;
    const d = nextAt - s.at;
    let style: React.CSSProperties = {};
    // outgoing
    if (frame >= nextAt - tail && next) {
      const k = clamp((frame - (nextAt - tail)) / (tail * 2 || 1));
      if (trOut === 'whip' || trOut === 'whipL') {
        const dir = trOut === 'whip' ? -1 : 1;
        style = {transform: `translateX(${dir * easeIn(k) * 700}px)`, filter: whipFilter(easeIn(k) * 1.2)};
      } else if (trOut === 'zoom') {
        style = {transform: `scale(${1 + easeIn(k) * 0.9})`, opacity: 1 - k};
      } else if (trOut === 'fade' || trOut === 'dip') {
        style = {opacity: trOut === 'dip' ? 1 - clamp(k * 2) : 1};
      }
    }
    // incoming
    if (frame < s.at + head && i > 0) {
      const k = clamp((frame - (s.at - head)) / (head * 2 || 1));
      if (trIn === 'whip' || trIn === 'whipL') {
        const dir = trIn === 'whip' ? 1 : -1;
        style = {transform: `translateX(${dir * (1 - easeOut(k)) * 700}px)`, filter: whipFilter((1 - easeOut(k)) * 1.2)};
      } else if (trIn === 'fade') {
        style = {opacity: k};
      } else if (trIn === 'dip') {
        style = {opacity: clamp(k * 2 - 1)};
      } else if (trIn === 'zoom') {
        style = {transform: `scale(${0.82 + 0.18 * easeOut(k)})`, opacity: k};
      } else if (trIn === 'wipe') {
        style = {clipPath: `inset(0 0 0 ${(1 - easeOut(k)) * 100}%)`};
      }
      if (trIn === 'flash') overlay = <AbsoluteFill style={{background: '#fff', opacity: 1 - Math.abs(k * 2 - 1)}} />;
      if (trIn === 'glitch') overlay = <GlitchBars k={k} seed={s.at} />;
    }
    items.push(
      <AbsoluteFill key={`${s.at}-${i}`} style={style}>
        {s.render(t, d)}
      </AbsoluteFill>,
    );
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <WhipBlurDefs />
      {items}
      {overlay}
    </AbsoluteFill>
  );
};

const GlitchBars: React.FC<{k: number; seed: number}> = ({k, seed}) => {
  const a = 1 - Math.abs(k * 2 - 1);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: a}}>
      {Array.from({length: 9}).map((_, i) => {
        const y = (noise(i * 3.1 + seed, 2) * 0.5 + 0.5) * 1080;
        const h = 8 + (noise(i * 1.7 + seed, 5) * 0.5 + 0.5) * 60;
        const x = noise(i * 2.3 + seed + k * 9, 7) * 160;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 1920, height: h, background: i % 3 === 0 ? 'rgba(255,40,60,0.55)' : i % 3 === 1 ? 'rgba(40,220,255,0.5)' : 'rgba(255,255,255,0.35)'}} />;
      })}
    </AbsoluteFill>
  );
};
