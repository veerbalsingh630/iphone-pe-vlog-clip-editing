/**
 * Stickman rig: a 2D skeleton (screen-space, y up, facing +x) with FK limbs,
 * analytic two-bone IK, foot-planted walk/run cycles and a motion library
 * (idle, walk, run, point, punch, block, grab, sit, stand, startle).
 *
 * Units: the character is ~1 unit tall (feet at y = 0, top of head ≈ 0.96).
 * Angles: measured from straight down; positive swings toward +x (forward).
 */

export type Vec = [number, number];
export type Limb = {a1: number; a2: number}; // upper angle (absolute), lower angle relative to upper

export type Face = {
  look: Vec; // pupils, -1..1
  blink: number; // 0 open … 1 closed
  eyes: 'normal' | 'wide' | 'squint' | 'happy' | 'shut';
  browUp: number; // 0 … 1 raised
  browAng: number; // + angry (inner ends down), - worried (inner ends up)
  mouth: Mouth;
  turn: number; // -1 … 1, face features slide toward the facing side
  sweat: number; // 0 … 1
  back?: boolean; // seen from behind: no face
};

export type Mouth = {open: number; wide: number; round: number; teeth: number; smile: number; lipIn: number};

export type Pose = {
  root: Vec; // body offset (units)
  lean: number; // torso rotation about the hips (+ = forward)
  headTilt: number;
  headNod: number;
  armL: Limb; // far arm (drawn behind the torso)
  armR: Limb; // near arm (drawn in front)
  legL: Limb;
  legR: Limb;
  face: Face;
};

export const DIM = {
  hipY: 0.32,
  hipX: 0.045,
  thigh: 0.155,
  shin: 0.15,
  shoulderY: 0.545,
  shoulderX: 0.085,
  upperArm: 0.14,
  foreArm: 0.13,
  neckY: 0.615,
  headY: 0.775,
  headR: 0.19,
  torsoTop: 0.635,
  torsoBot: 0.27,
  torsoW: 0.25,
  ankle: 0.018, // ankle height above the floor
};

export const TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** overshooting settle (back-out) */
export const backOut = (t: number, s = 1.7) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
export const prog = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const frac = (x: number) => x - Math.floor(x);

export const dir = (a: number): Vec => [Math.sin(a), -Math.cos(a)];
export const add = (p: Vec, q: Vec, k = 1): Vec => [p[0] + q[0] * k, p[1] + q[1] * k];

/** FK: joint positions for a limb starting at s */
export const limbJoints = (s: Vec, limb: Limb, l1: number, l2: number, base = 0): [Vec, Vec, Vec] => {
  const e = add(s, dir(base + limb.a1), l1);
  const h = add(e, dir(base + limb.a1 + limb.a2), l2);
  return [s, e, h];
};

/**
 * Two-bone IK. bend = +1 puts the middle joint behind (elbows), -1 in front (knees).
 * Returns absolute upper angle and relative lower angle (minus `base`).
 */
export const ik = (s: Vec, t: Vec, l1: number, l2: number, bend: 1 | -1, base = 0): Limb => {
  const dx = t[0] - s[0];
  const dy = t[1] - s[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  const phi = Math.atan2(dx, -dy);
  const alpha = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const beta = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return {a1: phi - bend * alpha - base, a2: bend * (Math.PI - beta)};
};

export const NEUTRAL_MOUTH: Mouth = {open: 0, wide: 0.5, round: 0, teeth: 0, smile: 0.25, lipIn: 0};

export const neutralFace = (): Face => ({
  look: [0.2, 0],
  blink: 0,
  eyes: 'normal',
  browUp: 0,
  browAng: 0,
  mouth: {...NEUTRAL_MOUTH},
  turn: 0.35,
  sweat: 0,
});

/** shoulder and hip positions in body space for a pose (shoulders follow the lean) */
export const bodyPoints = (p: Pose) => {
  const hip: Vec = [p.root[0], DIM.hipY + p.root[1]];
  const rot = (v: Vec): Vec => {
    const c = Math.cos(-p.lean);
    const s = Math.sin(-p.lean);
    return [hip[0] + v[0] * c - v[1] * s, hip[1] + v[0] * s + v[1] * c];
  };
  const up = (y: number) => y - DIM.hipY;
  return {
    hip,
    rot,
    shoulderL: rot([-DIM.shoulderX * 1.2, up(DIM.shoulderY)]),
    shoulderR: rot([DIM.shoulderX * 1.2, up(DIM.shoulderY)]),
    neck: rot([0, up(DIM.neckY)]),
    head: rot([0, up(DIM.headY)]),
    hipL: [hip[0] - DIM.hipX * 0.4, hip[1]] as Vec,
    hipR: [hip[0] + DIM.hipX * 0.4, hip[1]] as Vec,
  };
};

// ---------------------------------------------------------------------------
// Base poses
export const standPose = (): Pose => ({
  root: [0, 0],
  lean: 0.02,
  headTilt: 0,
  headNod: 0,
  armL: {a1: -0.12, a2: 0.1},
  armR: {a1: 0.12, a2: 0.1},
  legL: {a1: -0.06, a2: -0.04},
  legR: {a1: 0.07, a2: -0.04},
  face: neutralFace(),
});

/** breathing + weight shift, t in frames */
export const idle = (t: number, seed = 0): Pose => {
  const p = standPose();
  const b = Math.sin((t + seed * 40) * 0.11);
  p.root = [0, b * 0.004];
  p.lean = 0.02 + b * 0.008;
  p.armL.a1 += b * 0.02;
  p.armR.a1 -= b * 0.02;
  p.headNod = b * 0.004;
  return p;
};

/**
 * Foot-planted locomotion. `dist` is how far the body has travelled (units),
 * `stride` the step length. Feet in stance move back at exactly body speed, so they don't slide.
 */
export const locomotion = (dist: number, opts: {stride: number; run?: boolean; lift?: number}) => {
  const run = !!opts.run;
  const stride = opts.stride;
  const cycle = stride * 2;
  const p = dist / cycle;
  const stance = run ? 0.38 : 0.6;
  const lift = opts.lift ?? (run ? 0.11 : 0.055);
  const pose = standPose();
  const hipH = DIM.hipY + (run ? -0.025 : -0.012);
  const feet: Vec[] = [];
  const plants: boolean[] = [];
  for (const off of [0, 0.5]) {
    const q = frac(p + off);
    let x: number;
    let y = 0;
    if (q < stance) {
      // planted: slides back at exactly body speed (+stance*stride .. -stance*stride)
      x = stride * stance * (1 - (2 * q) / stance);
      plants.push(true);
    } else {
      const s = (q - stance) / (1 - stance);
      const e = 0.5 - 0.5 * Math.cos(s * Math.PI);
      x = lerp(-stride * stance, stride * stance, e);
      y = Math.sin(s * Math.PI) * lift;
      plants.push(false);
    }
    feet.push([x, y]);
  }
  // body bob: lowest at double support (walk), highest in flight (run)
  const bob = run ? Math.abs(Math.sin(p * TAU)) * 0.03 - 0.01 : -Math.cos(p * TAU * 2) * 0.008;
  pose.root = [0, bob];
  pose.lean = run ? 0.24 : 0.06;
  const hip: Vec = [0, hipH + bob];
  pose.legL = ik([hip[0], hip[1]], [feet[1][0] + 0.01, feet[1][1] + DIM.ankle], DIM.thigh, DIM.shin, -1);
  pose.legR = ik([hip[0], hip[1]], [feet[0][0] + 0.01, feet[0][1] + DIM.ankle], DIM.thigh, DIM.shin, -1);
  pose.root = [0, bob + (hipH - DIM.hipY)];
  // arms swing against the legs
  const sw = Math.sin(p * TAU);
  if (run) {
    pose.armL = {a1: -0.6 * sw + 0.15, a2: 1.6};
    pose.armR = {a1: 0.6 * sw + 0.15, a2: 1.6};
  } else {
    pose.armL = {a1: -0.38 * sw, a2: 0.2 + 0.12 * Math.max(0, -sw)};
    pose.armR = {a1: 0.38 * sw, a2: 0.2 + 0.12 * Math.max(0, sw)};
  }
  pose.headNod = bob * 0.4;
  // which foot just planted (for footstep sounds)
  return {pose, plants, phase: p};
};

/** footstep times for a locomotion segment: distances at which a foot touches down */
export const footstepDistances = (dist0: number, dist1: number, stride: number) => {
  const out: number[] = [];
  const cycle = stride * 2;
  for (const off of [0, 0.5]) {
    // stance starts at q = 0 → p + off integer
    const k0 = Math.ceil(dist0 / cycle + off);
    for (let k = k0; (k - off) * cycle <= dist1; k++) out.push((k - off) * cycle);
  }
  return out.sort((a, b) => a - b);
};

// ---------------------------------------------------------------------------
// Upper-body actions (applied on top of a base pose)

/** point the near arm at a body-space target */
export const pointAt = (p: Pose, target: Vec, amount: number) => {
  const sp = bodyPoints(p).shoulderR;
  const d = Math.hypot(target[0] - sp[0], target[1] - sp[1]) || 1;
  const reach = (DIM.upperArm + DIM.foreArm) * 0.98;
  const t: Vec = [sp[0] + ((target[0] - sp[0]) / d) * reach, sp[1] + ((target[1] - sp[1]) / d) * reach];
  const aim = ik(sp, t, DIM.upperArm, DIM.foreArm, 1, p.lean);
  p.armR = {a1: lerp(p.armR.a1, aim.a1, amount), a2: lerp(p.armR.a2, aim.a2, amount)};
  return p;
};

/** reach the near hand to a body-space point (IK); bend chooses the elbow side */
export const reachTo = (p: Pose, target: Vec, amount: number, arm: 'R' | 'L' = 'R') => {
  const bp = bodyPoints(p);
  const sp = arm === 'R' ? bp.shoulderR : bp.shoulderL;
  const sol = ik(sp, target, DIM.upperArm, DIM.foreArm, 1, p.lean);
  const cur = arm === 'R' ? p.armR : p.armL;
  const next = {a1: lerp(cur.a1, sol.a1, amount), a2: lerp(cur.a2, sol.a2, amount)};
  if (arm === 'R') p.armR = next;
  else p.armL = next;
  return p;
};

/** jab: t in 0..1 over the punch (wind-up, strike, recover) */
export const punch = (p: Pose, t: number) => {
  const wind = smooth(t / 0.25) * (1 - smooth((t - 0.25) / 0.1));
  const strike = t < 0.25 ? 0 : t < 0.45 ? easeOut((t - 0.25) / 0.2) : 1 - smooth((t - 0.6) / 0.4);
  p.lean += 0.12 * strike - 0.06 * wind;
  p.root = [p.root[0] + 0.04 * strike, p.root[1]];
  p.armR = {a1: lerp(lerp(0.3, -0.25, wind), 1.55, strike), a2: lerp(2.0, 0.05, strike)};
  p.armL = {a1: 0.75, a2: 2.1}; // guard
  p.face.browAng = 0.6;
  p.face.mouth = {...p.face.mouth, open: 0.25 * strike, teeth: strike, wide: 0.8, smile: -0.4};
  p.face.eyes = 'squint';
  return p;
};

/** guard / block: forearms up in front of the face */
export const block = (p: Pose, amount: number) => {
  p.armR = {a1: lerp(p.armR.a1, 0.6, amount), a2: lerp(p.armR.a2, 2.35, amount)};
  p.armL = {a1: lerp(p.armL.a1, 0.85, amount), a2: lerp(p.armL.a2, 2.2, amount)};
  p.lean = lerp(p.lean, -0.05, amount);
  p.face.eyes = amount > 0.5 ? 'squint' : p.face.eyes;
  return p;
};

/** hit reaction: snaps back and recovers */
export const hitReact = (p: Pose, t: number) => {
  const k = t < 0.15 ? easeOut(t / 0.15) : 1 - smooth((t - 0.15) / 0.85);
  p.lean -= 0.45 * k;
  p.root = [p.root[0] - 0.06 * k, p.root[1]];
  p.headTilt -= 0.3 * k;
  p.armL.a1 -= 0.6 * k;
  p.armR.a1 -= 0.5 * k;
  p.face.eyes = k > 0.3 ? 'shut' : p.face.eyes;
  p.face.mouth = {...p.face.mouth, open: 0.6 * k, round: 0.5};
  return p;
};

/** seat height (units) at which thighs are level and the feet rest on the floor */
export const SEAT_H = DIM.shin + DIM.ankle - 0.012;

/** seated on a chair of height `seatH`; amount blends from the current pose */
export const seated = (p: Pose, amount: number, seatH = SEAT_H) => {
  if (amount <= 0) return p;
  const hipH = seatH + 0.01;
  const dy = hipH - DIM.hipY;
  const hip: Vec = [p.root[0] + 0.01, hipH];
  const legFor = (spread: number): Limb => {
    const thighA = Math.PI / 2 - 0.08 + spread;
    const knee = add(hip, dir(thighA), DIM.thigh);
    const foot: Vec = [knee[0] + 0.025 + spread * 0.2, DIM.ankle];
    const shinAbs = Math.atan2(foot[0] - knee[0], -(foot[1] - knee[1]));
    return {a1: thighA, a2: shinAbs - thighA};
  };
  const mix = (a: Limb, b: Limb): Limb => ({a1: lerp(a.a1, b.a1, amount), a2: lerp(a.a2, b.a2, amount)});
  p.legL = mix(p.legL, legFor(-0.06));
  p.legR = mix(p.legR, legFor(0.05));
  p.root = [lerp(p.root[0], p.root[0] + 0.01, amount), lerp(p.root[1], dy, amount)];
  p.lean = lerp(p.lean, -0.04, amount);
  return p;
};

// ---------------------------------------------------------------------------
// Face helpers

/** deterministic blinking: closed for ~4 frames every few seconds */
export const autoBlink = (t: number, seed: number) => {
  const period = 78 + ((seed * 37) % 41);
  const ph = (t + seed * 23) % period;
  return ph < 2 ? ph / 2 : ph < 4 ? 1 - (ph - 2) / 2 : 0;
};

export const mixMouth = (a: Mouth, b: Mouth, t: number): Mouth => ({
  open: lerp(a.open, b.open, t),
  wide: lerp(a.wide, b.wide, t),
  round: lerp(a.round, b.round, t),
  teeth: lerp(a.teeth, b.teeth, t),
  smile: lerp(a.smile, b.smile, t),
  lipIn: lerp(a.lipIn, b.lipIn, t),
});

export const EXPR = {
  shock: (f: Face, k: number) => {
    f.eyes = k > 0.4 ? 'wide' : f.eyes;
    f.browUp = lerp(f.browUp, 1, k);
    f.browAng = lerp(f.browAng, -0.25, k);
    f.mouth = mixMouth(f.mouth, {open: 0.8, wide: 0.35, round: 0.85, teeth: 0, smile: 0, lipIn: 0}, k);
    return f;
  },
  worry: (f: Face, k: number) => {
    f.browUp = lerp(f.browUp, 0.55, k);
    f.browAng = lerp(f.browAng, -0.55, k);
    f.mouth = mixMouth(f.mouth, {open: 0.05, wide: 0.45, round: 0, teeth: 0, smile: -0.6, lipIn: 0}, k);
    return f;
  },
  focus: (f: Face, k: number) => {
    f.browUp = lerp(f.browUp, 0, k);
    f.browAng = lerp(f.browAng, 0.45, k);
    f.mouth = mixMouth(f.mouth, {open: 0, wide: 0.42, round: 0, teeth: 0, smile: -0.25, lipIn: 0.2}, k);
    return f;
  },
  smile: (f: Face, k: number) => {
    f.mouth = mixMouth(f.mouth, {open: 0.05, wide: 0.7, round: 0, teeth: 0, smile: 1, lipIn: 0}, k);
    f.browUp = lerp(f.browUp, 0.25, k);
    return f;
  },
};
