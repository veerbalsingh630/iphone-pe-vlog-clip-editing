/**
 * Atmosphere for the mine: lamp glows and beams, drifting coal dust, fog bands, dripping water, camera shake,
 * lamp flicker, the "symbolic recreation" tag and the film finish (grade, vignette, grain, letterbox).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grain} from '../../ww3doc/components/FX';
import {clamp, noise, rng} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';

export const AMBER = '#ffb85c';
export const EMBER = '#ff6a2a';
export const COLD = '#cfe3ff';
export const RED = '#ff3b30';

/** lamp flicker multiplier around 1 */
export const flicker = (t: number, seed = 1, amt = 0.12) => 1 - amt * (0.5 + 0.5 * noise(t * 0.35, seed)) - (noise(t * 2.1, seed + 9) > 0.82 ? amt : 0);

/** camera shake transform for a strength 0..1 */
export const shake = (t: number, k: number, seed = 3) =>
  k <= 0 ? undefined : `translate(${noise(t * 0.9, seed) * 26 * k}px, ${noise(t * 1.1, seed + 4) * 18 * k}px) rotate(${noise(t * 0.7, seed + 8) * 0.7 * k}deg)`;

/** soft radial glow as a CSS layer (cheap: no SVG filters) */
export const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number; blend?: React.CSSProperties['mixBlendMode']}> = ({x, y, r, color, o = 0.6, blend = 'screen'}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`,
      opacity: clamp(o),
      mixBlendMode: blend,
      pointerEvents: 'none',
    }}
  />
);

/** a cone of lamp light in SVG user space (from x,y towards angle, deg; 0 = right) */
export const Beam: React.FC<{x: number; y: number; angle: number; len?: number; spread?: number; color?: string; o?: number; id: string}> = ({x, y, angle, len = 700, spread = 16, color = AMBER, o = 0.35, id}) => {
  const a = (angle * Math.PI) / 180;
  const s = (spread * Math.PI) / 180;
  const p1 = [x + Math.cos(a - s) * len, y + Math.sin(a - s) * len];
  const p2 = [x + Math.cos(a + s) * len, y + Math.sin(a + s) * len];
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + Math.cos(a) * len} y2={y + Math.sin(a) * len}>
          <stop offset="0" stopColor={color} stopOpacity={o} />
          <stop offset="0.5" stopColor={color} stopOpacity={o * 0.35} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x},${y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={`url(#${id})`} />
    </g>
  );
};

/** drifting dust motes (lit by a warm source) as SVG */
export const Dust: React.FC<{t: number; n?: number; seed?: number; color?: string; o?: number; size?: number; wind?: number; area?: [number, number, number, number]}> = ({
  t,
  n = 70,
  seed = 5,
  color = '#ffd9a0',
  o = 0.5,
  size = 2.2,
  wind = 0.4,
  area = [0, 0, W, H],
}) => {
  const r = rng(seed);
  const [x0, y0, w, h] = area;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const bx = r() * w;
        const by = r() * h;
        const z = 0.4 + r() * 1.2;
        const ph = r() * 100;
        const x = x0 + (((bx + t * wind * z * 1.4 + noise(t * 0.008 + ph, i) * 80) % w) + w) % w;
        const y = y0 + (((by + t * 0.12 * z + noise(t * 0.01 + ph, i + 3) * 60) % h) + h) % h;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.05 + ph));
        return <circle key={i} cx={x} cy={y} r={size * z} fill={color} opacity={o * tw * clamp(z - 0.3)} />;
      })}
    </g>
  );
};

/** layered translucent fog bands (CSS), drifting sideways */
export const Fog: React.FC<{t: number; color?: string; o?: number; y?: number; h?: number; speed?: number}> = ({t, color = '120,128,140', o = 0.25, y = 420, h = 520, speed = 0.6}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {[0, 1, 2].map((i) => {
      const x = ((t * speed * (0.6 + i * 0.35) + i * 700) % (W * 2)) - W;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y + i * 60 - h / 2,
            width: W * 2,
            height: h,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${color},${o}) 0%, rgba(${color},${o * 0.4}) 45%, rgba(${color},0) 75%)`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** water drips falling from a ceiling line, with tiny splashes */
export const Drips: React.FC<{t: number; n?: number; seed?: number; top?: number; bottom?: number; x0?: number; x1?: number; color?: string}> = ({t, n = 8, seed = 2, top = 120, bottom = 900, x0 = 200, x1 = 1720, color = '#9fb8d0'}) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + r() * (x1 - x0);
        const period = 50 + r() * 70;
        const ph = r() * period;
        const k = ((t + ph) % period) / period;
        const fall = k * 1.6;
        const y = top + (bottom - top) * clamp(fall * fall);
        const splash = fall >= 1 ? clamp((fall - 1) / 0.25) : -1;
        return (
          <g key={i}>
            {fall < 1 ? <ellipse cx={x} cy={y} rx={2.2} ry={5} fill={color} opacity={0.7} /> : null}
            {splash >= 0 && splash < 1 ? <ellipse cx={x} cy={bottom} rx={4 + splash * 18} ry={1.5 + splash * 4} fill="none" stroke={color} strokeWidth={1.5} opacity={0.6 * (1 - splash)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** small honest label on recreated scenes */
export const RecTag: React.FC<{t: number; text?: string}> = ({t, text = 'प्रतीकात्मक दृश्य'}) => (
  <div
    style={{
      position: 'absolute',
      right: 64,
      top: 74,
      fontFamily: F.sans,
      fontWeight: 500,
      fontSize: 24,
      letterSpacing: 1,
      color: 'rgba(255,240,220,0.62)',
      padding: '4px 12px',
      borderLeft: '2px solid rgba(255,184,92,0.7)',
      background: 'rgba(0,0,0,0.25)',
      opacity: clamp(t / 20),
    }}
  >
    {text}
  </div>
);

/** film finish: grade, vignette, grain, thin letterbox */
export const Finish: React.FC<{t: number; warm?: number; bars?: boolean}> = ({t, warm = 0.5, bars = true}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(40,60,90,${0.1 * (1 - warm)}) 0%, rgba(120,70,20,${0.08 * warm}) 100%)`, mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.5) 100%)'}} />
    <Grain t={t} opacity={0.085} />
    {bars ? (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 54, background: '#000'}} />
        <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 54, background: '#000'}} />
      </>
    ) : null}
  </AbsoluteFill>
);

/** full-frame dark backdrop with a subtle vertical gradient */
export const Dark: React.FC<{top?: string; bottom?: string}> = ({top = '#0b0d11', bottom = '#030304'}) => <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`}} />;
