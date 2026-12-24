import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Flash, GlitchBurst} from './Effects';
import {CLAMP} from '../lib/anim';
import {interpolate} from 'remotion';

/**
 * Cinematic cut treatments, used as overlays at cut points so scene timing
 * stays exactly on the brief's windows.
 */

/** Hard cut with white-hot flash + digital glitch (scene boundaries). */
export const ImpactCut: React.FC<{at: number; color?: string; seed: string}> = ({at, color = '#dff8ff', seed}) => (
  <>
    <Flash at={at} color={color} dur={6} peak={0.55} />
    <GlitchBurst from={at - 3} dur={10} seed={seed} intensity={1} />
  </>
);

/** Quick light-leak sweep for shot changes inside a scene. */
export const LightSweep: React.FC<{at: number; color?: string; dur?: number}> = ({at, color = '63,227,255', dur = 12}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at - dur / 2, at + dur / 2], [0, 1], CLAMP);
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: o * 0.8,
        background: `linear-gradient(${100 + p * 40}deg, rgba(${color},0) ${p * 100 - 40}%, rgba(${color},0.55) ${p * 100 - 10}%, rgba(255,255,255,0.7) ${p * 100}%, rgba(${color},0.55) ${p * 100 + 10}%, rgba(${color},0) ${p * 100 + 40}%)`,
      }}
    />
  );
};

/** Camera "whip": jitter + directional smear on the outgoing/incoming frames. */
export const useWhip = (local: number, dur: number, inFrames = 5, outFrames = 5, dist = 260) => {
  const inP = interpolate(local, [0, inFrames], [1, 0], CLAMP);
  const outP = interpolate(local, [dur - outFrames, dur], [0, 1], CLAMP);
  const x = inP * inP * dist - outP * outP * dist;
  const blur = (inP + outP) * 14;
  return {transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined};
};

/** Short burst of digital noise blocks (for "AI" moments). */
export const DataNoise: React.FC<{from: number; dur: number; seed: string; color?: string}> = ({from, dur, seed, color = '63,227,255'}) => {
  const f = useCurrentFrame();
  const l = f - from;
  if (l < 0 || l > dur) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(14).fill(0).map((_, i) => {
        if (random(`${seed}-${f}-${i}`) > 0.55) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: random(`${seed}-x-${f}-${i}`) * 1000,
              top: random(`${seed}-y-${f}-${i}`) * 1900,
              width: 20 + random(`${seed}-w-${f}-${i}`) * 220,
              height: 6 + random(`${seed}-h-${f}-${i}`) * 30,
              background: `rgba(${color},${0.2 + random(`${seed}-o-${f}-${i}`) * 0.5})`,
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
