/** Shared imports and small helpers for the degree film's chapters. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove, handheld} from '../../ww3doc/components/Camera';
import {Lead} from '../../aidoc/scenes/common';

export {Stage, SvgLayer, camMove, handheld};
export {Lead};
export {kk, lin, BigTitle, SpotCone, Pedestal, NightSky, PortraitBG} from '../../aidoc/scenes/common';
export {INK} from '../../ww3doc/components/Props';
export {clamp, easeInOut, easeOut, easeIn, backOut, expoOut, mixColor, noise, prog, lerp} from '../../ww3doc/lib/math';
export {Flash, Glow, Motes, Rays, Bokeh, Smoke, Grade, Vignette, Scanlines} from '../../ww3doc/components/FX';
export {BLUE, Counter, FONT, GOLD, NV, NameTag, Pill, RED, Doc, StockChart, CalendarFlip, MoneyFlow, Ticker} from '../../aidoc/components/Kit';
export * from '../cast';
export * from '../components/Edu';
export {fAt, fEnd, sent} from '../lib/time';

/** full-bleed background rect in world space */
export const Fill: React.FC<{c: string; o?: number}> = ({c, o = 1}) => <rect x={-600} y={-400} width={3120} height={1900} fill={c} opacity={o} />;

/** floor band from y down */
export const Floor: React.FC<{y: number; c: string; line?: string}> = ({y, c, line}) => (
  <g>
    <rect x={-600} y={y} width={3120} height={1400} fill={c} />
    {line ? <rect x={-600} y={y - 4} width={3120} height={8} fill={line} /> : null}
  </g>
);

/** a camera that pushes in (or pulls out) across the whole shot, with optional handheld drift */
export const push = (t: number, d: number, a: {z?: number; x?: number; y?: number; r?: number}, b: {z?: number; x?: number; y?: number; r?: number}, hand = 0, seed = 1) => {
  const c = camMove(Math.min(1, Math.max(0, t / Math.max(1, d))), a, b);
  return hand ? handheld(c, t, hand, 0, seed) : c;
};

/** a slow push for shots that are mostly a card or a chart, so nothing ever sits still */
export const Push: React.FC<{t: number; d: number; z?: number; children: React.ReactNode}> = ({t, d, z = 0.07, children}) => {
  const u = Math.min(1, Math.max(0, t / d));
  const e = u * u * (3 - 2 * u);
  return <AbsoluteFill style={{transform: `scale(${1 + z * e}) translateY(${-10 * e}px)`}}>{children}</AbsoluteFill>;
};

/** an overlay svg in screen space (not moved by the camera) */
export const Screen: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

/** a big clean label card (two lines) used for numbers and key words */
export const KeyCard: React.FC<{t: number; at?: number; x?: number; y?: number; top: string; big: string; color?: string; size?: number}> = ({t, at = 0, x = 960, y = 540, top, big, color = '#ffcf5a', size = 150}) => {
  const k = Math.min(1, Math.max(0, (t - at) / 10));
  if (k <= 0) return null;
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <g transform={`translate(${x} ${y})`} opacity={e}>
      <text x={0} y={-size * 0.62} textAnchor="middle" fontFamily='Inter, "Helvetica Neue", Arial, sans-serif' fontWeight={800} fontSize={size * 0.24} letterSpacing={8} fill="#e8ecf2">
        {top}
      </text>
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily='Inter, "Helvetica Neue", Arial, sans-serif' fontWeight={900} fontSize={size} letterSpacing={2} fill={color} style={{filter: `drop-shadow(0 0 24px ${color}66)`}} transform={`scale(${0.92 + 0.08 * e})`}>
        {big}
      </text>
    </g>
  );
};

/**
 * A quote card for a verified, dated quote (read by the narrator; the source sits in the caption).
 * Lines reveal one by one from `at`; `hl` marks words to tint in the accent color.
 */
export const QuoteCard: React.FC<{t: number; d: number; lines: string[]; who: string; at?: number; gap?: number; accent?: string; hl?: string[]; portrait?: React.ReactNode}> = ({t, d, lines, who, at = 4, gap = 14, accent = '#ff8a3a', hl = [], portrait}) => {
  const u = Math.min(1, Math.max(0, t / Math.max(1, d)));
  const size = lines.length > 3 ? 70 : 86;
  const x0 = portrait ? 700 : 260;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 40%, #18233e 0%, #0a0f1c 70%, #05070c 100%)'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 24}).map((_, i) => (
          <line key={i} x1={i * 90 - 200 + u * 60} y1={0} x2={i * 90 - 600 + u * 60} y2={1080} stroke="#ffffff" strokeOpacity={0.025} strokeWidth={2} />
        ))}
        <g transform={`scale(${1 + u * 0.05}) translate(${-u * 30} ${-u * 10})`}>
          {portrait ? <g>{portrait}</g> : null}
          <text x={x0 - 40} y={330} fontFamily="Georgia, serif" fontWeight={700} fontSize={260} fill={accent} opacity={Math.min(1, t / 8)}>
            “
          </text>
          {lines.map((l, i) => {
            const k = Math.min(1, Math.max(0, (t - at - i * gap) / 10));
            const e = 1 - Math.pow(1 - k, 3);
            const words = l.split(' ');
            return (
              <text key={i} x={x0 + (1 - e) * 30} y={360 + i * size * 1.22} fontFamily='Inter, "Helvetica Neue", Arial, sans-serif' fontWeight={900} fontSize={size} fill="#ffffff" opacity={e} letterSpacing={1}>
                {words.map((w, j) => (
                  <tspan key={j} fill={hl.includes(w.replace(/[^A-Za-z']/g, '').toUpperCase()) ? accent : '#ffffff'}>
                    {w + (j < words.length - 1 ? ' ' : '')}
                  </tspan>
                ))}
              </text>
            );
          })}
          <rect x={x0} y={420 + lines.length * size * 1.22} width={80} height={6} fill={accent} opacity={Math.min(1, Math.max(0, (t - at - lines.length * gap) / 10))} />
          <text x={x0 + 100} y={428 + lines.length * size * 1.22} fontFamily='Inter, "Helvetica Neue", Arial, sans-serif' fontWeight={800} fontSize={30} letterSpacing={6} fill="#c8d0e0" opacity={Math.min(1, Math.max(0, (t - at - lines.length * gap) / 10))}>
            {who}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
