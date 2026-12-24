/**
 * YouTube thumbnail (1280×720) for "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy".
 * Three diagonal panels (Nvidia green / xAI blue / White House gold), the three stylised leads, a
 * glowing GPU die between them and "WHO CONTROLS AI?". Drawn on the 1920×1080 grid, scaled down.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR} from '../stickdoc/rig';
import {Grain, Vignette} from '../ww3doc/components/FX';
import {AP, JENSEN, MUSK, TRUMP, heldChip} from './cast';
import {GpuDie} from './components/Chips';
import {BLUE, GOLD, NV} from './components/Kit';
import {Lead} from './scenes/common';

const W = 1920;
const H = 1080;

export const AIThumbnail: React.FC = () => {
  const t = 30;
  const pj = AP.holdUp(t, 1, 2, 0.3);
  EXPR.smile(pj.face, 0.5);
  pj.face.look = [0.3, -0.3];
  const pm = AP.crossed(t, 1, 0.15);
  EXPR.focus(pm.face, 0.7);
  pm.face.look = [0, 0];
  const pt = AP.speak(t, 4, 0.2, true);
  EXPR.focus(pt.face, 0.5);
  pt.face.look = [0, 0];
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1280 / W})`, transformOrigin: '0 0'}}>
        <AbsoluteFill style={{clipPath: 'polygon(0 0, 40% 0, 30% 100%, 0 100%)', background: 'radial-gradient(circle at 20% 40%, #1f5a1a 0%, #06140a 60%, #000 100%)'}} />
        <AbsoluteFill style={{clipPath: 'polygon(40% 0, 70% 0, 72% 100%, 30% 100%)', background: 'radial-gradient(circle at 52% 40%, #103a66 0%, #04101f 60%, #000 100%)'}} />
        <AbsoluteFill style={{clipPath: 'polygon(70% 0, 100% 0, 100% 100%, 72% 100%)', background: 'radial-gradient(circle at 85% 40%, #6a4a10 0%, #1c1206 60%, #000 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <line x1={768} y1={0} x2={576} y2={H} stroke="#000" strokeWidth={14} />
          <line x1={1344} y1={0} x2={1382} y2={H} stroke="#000" strokeWidth={14} />
          <g opacity={0.9}>
            <GpuDie t={t} cx={960} cy={190} s={240} color={NV} on={1} />
          </g>
          <circle cx={960} cy={190} r={220} fill={NV} opacity={0.12} style={{filter: 'blur(30px)'}} />
          <Lead id="thJ" pose={pj} outfit={JENSEN} x={330} y={1240} s={920} t={t} rim={NV} heldR={heldChip(1, NV)} shadow={0} />
          <Lead id="thM" pose={pm} outfit={MUSK} x={980} y={1300} s={950} t={t} rim={BLUE} shadow={0} />
          <Lead id="thT" pose={pt} outfit={TRUMP} x={1620} y={1240} s={920} t={t} rim={GOLD} facing={-1} shadow={0} />
          <rect x={0} y={760} width={W} height={320} fill="url(#thBottom)" />
          <defs>
            <linearGradient id="thBottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.92} />
            </linearGradient>
          </defs>
        </svg>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 46}}>
          <div
            style={{
              fontFamily: 'Inter, Arial Black, Arial, sans-serif',
              fontWeight: 900,
              fontSize: 150,
              letterSpacing: 2,
              lineHeight: 1,
              color: '#fff',
              textShadow: '0 8px 0 #000, 0 0 40px rgba(0,0,0,0.9), 0 0 6px #000',
              WebkitTextStroke: '6px #000',
              paintOrder: 'stroke fill',
            }}
          >
            WHO CONTROLS <span style={{color: GOLD}}>AI?</span>
          </div>
        </AbsoluteFill>
        <Vignette />
        <Grain t={3} opacity={0.08} />
      </div>
    </AbsoluteFill>
  );
};
