// YouTube thumbnails for the Chinakuri film (VEERBAL LODHI). Rendered at 1920x1080 and scaled to 1280x720.
// People are silhouettes only. Every word on a thumbnail is backed by the film's sourced script.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Glow} from './components/Atmos';
import {Memorial} from './components/Cards';
import {SplitEras} from './components/Extras';
import {Tunnel} from './components/Tunnel';
import {Grain} from '../ww3doc/components/FX';
import {F, loadFonts} from './lib/fonts';

loadFonts();

const stroke = (w: number, c = '#000'): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});
const drop = '0 10px 30px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.7)';

const Brand: React.FC<{right?: boolean}> = ({right}) => (
  <div style={{position: 'absolute', top: 44, [right ? 'right' : 'left']: 56, fontFamily: F.sans, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: '#f6e6c8', textShadow: drop, ...stroke(1.5)}}>VEERBAL LODHI</div>
);

const Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    <Grain t={7} opacity={0.06} />
  </>
);

/** A: the same colliery, death twice: 1958 | 2026 */
const TwoEras: React.FC = () => (
  <AbsoluteFill>
    <SplitEras t={60} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: F.title, fontSize: 250, lineHeight: 1.05, color: '#fff3dc', textShadow: drop, ...stroke(10)}}>
      दो बार लौटी <span style={{color: '#ff3b30'}}>मौत</span>
    </div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

/** B: 176 lamps, one blast */
const Lamps: React.FC = () => (
  <AbsoluteFill>
    <Memorial t={400} count={176} />
    <Glow x={960} y={-80} r={900} color="#ff4a1a" o={0.55} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: F.title, fontSize: 380, lineHeight: 1, color: '#ffd27a', textShadow: drop, ...stroke(12)}}>176</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: F.title, fontSize: 150, lineHeight: 1.1, color: '#fff3dc', textShadow: drop, ...stroke(9)}}>
      ज़िंदगियाँ · <span style={{color: '#ff3b30'}}>एक धमाका</span>
    </div>
    <div style={{position: 'absolute', right: 56, bottom: 44, fontFamily: F.title, fontSize: 64, color: '#f6e6c8', textShadow: drop, ...stroke(4)}}>1958</div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

/** C: a lone miner in a smoke-filled roadway */
const Roadway: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 380, top: 0, width: 1920, height: 1080}}>
      <Tunnel t={40} camZ={3} lamps={0.95} smoke={0.25} damage={0.8} embers={0.8} farGlow={{color: '#ff6a20', k: 0.7}} figures={[{x: 0, z: 8.6, facing: 'toward', t: 40, walk: false}]} />
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.7) 38%, rgba(0,0,0,0) 62%)'}} />
    <div style={{position: 'absolute', left: 70, top: 230, width: 1000, fontFamily: F.title, fontSize: 168, lineHeight: 1.12, color: '#fff3dc', textShadow: drop, ...stroke(9)}}>
      ज़मीन के नीचे
      <br />
      <span style={{color: '#ffb347'}}>क्या हुआ?</span>
    </div>
    <div style={{position: 'absolute', left: 74, top: 700, fontFamily: F.sans, fontWeight: 800, fontSize: 60, color: '#ff3b30', textShadow: drop, ...stroke(3)}}>चिनाकुरी · 1958</div>
    <Brand />
    <Finish />
  </AbsoluteFill>
);

export const ChinakuriThumb: React.FC<{variant: 'A' | 'B' | 'C'}> = ({variant}) => (variant === 'A' ? <TwoEras /> : variant === 'B' ? <Lamps /> : <Roadway />);
