/**
 * Cast for "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy".
 * The three leads are stylised caricatures on the same stickman rig as the WW3 documentary, recognisable
 * by silhouette and wardrobe only (no logos, no likeness tracing). They never speak on screen: the film is
 * narrated, so no words are ever put in their mouths.
 */
import {EXPR, Pose, autoBlink, idle, reachTo, seated, standPose} from '../stickdoc/rig';
import {HeldProp, Outfit} from '../stickdoc/Stickman';
import {P} from '../ww3doc/characters/cast';
import {noise} from '../ww3doc/lib/math';

export {P, Person} from '../ww3doc/characters/cast';

/** Jensen Huang: black leather jacket over a black tee, swept-back silver hair */
export const JENSEN: Outfit = {body: '#1c1c22', bodyShade: '#0e0e12', sleeve: true, lapels: '#26262e', shirt: '#111114', shoes: '#141414', hair: '#c9ccd2', hairStyle: 'swept', sheen: 1};
/** young Jensen (1990s): same hair shape, darker, plain shirt */
export const JENSEN_1993: Outfit = {body: '#5a7ab0', bodyShade: '#46608c', sleeve: true, shirt: '#e8eef6', shoes: '#2b2222', hair: '#1f1d1d', hairStyle: 'swept', glasses: true};
/** Elon Musk: black T-shirt, dark short hair */
export const MUSK: Outfit = {body: '#202228', bodyShade: '#121318', sleeve: true, shoes: '#18181c', hair: '#3a2c24', hairStyle: 'short'};
/** Donald Trump: navy suit, white shirt, long red tie, golden swept hair */
export const TRUMP: Outfit = {body: '#1f2b4a', bodyShade: '#151e36', sleeve: true, lapels: '#1a2440', shirt: '#f6f4ee', tie: '#c8262a', tieLong: true, shoes: '#141414', hair: '#e8c46a', hairStyle: 'swoop'};

export const STAFF: Outfit[] = [
  {body: '#2e3440', bodyShade: '#22262e', sleeve: true, lapels: '#262b34', shirt: '#f2efe8', tie: '#3a5a8a', shoes: '#141414', hair: '#3a2a22'},
  {body: '#4a4f5a', bodyShade: '#383c45', sleeve: true, lapels: '#3e424c', shirt: '#f2efe8', tie: '#8a2a2a', shoes: '#141414', hair: '#bcbcbc', glasses: true},
  {body: '#30405a', bodyShade: '#243146', sleeve: true, lapels: '#283850', shirt: '#eef0f4', shoes: '#141414', hair: '#1a1a1a'},
  {body: '#5a3a3a', bodyShade: '#462c2c', sleeve: true, lapels: '#4e3232', shirt: '#f2efe8', tie: '#d8b04a', shoes: '#141414', hair: '#6b4a2a'},
];
export const ENGINEER: Outfit[] = [
  {body: '#eef2f6', bodyShade: '#ccd4dc', sleeve: true, pockets: true, shoes: '#2b2222', hair: '#2b2230', glasses: true},
  {body: '#3a6fa8', bodyShade: '#2c5888', sleeve: true, shoes: '#2b2222', hair: '#4a2a1a'},
  {body: '#6a6f7a', bodyShade: '#545862', sleeve: true, shoes: '#2b2222', hair: '#1f1a1a'},
];
export const CLEANROOM: Outfit = {body: '#f4f6f8', bodyShade: '#d0d8e0', sleeve: true, shoes: '#dfe6ec', hat: {kind: 'helmet', color: '#e8eef4', strap: '#c8d0d8'}, glasses: true};
export const COOK: Outfit = {body: '#f2f0ea', bodyShade: '#d4d0c6', sleeve: true, shoes: '#2b2222', hair: '#1f1d1d', hairStyle: 'swept'};

/** mouth movement for "speaking at an event" in wide shots (no words are attributed) */
export const talking = (p: Pose, t: number, seed = 0, k = 1) => {
  const n = Math.max(0, noise(t * 0.32, seed) * 0.5 + 0.5 * Math.abs(noise(t * 0.9, seed + 3)));
  p.face.mouth = {...p.face.mouth, open: n * 0.55 * k, wide: 0.5 + n * 0.1, round: 0.15};
  p.headNod = noise(t * 0.12, seed + 7) * 0.03 * k;
  return p;
};

/** an open-handed explaining gesture with one or both arms, beating on a slow rhythm */
export const gesture = (p: Pose, t: number, seed = 0, both = false, k = 1) => {
  const beat = 0.5 + 0.5 * Math.sin(t * 0.09 + seed);
  reachTo(p, [0.2 + 0.06 * beat, 0.5 + 0.05 * noise(t * 0.05, seed)], 0.85 * k, 'R');
  if (both) reachTo(p, [0.12 - 0.04 * beat, 0.48 + 0.04 * noise(t * 0.05, seed + 2)], 0.7 * k, 'L');
  return p;
};

export const AP = {
  /** standing, alive, eyes on target */
  stand: (t: number, seed = 0, turn = 0.4, look: [number, number] = [0.3, 0]): Pose => {
    const p = P.idle(t, seed, turn);
    p.face.look = look;
    return p;
  },
  /** speaking on a stage: talking mouth + hand gestures */
  speak: (t: number, seed = 0, turn = 0.3, both = false): Pose => {
    const p = P.idle(t, seed, turn);
    talking(p, t, seed);
    gesture(p, t, seed, both);
    p.face.look = [0.2, 0.1];
    return p;
  },
  /** holds something up high in the right hand (a chip, a card) */
  holdUp: (t: number, k: number, seed = 0, turn = 0.3): Pose => {
    const p = P.idle(t, seed, turn);
    reachTo(p, [0.22, 0.86 + 0.02 * Math.sin(t * 0.06)], k, 'R');
    reachTo(p, [0.02, 0.3], 0.3 * k, 'L');
    EXPR.smile(p.face, 0.7 * k);
    p.face.look = [0.5, -0.3];
    return p;
  },
  /** arms crossed, looking at something */
  crossed: (t: number, seed = 0, turn = 0.4): Pose => {
    const p = P.crossed(t, seed, turn);
    EXPR.focus(p.face, 0.4);
    return p;
  },
  /** hand on chin */
  ponder: (t: number, seed = 0, turn = 0.5): Pose => {
    const p = P.idle(t, seed, turn);
    reachTo(p, [0.1, 0.74], 1, 'R');
    p.armL = {a1: 0.85, a2: 1.95};
    EXPR.focus(p.face, 0.6);
    p.face.look = [0.4, 0.3];
    return p;
  },
  /** at a lectern: both hands rest on it, then the right hand points out */
  lectern: (t: number, seed = 0, point = 0): Pose => {
    const p = P.idle(t, seed, 0.15);
    reachTo(p, [0.2, 0.42], 1, 'L');
    reachTo(p, [0.24, 0.42], 1, 'R');
    if (point > 0) reachTo(p, [0.48, 0.74], point, 'R');
    talking(p, t, seed);
    p.face.look = [0.1, 0];
    return p;
  },
  /** seated at a desk, writing (hand moves along the paper) */
  sign: (t: number, seed = 0, k = 1): Pose => {
    const p = standPose();
    seated(p, 1);
    p.lean = 0.16;
    p.face.turn = 0.15;
    p.face.blink = autoBlink(t, seed + 5);
    const w = Math.sin(t * 0.6) * 0.02;
    reachTo(p, [0.26 + w + 0.06 * ((t * 0.01) % 1), 0.4], k, 'R');
    reachTo(p, [0.2, 0.39], 1, 'L');
    p.face.look = [0.3, 0.8];
    return p;
  },
  /** seated, holding a signed page up to the cameras with both hands */
  showPage: (t: number, k: number, seed = 0): Pose => {
    const p = standPose();
    seated(p, 1);
    p.face.turn = 0.05;
    p.face.blink = autoBlink(t, seed + 6);
    reachTo(p, [0.18, 0.6 + 0.02 * Math.sin(t * 0.05)], k, 'R');
    reachTo(p, [-0.1, 0.6 + 0.02 * Math.sin(t * 0.05)], k, 'L');
    EXPR.smile(p.face, 0.5 * k);
    p.face.look = [0, 0];
    return p;
  },
  /** seated, still, listening (hearings, court) */
  sitListen: (t: number, seed = 0, turn = 0.3): Pose => {
    const p = P.seatedLook(t, seed, turn);
    EXPR.focus(p.face, 0.35);
    return p;
  },
  /** walking with a slight swagger */
  walk: (t: number, speed = 0.016, seed = 0, turn = 0.55): Pose => P.walk(t, speed, seed, turn),
  /** looking up at something huge (a rocket, a data hall) */
  lookUp: (t: number, seed = 0, turn = 0.6): Pose => {
    const p = idle(t, seed);
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 7);
    p.face.look = [0.3, -0.9];
    p.headTilt = -0.12;
    p.armL = {a1: -0.1, a2: 0.15};
    p.armR = {a1: 0.1, a2: 0.15};
    return p;
  },
};

/** a small chip held between the fingers (drawn in body units) */
export const heldChip =
  (glow = 1, color = '#7ad8ff'): HeldProp =>
  (hand) => (
    <g transform={`translate(${hand[0]} ${hand[1] - 0.07})`}>
      <rect x={-0.07} y={-0.07} width={0.14} height={0.14} rx={0.01} fill="#2a3038" stroke="#0c0e12" strokeWidth={0.012} />
      <rect x={-0.045} y={-0.045} width={0.09} height={0.09} rx={0.006} fill="#5a6470" />
      <rect x={-0.03} y={-0.03} width={0.06} height={0.06} fill={color} opacity={0.35 + 0.5 * glow} />
      {[-0.05, -0.025, 0, 0.025, 0.05].map((o) => (
        <g key={o}>
          <rect x={o - 0.005} y={-0.085} width={0.01} height={0.015} fill="#c8a84a" />
          <rect x={o - 0.005} y={0.07} width={0.01} height={0.015} fill="#c8a84a" />
        </g>
      ))}
    </g>
  );

/** a sheet of paper held (signed order / court filing) */
export const heldPage =
  (w = 0.26, h = 0.34): HeldProp =>
  (hand) => (
    <g transform={`translate(${hand[0] - w * 0.5} ${hand[1] - h * 0.8})`}>
      <rect width={w} height={h} fill="#f7f4ec" stroke="#1b1620" strokeWidth={0.01} />
      {[0.06, 0.1, 0.14, 0.18].map((y) => (
        <rect key={y} x={0.03} y={y} width={w - 0.06} height={0.012} fill="#8a8a92" opacity={0.6} />
      ))}
      <path d={`M ${w * 0.3} ${h * 0.8} c 0.02 -0.03 0.04 0.03 0.06 0 s 0.04 0.03 0.07 -0.01`} stroke="#1a1a2a" strokeWidth={0.012} fill="none" />
    </g>
  );

/** a microphone in the hand */
export const heldMic: HeldProp = (hand) => (
  <g transform={`translate(${hand[0]} ${hand[1]})`}>
    <rect x={-0.012} y={-0.02} width={0.024} height={0.11} rx={0.01} fill="#1a1a1e" />
    <circle cx={0} cy={-0.04} r={0.028} fill="#3a3a42" stroke="#0c0c10" strokeWidth={0.008} />
  </g>
);
