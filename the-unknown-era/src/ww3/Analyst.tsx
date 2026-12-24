import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clamp01, lerp} from './three-utils';

/**
 * A stylized, semi-realistic seated analyst built from deformed primitives.
 * Built facing +z (place with rotation y = PI to face -z). Units are metres,
 * origin on the floor under the chair.
 */

export type AnalystLook = {
  skin: string;
  hair: string;
  hairStyle: 'short' | 'crop' | 'bun' | 'side' | 'bald';
  uniform: string;
  iris: string;
  fem: boolean;
  headset: boolean;
  beard?: boolean;
  build?: number; // shoulder width multiplier
};

export type AnalystPose = {
  headYaw: number; // + = turns to his/her left (+x)
  headPitch: number; // + = looks up
  headRoll?: number;
  lean: number; // + = leans forward over the desk
  twist?: number; // torso yaw
  eyeYaw?: number;
  eyePitch?: number;
  lid: number; // 0 = wide open (shock), 1 = relaxed, 2 = closed
  brow: number; // 0 neutral, 1 = raised in shock
  mouth: number; // 0 closed, 1 = open in shock
  handsL: [number, number, number]; // hand targets in analyst space
  handsR: [number, number, number];
  chairBack?: number; // chair pushed back (m)
  rise?: number; // hips lift (m), half-standing
};

const HEAD_R = 0.104;

const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const g2 = (dx: number, dy: number, sx: number, sy: number) => Math.exp(-((dx * dx) / (sx * sx) + (dy * dy) / (sy * sy)));

/** Deform a unit-sphere point into a head (metres, face toward +z, origin = head centre). */
const deformHead = (x: number, y: number, z: number, fem: boolean): [number, number, number] => {
  const jaw = y < -0.1 ? 1 - (fem ? 0.3 : 0.2) * Math.pow(Math.min(1, (-y - 0.1) / 0.9), 2.2) : 1;
  let X = x * 0.84 * jaw;
  const Y = y * (y < 0 ? 1.07 : 1.16);
  let Z = z * 1.04;
  const front = smoothstep(0.1, 0.8, z);
  const ax = Math.abs(x);
  // brow ridge, cheekbones, chin, eye sockets, flatter face plane
  Z += (fem ? 0.025 : 0.045) * g2(ax, y - 0.31, 0.5, 0.09) * front;
  Z += 0.04 * g2(ax - 0.46, y + 0.06, 0.16, 0.14) * front;
  X += 0.03 * g2(ax - 0.5, y + 0.05, 0.2, 0.2) * Math.sign(x) * front;
  Z += (fem ? 0.035 : 0.06) * g2(x, y + 0.86, 0.24, 0.12);
  Z -= 0.05 * g2(ax - 0.33, y - 0.1, 0.14, 0.1) * front;
  Z -= 0.05 * front * smoothstep(0.75, 1.0, z);
  // fuller cranium at the back
  if (z < 0) Z *= 1 + 0.1 * smoothstep(-0.3, 0.4, y);
  if (y < -0.6 && z < 0.2) X *= 1 - 0.1 * smoothstep(-0.6, -1, y); // neck side
  return [X * HEAD_R, Y * HEAD_R, Z * HEAD_R];
};

/** point on the deformed head surface for unit-sphere front coords (u, v) */
const surf = (u: number, v: number, fem: boolean, out = 0) => {
  const zz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
  const p = deformHead(u, v, zz, fem);
  const k = 1 + out / HEAD_R;
  return new THREE.Vector3(p[0] * k, p[1] * k, p[2] * k);
};

const headGeoCache: Record<string, THREE.BufferGeometry> = {};
const headGeometry = (fem: boolean) => {
  const key = fem ? 'f' : 'm';
  if (headGeoCache[key]) return headGeoCache[key];
  const g = new THREE.SphereGeometry(1, 72, 56);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = deformHead(pos.getX(i), pos.getY(i), pos.getZ(i), fem);
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  headGeoCache[key] = g;
  return g;
};

/** hair shell: same deformation, pushed out where hair grows, pulled in elsewhere */
const hairGeoCache: Record<string, THREE.BufferGeometry> = {};
const hairGeometry = (style: AnalystLook['hairStyle'], fem: boolean) => {
  const key = `${style}-${fem}`;
  if (hairGeoCache[key]) return hairGeoCache[key];
  const g = new THREE.SphereGeometry(1, 64, 48);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const front = style === 'side' ? 0.5 : style === 'crop' ? 0.6 : fem ? 0.5 : 0.56;
  const back = style === 'crop' ? -0.45 : fem ? -0.72 : -0.58;
  const vol = style === 'crop' ? 0.035 : style === 'side' ? 0.09 : fem ? 0.085 : 0.06;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let line = lerp(back, front, smoothstep(-0.55, 0.65, z));
    line += 0.12 * smoothstep(0.15, 0.5, Math.abs(x)) * smoothstep(0.3, 0.8, z); // temples recede
    line += 0.14 * Math.pow(Math.abs(x), 3) * smoothstep(0.3, -0.2, z); // above the ears
    if (style === 'side') line += 0.05 * smoothstep(-0.2, 0.6, x) * smoothstep(0.2, 0.8, z);
    const h = smoothstep(line - 0.04, line + 0.06, y);
    const crown = 0.05 * Math.max(0, y) * Math.max(0, y) + (style === 'side' ? 0.04 * smoothstep(0.2, 0.9, y) * smoothstep(-0.3, 0.6, -x) * smoothstep(-0.2, 0.6, z) : 0);
    const k = h > 0.01 ? 1 + (vol + crown) * h : 0.9;
    const [X, Y, Z] = deformHead(x, y, z, fem);
    pos.setXYZ(i, X * k, Y * k, Z * k);
  }
  g.computeVertexNormals();
  hairGeoCache[key] = g;
  return g;
};

const torsoGeoCache: Record<string, THREE.BufferGeometry> = {};
const torsoGeometry = (fem: boolean) => {
  const key = fem ? 'f' : 'm';
  if (torsoGeoCache[key]) return torsoGeoCache[key];
  const prof = fem
    ? [
        [0.0, 0],
        [0.14, 0],
        [0.15, 0.07],
        [0.13, 0.2],
        [0.15, 0.31],
        [0.165, 0.39],
        [0.16, 0.45],
        [0.13, 0.5],
        [0.065, 0.535],
        [0.0, 0.54],
      ]
    : [
        [0.0, 0],
        [0.15, 0],
        [0.162, 0.08],
        [0.158, 0.2],
        [0.178, 0.32],
        [0.192, 0.41],
        [0.186, 0.47],
        [0.15, 0.52],
        [0.07, 0.555],
        [0.0, 0.56],
      ];
  const g = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    40,
  );
  g.scale(1.12, 1, 0.64);
  g.computeVertexNormals();
  torsoGeoCache[key] = g;
  return g;
};

const v3 = (a: [number, number, number]) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);

/** capsule between two points */
const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material; shadow?: boolean}> = ({a, b, r, mat, shadow = true}) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q} material={mat} castShadow={shadow} receiveShadow>
      <capsuleGeometry args={[r, Math.round(len * 200) / 200, 4, 10]} />
    </mesh>
  );
};

/** two-bone IK: elbow position for shoulder S and hand H */
const solveElbow = (S: THREE.Vector3, H: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
  const d = new THREE.Vector3().subVectors(H, S);
  const dist = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, d.length()));
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const base = S.clone().addScaledVector(dir, a);
  const poleDir = pole.clone().sub(base);
  poleDir.addScaledVector(dir, -poleDir.dot(dir)).normalize();
  return base.addScaledVector(poleDir, h);
};

const useMats = (look: AnalystLook) =>
  useMemo(() => {
    const skin = new THREE.MeshPhysicalMaterial({color: look.skin, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ff9a8a'), clearcoat: 0.08, clearcoatRoughness: 0.6});
    const lip = new THREE.MeshStandardMaterial({color: new THREE.Color(look.skin).lerp(new THREE.Color('#9a4a48'), 0.22), roughness: 0.42});
    const hair = new THREE.MeshPhysicalMaterial({color: look.hair, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(look.hair).offsetHSL(0, 0, 0.25), sheenRoughness: 0.4});
    const brow = new THREE.MeshStandardMaterial({color: new THREE.Color(look.hair).multiplyScalar(0.8), roughness: 0.8});
    const uniform = new THREE.MeshStandardMaterial({color: look.uniform, roughness: 0.82});
    const uniformDark = new THREE.MeshStandardMaterial({color: new THREE.Color(look.uniform).multiplyScalar(0.62), roughness: 0.85});
    const trousers = new THREE.MeshStandardMaterial({color: '#15181d', roughness: 0.85});
    const sclera = new THREE.MeshPhysicalMaterial({color: '#e9e5dc', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05});
    const iris = new THREE.MeshPhysicalMaterial({color: look.iris, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05});
    const pupil = new THREE.MeshStandardMaterial({color: '#050505', roughness: 0.1});
    const mouthIn = new THREE.MeshStandardMaterial({color: '#2a0d10', roughness: 0.7});
    const teeth = new THREE.MeshStandardMaterial({color: '#d8d2c6', roughness: 0.35});
    const plastic = new THREE.MeshStandardMaterial({color: '#16191e', roughness: 0.45, metalness: 0.3});
    const metal = new THREE.MeshStandardMaterial({color: '#6f7782', roughness: 0.35, metalness: 0.85});
    const insignia = new THREE.MeshStandardMaterial({color: '#c9a44a', roughness: 0.35, metalness: 0.8});
    const chair = new THREE.MeshStandardMaterial({color: '#1b1e24', roughness: 0.6, metalness: 0.2});
    const led = new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 2.2, 1.0), toneMapped: false});
    return {skin, lip, hair, brow, uniform, uniformDark, trousers, sclera, iris, pupil, mouthIn, teeth, plastic, metal, insignia, chair, led};
  }, [look]);

const Eye: React.FC<{
  pos: THREE.Vector3;
  side: 1 | -1;
  yaw: number;
  pitch: number;
  lid: number;
  m: ReturnType<typeof useMats>;
}> = ({pos, side, yaw, pitch, lid, m}) => {
  const r = 0.0182;
  // upper lid rotation: 0.05 wide open … 0.55 relaxed … 1.75 closed
  const up = lid <= 1 ? lerp(-0.95, -0.5, lid) : lerp(-0.5, 1.15, lid - 1);
  return (
    <group position={pos}>
      <group rotation={[-pitch, yaw, 0]}>
        <mesh material={m.sclera}>
          <sphereGeometry args={[r, 20, 16]} />
        </mesh>
        <mesh material={m.iris} position={[0, 0, r * 0.8]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[r * 0.55, 20, 12]} />
        </mesh>
        <mesh material={m.pupil} position={[0, 0, r * 0.98]} scale={[1, 1, 0.4]}>
          <sphereGeometry args={[r * 0.26, 14, 10]} />
        </mesh>
      </group>
      {/* upper lid */}
      <group rotation={[up, 0, side * 0.08]}>
        <mesh material={m.skin} castShadow>
          <sphereGeometry args={[r * 1.12, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </mesh>
        <mesh material={m.brow} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * 1.12, 0.0011, 4, 24, Math.PI]} />
        </mesh>
      </group>
      {/* lower lid */}
      <group rotation={[lid <= 1 ? lerp(0.42, 0.3, lid) : lerp(0.3, 0.05, lid - 1), 0, 0]}>
        <mesh material={m.skin}>
          <sphereGeometry args={[r * 1.1, 22, 10, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4]} />
        </mesh>
      </group>
    </group>
  );
};

export const Analyst: React.FC<{look: AnalystLook; pose: AnalystPose; screenGlow?: string; seed?: number}> = ({look, pose, screenGlow}) => {
  const m = useMats(look);
  const fem = look.fem;
  const head = headGeometry(fem);
  const hair = look.hairStyle === 'bald' ? null : hairGeometry(look.hairStyle, fem);
  const torso = torsoGeometry(fem);
  const build = look.build ?? 1;

  // facial anchor points on the head surface
  const anchors = useMemo(() => {
    const eyeL = surf(0.33, 0.1, fem, -0.0125);
    const eyeR = surf(-0.33, 0.1, fem, -0.0125);
    const nose = surf(0, -0.08, fem, 0);
    const noseTip = surf(0, -0.24, fem, 0);
    const mouth = surf(0, -0.45, fem, -0.002);
    const browL = surf(0.34, 0.31, fem, 0.0035);
    const browR = surf(-0.34, 0.31, fem, 0.0035);
    const earL = deformHead(0.99, 0.03, -0.1, fem);
    const earR = deformHead(-0.99, 0.03, -0.1, fem);
    return {eyeL, eyeR, nose, noseTip, mouth, browL, browR, earL: v3(earL), earR: v3(earR)};
  }, [fem]);

  const rise = pose.rise ?? 0;
  const chairBack = pose.chairBack ?? 0;
  const hipY = 0.5 + rise;
  const hipZ = -chairBack;
  const lean = pose.lean;
  const twist = pose.twist ?? 0;

  // torso frame (pivot at hips): lean about x, twist about y
  const torsoQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, twist, 0, 'YXZ'));
  const toWorld = (p: [number, number, number]) => v3(p).applyQuaternion(torsoQ).add(new THREE.Vector3(0, hipY, hipZ));
  const sw = 0.2 * build * (fem ? 0.9 : 1);
  const shoulderL = toWorld([sw, 0.47, 0.0]);
  const shoulderR = toWorld([-sw, 0.47, 0.0]);
  const neckTop = toWorld([0, 0.575, 0.018]);
  const handL = v3(pose.handsL);
  const handR = v3(pose.handsR);
  const l1 = 0.29;
  const l2 = 0.27;
  const elbowL = solveElbow(shoulderL, handL, l1, l2, toWorld([sw + 0.25, 0.1, -0.25]));
  const elbowR = solveElbow(shoulderR, handR, l1, l2, toWorld([-sw - 0.25, 0.1, -0.25]));

  const headQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean * 0.6 - pose.headPitch, twist * 0.4 + pose.headYaw, pose.headRoll ?? 0, 'YXZ'));

  const mouthOpen = clamp01(pose.mouth);
  const browUp = pose.brow;

  return (
    <group>
      {/* chair */}
      <group position={[0, 0, hipZ - 0.02]}>
        <mesh material={m.chair} position={[0, 0.03, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.26, 0.28, 0.05, 20]} />
        </mesh>
        <mesh material={m.metal} position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.42, 10]} />
        </mesh>
        <mesh material={m.chair} position={[0, 0.465, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.07, 0.48]} />
        </mesh>
        <mesh material={m.chair} position={[0, 0.86, -0.27]} rotation={[-0.12, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.62, 0.07]} />
        </mesh>
        <mesh material={m.metal} position={[0, 0.58, -0.25]}>
          <boxGeometry args={[0.05, 0.22, 0.03]} />
        </mesh>
      </group>
      {/* legs */}
      {([1, -1] as const).map((s) => {
        const hip = new THREE.Vector3(s * 0.1, hipY - 0.02, hipZ + 0.03);
        const knee = new THREE.Vector3(s * 0.11, 0.5 + rise * 0.4, 0.4 - chairBack * 0.4);
        const ankle = new THREE.Vector3(s * 0.12, 0.09, 0.45 - chairBack * 0.3);
        return (
          <group key={s}>
            <Limb a={hip} b={knee} r={0.072} mat={m.trousers} />
            <Limb a={knee} b={ankle} r={0.055} mat={m.trousers} />
            <mesh material={m.plastic} position={[s * 0.12, 0.04, ankle.z + 0.05]} castShadow>
              <boxGeometry args={[0.1, 0.08, 0.26]} />
            </mesh>
          </group>
        );
      })}
      {/* torso */}
      <group position={[0, hipY, hipZ]} quaternion={torsoQ}>
        <mesh geometry={torso} material={m.uniform} scale={[build * (fem ? 0.92 : 1), 1, 1]} castShadow receiveShadow />
        {/* collar */}
        <mesh material={m.uniformDark} position={[0, 0.545, 0.012]} rotation={[0.18, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.082, 0.05, 20, 1, true]} />
        </mesh>
        {/* placket + pockets + shoulder boards */}
        <mesh material={m.uniformDark} position={[0, 0.3, 0.118]} rotation={[-0.05, 0, 0]}>
          <boxGeometry args={[0.022, 0.42, 0.01]} />
        </mesh>
        {([1, -1] as const).map((s) => (
          <group key={s}>
            <mesh material={m.uniformDark} position={[s * 0.085, 0.38, 0.118]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[0.075, 0.07, 0.012]} />
            </mesh>
            <mesh material={m.uniformDark} position={[s * sw * 0.78, 0.52, 0.0]} rotation={[0, 0, s * -0.32]} castShadow>
              <boxGeometry args={[0.1, 0.016, 0.075]} />
            </mesh>
            <mesh material={m.insignia} position={[s * sw * 0.86, 0.535, 0.0]} rotation={[0, 0, s * -0.32]}>
              <boxGeometry args={[0.02, 0.008, 0.05]} />
            </mesh>
            <mesh material={m.uniform} position={[s * sw, 0.465, 0]} castShadow>
              <sphereGeometry args={[0.058, 16, 12]} />
            </mesh>
          </group>
        ))}
        <mesh material={m.insignia} position={[0.085, 0.43, 0.122]}>
          <boxGeometry args={[0.05, 0.012, 0.006]} />
        </mesh>
      </group>
      {/* arms */}
      <Limb a={shoulderL} b={elbowL} r={0.047} mat={m.uniform} />
      <Limb a={elbowL} b={handL} r={0.04} mat={m.uniform} />
      <Limb a={shoulderR} b={elbowR} r={0.047} mat={m.uniform} />
      <Limb a={elbowR} b={handR} r={0.04} mat={m.uniform} />
      {[handL, handR].map((h, i) => {
        const dir = new THREE.Vector3().subVectors(h, i === 0 ? elbowL : elbowR).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        return (
          <group key={i} position={h.clone().addScaledVector(dir, 0.045)} quaternion={q}>
            <mesh material={m.skin} scale={[1, 0.55, 1.25]} castShadow>
              <sphereGeometry args={[0.04, 16, 12]} />
            </mesh>
            <mesh material={m.skin} position={[i === 0 ? 0.035 : -0.035, 0.004, -0.008]} rotation={[0, i === 0 ? -0.6 : 0.6, 0]} scale={[0.5, 0.45, 1]}>
              <capsuleGeometry args={[0.014, 0.03, 4, 8]} />
            </mesh>
          </group>
        );
      })}
      {/* neck */}
      <Limb a={toWorld([0, 0.48, 0.008])} b={neckTop} r={fem ? 0.047 : 0.056} mat={m.skin} />
      {/* head */}
      <group position={neckTop} quaternion={headQ}>
        <group position={[0, 0.098, 0.012]}>
          <mesh geometry={head} material={m.skin} castShadow receiveShadow />
          {hair ? <mesh geometry={hair} material={m.hair} castShadow /> : null}
          {look.hairStyle === 'bun' ? (
            <mesh material={m.hair} position={[0, 0.06, -0.105]} castShadow>
              <sphereGeometry args={[0.045, 18, 14]} />
            </mesh>
          ) : null}
          {/* ears */}
          {[anchors.earL, anchors.earR].map((p, i) => (
            <mesh key={i} material={m.skin} position={p} rotation={[0, i === 0 ? 0.35 : -0.35, 0]} scale={[0.35, 1, 0.65]}>
              <sphereGeometry args={[0.03, 14, 10]} />
            </mesh>
          ))}
          {/* eyes */}
          <Eye pos={anchors.eyeL} side={1} yaw={pose.eyeYaw ?? 0} pitch={pose.eyePitch ?? 0} lid={pose.lid} m={m} />
          <Eye pos={anchors.eyeR} side={-1} yaw={pose.eyeYaw ?? 0} pitch={pose.eyePitch ?? 0} lid={pose.lid} m={m} />
          {/* brows */}
          {([1, -1] as const).map((s) => {
            const p = s === 1 ? anchors.browL : anchors.browR;
            return (
              <mesh
                key={s}
                material={m.brow}
                position={[p.x + s * 0.002 * browUp, p.y + 0.011 * browUp, p.z - 0.002 * browUp]}
                rotation={[-0.25, s * 0.28, Math.PI / 2 + s * (0.1 - 0.2 * browUp)]}
              >
                <capsuleGeometry args={[fem ? 0.0032 : 0.0045, 0.03, 4, 8]} />
              </mesh>
            );
          })}
          {/* nose */}
          <mesh material={m.skin} position={[anchors.nose.x, anchors.nose.y - 0.01, anchors.nose.z - 0.004]} rotation={[0.36, 0, 0]} scale={[0.62, 1, 0.8]}>
            <capsuleGeometry args={[0.0115, 0.03, 6, 14]} />
          </mesh>
          <mesh material={m.skin} position={[anchors.noseTip.x, anchors.noseTip.y + 0.002, anchors.noseTip.z + 0.006]} scale={[1.15, 0.9, 0.95]}>
            <sphereGeometry args={[0.0118, 18, 14]} />
          </mesh>
          {([1, -1] as const).map((s) => (
            <mesh key={s} material={m.skin} position={[anchors.noseTip.x + s * 0.0105, anchors.noseTip.y - 0.0015, anchors.noseTip.z - 0.004]} scale={[0.9, 0.8, 1]}>
              <sphereGeometry args={[0.0082, 12, 10]} />
            </mesh>
          ))}
          {/* mouth */}
          <group position={[anchors.mouth.x, anchors.mouth.y, anchors.mouth.z]}>
            <mesh material={m.mouthIn} scale={[1, 0.15 + 1.6 * mouthOpen, 0.5]} position={[0, -0.004 * mouthOpen, -0.002]}>
              <sphereGeometry args={[0.012 + 0.002 * mouthOpen, 18, 12]} />
            </mesh>
            {mouthOpen > 0.15 ? (
              <mesh material={m.teeth} position={[0, 0.006, -0.001]} scale={[1, 0.35, 0.5]}>
                <sphereGeometry args={[0.0105, 14, 8]} />
              </mesh>
            ) : null}
            <mesh material={m.lip} position={[0, 0.0042 + 0.0035 * mouthOpen, 0.0005]} rotation={[0, 0, Math.PI / 2]} scale={[0.75, 1, 0.6]}>
              <capsuleGeometry args={[fem ? 0.0046 : 0.0038, 0.024 - 0.01 * mouthOpen, 4, 10]} />
            </mesh>
            <mesh material={m.lip} position={[0, -0.0052 - 0.017 * mouthOpen, 0.0003]} rotation={[0, 0, Math.PI / 2]} scale={[0.85, 1, 0.65]}>
              <capsuleGeometry args={[fem ? 0.0055 : 0.0046, 0.02 - 0.009 * mouthOpen, 4, 10]} />
            </mesh>
          </group>
          {/* headset */}
          {look.headset ? (
            <group>
              <mesh material={m.plastic} position={[0, 0.02, -0.012]} rotation={[0, 0, 0]}>
                <torusGeometry args={[HEAD_R * 1.17, 0.0055, 8, 36, Math.PI]} />
              </mesh>
              {([1, -1] as const).map((s) => (
                <group key={s}>
                  <mesh material={m.plastic} position={[s * HEAD_R * 1.08, 0.012, -0.01]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.03, 0.032, 0.026, 20]} />
                  </mesh>
                  {s === 1 ? (
                    <mesh material={m.led} position={[HEAD_R * 1.08 + 0.014, 0.022, -0.002]}>
                      <sphereGeometry args={[0.0028, 8, 6]} />
                    </mesh>
                  ) : null}
                </group>
              ))}
              <Limb a={new THREE.Vector3(HEAD_R * 1.1, 0.0, 0.01)} b={new THREE.Vector3(0.034, -0.052, HEAD_R * 0.95)} r={0.0028} mat={m.plastic} shadow={false} />
              <mesh material={m.plastic} position={[0.03, -0.054, HEAD_R * 0.97]}>
                <sphereGeometry args={[0.007, 10, 8]} />
              </mesh>
            </group>
          ) : null}
        </group>
      </group>
      {screenGlow ? null : null}
    </group>
  );
};

/** Neutral working pose: hands on the keyboard, eyes on the monitors. */
export const workPose = (f: number, seed: number): AnalystPose => {
  const t = f + seed * 37;
  const type = (k: number) => 0.006 * Math.max(0, Math.sin(t * 0.9 + k * 2.1 + seed));
  const glance = Math.sin(t * 0.021 + seed) * 0.5 + 0.5;
  return {
    headYaw: Math.sin(t * 0.017 + seed * 2) * 0.1,
    headPitch: -0.32 + glance * 0.18,
    lean: 0.14 + Math.sin(t * 0.03 + seed) * 0.015,
    lid: 1,
    brow: 0,
    mouth: 0,
    eyePitch: -0.1 + glance * 0.1,
    handsL: [0.15, 0.8 + type(0), 0.5],
    handsR: [-0.15, 0.8 + type(1), 0.48],
  };
};
