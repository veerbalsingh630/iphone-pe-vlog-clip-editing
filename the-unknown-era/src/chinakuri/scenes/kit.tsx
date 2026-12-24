/** Helpers shared by the chapter shot lists. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Shot, ShotRender, Transition} from '../../ww3doc/components/Shots';
import {clamp, easeInOut, lerp} from '../../ww3doc/lib/math';
import {Dark, RecTag, shake} from '../components/Atmos';
import {fAt, fEnd, fMid} from '../lib/time';

export {fAt, fEnd, fMid};

/** sound tags read by the sound-design script */
export type Amb = 'mine' | 'deep' | 'surface58' | 'surface26' | 'night26' | 'history' | 'court' | 'room' | 'fire' | 'water' | 'void' | 'memorial' | 'map' | 'village';

export type CShot = Shot & {amb?: Amb};

export const shot = (at: number, render: ShotRender, tr: Transition = 'cut', amb?: Amb, hits?: [number, string][]): CShot => ({at, render, tr, amb, hits});

/** slow camera move across a shot: zoom and drift (px) eased over d */
export const Cam: React.FC<{t: number; d: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; ox?: string; oy?: string; shakeK?: number; children: React.ReactNode}> = ({
  t,
  d,
  z = [1, 1.06],
  x = [0, 0],
  y = [0, 0],
  ox = '50%',
  oy = '50%',
  shakeK = 0,
  children,
}) => {
  const k = easeInOut(clamp(t / Math.max(1, d)));
  const sh = shake(t, shakeK);
  return (
    <AbsoluteFill style={{transform: `${sh ?? ''} translate(${lerp(x[0], x[1], k)}px, ${lerp(y[0], y[1], k)}px) scale(${lerp(z[0], z[1], k)})`, transformOrigin: `${ox} ${oy}`}}>
      {children}
    </AbsoluteFill>
  );
};

/** recreated scene: shows the honest "प्रतीकात्मक दृश्य" tag for the first seconds */
export const Rec: React.FC<{t: number; children: React.ReactNode; tag?: boolean}> = ({t, children, tag = true}) => (
  <AbsoluteFill>
    {children}
    {tag && t < 150 ? (
      <AbsoluteFill style={{opacity: 1 - clamp((t - 120) / 30)}}>
        <RecTag t={t} />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);

export const OnDark: React.FC<{children: React.ReactNode; top?: string; bottom?: string}> = ({children, top, bottom}) => (
  <AbsoluteFill>
    <Dark top={top} bottom={bottom} />
    {children}
  </AbsoluteFill>
);

/** local 0..1 progress between two global frames, for a shot that starts at `start` */
export const span = (t: number, start: number, a: number, b: number) => clamp((t + start - a) / Math.max(1, b - a));
