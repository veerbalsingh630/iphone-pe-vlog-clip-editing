/** Shared imports for the America-vs-China scenes: the previous film's helpers and this film's cast. */
import React from 'react';
import {AbsoluteFill} from 'remotion';

export {Lead as Lead_, BigTitle, NightSky, PortraitBG, SpotCone, Pedestal, kk, lin} from '../../aidoc/scenes/common';
export * from '../cast';


/** a slow push-in for chart and card shots that have no camera of their own, so no shot ever sits still */
export const Push: React.FC<{t: number; d: number; z?: number; children: React.ReactNode}> = ({t, d, z = 0.07, children}) => {
  const u = Math.min(1, Math.max(0, t / d));
  const e = u * u * (3 - 2 * u);
  return <AbsoluteFill style={{transform: `scale(${1 + z * e}) translateY(${-10 * e}px)`}}>{children}</AbsoluteFill>;
};
