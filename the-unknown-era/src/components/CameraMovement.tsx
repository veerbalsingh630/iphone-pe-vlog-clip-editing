import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {HEIGHT, WIDTH} from '../timeline';

/**
 * A 2.5D camera rig.
 *
 * <Camera x y zoom rot> sets the virtual camera; every <Layer depth> inside
 * moves by depth * camera offset and scales by 1 + (zoom - 1) * depth. Far
 * layers (depth < 1) drift slowly, foreground layers (depth > 1) rush past,
 * which gives real parallax on pans, cranes, dollies and push-ins.
 */
type CamState = {x: number; y: number; zoom: number; rot: number};
const CamCtx = createContext<CamState>({x: 0, y: 0, zoom: 1, rot: 0});

export const Camera: React.FC<{
  x?: number;
  y?: number;
  zoom?: number;
  rot?: number;
  children: React.ReactNode;
  background?: string;
}> = ({x = 0, y = 0, zoom = 1, rot = 0, children, background}) => {
  const over = 1 + Math.abs(rot) * 0.025;
  return (
    <CamCtx.Provider value={{x, y, zoom, rot}}>
      <AbsoluteFill style={{overflow: 'hidden', background}}>
        <AbsoluteFill style={{transform: `rotate(${rot}deg) scale(${over})`, transformOrigin: '50% 50%'}}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};

export const Layer: React.FC<{
  depth?: number;
  children: React.ReactNode;
  blur?: number;
  opacity?: number;
  style?: React.CSSProperties;
  /** Override the scale pivot (px from top-left of the frame). */
  origin?: [number, number];
}> = ({depth = 1, children, blur, opacity, style, origin}) => {
  const c = useContext(CamCtx);
  const scale = 1 + (c.zoom - 1) * depth;
  const tx = -c.x * depth;
  const ty = -c.y * depth;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        transformOrigin: origin ? `${origin[0]}px ${origin[1]}px` : '50% 50%',
        filter: blur ? `blur(${blur}px)` : undefined,
        opacity,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Oversized SVG canvas in frame coordinates (0..1080 x 0..1920) that extends
 * `margin` px beyond every edge, so camera moves never reveal an empty border.
 */
export const Stage: React.FC<{
  margin?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({margin = 420, children, style}) => (
  <svg
    viewBox={`${-margin} ${-margin} ${WIDTH + 2 * margin} ${HEIGHT + 2 * margin}`}
    style={{
      position: 'absolute',
      left: -margin,
      top: -margin,
      width: WIDTH + 2 * margin,
      height: HEIGHT + 2 * margin,
      overflow: 'visible',
      ...style,
    }}
  >
    {children}
  </svg>
);
