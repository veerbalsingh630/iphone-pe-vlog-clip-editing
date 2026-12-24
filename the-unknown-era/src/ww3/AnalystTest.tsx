import {Bloom, EffectComposer, ToneMapping} from '@react-three/postprocessing';
import {ThreeCanvas} from '@remotion/three';
import {ToneMappingMode} from 'postprocessing';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Analyst, AnalystLook, workPose} from './Analyst';
import {CameraRig} from './CameraRig';
import {lerp, prog, springStep} from './three-utils';

const LOOKS: AnalystLook[] = [
  {skin: '#c58c6a', hair: '#1c140f', hairStyle: 'short', uniform: '#2b3326', iris: '#3b2516', fem: false, headset: true},
  {skin: '#8a5a3c', hair: '#0e0b0a', hairStyle: 'bun', uniform: '#1f2938', iris: '#2a1a10', fem: true, headset: true},
  {skin: '#e0b49a', hair: '#6b4a2e', hairStyle: 'side', uniform: '#1f2938', iris: '#3b5b78', fem: false, headset: false},
];

/** Dev: character look test (frame 0 = working, frame 40 = shocked). */
export const AnalystTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows camera={{fov: 30, position: [0, 1.4, 2.4]}}>
        <CameraRig position={f > 50 ? [0.05, 1.3, 1.0] : [0, 1.36, 2.3]} target={f > 50 ? [0, 1.24, 0] : [0, 1.15, 0]} fov={24} />
        <color attach="background" args={['#06090e']} />
        <ambientLight intensity={0.25} color="#6a86b0" />
        <spotLight position={[1.6, 3.2, 2.2]} angle={0.6} penumbra={0.8} intensity={30} color="#ffd9b8" castShadow />
        <pointLight position={[-1.5, 1.8, -1.2]} intensity={14} color="#3fe3ff" />
        <pointLight position={[0.4, 2.8, 1.5]} intensity={6} color="#ff3a2a" />
        <mesh position={[0, 0.74, 0.55]} receiveShadow castShadow>
          <boxGeometry args={[2.6, 0.05, 0.5]} />
          <meshStandardMaterial color="#20242b" roughness={0.5} />
        </mesh>
        {LOOKS.map((look, i) => {
          const base = workPose(f, i * 3 + 1);
          const k = Math.min(1.08, springStep(f - 18 - i * 3));
          const s = prog(f, 18 + i * 3, 30 + i * 3);
          const pose = {
            ...base,
            headPitch: lerp(base.headPitch, 0.42, k),
            headYaw: lerp(base.headYaw, (i - 1) * -0.18, k),
            lean: lerp(base.lean, -0.12, k),
            lid: lerp(1, 0, s),
            brow: s,
            mouth: s * (i === 1 ? 0.6 : 1),
            eyePitch: lerp(-0.1, 0.25, s),
          };
          return (
            <group key={i} position={[(i - 1) * 0.82, 0, 0]}>
              <Analyst look={look} pose={pose} />
            </group>
          );
        })}
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.8} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
