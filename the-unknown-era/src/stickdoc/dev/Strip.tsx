import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HOST, OPERATOR} from '../characters';
import {locomotion} from '../rig';
import {Stickman} from '../Stickman';

/** onion strip: 12 phases of the walk (top) and run (bottom) cycles */
export const GaitStrip: React.FC = () => (
  <AbsoluteFill style={{background: '#efe6d2'}}>
    <svg width={1920} height={1080}>
      <line x1={0} x2={1920} y1={480} y2={480} stroke="#c9bca4" />
      <line x1={0} x2={1920} y1={1000} y2={1000} stroke="#c9bca4" />
      {Array.from({length: 12}).map((_, i) => {
        const w = locomotion((i / 12) * 0.34, {stride: 0.17}).pose;
        const r = locomotion((i / 12) * 0.52, {stride: 0.26, run: true}).pose;
        return (
          <g key={i}>
            <Stickman id={`w${i}`} pose={w} outfit={HOST} x={90 + i * 155} y={480} scale={380} />
            <Stickman id={`r${i}`} pose={r} outfit={OPERATOR} x={90 + i * 155} y={1000} scale={380} />
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
