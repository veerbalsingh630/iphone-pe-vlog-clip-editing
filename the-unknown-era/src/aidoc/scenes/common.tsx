/** Shared shot pieces for the AI-supremacy film. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pose} from '../../stickdoc/rig';
import {Outfit} from '../../stickdoc/Stickman';
import {Bokeh, Grain, Rays, Vignette} from '../../ww3doc/components/FX';
import {INK} from '../../ww3doc/components/Props';
import {Stars} from '../../ww3doc/components/Globe';
import {clamp, easeOut, mixColor, prog} from '../../ww3doc/lib/math';
import {Person} from '../cast';
import {FONT} from '../components/Kit';

export const Finishing: React.FC<{t: number}> = ({t}) => (
  <>
    <Vignette amount={0.5} />
    <Grain t={t} opacity={0.06} />
  </>
);

/** a dark stage with a hard top-light cone falling on a spot (k = 0..1 light on) */
export const SpotCone: React.FC<{x: number; y: number; k: number; color?: string; w?: number; top?: number}> = ({x, y, k, color = '#ffffff', w = 260, top = -200}) => {
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <path d={`M ${x - 60} ${top} L ${x + 60} ${top} L ${x + w} ${y} L ${x - w} ${y} Z`} fill={color} opacity={0.12} />
      <ellipse cx={x} cy={y} rx={w * 1.05} ry={w * 0.2} fill={color} opacity={0.22} />
    </g>
  );
};

/** medium close-up portrait background: blurred light bokeh in an accent colour */
export const PortraitBG: React.FC<{t: number; color: string; base: string; rays?: boolean}> = ({t, color, base, rays}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 70% 40%, ${mixColor(base, color, 0.35)} 0%, ${base} 60%, #020305 100%)`}}>
    <Bokeh t={t} n={22} colors={[color, '#ffffff', color]} opacity={0.3} size={90} />
    {rays ? (
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Rays t={t} x={1500} y={-100} color={color} opacity={0.18} n={8} spread={60} angle={200} len={1600} />
      </svg>
    ) : null}
  </AbsoluteFill>
);

/** a character standing on a glowing round pedestal */
export const Pedestal: React.FC<{x: number; y: number; r: number; color: string; t: number}> = ({x, y, r, color, t}) => (
  <g>
    <ellipse cx={x} cy={y + 30} rx={r} ry={r * 0.24} fill="#0c0f14" stroke={INK} strokeWidth={5} />
    <rect x={x - r} y={y} width={r * 2} height={30} fill="#0c0f14" />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.24} fill="#1a2028" stroke={color} strokeWidth={5} strokeOpacity={0.7 + 0.3 * Math.sin(t * 0.1)} />
    <ellipse cx={x} cy={y} rx={r * 1.6} ry={r * 0.5} fill={color} opacity={0.08} />
  </g>
);

/** night sky with stars, for space and launch shots */
export const NightSky: React.FC<{t: number; glow?: string}> = ({t, glow = '#1a2a5a'}) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1700} fill="#02040a" />
    <ellipse cx={960} cy={1100} rx={1600} ry={600} fill={glow} opacity={0.5} />
    <Stars t={t} n={260} />
  </g>
);

/** a person with a soft rim light in the accent colour */
export const Lead: React.FC<{id: string; pose: Pose; outfit: Outfit; x: number; y: number; s: number; t: number; rim?: string; facing?: 1 | -1; tint?: string; amount?: number; heldR?: Parameters<typeof Person>[0]['heldR']; heldL?: Parameters<typeof Person>[0]['heldL']; shadow?: number; opacity?: number}> = ({
  id,
  pose,
  outfit,
  x,
  y,
  s,
  t,
  rim,
  facing = 1,
  tint = '#0a0e16',
  amount = 0.1,
  heldR,
  heldL,
  shadow = 0.3,
  opacity,
}) => <Person id={id} pose={pose} outfit={outfit} x={x} y={y} s={s} t={t} facing={facing} light={{tint, amount, rim, rimAmount: rim ? 0.8 : 0, side: 1}} heldR={heldR} heldL={heldL} shadow={shadow} opacity={opacity} />;

/** a big title line that assembles letter by letter */
export const BigTitle: React.FC<{t: number; lines: [string, string][]; y?: number; size?: number; at?: number}> = ({t, lines, y = 470, size = 112, at = 0}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: y}}>
    {lines.map(([text, color], li) => (
      <div key={li} style={{display: 'flex', gap: 0, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 4, color, textShadow: '0 8px 40px rgba(0,0,0,0.9)', lineHeight: 1.05}}>
        {text.split('').map((ch, i) => {
          const k = easeOut(prog(t, at + li * 10 + i * 1.1, at + li * 10 + i * 1.1 + 10));
          return (
            <span key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 40}px)`, display: 'inline-block', whiteSpace: 'pre'}}>
              {ch}
            </span>
          );
        })}
      </div>
    ))}
  </AbsoluteFill>
);

/** k between two frames within a shot, eased */
export const kk = (t: number, a: number, b: number) => easeOut(prog(t, a, b));
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
