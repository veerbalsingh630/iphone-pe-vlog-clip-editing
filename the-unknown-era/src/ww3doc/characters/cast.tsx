/**
 * Cast for "Could AI Start World War 3?". All characters share the stickman rig
 * (src/stickdoc/rig.ts) and renderer (src/stickdoc/Stickman.tsx) so proportions and line
 * weights match in every scene. Militaries shown are FICTIONAL: no real insignia or flags.
 */
import React from 'react';
import {EXPR, Pose, autoBlink, idle, locomotion, pointAt, reachTo, seated, standPose} from '../../stickdoc/rig';
import {HeldProp, Light, Outfit, Stickman} from '../../stickdoc/Stickman';
import {clamp, noise} from '../lib/math';

export const COMMANDER: Outfit = {
  body: '#4f6b3a', bodyShade: '#3b5229', sleeve: true, shirt: '#e8e2cf', tie: '#2b2a24', belt: '#3a2a1e', buckle: '#d8b04a',
  boards: '#d8b04a', buttons: '#e0c060', pockets: true, badge: '#2f6fc4', shoes: '#1d1a1a',
  hat: {kind: 'officer', crown: '#4f6b3a', band: '#2b2a24', visor: '#18161a', badge: '#e8c25a'},
};
export const ANALYST: Outfit = {body: '#2f6f9f', bodyShade: '#225478', sleeve: true, shirt: '#eef3f6', pockets: true, buttons: '#d9e6ee', shoes: '#1f1b1b', headset: '#3d4350', hair: '#3a2a22'};
export const ANALYST2: Outfit = {body: '#8a5bc2', bodyShade: '#6c45a0', sleeve: true, shirt: '#f3ead6', shoes: '#2b2222', headset: '#3d4350', hair: '#7a4a22', glasses: true};
export const ANALYST3: Outfit = {body: '#2f9f8a', bodyShade: '#227a6a', sleeve: true, shirt: '#f3ead6', shoes: '#2b2222', headset: '#3d4350', hair: '#1f1a1a'};
export const SCIENTIST: Outfit = {body: '#f4f6f8', bodyShade: '#cfd6dc', sleeve: true, lapels: '#e3e8ec', shirt: '#7fb6e6', tie: '#2f5fae', pockets: true, shoes: '#2b2222', glasses: true, hair: '#9a9a9a'};
export const DIPLOMAT_A: Outfit = {body: '#26324f', bodyShade: '#1b243a', sleeve: true, lapels: '#1f2a44', shirt: '#f6f2ea', tie: '#c8302a', shoes: '#1b1717', hair: '#4a3a30'};
export const DIPLOMAT_B: Outfit = {body: '#5a4a3a', bodyShade: '#45382b', sleeve: true, lapels: '#4a3c2e', shirt: '#f6f2ea', tie: '#2f6fc4', shoes: '#1b1717', hair: '#1a1a1a', glasses: true};
export const DIPLOMAT_C: Outfit = {body: '#3a3d44', bodyShade: '#2a2c32', sleeve: true, lapels: '#30333a', shirt: '#f6f2ea', tie: '#e0a020', shoes: '#1b1717', hair: '#d8d8d8'};
export const SOLDIER: Outfit = {body: '#6b7a45', bodyShade: '#525e33', sleeve: true, belt: '#3a2f22', buckle: '#8a8a7a', pockets: true, shoes: '#2a2420', hat: {kind: 'helmet', color: '#5e6b3c', strap: '#2a2420'}};
export const CIV: Outfit[] = [
  {body: '#e0583c', bodyShade: '#bb4429', sleeve: true, shoes: '#2b2222', hair: '#3a2a22'},
  {body: '#3fa66b', bodyShade: '#2f8454', sleeve: true, shoes: '#2b2222', hair: '#1f1a1a'},
  {body: '#f2b22e', bodyShade: '#cf9420', sleeve: true, shoes: '#2b2222', hair: '#6b3a22'},
  {body: '#4a7fd8', bodyShade: '#3a64b0', sleeve: true, shoes: '#2b2222', hair: '#2b2230'},
  {body: '#d86aa8', bodyShade: '#b5528a', sleeve: true, shoes: '#2b2222', hair: '#4a2a1a'},
];

/** quick pose recipes */
export const P = {
  idle: (t: number, seed = 0, turn = 0.4): Pose => {
    const p = idle(t, seed);
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 1);
    return p;
  },
  walk: (t: number, speed = 0.016, seed = 0, turn = 0.5): Pose => {
    const p = locomotion(t * speed + seed * 0.3, {stride: 0.17}).pose;
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 2);
    return p;
  },
  run: (t: number, speed = 0.04, seed = 0): Pose => {
    const p = locomotion(t * speed + seed * 0.3, {stride: 0.26, run: true}).pose;
    p.face.turn = 0.55;
    EXPR.worry(p.face, 0.6);
    return p;
  },
  point: (t: number, target: [number, number], k = 1, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.5);
    return pointAt(p, target, k);
  },
  /** seated at a desk, typing (hands bob on the keyboard) */
  typing: (t: number, seed = 0, turn = 0.5, intensity = 1): Pose => {
    const p = standPose();
    seated(p, 1);
    p.lean = 0.12;
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 3);
    const bob = (k: number) => Math.max(0, noise(t * 0.45 + k * 11 + seed * 7, seed)) * 0.025 * intensity;
    reachTo(p, [0.3, 0.42 + bob(1)], 1, 'R');
    reachTo(p, [0.24, 0.41 + bob(2)], 1, 'L');
    p.face.look = [0.6 + noise(t * 0.05, seed) * 0.3, 0.3];
    return p;
  },
  seatedLook: (t: number, seed = 0, turn = 0.4): Pose => {
    const p = standPose();
    seated(p, 1);
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 4);
    p.armL = {a1: 0.5, a2: 1.3};
    p.armR = {a1: 0.55, a2: 1.25};
    return p;
  },
  /** arms crossed (talking heads, diplomats) */
  crossed: (t: number, seed = 0, turn = 0.4): Pose => {
    const p = P.idle(t, seed, turn);
    p.armL = {a1: 0.9, a2: 1.9};
    p.armR = {a1: 0.75, a2: 2.1};
    return p;
  },
  /** swipe/move a holographic panel with one hand */
  swipe: (t: number, k: number, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.6);
    const x = 0.22 + 0.25 * k;
    reachTo(p, [x, 0.66 + 0.04 * Math.sin(k * 3)], 1, 'R');
    p.face.look = [0.7, -0.1];
    return p;
  },
};

export const worried = (p: Pose, k = 1, t = 0) => {
  EXPR.worry(p.face, k);
  p.face.sweat = clamp(k - 0.3);
  p.face.look = [noise(t * 0.08, 3) * 0.8, 0.1];
  return p;
};

/** convenience wrapper: a character standing on a screen point */
export const Person: React.FC<{
  id: string;
  pose: Pose;
  outfit: Outfit;
  x: number;
  y: number;
  s: number; // px per rig unit (≈ character height)
  facing?: 1 | -1;
  t?: number;
  light?: Light;
  shadow?: number;
  heldR?: HeldProp;
  heldL?: HeldProp;
  opacity?: number;
}> = ({id, pose, outfit, x, y, s, facing = 1, t = 0, light, shadow = 0.3, heldR, heldL, opacity}) => (
  <Stickman id={id} pose={pose} outfit={outfit} x={x} y={y} scale={s} facing={facing} t={t} light={light} shadow={shadow} heldR={heldR} heldL={heldL} opacity={opacity} />
);

/** a flag on a pole held in the hand (units), fictional colours */
export const heldFlag =
  (a: string, b: string, t: number): HeldProp =>
  (hand) => (
    <g>
      <line x1={hand[0]} y1={hand[1] + 0.12} x2={hand[0]} y2={hand[1] - 0.75} stroke="#3a2614" strokeWidth={0.025} />
      <path d={`M ${hand[0]} ${hand[1] - 0.74} q 0.1 ${0.03 * Math.sin(t * 0.2)} 0.24 0 t 0.24 0 l 0 0.16 q -0.12 ${0.03 * Math.sin(t * 0.2 + 1)} -0.24 0 t -0.24 0 Z`} fill={a} stroke="#1b1620" strokeWidth={0.012} />
      <path d={`M ${hand[0]} ${hand[1] - 0.66} q 0.1 ${0.03 * Math.sin(t * 0.2)} 0.24 0 t 0.24 0 l 0 0.08 q -0.12 ${0.03 * Math.sin(t * 0.2 + 1)} -0.24 0 t -0.24 0 Z`} fill={b} />
    </g>
  );
