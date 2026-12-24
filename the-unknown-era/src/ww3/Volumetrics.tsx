import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from './three-utils';

const shaftVert = /* glsl */ `
varying float vAlong; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){
  vAlong = 1.0 - uv.y;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const shaftFrag = /* glsl */ `
uniform vec3 uColor; uniform float uIntensity; uniform float uTime;
varying float vAlong; varying vec3 vN; varying vec3 vV; varying vec3 vP;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float fall = pow(1.0 - vAlong, 1.35) * smoothstep(0.0, 0.06, vAlong);
  float dust = 0.65 + 0.35 * n3(vP * 1.4 + vec3(0.0, uTime * 0.02, uTime * 0.01));
  gl_FragColor = vec4(uColor, core * fall * dust * uIntensity);
}`;

/** A fake volumetric light cone from `from` toward `to`. */
export const LightShaft: React.FC<{
  from: THREE.Vector3;
  to: THREE.Vector3;
  radius: number;
  color: THREE.Color | string;
  intensity: number;
  f: number;
  topRadius?: number;
}> = ({from, to, radius, color, intensity, f, topRadius = 0.04}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaftVert,
        fragmentShader: shaftFrag,
        uniforms: {uColor: {value: new THREE.Color()}, uIntensity: {value: 1}, uTime: {value: 0}},
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uIntensity.value = intensity * 0.5;
  mat.uniforms.uTime.value = f;
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
  const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
  if (intensity <= 0.001) return null;
  return (
    <mesh position={mid} quaternion={q} material={mat} renderOrder={5}>
      <cylinderGeometry args={[topRadius, radius, len, 40, 1, true]} />
    </mesh>
  );
};

/** Floating dust motes catching the light. */
export const Dust: React.FC<{f: number; count?: number; box: [number, number, number, number, number, number]; color?: string; opacity?: number}> = ({
  f,
  count = 1400,
  box,
  color = '#b8c8d8',
  opacity = 0.5,
}) => {
  const {geo, mat} = useMemo(() => {
    const r = rng(17);
    const pos = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = box[0] + r() * (box[3] - box[0]);
      pos[i * 3 + 1] = box[1] + r() * (box[4] - box[1]);
      pos[i * 3 + 2] = box[2] + r() * (box[5] - box[2]);
      rand[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute float aRand; uniform float uTime; varying float vA;
        void main(){
          vec3 p = position;
          p.x += sin(uTime * 0.013 + aRand * 30.0) * 0.25;
          p.y += sin(uTime * 0.009 + aRand * 17.0) * 0.18 + uTime * 0.002 * (aRand - 0.5);
          p.z += cos(uTime * 0.011 + aRand * 23.0) * 0.25;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float d = -mv.z;
          gl_PointSize = clamp(18.0 / d, 1.0, 5.0) * (0.6 + aRand);
          vA = smoothstep(0.3, 2.0, d) * (0.35 + 0.65 * aRand);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uOpacity; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vA * uOpacity); }`,
      uniforms: {uTime: {value: 0}, uColor: {value: new THREE.Color(color)}, uOpacity: {value: opacity}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return {geo: g, mat: m};
    // box/count are static
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  mat.uniforms.uTime.value = f;
  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uOpacity.value = opacity;
  return <points geometry={geo} material={mat} renderOrder={6} />;
};
