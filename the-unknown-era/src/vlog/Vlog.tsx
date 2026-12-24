/**
 * "Gwalior To Panipat for Thrift Market": a travel vlog cut from the creator's own iPhone clips.
 * Everything is driven by edl.json (written by vlog-panipat/work/build_edl.py):
 * shots play normalised 1080p30 proxies from public/vlog, texts are stickers, location pills,
 * chapter cards, the opening title and the end card. Audio is mixed separately in Python from the
 * same EDL and muxed after render, so every video here is muted.
 */
import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {anton, montserrat} from '../lib/fonts';
import edl from './edl.json';

type Shot = {from: number; dur: number; src: string; in: number; speed?: number; tr?: string; kb?: string; punch?: number[]; blur?: boolean};
type Txt = {from: number; dur: number; kind: string; text: string; sub?: string; color?: string; pos?: string; emoji?: string};
type EDL = {fps: number; total: number; shots: Shot[]; texts: Txt[]};
const E = edl as EDL;

const YELLOW = '#ffd21f';
const RED = '#ff3040';
const INK = '#0b0b0f';
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const u = clamp01(f / Math.max(1, s.dur));
  // gentle ken-burns so nothing ever sits dead still
  let z = s.kb === 'out' ? 1.08 - 0.06 * u : s.kb === 'none' ? 1 : 1.0 + 0.06 * u;
  for (const p of s.punch ?? []) {
    const k = f - p;
    if (k >= 0) z *= 1 + 0.12 * interpolate(k, [0, 4, 30, 40], [0, 1, 1, 0.35], {extrapolateRight: 'clamp', easing: ease});
  }
  let tx = 0;
  let blur = 0;
  if (s.tr === 'zoom') z *= interpolate(f, [0, 9], [1.35, 1], {extrapolateRight: 'clamp', easing: ease});
  if (s.tr === 'whip') {
    tx = interpolate(f, [0, 7], [520, 0], {extrapolateRight: 'clamp', easing: ease});
    blur = interpolate(f, [0, 7], [28, 0], {extrapolateRight: 'clamp'});
  }
  if (s.tr === 'whipL') {
    tx = interpolate(f, [0, 7], [-520, 0], {extrapolateRight: 'clamp', easing: ease});
    blur = interpolate(f, [0, 7], [28, 0], {extrapolateRight: 'clamp'});
  }
  if (s.blur) blur = Math.max(blur, 18);
  const flash = s.tr === 'flash' ? interpolate(f, [0, 7], [0.95, 0], {extrapolateRight: 'clamp'}) : 0;
  const dip = s.tr === 'dip' ? interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translateX(${tx}px) scale(${z})`, filter: blur ? `blur(${blur}px)${s.blur ? ' brightness(0.6)' : ''}` : undefined}}>
        <OffthreadVideo src={staticFile(`vlog/${s.src}.mp4`)} startFrom={Math.round(s.in * E.fps)} playbackRate={s.speed ?? 1} muted style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
      {dip > 0 && <AbsoluteFill style={{background: '#000', opacity: dip}} />}
    </AbsoluteFill>
  );
};

const pop = (f: number, fps: number, delay = 0) => spring({frame: f - delay, fps, config: {damping: 11, stiffness: 170, mass: 0.7}});

/** a tilted yellow sticker with a punchy line, for funny or key moments */
const Sticker: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = pop(f, fps);
  const out = interpolate(f, [t.dur - 8, t.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pos = t.pos ?? 'tr';
  const style: React.CSSProperties = {position: 'absolute', ...(pos.includes('t') ? {top: 90} : {bottom: 120}), ...(pos.includes('l') ? {left: 90} : pos.includes('c') ? {left: 0, right: 0, display: 'flex', justifyContent: 'center'} : {right: 90})};
  const bg = t.color ?? YELLOW;
  return (
    <div style={style}>
      <div
        style={{
          transform: `scale(${k * out}) rotate(${pos.includes('l') ? -3 : 3}deg)`,
          background: bg,
          color: bg === YELLOW || bg === '#ffffff' ? INK : '#fff',
          fontFamily: montserrat,
          fontWeight: 900,
          fontSize: 62,
          padding: '18px 34px',
          borderRadius: 22,
          border: `6px solid ${INK}`,
          boxShadow: `10px 10px 0 ${INK}`,
          whiteSpace: 'nowrap',
          letterSpacing: 0.5,
        }}
      >
        {t.text}
        {t.emoji ? <span style={{fontFamily: 'Noto Color Emoji', marginLeft: 16}}>{t.emoji}</span> : null}
      </div>
    </div>
  );
};

/** location / time pill, bottom-left */
const Pill: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const out = interpolate(f, [t.dur - 10, t.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, bottom: 80, transform: `translateX(${(1 - k) * -80}px)`, opacity: k * out, display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{width: 64, height: 64, borderRadius: 32, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,0.45)'}}>
        <svg width={34} height={40} viewBox="0 0 24 28">
          <path d="M12 0C6.5 0 2 4.4 2 9.9 2 17.3 12 28 12 28s10-10.7 10-18.1C22 4.4 17.5 0 12 0z" fill="#fff" />
          <circle cx={12} cy={10} r={4} fill={RED} />
        </svg>
      </div>
      <div style={{background: 'rgba(255,255,255,0.96)', borderRadius: 16, padding: '12px 26px', boxShadow: '0 6px 20px rgba(0,0,0,0.45)'}}>
        <div style={{fontFamily: montserrat, fontWeight: 900, fontSize: 40, color: INK, letterSpacing: 1}}>{t.text}</div>
        {t.sub ? <div style={{fontFamily: montserrat, fontWeight: 700, fontSize: 24, color: '#555', marginTop: 2, letterSpacing: 2}}>{t.sub}</div> : null}
      </div>
    </div>
  );
};

/** chapter card: a coloured band sweeps in with a big condensed title */
const Chapter: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const out = interpolate(f, [t.dur - 10, t.dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const bg = t.color ?? YELLOW;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <div style={{position: 'absolute', left: 0, top: 380, height: 320, width: 1920 * k, background: bg, transform: `translateX(${out * 1920}px) skewY(-3deg)`, boxShadow: `0 14px 0 ${INK}`}} />
      <div style={{position: 'absolute', left: 120, top: 410, transform: `translateX(${(1 - k) * -300 + out * 1920}px) skewY(-3deg)`}}>
        <div style={{fontFamily: montserrat, fontWeight: 900, fontSize: 40, letterSpacing: 10, color: INK}}>{t.sub}</div>
        <div style={{fontFamily: anton, fontSize: 170, lineHeight: 1.05, color: INK, letterSpacing: 2}}>
          {t.text}
          {t.emoji ? <span style={{fontFamily: 'Noto Color Emoji', fontSize: 120, marginLeft: 26}}>{t.emoji}</span> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** big centred caption for a peak moment ("PANIPAT AA GAYA!") */
const Big: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = pop(f, fps);
  const out = interpolate(f, [t.dur - 8, t.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110}}>
      <div
        style={{
          transform: `scale(${(0.6 + 0.4 * k) * out})`,
          opacity: out,
          fontFamily: anton,
          fontSize: 150,
          color: t.color ?? YELLOW,
          WebkitTextStroke: `10px ${INK}`,
          paintOrder: 'stroke fill',
          textShadow: `0 10px 0 ${INK}`,
          letterSpacing: 3,
          whiteSpace: 'nowrap',
        }}
      >
        {t.text}
        {t.emoji ? <span style={{fontFamily: 'Noto Color Emoji', fontSize: 120, marginLeft: 20, WebkitTextStroke: 0}}>{t.emoji}</span> : null}
      </div>
    </AbsoluteFill>
  );
};

/** opening title: route Gwalior -> Panipat with a train running along it */
const Title: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = pop(f, fps, 2);
  const b = pop(f, fps, 10);
  const c = pop(f, fps, 20);
  const r = interpolate(f, [16, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const out = interpolate(f, [t.dur - 10, t.dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x0 = 470;
  const x1 = 1450;
  const y = 800;
  const tx = x0 + (x1 - x0) * r;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.15), rgba(0,0,0,0.65))'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
        <div style={{display: 'flex', gap: 30, alignItems: 'center', transform: `scale(${a})`}}>
          <span style={{fontFamily: anton, fontSize: 190, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`, letterSpacing: 4}}>GWALIOR</span>
          <span style={{fontFamily: anton, fontSize: 150, color: YELLOW, WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${INK}`}}>TO</span>
          <span style={{fontFamily: anton, fontSize: 190, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`, letterSpacing: 4}}>PANIPAT</span>
        </div>
        <div style={{marginTop: 16, transform: `scale(${b}) rotate(-2deg)`, background: RED, border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, borderRadius: 20, padding: '10px 40px'}}>
          <span style={{fontFamily: montserrat, fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: 3}}>for THRIFT MARKET</span>
          <span style={{fontFamily: 'Noto Color Emoji', fontSize: 62, marginLeft: 18}}>🛍️</span>
        </div>
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: c}}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" opacity={0.85} />
        <line x1={x0} y1={y} x2={tx} y2={y} stroke={YELLOW} strokeWidth={12} strokeLinecap="round" />
        {[x0, x1].map((x, i) => (
          <g key={i} transform={`translate(${x} ${y - 70})`}>
            <path d="M0 -44C-24 -44 -42 -26 -42 -3 -42 28 0 70 0 70S42 28 42 -3C42 -26 24 -44 0 -44z" fill={i ? RED : '#3a8bff'} stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={-4} r={15} fill="#fff" />
            <text x={0} y={140} textAnchor="middle" fontFamily={montserrat} fontWeight={900} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" letterSpacing={3}>
              {i ? 'PANIPAT' : 'GWALIOR'}
            </text>
          </g>
        ))}
        <g transform={`translate(${tx} ${y})`}>
          <rect x={-58} y={-42} width={116} height={64} rx={16} fill={YELLOW} stroke={INK} strokeWidth={6} />
          <rect x={-42} y={-30} width={30} height={22} rx={4} fill="#9fe3ff" stroke={INK} strokeWidth={3} />
          <rect x={-6} y={-30} width={30} height={22} rx={4} fill="#9fe3ff" stroke={INK} strokeWidth={3} />
          <rect x={30} y={-30} width={18} height={22} rx={4} fill="#9fe3ff" stroke={INK} strokeWidth={3} />
          <circle cx={-32} cy={26} r={10} fill={INK} />
          <circle cx={32} cy={26} r={10} fill={INK} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** end card with a subscribe button press */
const EndCard: React.FC<{t: Txt}> = ({t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = pop(f, fps, 0);
  const b = pop(f, fps, 12);
  const press = f > 40 && f < 50 ? 0.92 : 1;
  const subbed = f >= 46;
  const cur = interpolate(f, [18, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)'}}>
      <div style={{transform: `scale(${a})`, fontFamily: anton, fontSize: 150, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`, letterSpacing: 3}}>{t.text}</div>
      <div style={{marginTop: 30, transform: `scale(${b * press})`, background: subbed ? '#3a3a3a' : RED, borderRadius: 18, padding: '22px 60px', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 20}}>
        <span style={{fontFamily: montserrat, fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: 3}}>{subbed ? 'SUBSCRIBED' : 'SUBSCRIBE'}</span>
        <span style={{fontFamily: 'Noto Color Emoji', fontSize: 56}}>🔔</span>
      </div>
      <div style={{marginTop: 34, opacity: b, fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: '#fff', letterSpacing: 4, textShadow: '0 4px 14px rgba(0,0,0,0.8)'}}>{t.sub}</div>
      <svg width={80} height={80} viewBox="0 0 24 24" style={{position: 'absolute', left: 1240 - 200 * (1 - cur), top: 640 + 160 * (1 - cur), opacity: cur > 0 ? 1 : 0}}>
        <path d="M5 2l14 9-6 1.5 3.5 7-3 1.5-3.5-7L5 18z" fill="#fff" stroke={INK} strokeWidth={1.6} />
      </svg>
    </AbsoluteFill>
  );
};

const TextView: React.FC<{t: Txt}> = ({t}) => {
  switch (t.kind) {
    case 'sticker':
      return <Sticker t={t} />;
    case 'pill':
      return <Pill t={t} />;
    case 'chapter':
      return <Chapter t={t} />;
    case 'big':
      return <Big t={t} />;
    case 'title':
      return <Title t={t} />;
    case 'end':
      return <EndCard t={t} />;
    default:
      return null;
  }
};

export const Vlog: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {E.shots.map((s, i) => (
      <Sequence key={`s${i}`} from={s.from} durationInFrames={s.dur} premountFor={30}>
        <ShotView s={s} />
      </Sequence>
    ))}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
    {E.texts.map((t, i) => (
      <Sequence key={`t${i}`} from={t.from} durationInFrames={t.dur}>
        <TextView t={t} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const VLOG_TOTAL = E.total;
