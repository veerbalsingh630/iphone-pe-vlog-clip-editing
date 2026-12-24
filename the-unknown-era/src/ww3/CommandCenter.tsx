import {Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {ToneMappingMode} from 'postprocessing';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {Analyst, AnalystLook, AnalystPose, workPose} from './Analyst';
import {CameraRig} from './CameraRig';
import {AICore, HoloEarth, HoloFace, holoColor} from './Hologram';
import {useScreens, WALL, wallCenterY} from './Screens';
import {easeIn, easeInOut, easeOut, lerp, LandMask, noise1, prog, rng, smooth, springStep, useLandMask} from './three-utils';
import {BEAT, SHOT, WW3_HEIGHT, WW3_WIDTH} from './timeline';
import {Dust, LightShaft} from './Volumetrics';

RectAreaLightUniformsLib.init();

// ---------------------------------------------------------------------------
// Layout (metres). The screen wall is at -z, the camera starts at +z.
const ROWS = [
  {z: -7.4, y: 0, xs: [-3.9, -2.35, -0.8, 0.8, 2.35, 3.9]},
  {z: -4.7, y: 0.42, xs: [-4.3, -2.7, -1.1, 1.1, 2.7, 4.3]},
  {z: -2.0, y: 0.84, xs: [-4.3, -2.7, -1.1, 1.1, 2.7, 4.3]},
];
const EMPTY = new Set(['2:-4.3', '2:4.3']);
const TABLE = new THREE.Vector3(0, 0, -11.2);
const EARTH_POS: [number, number, number] = [0, 2.85, -11.2];
const FACE_POS: [number, number, number] = [0, wallCenterY(), -14.0];
const FACE_SCALE = 3.0;
const FACE_PITCH = 0.42;

const SKINS = ['#e3b89b', '#c98f6c', '#a46d4c', '#8a5a3c', '#6b4532', '#f0cbb0', '#b97f5c', '#5a3a2a'];
const HAIRS = ['#16100c', '#0d0a09', '#3a2516', '#5a3d24', '#262626', '#7a5636', '#141414', '#2e1c12'];
const UNIFORMS = ['#1f2938', '#27312a', '#1c2230', '#2b3326', '#232a33', '#202a3a'];
const IRISES = ['#3b2516', '#2a1a10', '#3b5b78', '#4a6a3a', '#5a3a20', '#2c1c12'];
const STYLES: AnalystLook['hairStyle'][] = ['short', 'crop', 'side', 'bun', 'short', 'crop', 'bald', 'short'];

type Seat = {key: string; row: number; x: number; z: number; y: number; look: AnalystLook; seed: number};

const SEATS: Seat[] = (() => {
  const r = rng(42);
  const out: Seat[] = [];
  let k = 0;
  ROWS.forEach((row, ri) =>
    row.xs.forEach((x) => {
      const key = `${ri}:${x}`;
      const style = STYLES[k % STYLES.length];
      const fem = style === 'bun' || (style === 'side' && r() < 0.5);
      // hand-picked hero pair in the front row centre
      const hero = ri === 0 && Math.abs(x) < 1;
      const look: AnalystLook = hero
        ? x < 0
          ? {skin: '#8a5a3c', hair: '#0d0a09', hairStyle: 'bun', uniform: '#1f2938', iris: '#2a1a10', fem: true, headset: true}
          : {skin: '#dcae8f', hair: '#3a2516', hairStyle: 'short', uniform: '#27312a', iris: '#3b5b78', fem: false, headset: true, build: 1.05}
        : {
            skin: SKINS[Math.floor(r() * SKINS.length)],
            hair: HAIRS[Math.floor(r() * HAIRS.length)],
            hairStyle: style,
            uniform: UNIFORMS[Math.floor(r() * UNIFORMS.length)],
            iris: IRISES[Math.floor(r() * IRISES.length)],
            fem,
            headset: r() < 0.75,
            build: 0.95 + r() * 0.12,
          };
      out.push({key, row: ri, x, z: row.z, y: row.y, look, seed: k * 1.7 + 0.3});
      k++;
    }),
  );
  return out;
})();

// ---------------------------------------------------------------------------
// Story state for a frame
const stateAt = (f: number) => {
  const wake = smooth(prog(f, BEAT.aiWake, 172));
  const alert = smooth(prog(f, 178, 186));
  const reveal = easeInOut(prog(f, 181, BEAT.faceFormed));
  const coreFade = 1 - smooth(prog(f, 182, 200));
  const strobe = f > 182 ? Math.pow(Math.max(0, Math.sin((f - 182) * 0.42)), 2) : 0;
  const spread = prog(f, 96, 250);
  const flare = f >= BEAT.eyesFlare ? 1 + 3.2 * easeIn(prog(f, BEAT.eyesFlare, BEAT.impact)) : 1;
  return {wake, alert, reveal, coreFade, strobe, spread, flare};
};

// ---------------------------------------------------------------------------
// Camera: one continuous dolly (3–6 s), then three cuts (6–10 s)
const cameraAt = (f: number) => {
  if (f < SHOT.reveal.from) {
    const t = prog(f, SHOT.room.from - 6, SHOT.room.to);
    const p = t * 0.35 + 0.65 * easeInOut(t);
    return {
      position: [lerp(0.28, 0.02, p), lerp(2.25, 2.02, p), lerp(1.6, -2.45, p)] as [number, number, number],
      target: [lerp(0.1, 0, p), lerp(2.7, 3.75, p), -15] as [number, number, number],
      fov: lerp(43, 41, p),
      roll: lerp(0.012, -0.006, p),
    };
  }
  if (f < SHOT.shock.from) {
    const p = easeOut(prog(f, SHOT.reveal.from, SHOT.reveal.to + 10));
    return {
      position: [lerp(-4.3, -3.95, p), lerp(1.62, 1.85, p), lerp(-4.35, -4.75, p)] as [number, number, number],
      target: [lerp(-0.5, -0.2, p), lerp(3.85, 4.15, p), -12.3] as [number, number, number],
      fov: 56,
      roll: -0.02,
    };
  }
  if (f < SHOT.eyes.from) {
    const p = easeInOut(prog(f, SHOT.shock.from, SHOT.shock.to));
    const shake = f > BEAT.turn ? 0.004 * noise1(f * 0.7, 3) : 0;
    return {
      position: [lerp(1.12, 0.98, p) + shake, lerp(1.47, 1.43, p), lerp(-9.06, -8.9, p)] as [number, number, number],
      target: [0.05, 1.27 + shake, -7.35] as [number, number, number],
      fov: 36,
      roll: 0.01,
    };
  }
  // push into the eyes along the face's line of sight
  const eye = new THREE.Vector3(0, 0.12, 0.52).applyAxisAngle(new THREE.Vector3(1, 0, 0), FACE_PITCH).multiplyScalar(FACE_SCALE).add(new THREE.Vector3(...FACE_POS));
  const dir = new THREE.Vector3(0, -Math.sin(FACE_PITCH), Math.cos(FACE_PITCH));
  const p = easeIn(prog(f, SHOT.eyes.from, BEAT.impact + 2)) * 0.82 + 0.18 * prog(f, SHOT.eyes.from, BEAT.impact + 2);
  const dist = lerp(10.5, 1.55, p);
  const shake = f > BEAT.eyesFlare ? 0.03 * noise1(f * 1.3, 9) * prog(f, BEAT.eyesFlare, BEAT.impact) : 0;
  const pos = eye.clone().addScaledVector(dir, dist);
  return {
    position: [pos.x + shake, pos.y + shake * 0.6, pos.z] as [number, number, number],
    target: [eye.x, eye.y + 0.02, eye.z] as [number, number, number],
    fov: lerp(38, 31, p),
    roll: 0.004,
  };
};

// ---------------------------------------------------------------------------
// Analyst behaviour
const poseFor = (s: Seat, f: number): AnalystPose => {
  const base = workPose(f, s.seed);
  const st = stateAt(f);
  // a few glance up at the big screen as the AI wakes
  const curious = (s.seed * 7.3) % 1 > 0.45 ? smooth(prog(f, BEAT.aiWake + 10 + (s.seed % 1) * 20, BEAT.aiWake + 30 + (s.seed % 1) * 20)) : 0;
  // red alert: frantic typing, heads down
  const busy = st.alert;
  // looking up at the face: centre of row 1 reacts on camera at BEAT.turn, others when it forms
  const hero = s.row === 0 && Math.abs(s.x) < 1;
  const t0 = hero ? BEAT.turn + (s.x < 0 ? 0 : 4) : BEAT.faceFormed + 6 + ((s.seed * 13) % 1) * 10;
  const k = Math.min(1.06, springStep(f - t0, 0.2, 0.5));
  const shockFace = smooth(prog(f, t0, t0 + 7));
  // where the face is, in this analyst's frame (built facing +z, placed rotated by PI)
  const faceDy = FACE_POS[1] - 0.4 - (s.y + 1.2);
  const faceDz = s.z - FACE_POS[2];
  const yawToFace = Math.atan2(-(FACE_POS[0] - s.x), faceDz);
  const pitchToFace = Math.atan2(faceDy, faceDz);
  const workYaw = base.headYaw + (busy ? 0.05 * Math.sin(f * 0.5 + s.seed) : 0);
  const workPitch = lerp(base.headPitch, -0.38, busy * 0.6) + curious * (1 - busy) * 0.42;
  const typeFast = busy * (1 - k) * 0.008 * Math.max(0, Math.sin(f * 1.9 + s.seed * 3));
  const hands = (h: [number, number, number], side: number): [number, number, number] => {
    // in shock: hands lift off the keyboard
    const lift = k * (hero ? 1 : 0.5);
    return [h[0] + side * 0.03 * lift, h[1] + typeFast + 0.12 * lift, h[2] - 0.12 * lift];
  };
  return {
    ...base,
    headYaw: lerp(workYaw, yawToFace * 0.75, k),
    headPitch: lerp(workPitch, Math.min(0.55, pitchToFace * 0.75), k),
    headRoll: hero && s.x > 0 ? -0.06 * k : 0.03 * k,
    lean: lerp(base.lean + busy * 0.06, -0.12, k),
    twist: lerp(0, yawToFace * 0.25, k),
    eyePitch: lerp(base.eyePitch ?? 0, 0.3, shockFace),
    eyeYaw: lerp(0, yawToFace * 0.3, shockFace),
    lid: lerp(1, 0.05, shockFace) + (f % 97 === Math.floor(s.seed * 50) % 97 ? 1 : 0),
    brow: shockFace,
    mouth: shockFace * (hero ? 0.95 : 0.6),
    handsL: hands(base.handsL, 1),
    handsR: hands(base.handsR, -1),
    chairBack: hero && s.x > 0 ? 0.12 * smooth(prog(f, t0 + 2, t0 + 12)) : 0,
  };
};

// ---------------------------------------------------------------------------
const useRoomMats = () =>
  useMemo(() => {
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = floorCanvas.height = 512;
    const ctx = floorCanvas.getContext('2d')!;
    ctx.fillStyle = '#5a5f66';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(9);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const v = 80 + Math.floor(r() * 30);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
        ctx.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
      }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(12, 12);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.anisotropy = 8;
    return {
      floor: new THREE.MeshStandardMaterial({color: '#262b33', map: floorTex, roughness: 0.32, metalness: 0.55}),
      platform: new THREE.MeshStandardMaterial({color: '#13161b', roughness: 0.6, metalness: 0.25}),
      wall: new THREE.MeshStandardMaterial({color: '#11151b', roughness: 0.7, metalness: 0.3}),
      panel: new THREE.MeshStandardMaterial({color: '#191d24', roughness: 0.5, metalness: 0.5}),
      desk: new THREE.MeshStandardMaterial({color: '#1d2128', roughness: 0.35, metalness: 0.45}),
      deskTop: new THREE.MeshPhysicalMaterial({color: '#0c0e12', roughness: 0.38, metalness: 0.2, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.35}),
      monitor: new THREE.MeshStandardMaterial({color: '#0b0d10', roughness: 0.4, metalness: 0.5}),
      chrome: new THREE.MeshStandardMaterial({color: '#8a929c', roughness: 0.25, metalness: 0.9}),
      ceiling: new THREE.MeshStandardMaterial({color: '#0b0d11', roughness: 0.8, metalness: 0.2}),
    };
  }, []);

const Emissive: React.FC<{color: THREE.Color; position: [number, number, number]; size: [number, number, number]; rotation?: [number, number, number]}> = ({color, position, size, rotation}) => (
  <mesh position={position} rotation={rotation}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={color} toneMapped={false} />
  </mesh>
);

const Workstation: React.FC<{seat: Seat; f: number; monTex: THREE.Texture[]; mats: ReturnType<typeof useRoomMats>; accent: THREE.Color; occupied: boolean}> = ({
  seat,
  f,
  monTex,
  mats,
  accent,
  occupied,
}) => {
  const k = Math.round((seat.seed * 10) % 4);
  return (
    <group position={[seat.x, seat.y, seat.z]} rotation={[0, Math.PI, 0]}>
      {occupied ? (
        <Analyst look={seat.look} pose={poseFor(seat, f)} />
      ) : (
        <group>
          <mesh material={mats.desk} position={[0, 0.465, 0]}>
            <boxGeometry args={[0.5, 0.07, 0.48]} />
          </mesh>
          <mesh material={mats.desk} position={[0, 0.86, -0.27]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.46, 0.62, 0.07]} />
          </mesh>
        </group>
      )}
      {/* desk */}
      <mesh material={mats.deskTop} position={[0, 0.75, 0.68]} receiveShadow castShadow>
        <boxGeometry args={[1.52, 0.05, 0.66]} />
      </mesh>
      <mesh material={mats.desk} position={[0, 0.37, 1.0]} receiveShadow castShadow>
        <boxGeometry args={[1.52, 0.74, 0.04]} />
      </mesh>
      <Emissive color={accent} position={[0, 0.72, 1.025]} size={[1.48, 0.012, 0.01]} />
      {/* keyboard + glow */}
      <mesh material={mats.monitor} position={[0, 0.785, 0.52]}>
        <boxGeometry args={[0.46, 0.02, 0.15]} />
      </mesh>
      <mesh position={[0, 0.7965, 0.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.12]} />
        <meshBasicMaterial color={accent.clone().multiplyScalar(0.25)} toneMapped={false} />
      </mesh>
      {/* monitors facing the analyst */}
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * 0.31, 0.96, 0.88]} rotation={[0.08, Math.PI + s * 0.2, 0]}>
          <mesh material={mats.monitor} castShadow>
            <boxGeometry args={[0.58, 0.35, 0.03]} />
          </mesh>
          <mesh position={[0, 0, 0.0165]}>
            <planeGeometry args={[0.55, 0.32]} />
            <meshBasicMaterial map={monTex[(k + i) % monTex.length]} color={[1.3, 1.3, 1.3]} />
          </mesh>
          <mesh material={mats.chrome} position={[0, -0.21, -0.03]}>
            <boxGeometry args={[0.05, 0.14, 0.02]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Environment maps (cyan before the alert, red after) so glossy surfaces and eyes reflect the room. */
const useEnvMaps = () => {
  const gl = useThree((s) => s.gl);
  return useMemo(() => {
    const make = (screen: THREE.Color) => {
      const sc = new THREE.Scene();
      const room = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 30), new THREE.MeshBasicMaterial({color: '#05070a', side: THREE.BackSide}));
      room.position.y = 5;
      sc.add(room);
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), new THREE.MeshBasicMaterial({color: screen.clone().multiplyScalar(2.2)}));
      wall.position.set(0, 5, -14);
      sc.add(wall);
      for (let i = -2; i <= 2; i++) {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 20), new THREE.MeshBasicMaterial({color: screen.clone().lerp(new THREE.Color(1, 1, 1), 0.5).multiplyScalar(0.35)}));
        strip.rotation.x = Math.PI / 2;
        strip.position.set(i * 3.5, 10.8, 0);
        sc.add(strip);
      }
      const pm = new THREE.PMREMGenerator(gl);
      const rt = pm.fromScene(sc, 0.03);
      pm.dispose();
      return rt.texture;
    };
    return {cyan: make(new THREE.Color(0.2, 0.75, 1.0)), red: make(new THREE.Color(1.0, 0.1, 0.06))};
  }, [gl]);
};

const SceneEnv: React.FC<{alert: number}> = ({alert}) => {
  const env = useEnvMaps();
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.environment = alert > 0.5 ? env.red : env.cyan;
    scene.environmentIntensity = 0.4;
  });
  return null;
};

const ScreenWall: React.FC<{tex: THREE.Texture; brightness: number}> = ({tex, brightness}) => {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(WALL.radius, WALL.radius, WALL.height, 96, 1, true, Math.PI - WALL.span / 2, WALL.span);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    return g;
  }, []);
  return (
    <group position={[0, WALL.bottom + WALL.height / 2, WALL.centerZ]}>
      <mesh geometry={geo}>
        <meshBasicMaterial map={tex} color={[brightness, brightness, brightness]} side={THREE.BackSide} />
      </mesh>
      {/* frame */}
      <mesh position={[0, WALL.height / 2 + 0.2, 0]}>
        <cylinderGeometry args={[WALL.radius - 0.05, WALL.radius - 0.05, 0.4, 96, 1, true, Math.PI - WALL.span / 2 - 0.02, WALL.span + 0.04]} />
        <meshStandardMaterial color="#14181e" side={THREE.BackSide} metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Room: React.FC<{f: number; mats: ReturnType<typeof useRoomMats>; accent: THREE.Color; alert: number; strobe: number}> = ({f, mats, accent, alert, strobe}) => {
  const red = new THREE.Color(1, 0.06, 0.04);
  const beaconAngle = f * 0.16;
  return (
    <group>
      {/* floor + tiers */}
      <mesh material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[30, 34]} />
      </mesh>
      <mesh material={mats.platform} position={[0, 0.21, -4.65]} receiveShadow castShadow>
        <boxGeometry args={[14.5, 0.42, 2.7]} />
      </mesh>
      <mesh material={mats.platform} position={[0, 0.42, 2.35]} receiveShadow castShadow>
        <boxGeometry args={[14.5, 0.84, 11.3]} />
      </mesh>
      <Emissive color={accent.clone().multiplyScalar(1.6)} position={[0, 0.41, -6.005]} size={[14.4, 0.025, 0.02]} />
      <Emissive color={accent.clone().multiplyScalar(1.6)} position={[0, 0.83, -3.305]} size={[14.4, 0.025, 0.02]} />
      {/* aisle floor lights */}
      {[-3.0, -1.0, 1.0, 3.0, 5.0].map((z) => (
        <group key={z}>
          <Emissive color={accent.clone().multiplyScalar(0.9)} position={[-0.75, 0.845, z]} size={[0.06, 0.01, 0.5]} />
          <Emissive color={accent.clone().multiplyScalar(0.9)} position={[0.75, 0.845, z]} size={[0.06, 0.01, 0.5]} />
        </group>
      ))}
      {/* side walls with pillars and light slits */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={mats.wall} position={[s * 13, 6, -4]} rotation={[0, -s * Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[34, 12]} />
          </mesh>
          {[-13, -8.5, -4, 0.5, 5].map((z, i) => (
            <group key={z}>
              <mesh material={mats.panel} position={[s * 12.6, 6, z]} castShadow receiveShadow>
                <boxGeometry args={[0.8, 12, 1.0]} />
              </mesh>
              <Emissive color={accent.clone().multiplyScalar(0.55)} position={[s * 12.18, 3.2, z]} size={[0.02, 4.5, 0.05]} />
              {i === 1 || i === 3 ? (
                <group position={[s * 12.1, 7.4, z]}>
                  <mesh>
                    <sphereGeometry args={[0.2, 16, 12]} />
                    <meshBasicMaterial color={red.clone().multiplyScalar(0.3 + 4.5 * alert * (0.4 + 0.6 * strobe))} toneMapped={false} />
                  </mesh>
                </group>
              ) : null}
            </group>
          ))}
        </group>
      ))}
      {/* ceiling */}
      <mesh material={mats.ceiling} rotation={[Math.PI / 2, 0, 0]} position={[0, 11.5, -4]}>
        <planeGeometry args={[30, 34]} />
      </mesh>
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <group key={x}>
          <mesh material={mats.panel} position={[x, 11.2, -4]}>
            <boxGeometry args={[0.5, 0.5, 30]} />
          </mesh>
          <Emissive color={new THREE.Color(1.1, 1.05, 1.0).multiplyScalar(0.3 * (1 - 0.8 * alert))} position={[x, 10.94, -4]} size={[0.12, 0.02, 28]} />
        </group>
      ))}
      {/* central holo table */}
      <group position={TABLE}>
        <mesh material={mats.panel} position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.65, 0.9, 64]} />
        </mesh>
        <mesh position={[0, 0.905, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.35, 64]} />
          <meshBasicMaterial color={accent.clone().multiplyScalar(0.35)} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.91, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.36, 1.43, 96]} />
          <meshBasicMaterial color={accent.clone().multiplyScalar(2.4)} toneMapped={false} />
        </mesh>
        {[0.6, 0.95].map((r, i) => (
          <mesh key={r} position={[0, 0.915, 0]} rotation={[-Math.PI / 2, 0, f * 0.02 * (i ? -1 : 1)]}>
            <ringGeometry args={[r, r + 0.02, 64, 1, 0, Math.PI * 1.4]} />
            <meshBasicMaterial color={accent.clone().multiplyScalar(1.6)} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      {/* red beacon light rays */}
      {[-1, 1].map((s) =>
        [-8.5, 0.5].map((z) => {
          const a = beaconAngle + (s > 0 ? Math.PI : 0) + z * 0.3;
          const from = new THREE.Vector3(s * 12.1, 7.4, z);
          const to = from.clone().add(new THREE.Vector3(-s * 9 * Math.abs(Math.cos(a)) - s * 2, -5.5, Math.sin(a) * 9));
          return <LightShaft key={`${s}${z}`} from={from} to={to} radius={1.7} color={red} intensity={0.95 * alert * (0.7 + 0.3 * strobe)} f={f} />;
        }),
      )}
    </group>
  );
};

const Lights: React.FC<{f: number; alert: number; strobe: number; reveal: number; flare: number; accent: THREE.Color}> = ({f, alert, strobe, reveal, flare, accent}) => {
  const red = new THREE.Color(1, 0.08, 0.05);
  const keyTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 0.8, -5.5);
    return o;
  }, []);
  const beaconTargets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], []);
  const rimTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 1.3, -7.6);
    return o;
  }, []);
  const a = f * 0.16;
  beaconTargets[0].position.set(-12 + 9 * Math.abs(Math.cos(a)) + 2, 1.5, -8.5 + Math.sin(a) * 9);
  beaconTargets[1].position.set(12 - 9 * Math.abs(Math.cos(a + 1.3)) - 2, 1.5, 0.5 + Math.sin(a + 1.3) * 9);
  const wallColor = accent;
  return (
    <>
      <hemisphereLight args={['#1b2c44', '#040404', 0.55 * (1 - 0.4 * alert)]} />
      <rectAreaLight position={[0, 5.4, -14.3]} width={24} height={7.5} intensity={lerp(3.2, 4.2, alert) * (1 + 0.25 * strobe)} color={wallColor} onUpdate={(l) => l.lookAt(0, 3, 0)} />
      <primitive object={keyTarget} />
      <spotLight
        position={[2.5, 10.8, 1.0]}
        target={keyTarget}
        angle={0.62}
        penumbra={0.85}
        intensity={lerp(260, 120, alert)}
        color="#ffdcc0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* monitor glow on the front-row faces */}
      {[-0.8, 0.8].map((x) => (
        <pointLight key={x} position={[x, 1.0, -8.05]} intensity={1.1} distance={2.6} decay={2} color="#9cc4ff" />
      ))}
      <pointLight position={EARTH_POS} intensity={8 + 6 * alert} distance={14} decay={2} color={accent} />
      {/* the AI face floods the room in red */}
      <pointLight position={[0, 6.3, -11.0]} intensity={(34 + 26 * strobe) * reveal * (0.6 + 0.4 * flare)} distance={30} decay={2} color={red} />
      <primitive object={rimTarget} />
      <spotLight position={[0.6, 4.2, -3.2]} target={rimTarget} angle={0.5} penumbra={0.9} intensity={35 * alert} distance={12} decay={2} color="#7aa6ff" />
      {beaconTargets.map((t, i) => (
        <React.Fragment key={i}>
          <primitive object={t} />
          <spotLight position={[i ? 12.1 : -12.1, 7.4, i ? 0.5 : -8.5]} target={t} angle={0.32} penumbra={0.6} intensity={500 * alert} distance={30} decay={2} color={red} />
        </React.Fragment>
      ))}
    </>
  );
};

const RoomScene: React.FC<{f: number; mask: LandMask}> = ({f, mask}) => {
  const st = stateAt(f);
  const mats = useRoomMats();
  const screens = useScreens();
  screens.update({f, alert: st.alert, wake: st.wake, spread: st.spread, mask, strobe: st.strobe});
  const accent = holoColor(st.alert, 1);
  const cam = cameraAt(f);
  const earthCol = holoColor(st.alert, 1);
  const tableTop = TABLE.clone().add(new THREE.Vector3(0, 0.95, 0));
  return (
    <>
      <CameraRig position={cam.position} target={cam.target} fov={cam.fov} roll={cam.roll} />
      <SceneEnv alert={st.alert} />
      <color attach="background" args={['#020305']} />
      <fogExp2 attach="fog" args={[new THREE.Color('#070b11').lerp(new THREE.Color('#160405'), st.alert).getStyle(), 0.036]} />
      <Lights f={f} alert={st.alert} strobe={st.strobe} reveal={st.reveal} flare={st.flare} accent={accent} />
      <Room f={f} mats={mats} accent={accent} alert={st.alert} strobe={st.strobe} />
      <ScreenWall tex={screens.wallTex} brightness={lerp(1.05, 0.95, st.alert) * (1 - 0.4 * st.reveal)} />
      {SEATS.map((s) => (
        <Workstation key={s.key} seat={s} f={f} monTex={screens.monTex} mats={mats} accent={accent} occupied={!EMPTY.has(s.key)} />
      ))}
      <HoloEarth f={f} mask={mask} alert={st.alert} spread={st.spread} position={EARTH_POS} radius={1.15} />
      <LightShaft from={tableTop} to={new THREE.Vector3(...EARTH_POS).add(new THREE.Vector3(0, 0.6, 0))} radius={1.45} topRadius={1.2} color={earthCol} intensity={0.32} f={f} />
      <AICore f={f} wake={st.wake} alert={st.alert} opacity={st.coreFade} position={[FACE_POS[0], FACE_POS[1], FACE_POS[2] - 0.5]} scale={1.15} />
      {st.reveal > 0 ? <HoloFace f={f} reveal={st.reveal} glitch={1 - st.reveal * 0.8} opacity={1} eyeGlow={st.flare} position={FACE_POS} scale={FACE_SCALE} pitch={FACE_PITCH} /> : null}
      {/* ceiling key light shaft and screen haze */}
      <LightShaft from={new THREE.Vector3(2.5, 10.8, 1.0)} to={new THREE.Vector3(0.4, 0.5, -5.8)} radius={3.4} color={new THREE.Color('#ffe2c8')} intensity={0.3 * (1 - 0.5 * st.alert)} f={f} />
      <LightShaft from={new THREE.Vector3(0, 11, -12.5)} to={new THREE.Vector3(0, 2.0, -11.5)} radius={2.6} color={accent} intensity={0.12} f={f} />
      <Dust f={f} box={[-8, 0.5, -14, 8, 9, 4]} color={st.alert > 0.5 ? '#ff9a8a' : '#a9d8ff'} opacity={0.55} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.72} />
        <ChromaticAberration offset={new THREE.Vector2(0.0008, 0.0006)} radialModulation={false} modulationOffset={0} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.7} />
      </EffectComposer>
    </>
  );
};

/**
 * 3–10 s: the command center. Mount from ROOM_MOUNT; uses global frame numbers
 * via the `offset` prop so all timings match timeline.ts.
 */
export const CommandCenter: React.FC<{offset?: number}> = ({offset = 0}) => {
  const f = useCurrentFrame() + offset;
  const mask = useLandMask(staticFile('ww3/textures/earth_specular_2048.jpg'));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {mask ? (
        <ThreeCanvas width={WW3_WIDTH} height={WW3_HEIGHT} shadows gl={{antialias: true}} camera={{fov: 40, position: [0, 2.8, 3]}}>
          <RoomScene f={f} mask={mask} />
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};

/** Dev composition: the whole room timeline standing alone (frames are global). */
export const CommandCenterTest: React.FC = () => <CommandCenter offset={0} />;

