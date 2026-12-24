/**
 * Typography for the film: the title, chapter cards, Hindi captions for key statements, date stamps, the 1774–2026
 * timeline, the toll comparison, a name card (no likeness), the memorial of diyas and the VEERBAL LODHI end card.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, easeOut, expoOut, noise, rng} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, Dust, EMBER, flicker, Glow} from './Atmos';

const shadow = '0 2px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)';

/** big title: चिनाकुरी */
export const TitleCard: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = expoOut(clamp(t / 50));
  const out = 1 - clamp((t - (d - 30)) / 30);
  const sub = clamp((t - 40) / 30);
  const burn = 0.5 + 0.5 * Math.sin(t * 0.05);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <Glow x={W / 2} y={H / 2 - 30} r={620} color={EMBER} o={0.22 + 0.08 * burn} />
      <div
        style={{
          fontFamily: F.title,
          fontSize: 230,
          color: '#f6e7cc',
          letterSpacing: 6 * (1 - k) + 2,
          transform: `scale(${1.12 - 0.12 * k})`,
          opacity: k,
          textShadow: `0 0 40px rgba(255,120,40,${0.35 + 0.2 * burn}), 0 6px 30px rgba(0,0,0,0.9)`,
          lineHeight: 1.1,
        }}
      >
        चिनाकुरी
      </div>
      <div style={{fontFamily: F.serif, fontSize: 62, color: '#e8c48a', marginTop: 10, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)`, textShadow: shadow}}>ज़मीन के नीचे का सच</div>
      <div style={{width: 520 * sub, height: 2, background: 'linear-gradient(90deg, transparent, #ffb85c, transparent)', marginTop: 34}} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 26, letterSpacing: 10, color: 'rgba(240,225,200,0.75)', marginTop: 24, opacity: clamp((t - 70) / 30)}}>VEERBAL LODHI</div>
    </AbsoluteFill>
  );
};

/** chapter card: अध्याय N + Hindi title */
export const ChapterCard: React.FC<{t: number; d: number; n: number; title: string; en: string}> = ({t, d, n, title, en}) => {
  const a = easeOut(clamp(t / 24));
  const out = 1 - clamp((t - (d - 18)) / 18);
  const line = easeInOut(clamp((t - 6) / 30));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #15120e 0%, #030303 75%)', alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dust t={t + n * 100} n={60} seed={n * 7} o={0.4} />
      </svg>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: AMBER, opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>अध्याय {n}</div>
      <div style={{width: 380 * line, height: 2, background: 'linear-gradient(90deg, transparent, #ffb85c, transparent)', margin: '22px 0 26px'}} />
      <div style={{fontFamily: F.title, fontSize: 108, color: '#f3e6d0', opacity: clamp((t - 10) / 22), transform: `scale(${1.04 - 0.04 * a})`, textShadow: shadow, textAlign: 'center', lineHeight: 1.25}}>{title}</div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 24, letterSpacing: 6, color: 'rgba(230,215,190,0.55)', marginTop: 22, opacity: clamp((t - 22) / 20)}}>{en.toUpperCase()}</div>
    </AbsoluteFill>
  );
};

/** lower-third Hindi caption for important statements */
export const Caption: React.FC<{t: number; d: number; text: string}> = ({t, d, text}) => {
  const a = easeOut(clamp(t / 14));
  const out = 1 - clamp((t - (d - 12)) / 12);
  const o = a * out;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 118, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - a) * 14}px)`}}>
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 700,
          fontSize: 46,
          color: '#fff6e6',
          padding: '12px 30px 14px',
          background: 'linear-gradient(90deg, rgba(8,8,10,0.0), rgba(8,8,10,0.72) 12%, rgba(8,8,10,0.72) 88%, rgba(8,8,10,0))',
          borderBottom: '2px solid rgba(255,184,92,0.75)',
          textShadow: shadow,
          letterSpacing: 0.5,
          maxWidth: 1600,
          textAlign: 'center',
          lineHeight: 1.35,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** big date stamp that types in, with a small sub-line */
export const DateStamp: React.FC<{t: number; d: number; date: string; sub?: string; color?: string; y?: number}> = ({t, d, date, sub, color = '#f6e6c8', y = 0}) => {
  const chars = Array.from(date);
  const shown = Math.floor(clamp(t / 30) * chars.length + 0.999);
  const out = 1 - clamp((t - (d - 16)) / 16);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out, transform: `translateY(${y}px)`}}>
      <div style={{fontFamily: F.title, fontSize: 132, color, textShadow: `0 0 30px rgba(255,140,60,0.35), ${shadow}`, letterSpacing: 2}}>
        {chars.slice(0, shown).join('')}
        <span style={{opacity: t < 34 && Math.floor(t / 6) % 2 === 0 ? 1 : 0, color: AMBER}}>|</span>
      </div>
      {sub ? <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: '#e2c08a', marginTop: 6, opacity: clamp((t - 30) / 16), textShadow: shadow}}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

export type TLItem = {year: string; label: string; at: number; hot?: boolean};

/** horizontal timeline; items appear at their frame offset `at` and the camera slides to follow */
export const Timeline: React.FC<{t: number; items: TLItem[]; span?: number}> = ({t, items, span = 340}) => {
  const lastShown = items.reduce((acc, it, i) => (t >= it.at ? i : acc), 0);
  const camX = lastShown * span;
  const k = items.map((it) => easeOut(clamp((t - it.at) / 20)));
  // smooth camera: interpolate between items
  let cam = 0;
  for (let i = 0; i < items.length; i++) cam += span * clamp((t - items[i].at) / 30) * (i > 0 ? 1 : 0);
  void camX;
  const x0 = W / 2 - cam;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={x0 - 400} y1={560} x2={x0 + span * (items.length - 1) + 400} y2={560} stroke="rgba(255,220,170,0.35)" strokeWidth={3} />
        <line x1={x0} y1={560} x2={x0 + span * Math.max(0, cam / span)} y2={560} stroke={AMBER} strokeWidth={4} />
        {items.map((it, i) => (
          <g key={i} opacity={0.25 + 0.75 * k[i]}>
            <circle cx={x0 + i * span} cy={560} r={10 + 6 * k[i]} fill={it.hot ? EMBER : AMBER} />
            <circle cx={x0 + i * span} cy={560} r={24 * k[i]} fill="none" stroke={it.hot ? EMBER : AMBER} strokeWidth={2} opacity={0.6} />
          </g>
        ))}
      </svg>
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: x0 + i * span - 160, width: 320, top: i % 2 === 0 ? 380 : 600, textAlign: 'center', opacity: k[i], transform: `translateY(${(1 - k[i]) * (i % 2 === 0 ? 12 : -12)}px)`}}>
          <div style={{fontFamily: F.title, fontSize: 76, color: it.hot ? '#ffb08a' : '#f6e6c8', textShadow: shadow}}>{it.year}</div>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: '#e2c08a', textShadow: shadow, lineHeight: 1.25}}>{it.label}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** compare different reported tolls; `hi` index is the official figure */
export const TollCompare: React.FC<{t: number; values: string[]; hi: number; note?: string; extra?: string; extraAt?: number}> = ({t, values, hi, note, extra, extraAt = 9999}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', gap: 46}}>
      {values.map((v, i) => {
        const k = easeOut(clamp((t - i * 14) / 18));
        const isHi = i === hi;
        return (
          <div
            key={v}
            style={{
              width: 250,
              padding: '26px 0 22px',
              textAlign: 'center',
              border: `2px solid ${isHi ? AMBER : 'rgba(240,220,190,0.3)'}`,
              background: isHi ? 'rgba(255,184,92,0.12)' : 'rgba(10,10,12,0.55)',
              opacity: k,
              transform: `translateY(${(1 - k) * 30}px)`,
            }}
          >
            <div style={{fontFamily: F.title, fontSize: 120, color: isHi ? '#ffd9a0' : '#e8dccb', lineHeight: 1}}>{v}</div>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, color: isHi ? AMBER : 'rgba(230,215,190,0.6)', marginTop: 10}}>{isHi ? 'आधिकारिक' : 'अन्य स्रोत'}</div>
          </div>
        );
      })}
    </div>
    {note ? <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: 'rgba(240,225,200,0.8)', marginTop: 44, opacity: clamp((t - 50) / 20), textShadow: shadow}}>{note}</div> : null}
    {extra ? (
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: '#ffd9a0', marginTop: 26, padding: '10px 26px', border: '2px dashed rgba(255,184,92,0.6)', opacity: clamp((t - extraAt) / 18), textShadow: shadow}}>{extra}</div>
    ) : null}
  </AbsoluteFill>
);

/** name card for a historical person: an empty oval frame (no likeness) + name and role */
export const NameCard: React.FC<{t: number; name: string; role: string; year?: string}> = ({t, name, role, year}) => {
  const k = easeOut(clamp(t / 24));
  return (
    <div style={{position: 'absolute', left: 150, top: 300, display: 'flex', alignItems: 'center', gap: 46, opacity: k, transform: `translateX(${(1 - k) * -30}px)`}}>
      <svg width={260} height={330}>
        <defs>
          <radialGradient id="nc-bg">
            <stop offset="0" stopColor="#3a2c1c" />
            <stop offset="1" stopColor="#0e0a07" />
          </radialGradient>
        </defs>
        <ellipse cx={130} cy={165} rx={118} ry={152} fill="url(#nc-bg)" stroke="#b08a52" strokeWidth={5} />
        <ellipse cx={130} cy={165} rx={104} ry={138} fill="none" stroke="#6a5030" strokeWidth={2} />
        {/* plain silhouette, deliberately featureless */}
        <path d="M130,92 c-28,0 -44,22 -44,48 c0,26 16,46 44,46 c28,0 44,-20 44,-46 c0,-26 -16,-48 -44,-48 z M58,300 c6,-58 36,-90 72,-90 c36,0 66,32 72,90 z" fill="#0a0806" opacity={0.9} />
      </svg>
      <div>
        {year ? <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: AMBER, letterSpacing: 4}}>{year}</div> : null}
        <div style={{fontFamily: F.title, fontSize: 96, color: '#f6e6c8', textShadow: shadow, lineHeight: 1.15}}>{name}</div>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, color: '#e2c08a', marginTop: 8, opacity: clamp((t - 16) / 18), textShadow: shadow}}>{role}</div>
      </div>
    </div>
  );
};

/** memorial: rows of diyas lighting one after another; count = number of flames */
export const Memorial: React.FC<{t: number; count: number; rate?: number; text?: string; sub?: string; cold?: number}> = ({t, count, rate = 2.4, text, sub, cold = 0}) => {
  const r = rng(176);
  const cols = 22;
  const rows = Math.ceil(count / cols);
  const lit = Math.floor(t * rate);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, #1a120a 0%, #030303 75%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="diya-g">
            <stop offset="0" stopColor="#ffd890" stopOpacity={0.85} />
            <stop offset="1" stopColor="#ff8a30" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({length: count}).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const depth = row / Math.max(1, rows - 1); // 0 = back row
          const s = 0.55 + depth * 0.65;
          const x = W / 2 + (col - (cols - 1) / 2) * (62 + depth * 34) + (row % 2) * 14;
          const y = 470 + depth * 470;
          const on = i < lit;
          const fl = flicker(t + i * 13, i, 0.18);
          const jitter = noise(t * 0.08 + i, i) * 2;
          void r;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              {on ? <circle cx={0} cy={-26} r={48} fill="url(#diya-g)" opacity={0.55 * fl} /> : null}
              <path d="M-22,-6 Q0,14 22,-6 L16,-12 L-16,-12 Z" fill={on ? '#7a4a22' : '#2a1c12'} />
              {on ? <path d={`M0,-12 Q${-6 + jitter},-26 ${jitter * 0.5},${-40 - fl * 6} Q${6 + jitter},-26 0,-12 Z`} fill="#ffe2a0" opacity={0.95} /> : null}
            </g>
          );
        })}
      </svg>
      {cold > 0 ? <AbsoluteFill style={{background: `rgba(40,60,90,${0.25 * cold})`, mixBlendMode: 'multiply'}} /> : null}
      {text ? (
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: F.title, fontSize: 82, color: '#f6e6c8', textShadow: shadow, opacity: clamp((t - 20) / 30)}}>{text}</div>
      ) : null}
      {sub ? (
        <div style={{position: 'absolute', top: 268, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 36, color: '#e2c08a', textShadow: shadow, opacity: clamp((t - 50) / 30)}}>{sub}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/** channel end card */
export const EndCard: React.FC<{t: number}> = ({t}) => {
  const k = expoOut(clamp(t / 40));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #16110b 0%, #020202 72%)', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dust t={t} n={70} seed={99} o={0.5} />
      </svg>
      <Glow x={W / 2} y={H / 2 - 20} r={520} color={AMBER} o={0.18} />
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 132, letterSpacing: 14 * (1 - k) + 6, color: '#f6e6c8', opacity: k, textShadow: '0 0 40px rgba(255,170,80,0.35)'}}>VEERBAL LODHI</div>
      <div style={{width: 640 * k, height: 2, background: 'linear-gradient(90deg, transparent, #ffb85c, transparent)', margin: '26px 0'}} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: '#e2c08a', opacity: clamp((t - 30) / 20)}}>सच्ची कहानियाँ · भूला हुआ इतिहास</div>
    </AbsoluteFill>
  );
};

/** a short line of large centred text (for quiet beats like "एक ही नाम। एक ही ज़मीन।") */
export const Statement: React.FC<{t: number; d: number; lines: string[]; size?: number; color?: string; stagger?: number}> = ({t, d, lines, size = 84, color = '#f6e6c8', stagger = 26}) => {
  const out = 1 - clamp((t - (d - 14)) / 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out}}>
      {lines.map((l, i) => {
        const k = easeOut(clamp((t - i * stagger) / 18));
        return (
          <div key={i} style={{fontFamily: F.title, fontSize: size, color, opacity: k, transform: `translateY(${(1 - k) * 14}px)`, textShadow: shadow, lineHeight: 1.35}}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
