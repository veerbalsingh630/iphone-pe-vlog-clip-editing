/**
 * Film finishing + atmosphere: grain, vignette, letterbox, light rays, dust/embers, smoke,
 * distant (fictional) blasts, screen flicker, captions and chapter cards.
 */
import React from 'react';
import {AbsoluteFill, getInputProps, staticFile} from 'remotion';
import {clamp, easeOut, expoOut, noise, prog, rng} from '../lib/math';
import {H, W} from '../lib/time';

export const Grain: React.FC<{t: number; opacity?: number}> = ({t, opacity = 0.07}) => {
  const k = Math.floor(t) % 4;
  const r = rng(Math.floor(t) * 13 + 1);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`ww3doc/fx/grain${k}.png`)})`,
        backgroundPosition: `${Math.floor(r() * 256)}px ${Math.floor(r() * 256)}px`,
        backgroundSize: '256px 256px',
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{amount?: number; color?: string}> = ({amount = 0.55, color = '0,0,0'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(${color},0) 45%, rgba(${color},${amount}) 100%)`, pointerEvents: 'none'}} />
);

export const Letterbox: React.FC<{amount?: number}> = ({amount = 1}) => {
  const h = 96 * amount;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: h, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: h, background: '#000'}} />
    </AbsoluteFill>
  );
};

/** full-frame colour wash (grade) */
export const Grade: React.FC<{color: string; opacity: number; blend?: React.CSSProperties['mixBlendMode']}> = ({color, opacity, blend = 'soft-light'}) => (
  <AbsoluteFill style={{background: color, opacity, mixBlendMode: blend, pointerEvents: 'none'}} />
);

export const Flash: React.FC<{k: number; color?: string}> = ({k, color = '#ffffff'}) => (k > 0 ? <AbsoluteFill style={{background: color, opacity: clamp(k), pointerEvents: 'none'}} /> : null);

/** light shafts from a point, as an SVG group */
export const Rays: React.FC<{t: number; x: number; y: number; color?: string; opacity?: number; n?: number; spread?: number; angle?: number; len?: number; id?: string}> = ({
  t,
  x,
  y,
  color = '#ffe2a8',
  opacity = 0.35,
  n = 7,
  spread = 70,
  angle = 90,
  len = 1600,
  id = 'rays',
}) => {
  const r = rng(5);
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={id} cx={x} cy={y} r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={1} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({length: n}).map((_, i) => {
        const a0 = angle - spread / 2 + (i / Math.max(1, n - 1)) * spread + noise(t * 0.01 + i, 3) * 4;
        const w = 2 + r() * 5;
        const a1 = ((a0 - w) * Math.PI) / 180;
        const a2 = ((a0 + w) * Math.PI) / 180;
        const o = opacity * (0.4 + 0.6 * (noise(t * 0.02 + i * 3, 9) * 0.5 + 0.5));
        return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a1) * len} ${y + Math.sin(a1) * len} L ${x + Math.cos(a2) * len} ${y + Math.sin(a2) * len} Z`} fill={`url(#${id})`} opacity={o} />;
      })}
    </g>
  );
};

/** floating motes (dust in a light beam, embers, snow) as an SVG group */
export const Motes: React.FC<{t: number; n?: number; seed?: number; color?: string; size?: number; speed?: number; rise?: number; area?: [number, number, number, number]; opacity?: number}> = ({
  t,
  n = 60,
  seed = 1,
  color = '#ffffff',
  size = 2.5,
  speed = 0.3,
  rise = -0.2,
  area = [0, 0, W, H],
  opacity = 0.6,
}) => {
  const r = rng(seed);
  const [x0, y0, w, h] = area;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const bx = r() * w;
        const by = r() * h;
        const s = size * (0.4 + r());
        const ph = r() * 100;
        const x = x0 + ((bx + noise(t * 0.01 * speed + ph, i) * 60 + t * speed * (r() - 0.3)) % w + w) % w;
        const y = y0 + ((by + t * rise * (0.5 + r()) + noise(t * 0.012 + ph, i + 7) * 40) % h + h) % h;
        const tw = 0.5 + 0.5 * Math.sin(t * 0.08 + ph);
        return <circle key={i} cx={x} cy={y} r={s} fill={color} opacity={opacity * tw} />;
      })}
    </g>
  );
};

/** column of rising smoke puffs (no blur filters: layered translucent circles) */
export const Smoke: React.FC<{t: number; x: number; y: number; seed?: number; color?: string; scale?: number; n?: number; rate?: number; drift?: number; opacity?: number; soft?: boolean}> = ({
  t,
  x,
  y,
  seed = 2,
  color = '#5a5a5e',
  scale = 1,
  n = 14,
  rate = 0.004,
  drift = 0.6,
  opacity = 0.5,
  soft = true,
}) => {
  const r = rng(seed);
  const fid = `smk${seed}`;
  return (
    <g filter={soft ? `url(#${fid})` : undefined}>
      {soft ? (
        <defs>
          <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={10 * scale} />
          </filter>
        </defs>
      ) : null}
      {Array.from({length: n}).map((_, i) => {
        const ph = (i / n + t * rate + r() * 0.05) % 1;
        const rr = (30 + ph * 140) * scale * (0.7 + r() * 0.6);
        const px = x + (ph * 220 * drift + noise(ph * 3 + i, seed) * 40) * scale;
        const py = y - ph * 520 * scale;
        const o = opacity * Math.sin(ph * Math.PI) * (0.6 + r() * 0.4);
        return <circle key={i} cx={px} cy={py} r={rr} fill={color} opacity={o} />;
      })}
    </g>
  );
};

/** a distant, fictional blast on the horizon: flash, glow and a rising dust dome */
export const DistantBlast: React.FC<{t: number; at: number; x: number; y: number; scale?: number; color?: string}> = ({t, at, x, y, scale = 1, color = '#ffb25a'}) => {
  const k = t - at;
  if (k < 0 || k > 160) return null;
  const flash = Math.exp(-k / 6);
  const g = expoOut(k / 40);
  const fade = 1 - prog(k, 40, 160);
  return (
    <g>
      <defs>
        <radialGradient id={`blast${at}`}>
          <stop offset="0" stopColor="#fff6d8" stopOpacity={1} />
          <stop offset="0.3" stopColor={color} stopOpacity={0.8} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={(160 + 340 * g) * scale} ry={(90 + 160 * g) * scale} fill={`url(#blast${at})`} opacity={(0.4 + flash * 0.6) * fade} />
      <ellipse cx={x} cy={y - 30 * g * scale} rx={110 * g * scale} ry={70 * g * scale} fill="#6a4a3a" opacity={0.65 * fade} />
      <ellipse cx={x - 40 * scale} cy={y - 60 * g * scale} rx={70 * g * scale} ry={50 * g * scale} fill="#7a5a48" opacity={0.5 * fade} />
      <ellipse cx={x + 50 * scale} cy={y - 50 * g * scale} rx={60 * g * scale} ry={46 * g * scale} fill="#5a3e30" opacity={0.55 * fade} />
    </g>
  );
};

/** lower-third caption for names, dates, key concepts (the only on-screen text) */
export const Caption: React.FC<{text: string; t: number; d: number; accent?: string; align?: 'left' | 'center'; y?: number}> = ({text, t, d, accent = '#ffcf5a', align = 'left', y = 860}) => {
  const a = easeOut(prog(t, 0, 14));
  const out = 1 - prog(t, d - 12, d);
  const o = Math.min(a, out);
  const lineW = 90 * a;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: align === 'left' ? 120 : 0,
          width: align === 'left' ? undefined : W,
          top: y,
          opacity: o,
          display: 'flex',
          flexDirection: 'column',
          alignItems: align === 'left' ? 'flex-start' : 'center',
          transform: `translateY(${(1 - a) * 18}px)`,
        }}
      >
        <div style={{width: lineW, height: 4, background: accent, marginBottom: 14, boxShadow: `0 0 18px ${accent}`}} />
        <div
          style={{
            fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 800,
            fontSize: 38,
            letterSpacing: 6,
            color: '#ffffff',
            textShadow: '0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)',
            padding: '6px 18px',
            background: 'linear-gradient(90deg, rgba(5,8,14,0.72), rgba(5,8,14,0.0))',
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** small chapter label (top-left), sits over animation, never a slide */
export const ChapterTag: React.FC<{num: number; title: string; t: number; d?: number}> = ({num, title, t, d = 150}) => {
  // Shorts cut from the film carry their own title, so they render these frames with the tag hidden
  if ((getInputProps() as {hideChapterTags?: boolean}).hideChapterTags) return null;
  const a = easeOut(prog(t, 4, 22));
  const o = Math.min(a, 1 - prog(t, d - 20, d));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 110, top: 96, opacity: o, transform: `translateX(${(1 - a) * -30}px)`}}>
        <div style={{fontFamily: 'Inter, Arial, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 10, color: '#ffcf5a', textShadow: '0 2px 12px #000, 0 0 2px #000'}}>{`CHAPTER ${String(num).padStart(2, '0')}`}</div>
        <div style={{fontFamily: 'Inter, Arial, sans-serif', fontWeight: 900, fontSize: 52, letterSpacing: 2, color: '#fff', marginTop: 6, textShadow: '0 4px 22px rgba(0,0,0,0.9)'}}>{title.toUpperCase()}</div>
      </div>
    </AbsoluteFill>
  );
};

/** monitor flicker / scanline overlay for screens */
export const Scanlines: React.FC<{opacity?: number; t?: number}> = ({opacity = 0.12, t = 0}) => (
  <AbsoluteFill
    style={{
      backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0px, rgba(0,0,0,0.6) 1px, transparent 2px, transparent 4px)',
      backgroundPosition: `0 ${(t * 0.6) % 4}px`,
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** a photographic-looking soft glow blob (cheap: radial gradient div) */
export const Glow: React.FC<{x: number; y: number; r: number; color: string; opacity?: number}> = ({x, y, r, color, opacity = 0.6}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity, mixBlendMode: 'screen', pointerEvents: 'none'}} />
);

export const Logo: React.FC<{t: number}> = ({t}) => {
  const a = expoOut(prog(t, 0, 24));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', transform: `scale(${1.25 - 0.25 * a})`, opacity: a}}>
        <div style={{fontFamily: 'Inter, Arial, sans-serif', fontWeight: 900, fontSize: 120, letterSpacing: 26, color: '#fff', textShadow: '0 0 40px rgba(120,200,255,0.5)'}}>THE UNKNOWN ERA</div>
        <div style={{height: 3, width: 760 * a, background: 'linear-gradient(90deg, transparent, #ffcf5a, transparent)', margin: '26px auto 0'}} />
      </div>
    </AbsoluteFill>
  );
};


/** out-of-focus background lights (cheap bokeh) */
export const Bokeh: React.FC<{t: number; n?: number; seed?: number; colors?: string[]; opacity?: number; size?: number}> = ({t, n = 26, seed = 3, colors = ['#46e2ff', '#ffcf5a', '#ff5a4a', '#5aff9a'], opacity = 0.35, size = 60}) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = r() * W;
        const y = r() * H;
        const rr = size * (0.4 + r());
        const c = colors[Math.floor(r() * colors.length)];
        const tw = 0.6 + 0.4 * Math.sin(t * 0.03 + i);
        return <circle key={i} cx={x + noise(t * 0.005 + i, 2) * 20} cy={y} r={rr} fill={c} opacity={opacity * tw * (0.4 + r() * 0.6)} />;
      })}
    </g>
  );
};
