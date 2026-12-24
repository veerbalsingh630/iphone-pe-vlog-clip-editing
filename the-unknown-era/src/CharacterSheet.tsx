import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Walker} from './components/characters/Walker';
import {HumanFace, RobotFace} from './components/characters/Faces';
import {HumanProfile, RobotProfile} from './components/characters/Profiles';
import {RobotBody, RobotEye} from './components/characters/Robot';
import {ElonPortrait, ElonSilhouette} from './components/characters/Elon';
import {HumanHand, RobotHand} from './components/characters/Hands';

/** Model sheet: every recurring character, for consistency checks. */
export const CharacterSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{background: '#0d1320'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform="translate(0 0) scale(0.6)"><ElonPortrait id="ep" /></g>
        <g transform="translate(360 0) scale(0.6)"><HumanFace id="hf" /></g>
        <g transform="translate(720 0) scale(0.6)"><RobotFace id="rf" t={t} /></g>
        <g transform="translate(0 520) scale(0.5)"><HumanProfile id="hp" /></g>
        <g transform="translate(560 520) scale(-0.5 0.5)"><RobotProfile id="rp" /></g>
        <g transform="translate(540 520) scale(0.5)"><RobotProfile id="rp2" /></g>
        <g transform="translate(160 1420) scale(0.8)"><RobotBody id="rb" pose={{armL: [0.5, 1.2], armR: [-0.3, -0.9], headTilt: 6}} /></g>
        <g transform="translate(400 1420) scale(0.8)"><RobotBody id="rb2" dark pose={{march: t * 6}} eye="#ff2a3a" /></g>
        {[0, 1, 2, 3].map((i) => <Walker key={i} t={t} x={600 + i * 120} y={1420} scale={0.7} seed={'w' + i} dir={i % 2 ? -1 : 1} />)}
        <g transform="translate(180 1700) scale(0.32)"><RobotEye id="re" t={t} aperture={0.5} /></g>
        <g transform="translate(560 1580) scale(0.25)"><ElonSilhouette id="es" /></g>
        <g transform="translate(700 1800) scale(0.55)"><HumanHand id="hh" /></g>
        <g transform="translate(1060 1650) scale(-0.55 0.55)"><RobotHand id="rh" /></g>
      </svg>
    </AbsoluteFill>
  );
};
