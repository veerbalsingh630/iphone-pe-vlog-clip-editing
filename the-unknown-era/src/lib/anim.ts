import {Easing, interpolate, random} from 'remotion';
import {noise2D} from '@remotion/noise';

export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const ease = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
  linear: Easing.linear,
};

/** Clamped keyframe interpolation. */
export const kf = (
  frame: number,
  input: readonly number[],
  output: readonly number[],
  easing: (t: number) => number = ease.inOut,
) => interpolate(frame, input as number[], output as number[], {...CLAMP, easing});

export const rnd = (seed: string | number) => random(seed);
export const rr = (seed: string | number, min: number, max: number) => min + random(seed) * (max - min);

/** Smooth 1D noise in [-1, 1]. */
export const n1 = (seed: string, t: number, speed = 1) => noise2D(seed, t * speed, 0);

/** Organic handheld camera shake. */
export const shake = (seed: string, frame: number, amount: number, speed = 0.04) => ({
  x: noise2D(seed + 'x', frame * speed, 1) * amount,
  y: noise2D(seed + 'y', frame * speed, 2) * amount,
  r: noise2D(seed + 'r', frame * speed, 3) * amount * 0.02,
});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const osc = (t: number, hz: number, phase = 0) => Math.sin((t * hz + phase) * Math.PI * 2);

/** 0 -> 1 -> 0 visibility window with fades (frames). */
export const win = (frame: number, a: number, b: number, fin = 8, fout = 8) =>
  interpolate(frame, [a, a + fin, b - fout, b], [0, 1, 1, 0], CLAMP);

/** Natural eye blink amount (0 open, 1 closed) at a given frame. */
export const blink = (frame: number, seed: string, every = 95) => {
  const cycle = Math.floor(frame / every);
  const offset = Math.floor(random(seed + cycle) * (every - 12));
  const local = frame - cycle * every - offset;
  if (local < 0 || local > 7) return 0;
  return Math.sin((local / 7) * Math.PI);
};
