/**
 * YouTube thumbnail (1280×720) for "Could AI Start World War 3?".
 * Earth in the centre with red alert lines, a red-lit command room + worried commander on the left,
 * a glowing AI head on the right in cold blue, aircraft and armour silhouettes, "AI STARTS WW3?".
 * Drawn on the film's 1920×1080 grid and scaled down.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EXPR} from '../stickdoc/rig';
import {COMMANDER, P, Person, worried} from './characters/cast';
import {AIHead, DataStreams} from './components/AIInterface';
import {CAM0, Stage} from './components/Camera';
import {Grain, Vignette} from './components/FX';
import {Globe, GlobeLine, Stars} from './components/Globe';
import {CITIES} from './components/geo';
import {CommandRoom, ScreenSvg, analystsRow} from './components/Interiors';
import {Jet, Tank} from './components/Props';
import {WorldMap} from './components/WorldMap';
import {H, W} from './lib/time';

export const WW3Thumbnail: React.FC = () => {
  const t = 40;
  const lines: GlobeLine[] = CITIES.slice(0, 26).map((c, i) => ({from: c, to: CITIES[(i * 9 + 4) % 26], p: 1, color: '#ff3a2a', width: 3}));
  const cmd = P.idle(0, 4, 0.35);
  worried(cmd, 1, 0);
  EXPR.shock(cmd.face, 0.35);
  cmd.face.look = [0.8, -0.1];
  cmd.face.sweat = 1;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${1280 / W})`, transformOrigin: '0 0'}}>
        {/* left: red-alert command room */}
        <AbsoluteFill style={{clipPath: 'polygon(0 0, 46% 0, 34% 100%, 0 100%)'}}>
          <Stage cam={{...CAM0, z: 1.25, x: 260, y: -40}}>
            <CommandRoom
              t={t}
              tone="alert"
              alarm={1}
              fg={false}
              rows={[analystsRow([260, 620, 1300, 1660], 23)]}
              screen={(b) => (
                <ScreenSvg {...b}>
                  <WorldMap t={t} style="alert" center={[20, 25]} zoom={1} cityLights={0.6} detail="110m" />
                </ScreenSvg>
              )}
            />
          </Stage>
          <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(120,0,0,0.25), rgba(0,0,0,0) 60%)'}} />
        </AbsoluteFill>
        {/* right: cold AI */}
        <AbsoluteFill style={{clipPath: 'polygon(66% 0, 100% 0, 100% 100%, 54% 100%)', background: 'radial-gradient(circle at 82% 45%, #0c3a66 0%, #03101f 55%, #000 100%)'}}>
          <svg width={W} height={H}>
            <DataStreams t={t} cx={1580} cy={470} n={40} color="#46e2ff" inward radius={700} speed={0.02} opacity={0.7} />
            <AIHead t={t} cx={1660} cy={420} s={410} color="#46e2ff" facing={-1} />
          </svg>
        </AbsoluteFill>
        {/* centre: Earth in alert */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="th-earthglow" cx="50%" cy="50%" r="50%">
              <stop offset="0.6" stopColor="#ff3a2a" stopOpacity={0.45} />
              <stop offset="1" stopColor="#ff3a2a" stopOpacity={0} />
            </radialGradient>
          </defs>
          <Stars t={t} n={120} />
          <circle cx={1000} cy={470} r={520} fill="url(#th-earthglow)" />
          <Globe t={t} cx={1000} cy={470} r={360} lon={15} lat={28} mood="night" lines={lines} redness={0.35} cityLights={1} graticule={0} clouds={0.5} glowColor="#ff5a3a" />
          {/* aircraft silhouettes across the top, armour along the bottom */}
          <Jet t={0} x={560} y={110} s={0.55} rot={-8} silhouette="#050608" trail={0.6} burner={false} />
          <Jet t={0} x={1380} y={80} s={0.42} rot={-4} silhouette="#050608" trail={0.6} burner={false} />
          <Jet t={0} x={1230} y={170} s={0.34} rot={-6} silhouette="#050608" trail={0.6} burner={false} />
          <rect x={0} y={880} width={W} height={200} fill="url(#th-bottom)" />
          <defs>
            <linearGradient id="th-bottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.95} />
            </linearGradient>
          </defs>
          <g opacity={0.9}>
            <Tank t={0} x={720} y={1010} s={0.7} color="#060708" dust={0} />
            <Tank t={0} x={1300} y={1010} s={0.6} color="#060708" dust={0} />
          </g>
        </svg>
        {/* the worried commander, foreground left */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Person id="th-cmd" pose={cmd} outfit={COMMANDER} x={300} y={560 + 0.79 * 1250} s={1250} t={0} light={{tint: '#ff4a3a', amount: 0.25, rim: '#ff6a4a', rimAmount: 1, side: 1}} shadow={0} />
        </svg>
        {/* title */}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 48}}>
          <div
            style={{
              fontFamily: 'Inter, Arial Black, Arial, sans-serif',
              fontWeight: 900,
              fontSize: 168,
              letterSpacing: 2,
              lineHeight: 1,
              color: '#fff',
              textShadow: '0 8px 0 #000, 0 0 40px rgba(0,0,0,0.9), 0 0 6px #000',
              WebkitTextStroke: '6px #000',
              paintOrder: 'stroke fill',
              marginLeft: 380,
            }}
          >
            AI STARTS <span style={{color: '#ff2a1a'}}>WW3?</span>
          </div>
        </AbsoluteFill>
        <Vignette />
        <Grain t={3} opacity={0.08} />
      </div>
    </AbsoluteFill>
  );
};
