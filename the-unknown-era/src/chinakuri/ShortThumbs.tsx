// Vertical 1080x1920 cover images for the five Chinakuri Shorts (src/chinakurishorts). Each reuses a scene from the film,
// scaled to fill the frame, with a short two-line hook in the upper half (clear of the Shorts UI at the bottom and right).
// People are silhouettes only; every claim matches the film's sourced script. No channel name on the image.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Glow} from './components/Atmos';
import {Memorial} from './components/Cards';
import {BlastFront, Methane} from './components/Machines';
import {Pithead} from './components/Surface';
import {MinerFront, Tunnel} from './components/Tunnel';
import {Grain} from '../ww3doc/components/FX';
import {F, loadFonts} from './lib/fonts';
import {Debris} from './Thumbnail';

loadFonts();

const K = 1920 / 1080;
const stroke = (w: number, c = '#000'): React.CSSProperties => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'});
const drop = '0 10px 30px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.75)';
const RED = '#ff3b30';
const CREAM = '#fff3dc';

/** a 1920x1080 film scene scaled to fill the vertical frame, with scene x `cx` at the centre */
const Fill: React.FC<{cx?: number; dy?: number; children: React.ReactNode}> = ({cx = 960, dy = 0, children}) => (
  <div style={{position: 'absolute', left: 540 - cx * K, top: dy, width: 1920, height: 1080, transform: `scale(${K})`, transformOrigin: '0 0'}}>{children}</div>
);

const Hook: React.FC<{lines: React.ReactNode[]; top?: number; size?: number}> = ({lines, top = 250, size = 150}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center'}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: F.title, fontSize: size, lineHeight: 1.22, color: CREAM, whiteSpace: 'nowrap', textShadow: drop, ...stroke(10)}}>
        {l}
      </div>
    ))}
  </div>
);

const Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
    <Grain t={7} opacity={0.06} />
  </>
);

const red = (s: string) => <span style={{color: RED}}>{s}</span>;

/** 1: the blast down the roadway and a miner running from it */
const Again: React.FC = () => (
  <AbsoluteFill style={{background: '#050403'}}>
    <Fill cx={1010} dy={170}>
      <Tunnel t={40} camZ={2} lamps={0.55} smoke={0.15} damage={0.35} embers={1} farGlow={{color: '#ff5a1a', k: 1}} />
      <BlastFront t={40} k={0.1} cx={960} cy={520} color="#ff5a1a" />
      <Glow x={960} y={520} r={520} color="#ff3a10" o={0.45} />
      <Glow x={960} y={500} r={170} color="#fff4d0" o={0.9} />
      <Debris cx={960} cy={510} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <MinerFront x={1135} y={1000} s={2.5} t={9} facing="toward" walk />
      </svg>
    </Fill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #050403 0%, rgba(5,4,3,0.92) 22%, rgba(5,4,3,0) 40%)'}} />
    <Finish />
    <Hook lines={['68 साल बाद', red('फिर धमाका!')]} top={130} size={168} />
  </AbsoluteFill>
);

/** 2: methane drifting unseen through a lamp-lit roadway */
const Silent: React.FC = () => (
  <AbsoluteFill style={{background: '#040506'}}>
    <Fill>
      <Tunnel t={60} camZ={4} lamps={0.8} fog={1.2} figures={[{x: 0.35, z: 7.5, facing: 'away', t: 60, walk: true}]} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(90,200,120,0.18) 0%, rgba(0,0,0,0) 60%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(960 560) scale(1.15) translate(-960 -560)">
          <Methane t={120} n={18} k={1} seed={4} area={[690, 330, 540, 380]} />
        </g>
      </svg>
    </Fill>
    <Finish />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #040506 0%, rgba(4,5,6,0.85) 18%, rgba(4,5,6,0) 32%)'}} />
    <Hook lines={['दिखती नहीं,', red('पर मार देती है!')]} top={150} size={140} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontFamily: F.title, fontSize: 120, color: '#a8f0b8', textShadow: '0 0 40px rgba(120,255,160,0.55), ' + drop, ...stroke(6)}}>
      मीथेन
    </div>
  </AbsoluteFill>
);

/** 3: 176 lamps under a red glow */
const Lamps: React.FC = () => (
  <AbsoluteFill style={{background: '#030303'}}>
    {/* the full grid of 176 lamps (scene rows y 470..940) in the lower half */}
    <div style={{position: 'absolute', left: 540 - 960 * 1.25, top: 1060 - 470 * 1.25, width: 1920, height: 1080, transform: 'scale(1.25)', transformOrigin: '0 0'}}>
      <Memorial t={400} count={176} />
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #030303 0%, #030303 24%, rgba(3,3,3,0) 50%)'}} />
    <Glow x={540} y={420} r={900} color="#ff4a1a" o={0.5} />
    <Finish />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: F.title, fontSize: 400, lineHeight: 1, color: '#ffd27a', textShadow: drop, ...stroke(14)}}>176</div>
    <Hook lines={[<>मज़दूर, {red('एक धमाका')}</>]} top={560} size={118} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: F.title, fontSize: 84, color: '#f6e6c8', textShadow: drop, ...stroke(5)}}>19 फ़रवरी 1958</div>
  </AbsoluteFill>
);

/** 4: a miner in the smoke, a cold light far ahead (the way to fresh air) */
const WayOut: React.FC = () => (
  <AbsoluteFill style={{background: '#040404'}}>
    <Fill>
      <Tunnel t={50} camZ={3} lamps={0.12} smoke={0.75} damage={0.8} embers={0.6} farGlow={{color: '#dfeaff', k: 0.75}} />
      <Glow x={960} y={522} r={340} color="#e8f0ff" o={0.85} />
      <Glow x={960} y={522} r={110} color="#ffffff" o={1} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <MinerFront x={1085} y={1100} s={2.7} t={0} facing="toward" walk={false} />
      </svg>
    </Fill>
    <Finish />
    <Hook lines={['बचने का', <>सिर्फ़ {red('एक रास्ता')}</>]} top={170} size={146} />
  </AbsoluteFill>
);

/** 5: the colliery at night in 2026, emergency lights, families waiting */
const Year2026: React.FC = () => (
  <AbsoluteFill style={{background: '#02040a'}}>
    <Fill cx={CX5}>
      <Pithead t={80} era="2026" sky="night" families={1} emergency={1} workers={0.3} />
    </Fill>
    <Finish />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: F.title, fontSize: 330, lineHeight: 1, color: '#e8f0ff', textShadow: '0 0 60px rgba(150,190,255,0.45), ' + drop, ...stroke(12)}}>2026</div>
    <Hook lines={[red('फिर वही खदान!')]} top={500} size={132} />
  </AbsoluteFill>
);

const CX5 = 640;
const V: Record<string, React.FC> = {'1': Again, '2': Silent, '3': Lamps, '4': WayOut, '5': Year2026};
export const ChinakuriShortThumb: React.FC<{id: string}> = ({id}) => {
  const C = V[id] ?? Again;
  return <C />;
};
