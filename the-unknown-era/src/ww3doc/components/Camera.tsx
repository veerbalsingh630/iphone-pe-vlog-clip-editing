/**
 * Cinematic 2D camera with parallax.
 *
 * <Stage cam={...}> holds the camera; every <Layer depth> inside moves by `depth`:
 *   0   = infinitely far (sky), stays put
 *   1   = the "subject" plane, moves exactly with the camera
 *   >1  = foreground, moves faster than the subject (sells depth)
 * Zoom also scales per depth, so a push-in opens the space up like a real dolly.
 */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../lib/time';
import {easeInOut, lerp, noise} from '../lib/math';

export type CamState = {x: number; y: number; z: number; r: number};
export const CAM0: CamState = {x: 0, y: 0, z: 1, r: 0};

const CamCtx = createContext<CamState>(CAM0);

/** interpolate between two camera states with an easing */
export const camMove = (p: number, a: Partial<CamState>, b: Partial<CamState>, ease = easeInOut): CamState => {
  const A = {...CAM0, ...a};
  const B = {...CAM0, ...b};
  const k = ease(p);
  return {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), r: lerp(A.r, B.r, k)};
};

/** handheld drift + impact shake added on top of a camera */
export const handheld = (c: CamState, t: number, amount = 1, shake = 0, seed = 1): CamState => ({
  x: c.x + (noise(t * 0.035, seed) * 9 + noise(t * 0.11, seed + 4) * 2.5) * amount + noise(t * 1.7, seed + 9) * 26 * shake,
  y: c.y + (noise(t * 0.03, seed + 2) * 6 + noise(t * 0.13, seed + 6) * 2) * amount + noise(t * 1.9, seed + 11) * 20 * shake,
  z: c.z,
  r: c.r + noise(t * 0.025, seed + 5) * 0.25 * amount + noise(t * 2.1, seed + 13) * 0.6 * shake,
});

export const Stage: React.FC<{cam: CamState; children: React.ReactNode; background?: string}> = ({cam, children, background}) => (
  <CamCtx.Provider value={cam}>
    <AbsoluteFill style={{overflow: 'hidden', background}}>{children}</AbsoluteFill>
  </CamCtx.Provider>
);

export const useCam = () => useContext(CamCtx);

export const layerTransform = (cam: CamState, depth: number) => {
  const z = 1 + (cam.z - 1) * depth;
  return `translate(${W / 2}px, ${H / 2}px) rotate(${cam.r * Math.min(1, depth + 0.3)}deg) scale(${z}) translate(${-W / 2 - cam.x * depth}px, ${-H / 2 - cam.y * depth}px)`;
};

export const Layer: React.FC<{depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth, children, style}) => {
  const cam = useCam();
  return (
    <AbsoluteFill style={{transform: layerTransform(cam, depth), transformOrigin: '0 0', ...style}}>
      {children}
    </AbsoluteFill>
  );
};

/** an SVG layer with a 1920×1080 viewBox (draw outside it for overscan) */
export const SvgLayer: React.FC<{depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth, children, style}) => (
  <Layer depth={depth} style={style}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
      {children}
    </svg>
  </Layer>
);
