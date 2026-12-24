import {Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ThreeCanvas} from '@remotion/three';
import {ToneMappingMode} from 'postprocessing';
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {CameraRig} from './CameraRig';
import {easeIn, easeInOut, latLon, makeGlowTexture, prog, rng, useTextures} from './three-utils';
import {WW3_HEIGHT, WW3_WIDTH} from './timeline';

// Where the red "signals" ignite (lat, lon, first frame). Illustrative only: no
// real-world event is depicted, the points are simply spread across continents.
const SEEDS: [number, number, number][] = [
  [50.1, 8.7, 6],
  [40.7, -74.0, 16],
  [55.7, 37.6, 22],
  [30.0, 31.2, 30],
  [25.2, 55.3, 36],
  [-26.2, 28.0, 44],
  [28.6, 77.2, 50],
  [-23.5, -46.6, 56],
  [6.5, 3.4, 40],
  [41.0, 29.0, 27],
];
// signal arcs between seeds: [from, to, start frame, travel frames]
const ARCS: [number, number, number, number][] = [
  [0, 2, 8, 16],
  [0, 1, 12, 20],
  [0, 3, 18, 16],
  [2, 9, 22, 12],
  [3, 4, 30, 14],
  [1, 7, 34, 22],
  [4, 6, 38, 16],
  [3, 5, 42, 18],
  [0, 8, 46, 16],
  [9, 4, 52, 14],
  [2, 6, 56, 20],
  [8, 7, 60, 18],
  [5, 8, 64, 14],
  [1, 0, 66, 18],
];

export const SUN_DIR = new THREE.Vector3(0.82, 0.38, -0.42).normalize();

const earthVert = /* glsl */ `
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vPosW; varying vec3 vPosO;
void main(){
  vUv = uv; vPosO = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz; vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const earthFrag = /* glsl */ `
#define NSEEDS ${SEEDS.length}
uniform sampler2D uDay; uniform sampler2D uNight; uniform sampler2D uSpec;
uniform vec3 uSun; uniform float uTime; uniform float uSpread;
uniform vec3 uSeeds[NSEEDS]; uniform float uSeedStart[NSEEDS];
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vPosW; varying vec3 vPosO;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float ndl = dot(N, uSun);
  float day = smoothstep(-0.1, 0.35, ndl);
  vec3 dayC = texture2D(uDay, vUv).rgb;
  vec3 nightC = texture2D(uNight, vUv).rgb;
  float ocean = texture2D(uSpec, vUv).r;
  float land = 1.0 - smoothstep(0.25, 0.6, ocean);
  vec3 R = reflect(-uSun, N);
  float spec = pow(max(dot(R, V), 0.0), 30.0) * ocean * day;
  vec3 col = dayC * (0.012 + 1.25 * max(ndl, 0.0)) * day + spec * vec3(1.0, 0.85, 0.65) * 0.9;
  // faint moonlit relief on the night side so the continents read
  col += dayC * vec3(0.20, 0.30, 0.55) * 0.05 * (1.0 - day);

  // red signals spreading over land from the seeds
  float inf = 0.0; float front = 0.0;
  for (int i = 0; i < NSEEDS; i++) {
    float age = uTime - uSeedStart[i];
    if (age > 0.0) {
      float r = age * uSpread;
      float d = acos(clamp(dot(vPosO, uSeeds[i]), -1.0, 1.0));
      inf = max(inf, smoothstep(r, r - 0.06, d));
      front = max(front, smoothstep(0.022, 0.0, abs(d - r)) * smoothstep(0.0, 0.05, r) * (1.0 - smoothstep(0.22, 0.5, r)));
    }
  }
  // digital dot grid in latitude rows
  float rows = 150.0;
  float row = floor(vUv.y * rows);
  float latRow = ((row + 0.5) / rows - 0.5) * 3.14159;
  vec2 q = vec2(vUv.x * 300.0 * max(cos(latRow), 0.08), vUv.y * rows);
  vec2 cell = floor(q);
  float dd = length(fract(q) - 0.5);
  float dots = smoothstep(0.34, 0.16, dd);
  float flick = step(0.82, hash(cell + floor(uTime / 3.0)));
  vec3 red = vec3(1.0, 0.07, 0.04);
  float nightF = 1.0 - smoothstep(-0.25, 0.2, ndl);
  float lights = dot(nightC, vec3(0.33));
  col += nightC * vec3(1.0, 0.75, 0.45) * 1.7 * nightF * (1.0 - 0.85 * inf);
  col += red * lights * 5.0 * inf * (0.35 + nightF);
  col += red * dots * inf * land * (0.14 + 0.75 * flick);
  col += red * front * land * 1.1;
  // atmospheric rim
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += vec3(0.22, 0.5, 1.0) * fres * (0.08 + 1.2 * smoothstep(-0.35, 0.5, ndl));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const cloudFrag = /* glsl */ `
uniform sampler2D uClouds; uniform vec3 uSun;
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vPosW; varying vec3 vPosO;
void main(){
  vec3 N = normalize(vNormalW);
  float ndl = dot(N, uSun);
  float day = smoothstep(-0.12, 0.3, ndl);
  float a = texture2D(uClouds, vUv).a;
  vec3 c = mix(vec3(0.01, 0.015, 0.03), vec3(1.0) * (0.15 + 1.0 * max(ndl, 0.0)), day);
  gl_FragColor = vec4(c, a * mix(0.45, 0.85, day));
  #include <colorspace_fragment>
}`;

const atmoVert = /* glsl */ `
varying vec3 vN; varying vec3 vNW;
void main(){ vN = normalize(normalMatrix * normal); vNW = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const atmoFrag = /* glsl */ `
uniform vec3 uSun; uniform vec3 uColor; uniform float uRed;
varying vec3 vN; varying vec3 vNW;
void main(){
  float x = smoothstep(0.0, 0.42, -vN.z);
  float k = pow(x, 3.2) * 0.9;
  float sunSide = 0.12 + 1.9 * smoothstep(-0.45, 0.75, dot(vNW, uSun));
  vec3 c = mix(uColor, vec3(1.0, 0.12, 0.06), uRed);
  gl_FragColor = vec4(c * k * sunSide, 1.0);
  #include <colorspace_fragment>
}`;

const arcVert = /* glsl */ `
varying float vT; varying vec3 vN; varying vec3 vV;
void main(){
  vT = uv.x;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const arcFrag = /* glsl */ `
uniform float uHead; uniform float uFade;
varying float vT; varying vec3 vN; varying vec3 vV;
void main(){
  if (vT > uHead) discard;
  float tail = smoothstep(uHead - 0.35, uHead, vT);
  float a = max(tail, 0.1);
  float head = smoothstep(uHead - 0.04, uHead, vT);
  vec3 c = vec3(1.0, 0.09, 0.05) * (1.0 + 2.6 * tail) + vec3(1.0, 0.75, 0.6) * head * 5.0;
  float edge = pow(abs(dot(normalize(vN), normalize(vV))), 0.7);
  gl_FragColor = vec4(c, a * edge * uFade);
}`;

const starVert = /* glsl */ `
attribute float aSize; attribute float aPhase; uniform float uTime; varying float vB;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize; vB = 0.65 + 0.35 * sin(uTime * 0.21 + aPhase); }`;
const starFrag = /* glsl */ `
varying float vB;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vec3(0.82, 0.88, 1.0) * vB, a); }`;

const nebulaFrag = /* glsl */ `
varying vec3 vDir;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 5; i++){ s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float band = exp(-pow(dot(d, normalize(vec3(0.3, 1.0, 0.25))) * 3.2, 2.0));
  float n = fbm(d * 3.0 + 4.0);
  vec3 c = vec3(0.004, 0.006, 0.014) + vec3(0.035, 0.02, 0.06) * band * smoothstep(0.4, 0.85, n) + vec3(0.01, 0.025, 0.05) * pow(n, 3.0);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const Stars: React.FC<{f: number}> = ({f}) => {
  const {geo, mat} = useMemo(() => {
    const r = rng(7);
    const n = 2600;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const phase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1;
      const t = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(t) * s * 80, u * 80, Math.sin(t) * s * 80], i * 3);
      const b = r();
      size[i] = 0.9 + Math.pow(b, 6) * 4.2;
      phase[i] = r() * 50;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: starVert,
      fragmentShader: starFrag,
      uniforms: {uTime: {value: 0}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return {geo: g, mat: m};
  }, []);
  mat.uniforms.uTime.value = f;
  return <points geometry={geo} material={mat} />;
};

const Nebula: React.FC = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: nebulaFrag,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[120, 48, 24]} />
    </mesh>
  );
};

const Arc: React.FC<{a: THREE.Vector3; b: THREE.Vector3; start: number; dur: number; f: number}> = ({a, b, start, dur, f}) => {
  const {geo, mat} = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const ang = a.angleTo(b);
    const lift = 0.06 + ang * 0.16;
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const p = new THREE.Vector3().copy(a).lerp(b, t).normalize();
      // slerp for long arcs
      const sinA = Math.sin(ang);
      if (sinA > 1e-4) {
        p.copy(a)
          .multiplyScalar(Math.sin((1 - t) * ang) / sinA)
          .add(b.clone().multiplyScalar(Math.sin(t * ang) / sinA));
      }
      p.multiplyScalar(1.004 + Math.sin(Math.PI * t) * lift);
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.TubeGeometry(curve, 96, 0.0026, 6, false);
    const m = new THREE.ShaderMaterial({
      vertexShader: arcVert,
      fragmentShader: arcFrag,
      uniforms: {uHead: {value: 0}, uFade: {value: 1}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return {geo: g, mat: m};
  }, [a, b]);
  const t = (f - start) / dur;
  if (t <= 0) return null;
  mat.uniforms.uHead.value = Math.min(1.02, easeInOut(t) * 1.02);
  mat.uniforms.uFade.value = 1;
  return <mesh geometry={geo} material={mat} />;
};

const Impact: React.FC<{p: THREE.Vector3; at: number; f: number; glow: THREE.Texture}> = ({p, at, f, glow}) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()), [p]);
  const age = f - at;
  if (age < 0) return null;
  const ring = Math.min(1, age / 20);
  const pulse = 0.55 + 0.45 * Math.sin(age * 0.45);
  return (
    <group position={p.clone().multiplyScalar(1.006)} quaternion={q}>
      <mesh scale={0.012 + ring * 0.085}>
        <ringGeometry args={[0.82, 1, 48]} />
        <meshBasicMaterial color={[3, 0.25, 0.15]} transparent opacity={(1 - ring) * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite scale={0.05 + 0.02 * pulse}>
        <spriteMaterial map={glow} color={[4, 0.4, 0.25]} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

const Earth: React.FC<{f: number; tex: THREE.Texture[]}> = ({f, tex}) => {
  const [day, night, spec, clouds] = tex;
  const glow = useMemo(() => makeGlowTexture(128), []);
  const seedVecs = useMemo(() => SEEDS.map(([la, lo]) => latLon(la, lo)), []);
  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVert,
        fragmentShader: earthFrag,
        uniforms: {
          uDay: {value: day},
          uNight: {value: night},
          uSpec: {value: spec},
          uSun: {value: SUN_DIR},
          uTime: {value: 0},
          uSpread: {value: 0.0105},
          uSeeds: {value: seedVecs},
          uSeedStart: {value: SEEDS.map((s) => s[2])},
        },
      }),
    [day, night, spec, seedVecs],
  );
  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVert,
        fragmentShader: cloudFrag,
        uniforms: {uClouds: {value: clouds}, uSun: {value: SUN_DIR}},
        transparent: true,
        depthWrite: false,
      }),
    [clouds],
  );
  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVert,
        fragmentShader: atmoFrag,
        uniforms: {uSun: {value: SUN_DIR}, uColor: {value: new THREE.Color(0.25, 0.55, 1.0)}, uRed: {value: 0}},
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  earthMat.uniforms.uTime.value = f;
  atmoMat.uniforms.uRed.value = 0.32 * prog(f, 30, 90);

  // Europe / Africa face the camera, Earth turns slowly eastward
  const spin = -((12 + 90) * Math.PI) / 180 + f * 0.0011;
  return (
    <group rotation={[0.5, 0, 0.12]}>
      <group rotation={[0, spin, 0]}>
        <mesh material={earthMat}>
          <sphereGeometry args={[1, 256, 128]} />
        </mesh>
        <mesh material={cloudMat} rotation={[0, f * 0.0004, 0]}>
          <sphereGeometry args={[1.007, 160, 80]} />
        </mesh>
        {ARCS.map(([i, j, s, d], k) => (
          <Arc key={k} a={seedVecs[i]} b={seedVecs[j]} start={s} dur={d} f={f} />
        ))}
        {SEEDS.map(([, , at], k) => (
          <Impact key={k} p={seedVecs[k]} at={at} f={f} glow={glow} />
        ))}
      </group>
      <mesh material={atmoMat} scale={1.11}>
        <sphereGeometry args={[1, 96, 48]} />
      </mesh>
    </group>
  );
};

/** 0–3 s: the Earth at night, red signals spreading over the continents, slow push-in. */
export const EarthShot: React.FC = () => {
  const f = useCurrentFrame();
  const tex = useTextures(
    [
      staticFile('ww3/textures/earth_atmos_2048.jpg'),
      staticFile('ww3/textures/earth_lights_2048.png'),
      staticFile('ww3/textures/earth_specular_2048.jpg'),
      staticFile('ww3/textures/earth_clouds_1024.png'),
    ],
    [THREE.SRGBColorSpace, THREE.SRGBColorSpace, null, null],
  );
  const p = easeInOut(f / 92);
  const rush = easeIn(prog(f, 72, 92));
  const camZ = 4.45 - 1.25 * p - 0.55 * rush;
  const camX = 0.32 - 0.24 * p;
  const camY = 0.34 - 0.2 * p;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {tex ? (
        <ThreeCanvas width={WW3_WIDTH} height={WW3_HEIGHT} gl={{antialias: true}} camera={{fov: 34, position: [0, 0, 4.4]}}>
          <CameraRig position={[camX, camY, camZ]} target={[0.18 - 0.12 * p, 0.12 - 0.04 * p, 0]} fov={34 - 2 * p} roll={-0.035 + 0.02 * p} />
          <color attach="background" args={['#010206']} />
          <Nebula />
          <Stars f={f} />
          <Earth f={f} tex={tex} />
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={1.35} luminanceThreshold={0.42} luminanceSmoothing={0.25} radius={0.78} />
            <ChromaticAberration offset={new THREE.Vector2(0.0007, 0.0005)} radialModulation={false} modulationOffset={0} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <Vignette offset={0.28} darkness={0.72} />
          </EffectComposer>
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
