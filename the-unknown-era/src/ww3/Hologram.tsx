import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clamp01, easeOut, LandMask, latLon, lerp, makeGlowTexture, prog, rng, smooth} from './three-utils';

const CYAN = new THREE.Color(0.25, 0.9, 1.0);
const RED = new THREE.Color(1.0, 0.1, 0.06);
export const holoColor = (alert: number, boost = 1) => CYAN.clone().lerp(RED, clamp01(alert)).multiplyScalar(boost);

// ---------------------------------------------------------------------------
// Shared additive hologram line/point material
const holoVert = /* glsl */ `
attribute float aRow; attribute float aRand; attribute vec3 aNormal;
uniform float uTime; uniform float uReveal; uniform float uGlitch; uniform float uSize;
varying float vRow; varying float vRand; varying float vY; varying float vShade;
float h(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  vec3 p = position;
  float g = step(0.86, h(aRow * 13.1 + floor(uTime / 2.0))) * uGlitch;
  p.x += (h(aRow * 7.7 + floor(uTime / 2.0)) - 0.5) * 0.35 * g;
  vRow = aRow; vRand = aRand; vY = position.y;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec3 nV = normalize(normalMatrix * aNormal);
  float lam = max(dot(aNormal, normalize(vec3(-0.35, 0.65, 0.68))), 0.0);
  float rim = pow(1.0 - abs(nV.z), 2.0);
  vShade = 0.12 + 1.05 * lam * lam + 0.55 * rim;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.6 + aRand * 0.9) / max(1.0, -mv.z);
}`;
const holoFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uReveal; uniform float uOpacity; uniform float uIsPoint;
varying float vRow; varying float vRand; varying float vY; varying float vShade;
void main(){
  // reveal sweeps from the top (y = 1.2) down to the chin (y = -1.2)
  float edge = mix(1.25, -1.25, uReveal);
  if (vY < edge) discard;
  float scan = smoothstep(0.12, 0.0, abs(vY - edge)) * (1.0 - step(0.999, uReveal));
  float bands = 0.75 + 0.25 * sin(vY * 34.0 - uTime * 0.55);
  float flick = 0.85 + 0.15 * sin(uTime * 1.7 + vRand * 40.0);
  float a = uOpacity * bands * flick * vShade;
  if (uIsPoint > 0.5) {
    float d = length(gl_PointCoord - 0.5);
    a *= smoothstep(0.5, 0.1, d);
  }
  vec3 c = uColor * (1.0 + scan * 5.0);
  gl_FragColor = vec4(c, a);
}`;

const makeHoloMat = (isPoint: boolean) =>
  new THREE.ShaderMaterial({
    vertexShader: holoVert,
    fragmentShader: holoFrag,
    uniforms: {
      uColor: {value: new THREE.Color()},
      uTime: {value: 0},
      uReveal: {value: 1},
      uGlitch: {value: 0},
      uOpacity: {value: 1},
      uSize: {value: 2},
      uIsPoint: {value: isPoint ? 1 : 0},
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

// ---------------------------------------------------------------------------
// The AI face: a stylised, original holographic head built from a depth function.
const G = (dx: number, dy: number, sx: number, sy: number) => Math.exp(-((dx * dx) / (sx * sx) + (dy * dy) / (sy * sy)));

const halfWidth = (y: number) => {
  if (y > 1.08 || y < -1.1) return 0;
  if (y > 0.18) return 0.76 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.18) / 0.9, 2)));
  if (y > -0.32) return 0.76 - 0.05 * ((0.18 - y) / 0.5);
  const t = (-0.32 - y) / 0.78;
  return 0.71 * (1 - 0.68 * Math.pow(clamp01(t), 1.7));
};

export const faceDepth = (x: number, y: number) => {
  const a = halfWidth(y);
  if (a <= 0 || Math.abs(x) > a) return null;
  const u = x / a;
  let z = 0.6 * Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.pow(Math.max(0, 1 - Math.pow(y / 1.14, 2)), 0.25);
  const ax = Math.abs(x);
  z += 0.1 * G(ax, y - 0.33, 0.55, 0.08); // brow
  z -= 0.16 * G(ax - 0.29, y - 0.13, 0.16, 0.11); // eye sockets
  z += 0.08 * G(ax - 0.45, y + 0.08, 0.15, 0.13); // cheekbones
  z -= 0.05 * G(ax - 0.5, y + 0.3, 0.12, 0.18); // hollow cheeks
  z += 0.05 * G(ax - 0.55, y + 0.62, 0.1, 0.14); // jaw angle
  // nose: bridge to tip
  const nb = clamp01((0.22 - y) / 0.5);
  z += (0.06 + 0.24 * Math.pow(nb, 1.4)) * G(x, 0, 0.06 + 0.06 * nb, 1) * (y < 0.22 && y > -0.36 ? 1 : 0) * (y < -0.28 ? 1 - (-0.28 - y) / 0.08 : 1);
  z -= 0.035 * G(x, y + 0.36, 0.13, 0.03); // under the nose
  z += 0.045 * G(x, y + 0.45, 0.22, 0.035); // upper lip
  z -= 0.04 * G(x, y + 0.52, 0.2, 0.012); // mouth line
  z += 0.04 * G(x, y + 0.58, 0.17, 0.04); // lower lip
  z += 0.06 * G(x, y + 0.86, 0.2, 0.1); // chin
  return z;
};

type FaceGeo = {lines: THREE.BufferGeometry; points: THREE.BufferGeometry; surface: THREE.BufferGeometry};

const buildFace = (): FaceGeo => {
  const r = rng(11);
  const NX = 110;
  const NY = 84;
  const grid: (THREE.Vector3 | null)[][] = [];
  for (let j = 0; j <= NY; j++) {
    const y = lerp(-1.1, 1.08, j / NY);
    const row: (THREE.Vector3 | null)[] = [];
    for (let i = 0; i <= NX; i++) {
      const x = lerp(-0.8, 0.8, i / NX);
      const z = faceDepth(x, y);
      row.push(z === null ? null : new THREE.Vector3(x, y, z));
    }
    grid.push(row);
  }
  const nrm = (p: THREE.Vector3) => {
    const e = 0.01;
    const zx = (faceDepth(p.x + e, p.y) ?? p.z) - (faceDepth(p.x - e, p.y) ?? p.z);
    const zy = (faceDepth(p.x, p.y + e) ?? p.z) - (faceDepth(p.x, p.y - e) ?? p.z);
    return new THREE.Vector3(-zx / (2 * e), -zy / (2 * e), 1).normalize();
  };
  const lp: number[] = [];
  const lr: number[] = [];
  const lrand: number[] = [];
  const ln: number[] = [];
  const pushSeg = (a: THREE.Vector3, b: THREE.Vector3, row: number) => {
    lp.push(a.x, a.y, a.z, b.x, b.y, b.z);
    lr.push(row, row);
    const q = r();
    lrand.push(q, q);
    const na = nrm(a);
    const nb = nrm(b);
    ln.push(na.x, na.y, na.z, nb.x, nb.y, nb.z);
  };
  // horizontal contour lines every other row, vertical lines every 6th column
  for (let j = 0; j <= NY; j += 2)
    for (let i = 0; i < NX; i++) {
      const a = grid[j][i];
      const b = grid[j][i + 1];
      if (a && b) pushSeg(a, b, j);
    }
  for (let i = 0; i <= NX; i += 6)
    for (let j = 0; j < NY; j++) {
      const a = grid[j][i];
      const b = grid[j + 1][i];
      if (a && b) pushSeg(a, b, j);
    }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  lines.setAttribute('aRow', new THREE.Float32BufferAttribute(lr, 1));
  lines.setAttribute('aRand', new THREE.Float32BufferAttribute(lrand, 1));
  lines.setAttribute('aNormal', new THREE.Float32BufferAttribute(ln, 3));

  const pp: number[] = [];
  const pr: number[] = [];
  const prand: number[] = [];
  const pn: number[] = [];
  for (let j = 0; j <= NY; j += 2)
    for (let i = 0; i <= NX; i += 3) {
      const a = grid[j][i];
      if (a && r() < 0.6) {
        pp.push(a.x, a.y, a.z + 0.004);
        pr.push(j);
        prand.push(r());
        const n = nrm(a);
        pn.push(n.x, n.y, n.z);
      }
    }
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  points.setAttribute('aRow', new THREE.Float32BufferAttribute(pr, 1));
  points.setAttribute('aRand', new THREE.Float32BufferAttribute(prand, 1));
  points.setAttribute('aNormal', new THREE.Float32BufferAttribute(pn, 3));

  // translucent surface for volume
  const sp: number[] = [];
  const idx: number[] = [];
  const id: number[][] = [];
  for (let j = 0; j <= NY; j++) {
    id.push([]);
    for (let i = 0; i <= NX; i++) {
      const a = grid[j][i];
      if (a) {
        id[j].push(sp.length / 3);
        sp.push(a.x, a.y, a.z - 0.004);
      } else id[j].push(-1);
    }
  }
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const a = id[j][i];
      const b = id[j][i + 1];
      const c = id[j + 1][i];
      const d = id[j + 1][i + 1];
      if (a >= 0 && b >= 0 && c >= 0 && d >= 0) idx.push(a, b, d, a, d, c);
    }
  const surface = new THREE.BufferGeometry();
  surface.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  surface.setIndex(idx);
  surface.computeVertexNormals();
  return {lines, points, surface};
};

const surfVert = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const surfFrag = /* glsl */ `
uniform vec3 uColor; uniform float uReveal; uniform float uOpacity; uniform float uTime;
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  float edge = mix(1.25, -1.25, uReveal);
  if (vY < edge) discard;
  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
  float scan = 0.6 + 0.4 * step(0.5, fract(vY * 60.0 - uTime * 0.1));
  float shade = 0.08 + 0.92 * pow(clamp(dot(normalize(vN), normalize(vec3(-0.3, 0.55, 0.78))), 0.0, 1.0), 1.5);
  gl_FragColor = vec4(uColor, (0.16 * shade + 0.5 * fres) * scan * uOpacity);
}`;

export const HoloFace: React.FC<{
  f: number;
  reveal: number; // 0..1 build-up
  glitch: number;
  opacity: number;
  eyeGlow: number; // 1 normal … 4 flare
  position: [number, number, number];
  scale: number;
  pitch: number;
}> = ({f, reveal, glitch, opacity, eyeGlow, position, scale, pitch}) => {
  const geo = useMemo(buildFace, []);
  const {lineMat, pointMat, surfMat, glow, streak} = useMemo(() => {
    const lm = makeHoloMat(false);
    const pm = makeHoloMat(true);
    pm.uniforms.uSize.value = 34;
    const sm = new THREE.ShaderMaterial({
      vertexShader: surfVert,
      fragmentShader: surfFrag,
      uniforms: {uColor: {value: new THREE.Color()}, uReveal: {value: 1}, uOpacity: {value: 1}, uTime: {value: 0}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 32;
    const ctx = c.getContext('2d')!;
    const gr = ctx.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.5, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 12, 256, 8);
    const st = new THREE.CanvasTexture(c);
    return {lineMat: lm, pointMat: pm, surfMat: sm, glow: makeGlowTexture(128), streak: st};
  }, []);
  const col = new THREE.Color(1.0, 0.16, 0.08);
  for (const m of [lineMat, pointMat]) {
    m.uniforms.uColor.value.copy(col).multiplyScalar(m === lineMat ? 1.25 : 1.6);
    m.uniforms.uTime.value = f;
    m.uniforms.uReveal.value = reveal;
    m.uniforms.uGlitch.value = glitch;
    m.uniforms.uOpacity.value = opacity * (m === lineMat ? 0.75 : 0.9);
  }
  surfMat.uniforms.uColor.value.copy(col).multiplyScalar(0.9);
  surfMat.uniforms.uReveal.value = reveal;
  surfMat.uniforms.uOpacity.value = opacity;
  surfMat.uniforms.uTime.value = f;

  const eyesOn = clamp01((reveal - 0.55) / 0.25) * opacity;
  const ey = 0.12;
  const ez = (faceDepth(0.29, ey) ?? 0.4) + 0.01;
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.35);
  const eg = eyeGlow * pulse * eyesOn;
  return (
    <group position={position} rotation={[pitch, 0, 0]} scale={scale}>
      <mesh geometry={geo.surface} material={surfMat} />
      <lineSegments geometry={geo.lines} material={lineMat} />
      <points geometry={geo.points} material={pointMat} />
      {eyesOn > 0.001
        ? ([1, -1] as const).map((s) => (
            <group key={s} position={[s * 0.29, ey, ez]}>
              <mesh scale={[0.095, 0.05, 0.03]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshBasicMaterial color={[2.5 * eg, 0.35 * eg, 0.2 * eg]} toneMapped={false} transparent opacity={Math.min(1, eyesOn * 1.2)} />
              </mesh>
              <mesh scale={[0.04, 0.022, 0.03]} position={[0, 0, 0.01]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color={[4 * eg, 2.2 * eg, 1.6 * eg]} toneMapped={false} />
              </mesh>
              <sprite scale={[0.55 + 0.25 * eg, 0.38 + 0.15 * eg, 1]} position={[0, 0, 0.03]}>
                <spriteMaterial map={glow} color={[1.6 * eg, 0.15 * eg, 0.08 * eg]} blending={THREE.AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
              </sprite>
              <sprite scale={[1.6 + eg * 0.9, 0.06 + 0.02 * eg, 1]} position={[0, 0, 0.035]}>
                <spriteMaterial map={streak} color={[0.9 * eg, 0.1 * eg, 0.06 * eg]} blending={THREE.AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
              </sprite>
            </group>
          ))
        : null}
    </group>
  );
};

// ---------------------------------------------------------------------------
// The AI interface that wakes on the main screen: rotating segmented rings + an eye.
export const AICore: React.FC<{f: number; wake: number; alert: number; opacity: number; position: [number, number, number]; scale: number}> = ({
  f,
  wake,
  alert,
  opacity,
  position,
  scale,
}) => {
  const rings = useMemo(() => {
    const r = rng(5);
    return new Array(7).fill(0).map((_, i) => ({
      radius: 0.5 + i * 0.32,
      width: i % 3 === 0 ? 0.05 : 0.018,
      segs: 2 + Math.floor(r() * 5),
      gap: 0.15 + r() * 0.35,
      speed: (r() < 0.5 ? -1 : 1) * (0.006 + r() * 0.02),
      phase: r() * 6.28,
      delay: i * 4,
    }));
  }, []);
  const glow = useMemo(() => makeGlowTexture(128), []);
  const col = holoColor(alert, 1.7);
  if (opacity <= 0.001 || wake <= 0) return null;
  const eyeOpen = easeOut(prog(wake, 0.35, 0.9));
  return (
    <group position={position} scale={scale}>
      {rings.map((ring, i) => {
        const appear = easeOut(clamp01(wake * 1.6 - i * 0.09));
        if (appear <= 0) return null;
        const seg = (Math.PI * 2) / ring.segs;
        return (
          <group key={i} rotation={[0, 0, ring.phase + f * ring.speed * (1 + alert)]} scale={0.6 + 0.4 * appear}>
            {new Array(ring.segs).fill(0).map((__, k) => (
              <mesh key={k} rotation={[0, 0, k * seg]}>
                <ringGeometry args={[ring.radius, ring.radius + ring.width, 64, 1, 0, seg * (1 - ring.gap)]} />
                <meshBasicMaterial color={col} transparent opacity={appear * opacity * (i % 3 === 0 ? 0.95 : 0.6)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* ticks ring */}
      <group rotation={[0, 0, -f * 0.004]}>
        {new Array(72).fill(0).map((_, k) => {
          const a = (k / 72) * Math.PI * 2;
          const long = k % 6 === 0;
          return (
            <mesh key={k} position={[Math.cos(a) * 2.75, Math.sin(a) * 2.75, 0]} rotation={[0, 0, a]}>
              <planeGeometry args={[long ? 0.16 : 0.08, 0.012]} />
              <meshBasicMaterial color={col} transparent opacity={0.6 * opacity * clamp01(wake * 2 - 0.4)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      {/* the eye */}
      <mesh scale={[0.42, 0.42 * Math.max(0.04, eyeOpen), 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial color={col.clone().multiplyScalar(0.5)} transparent opacity={opacity * 0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh scale={0.13 * eyeOpen} position={[0, 0, 0.01]}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color={[3, 3, 3]} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite scale={[3.2 * eyeOpen + 0.01, 3.2 * eyeOpen + 0.01, 1]} position={[0, 0, 0.02]}>
        <spriteMaterial map={glow} color={col.clone().multiplyScalar(0.9)} blending={THREE.AdditiveBlending} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Holographic Earth above the command table
export const HoloEarth: React.FC<{f: number; mask: LandMask; alert: number; spread: number; position: [number, number, number]; radius: number; opacity?: number}> = ({
  f,
  mask,
  alert,
  spread,
  position,
  radius,
  opacity = 1,
}) => {
  const {geo, mat, rings, shellMat} = useMemo(() => {
    const r = rng(3);
    const pos: number[] = [];
    const seed: number[] = [];
    const rand: number[] = [];
    const origin = latLon(48, 10);
    for (let lat = -80; lat <= 82; lat += 1.6) {
      const step = 1.6 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
      for (let lon = -180; lon < 180; lon += step) {
        if (!mask.isLand(lat, lon)) continue;
        const v = latLon(lat, lon);
        pos.push(v.x, v.y, v.z);
        seed.push(v.angleTo(origin) / Math.PI + r() * 0.08);
        rand.push(r());
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
    g.setAttribute('aRand', new THREE.Float32BufferAttribute(rand, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute float aSeed; attribute float aRand; uniform float uSpread; uniform float uSize;
        varying float vRed; varying float vRand; varying float vFacing;
        void main(){
          vRed = smoothstep(aSeed - 0.06, aSeed, uSpread); vRand = aRand;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * position);
          vFacing = 0.35 + 0.65 * smoothstep(-0.2, 0.6, dot(n, normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * (1.0 + vRed * 0.5) / max(1.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uCyan; uniform vec3 uRed; uniform float uOpacity; uniform float uTime;
        varying float vRed; varying float vRand; varying float vFacing;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.15, d);
          float tw = 0.75 + 0.25 * sin(uTime * 0.6 + vRand * 30.0);
          vec3 c = mix(uCyan, uRed * 1.6, vRed);
          gl_FragColor = vec4(c, a * uOpacity * vFacing * tw);
        }`,
      uniforms: {
        uSpread: {value: 0},
        uSize: {value: 60},
        uCyan: {value: new THREE.Color(0.3, 0.95, 1.2)},
        uRed: {value: new THREE.Color(1.0, 0.1, 0.06)},
        uOpacity: {value: 1},
        uTime: {value: 0},
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ringGeos: THREE.BufferGeometry[] = [];
    for (let lat = -60; lat <= 60; lat += 30) {
      const pts: THREE.Vector3[] = [];
      for (let lon = -180; lon <= 180; lon += 4) pts.push(latLon(lat, lon, 1.002));
      ringGeos.push(new THREE.BufferGeometry().setFromPoints(pts));
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const pts: THREE.Vector3[] = [];
      for (let lat = -90; lat <= 90; lat += 4) pts.push(latLon(lat, lon, 1.002));
      ringGeos.push(new THREE.BufferGeometry().setFromPoints(pts));
    }
    const sm = new THREE.ShaderMaterial({
      vertexShader: surfVert,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vV; varying float vY;
        void main(){ float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(uColor, (0.03 + 0.6 * fr) * uOpacity); }`,
      uniforms: {uColor: {value: new THREE.Color()}, uOpacity: {value: 1}, uReveal: {value: 1}, uTime: {value: 0}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return {geo: g, mat: m, rings: ringGeos, shellMat: sm};
  }, [mask]);
  mat.uniforms.uSpread.value = spread * 1.15;
  mat.uniforms.uTime.value = f;
  mat.uniforms.uOpacity.value = opacity * 0.8;
  mat.uniforms.uSize.value = 30 * radius;
  const col = holoColor(alert, 1.0);
  shellMat.uniforms.uColor.value.copy(col);
  shellMat.uniforms.uOpacity.value = opacity;
  return (
    <group position={position} scale={radius}>
      <group rotation={[0.38, -1.75 + f * 0.006, 0]}>
        <points geometry={geo} material={mat} />
        {rings.map((g, i) => (
          <lineLoop key={i} geometry={g}>
            <lineBasicMaterial color={col} transparent opacity={0.16 * opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </lineLoop>
        ))}
      </group>
      <mesh material={shellMat} scale={1.03}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
      {/* orbit rings */}
      {[0, 1].map((k) => (
        <mesh key={k} rotation={[Math.PI / 2 + 0.25 * (k ? -1 : 1), 0, f * 0.01 * (k ? -1 : 1)]}>
          <ringGeometry args={[1.32 + k * 0.18, 1.335 + k * 0.18, 96]} />
          <meshBasicMaterial color={col} transparent opacity={0.4 * opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

export const smoothReveal = (f: number, a: number, b: number) => smooth(prog(f, a, b));
