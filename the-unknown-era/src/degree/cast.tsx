/**
 * Cast for "What If Your College Degree Becomes WORTHLESS Tomorrow?". The same stylised rig as the earlier films.
 * Alex, the graduate, carries the story; family, teachers and an interviewer are generic. Elon Musk is the same
 * stylised caricature as before (black T-shirt, short dark hair): no lip-sync to quotes; the narrator reads them.
 */
import {EXPR, Pose, autoBlink, idle, reachTo, seated, standPose} from '../stickdoc/rig';
import {HeldProp, Outfit} from '../stickdoc/Stickman';
import {noise} from '../ww3doc/lib/math';
import {AP as AP0, P} from '../aidoc/cast';

export {MUSK, ENGINEER, STAFF, heldPage, heldMic, heldChip, talking, gesture, P, Person} from '../aidoc/cast';
export {EXPR};

const GOWN = '#1e2236';
/** Alex in cap and gown */
export const GRAD: Outfit = {body: GOWN, bodyShade: '#141726', sleeve: true, shirt: '#f4f2ec', shoes: '#18181c', hat: {kind: 'grad', color: GOWN, tassel: '#ffcf3a'}};
/** Alex in everyday clothes: orange hoodie */
export const ALEX: Outfit = {body: '#e8763a', bodyShade: '#c45e28', sleeve: true, pockets: true, shoes: '#2b2222', hair: '#3a2418', hairStyle: 'short'};
export const CLASSMATES: Outfit[] = [
  {body: GOWN, bodyShade: '#141726', sleeve: true, shirt: '#f4f2ec', shoes: '#18181c', hat: {kind: 'grad', color: GOWN, tassel: '#ffcf3a'}},
  {body: '#5a2a3a', bodyShade: '#44202c', sleeve: true, shirt: '#f4f2ec', shoes: '#18181c', hat: {kind: 'grad', color: '#5a2a3a', tassel: '#f2f2f2'}},
  {body: '#1e3a2e', bodyShade: '#142a20', sleeve: true, shirt: '#f4f2ec', shoes: '#18181c', hat: {kind: 'grad', color: '#1e3a2e', tassel: '#ffcf3a'}},
];
export const STUDENTS: Outfit[] = [
  {body: '#4a7ac8', bodyShade: '#3a62a6', sleeve: true, shoes: '#2b2222', hair: '#2a1a14'},
  {body: '#d85a6a', bodyShade: '#b44656', sleeve: true, shoes: '#2b2222', hair: '#5a3a22', hairStyle: 'bob'},
  {body: '#6ab07a', bodyShade: '#54906a', sleeve: true, shoes: '#2b2222', hair: '#1a1616', glasses: true},
  {body: '#e8b84a', bodyShade: '#c89a34', sleeve: true, shoes: '#2b2222', hair: '#7a4a2a', hairStyle: 'bun'},
  {body: '#8a6ac8', bodyShade: '#7056a6', sleeve: true, shoes: '#2b2222', hair: '#121214'},
  {body: '#3aa8a8', bodyShade: '#2c8a8a', sleeve: true, shoes: '#2b2222', hair: '#d8b060', hairStyle: 'bob'},
];
export const MOM: Outfit = {body: '#c85a7a', bodyShade: '#a64662', sleeve: true, shoes: '#2b2222', hair: '#3a2418', hairStyle: 'bun'};
export const DAD: Outfit = {body: '#4a6a8a', bodyShade: '#3a5470', sleeve: true, shirt: '#eef0f4', shoes: '#2b2222', hair: '#5a4a3a', glasses: true};
export const GRANDMA: Outfit = {body: '#9a6ab0', bodyShade: '#7e5490', sleeve: true, buttons: '#f2e6c8', shoes: '#3a2a2a', hair: '#e2e2e6', hairStyle: 'bun', glasses: true};
export const NEIGHBOR: Outfit = {body: '#6a8a4a', bodyShade: '#56703a', sleeve: true, shoes: '#2b2222', hair: '#7a7a7a', hairStyle: 'short'};
export const TEACHER: Outfit = {body: '#7a5a3a', bodyShade: '#62482e', sleeve: true, lapels: '#6a4a2e', shirt: '#f2efe8', tie: '#8a2a2a', shoes: '#2b2222', hair: '#a8a8ac', glasses: true};
export const INTERVIEWER: Outfit = {body: '#2e3440', bodyShade: '#22262e', sleeve: true, lapels: '#262b34', shirt: '#eef0f4', shoes: '#141414', hair: '#5a3020', hairStyle: 'bob', glasses: true};
export const LIBRARIAN: Outfit = {body: '#4a7a5a', bodyShade: '#3a6248', sleeve: true, buttons: '#f2e6c8', shoes: '#2b2222', hair: '#c8c8cc', hairStyle: 'bob', glasses: true};
export const OFFICE: Outfit[] = [
  {body: '#eef0f4', bodyShade: '#cfd4dc', sleeve: true, tie: '#3a5a8a', shoes: '#141414', hair: '#3a2a22'},
  {body: '#9ab0c8', bodyShade: '#7e94ac', sleeve: true, shoes: '#141414', hair: '#1a1a1a', hairStyle: 'bob'},
  {body: '#eef0f4', bodyShade: '#cfd4dc', sleeve: true, tie: '#8a2a2a', shoes: '#141414', hair: '#bcbcbc', glasses: true},
];
export const OPERATOR: Outfit = {body: '#5a4a6a', bodyShade: '#463a54', sleeve: true, shirt: '#f2efe8', shoes: '#2b2222', hair: '#3a2418', hairStyle: 'bun', headset: '#2a2a2e'};
export const PILOT: Outfit = {body: '#1e2a44', bodyShade: '#141c30', sleeve: true, lapels: '#18223a', shirt: '#f2efe8', tie: '#141414', shoes: '#141414', hat: {kind: 'officer', crown: '#1e2a44', band: '#141414', visor: '#0c0c10', badge: '#e8c46a'}};
export const DOCTOR: Outfit = {body: '#f2f4f6', bodyShade: '#d0d6dc', sleeve: true, pockets: true, shirt: '#7ab0d8', shoes: '#2b2222', hair: '#2a1a14', glasses: true};

/** extra poses for this film, on top of the earlier films' library */
export const AP = {
  ...AP0,
  /** both arms up in triumph (cap throw, celebration) */
  cheer: (t: number, k = 1, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.1);
    const b = Math.sin(t * 0.25 + seed) * 0.03;
    reachTo(p, [0.3, 1.0 + b], k, 'R');
    reachTo(p, [-0.26, 0.98 - b], k, 'L');
    EXPR.smile(p.face, k);
    p.face.eyes = k > 0.5 ? 'happy' : p.face.eyes;
    p.face.look = [0, -0.4];
    p.headTilt = -0.06 * k;
    return p;
  },
  /** throwing motion: arm winds down then flings up (u 0..1) */
  toss: (t: number, u: number, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.2);
    const k = u < 0.4 ? u / 0.4 : 1;
    const up = u < 0.4 ? 0.45 - 0.1 * k : 1.1;
    reachTo(p, [0.18, up], 1, 'R');
    reachTo(p, [-0.05, u < 0.4 ? 0.4 : 0.95], u < 0.4 ? 0.3 : 0.9, 'L');
    EXPR.smile(p.face, 1);
    p.face.look = [0.1, u < 0.4 ? 0 : -0.8];
    return p;
  },
  /** hands on hips, unimpressed */
  hips: (t: number, seed = 0, turn = 0.3): Pose => {
    const p = P.idle(t, seed, turn);
    p.armR = {a1: 0.9, a2: -2.0};
    p.armL = {a1: -0.9, a2: 2.0};
    EXPR.focus(p.face, 0.5);
    return p;
  },
  /** shrug: palms up, brows up */
  shrug: (t: number, k = 1, seed = 0, turn = 0.2): Pose => {
    const p = P.idle(t, seed, turn);
    reachTo(p, [0.26, 0.5], k, 'R');
    reachTo(p, [-0.16, 0.5], k, 'L');
    p.face.browUp = 0.8 * k;
    p.face.mouth = {...p.face.mouth, smile: -0.2, wide: 0.5};
    p.headTilt = 0.08 * k;
    return p;
  },
  /** facepalm with the right hand */
  facepalm: (t: number, k = 1, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.25);
    reachTo(p, [0.12, 0.8], k, 'R');
    p.headNod = 0.08 * k;
    p.face.eyes = 'shut';
    EXPR.worry(p.face, 0.6 * k);
    return p;
  },
  /** worried, both hands near the face */
  panic: (t: number, k = 1, seed = 0): Pose => {
    const p = P.idle(t, seed, 0.1);
    const j = noise(t * 0.6, seed) * 0.01;
    reachTo(p, [0.16, 0.78 + j], k, 'R');
    reachTo(p, [-0.06, 0.78 - j], k, 'L');
    EXPR.shock(p.face, k);
    p.face.sweat = k;
    return p;
  },
  /** seated at a desk, head propped on one hand (bored or exhausted) */
  slump: (t: number, seed = 0, k = 1): Pose => {
    const p = standPose();
    seated(p, 1);
    p.lean = 0.22;
    p.face.turn = 0.2;
    p.face.blink = Math.max(autoBlink(t, seed + 3), 0.45 * k);
    reachTo(p, [0.2, 0.66], 1, 'R');
    reachTo(p, [0.24, 0.42], 1, 'L');
    p.headTilt = 0.12;
    EXPR.worry(p.face, 0.3);
    return p;
  },
  /** seated, typing or writing, eyes on the work */
  study: (t: number, seed = 0, turn = 0.3): Pose => {
    const p = P.typing(t, seed, turn);
    EXPR.focus(p.face, 0.4);
    return p;
  },
  /** seated upright, smiling (interview, class) */
  sitSmile: (t: number, seed = 0, turn = 0.3): Pose => {
    const p = P.seatedLook(t, seed, turn);
    EXPR.smile(p.face, 0.6);
    return p;
  },
  /** talking on a phone held to the ear (right hand) */
  phone: (t: number, seed = 0, turn = 0.4, happy = 1): Pose => {
    const p = P.idle(t, seed, turn);
    reachTo(p, [0.1, 0.8], 1, 'R');
    const n = Math.max(0, noise(t * 0.35, seed) * 0.5 + 0.5 * Math.abs(noise(t * 0.9, seed + 3)));
    EXPR.smile(p.face, happy);
    p.face.mouth = {...p.face.mouth, open: n * 0.5};
    return p;
  },
  /** standing still, mouth slightly open: stunned */
  stunned: (t: number, seed = 0, turn = 0.2, k = 1): Pose => {
    const p = P.idle(t, seed, turn);
    EXPR.shock(p.face, 0.7 * k);
    p.face.blink = 0;
    p.armL = {a1: -0.05, a2: 0.05};
    p.armR = {a1: 0.05, a2: 0.05};
    return p;
  },
  /** holds an object out in front with both hands (a diploma, a book) */
  present: (t: number, k = 1, seed = 0, turn = 0.3, proud = 1): Pose => {
    const p = P.idle(t, seed, turn);
    reachTo(p, [0.3, 0.6 + 0.01 * Math.sin(t * 0.08)], k, 'R');
    reachTo(p, [0.22, 0.58 + 0.01 * Math.sin(t * 0.08)], k, 'L');
    EXPR.smile(p.face, proud);
    return p;
  },
  idleLook: (t: number, seed = 0, turn = 0.3, look: [number, number] = [0.3, 0]): Pose => {
    const p = idle(t, seed);
    p.face.turn = turn;
    p.face.blink = autoBlink(t, seed + 1);
    p.face.look = look;
    return p;
  },
};

/** a rolled-up diploma with a red ribbon, held in the hand (body units) */
export const heldScroll: HeldProp = (hand) => (
  <g transform={`translate(${hand[0]} ${hand[1]}) rotate(-25)`}>
    <rect x={-0.03} y={-0.16} width={0.06} height={0.32} rx={0.03} fill="#f7f1df" stroke="#1b1620" strokeWidth={0.012} />
    <rect x={-0.034} y={-0.02} width={0.068} height={0.04} fill="#c8262a" />
  </g>
);

/** a framed certificate held out with both hands (drawn at the right hand) */
export const heldFrame =
  (w = 0.3, h = 0.22): HeldProp =>
  (hand) => (
    <g transform={`translate(${hand[0] - w * 0.45} ${hand[1] - h * 0.6})`}>
      <rect width={w} height={h} fill="#b8863a" stroke="#1b1620" strokeWidth={0.012} />
      <rect x={0.025} y={0.025} width={w - 0.05} height={h - 0.05} fill="#fbf6e6" />
      <rect x={0.06} y={0.05} width={w - 0.12} height={0.02} fill="#2a2a3a" />
      {[0.1, 0.13].map((y) => (
        <rect key={y} x={0.05} y={y} width={w - 0.1} height={0.01} fill="#9a9aa2" />
      ))}
      <circle cx={w - 0.07} cy={h - 0.06} r={0.025} fill="#c8262a" />
    </g>
  );

/** a smartphone in the hand */
export const heldPhone: HeldProp = (hand) => (
  <g transform={`translate(${hand[0]} ${hand[1]})`}>
    <rect x={-0.03} y={-0.06} width={0.06} height={0.11} rx={0.012} fill="#14161c" stroke="#0c0c10" strokeWidth={0.008} />
    <rect x={-0.022} y={-0.05} width={0.044} height={0.085} rx={0.006} fill="#46b8ff" opacity={0.85} />
  </g>
);

/** a wrench in the hand */
export const heldWrench: HeldProp = (hand) => (
  <g transform={`translate(${hand[0]} ${hand[1]}) rotate(-40)`}>
    <rect x={-0.012} y={-0.16} width={0.024} height={0.2} rx={0.01} fill="#9aa4ae" stroke="#1b1620" strokeWidth={0.01} />
    <path d="M -0.04 -0.16 L -0.04 -0.21 L -0.015 -0.19 L 0.015 -0.19 L 0.04 -0.21 L 0.04 -0.16 Z" fill="#9aa4ae" stroke="#1b1620" strokeWidth={0.01} />
  </g>
);
