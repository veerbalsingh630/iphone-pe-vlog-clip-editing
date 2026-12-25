/**
 * Smaller set pieces: ignition close-ups (spark, hot surface, open flame), a lone cap lamp on the floor,
 * the year counter that rolls back through time, a 1958 | 2026 split screen, early bell-pit mining (1774),
 * a miners' village and hearth, an ownership diagram, a checklist overlay and a small chapter tag.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, easeOut, lerp, noise, rng} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, COLD, Dust, EMBER, flicker, Glow} from './Atmos';
import {Child, Miner, Woman} from './Figures';
import {Pithead, SkyBG, Sky} from './Surface';

const shadow = '0 2px 18px rgba(0,0,0,0.85)';

/** close-up of a pick striking rock, throwing sparks; strikes repeat every `period` frames */
export const SparkClose: React.FC<{t: number; period?: number; first?: number; cold?: boolean}> = ({t, period = 46, first = 18, cold = false}) => {
  const tt = t - first;
  const ph = tt < 0 ? -1 : (tt % period) / period;
  const swing = tt < 0 ? clamp(1 + tt / first) : ph < 0.25 ? 1 - easeOut(ph / 0.25) : ph < 0.4 ? 0 : clamp((ph - 0.4) / 0.6);
  const hitAge = tt < 0 ? 999 : tt % period;
  const r = rng(Math.floor(Math.max(0, tt) / period) + 3);
  const sparks = Array.from({length: 34}).map(() => [r() * Math.PI - Math.PI * 0.95, 4 + r() * 16, r()]);
  const hx = 980;
  const hy = 620;
  return (
    <AbsoluteFill style={{background: '#030303', overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* rock face */}
        <path d={`M0,${H} L0,560 Q400,520 700,600 Q900,640 1200,580 Q1500,520 ${W},600 L${W},${H} Z`} fill="#0e0c0b" />
        {Array.from({length: 30}).map((_, i) => (
          <path key={i} d={`M${i * 70},${640 + (i % 4) * 60} l${40 + (i % 3) * 20},${-10 + (i % 5) * 6}`} stroke="#211c18" strokeWidth={3} />
        ))}
        {/* pick head swinging into the rock */}
        <g transform={`rotate(${-70 * swing} ${hx + 380} ${hy - 360})`}>
          <line x1={hx + 380} y1={hy - 360} x2={hx + 30} y2={hy - 20} stroke="#2a1e14" strokeWidth={26} strokeLinecap="round" />
          <path d={`M${hx - 30},${hy - 90} Q${hx + 60},${hy - 40} ${hx + 20},${hy + 10} L${hx},${hy} Q${hx + 30},${hy - 40} ${hx - 50},${hy - 70} Z`} fill="#3a3a3c" />
          <path d={`M${hx + 40},${hy - 50} Q${hx + 140},${hy - 120} ${hx + 220},${hy - 110} L${hx + 210},${hy - 96} Q${hx + 140},${hy - 98} ${hx + 50},${hy - 34} Z`} fill="#2e2e30" />
        </g>
        {/* sparks at the moment of contact */}
        {hitAge < 22
          ? sparks.map(([a, v, k], i) => {
              const age = hitAge;
              const x = hx + Math.cos(a) * v * age * 2.2;
              const y = hy + Math.sin(a) * v * age * 2.2 + 0.5 * age * age * 0.9;
              const len = 10 + v * 1.2;
              return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * len} y2={y - Math.sin(a) * len + age * 0.8} stroke={k > 0.5 ? '#fff2c0' : '#ffb040'} strokeWidth={2.4} opacity={1 - age / 22} strokeLinecap="round" />;
            })
          : null}
      </svg>
      <Glow x={hx} y={hy} r={300} color={cold ? COLD : '#ffb040'} o={hitAge < 10 ? 0.7 * (1 - hitAge / 10) : 0.05} />
      <Glow x={1500} y={200} r={600} color={AMBER} o={0.12 * flicker(t, 3)} />
    </AbsoluteFill>
  );
};

/** hot metal surface glowing / an open flame */
export const HotSurface: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#040303'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="hs-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a0e04" />
          <stop offset="0.5" stopColor={`rgb(${200 + 40 * Math.sin(t * 0.08)},70,20)`} />
          <stop offset="1" stopColor="#3a0e04" />
        </linearGradient>
      </defs>
      <rect x={300} y={500} width={1320} height={200} rx={20} fill="url(#hs-g)" />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={340 + i * 108} y={520} width={18} height={160} fill="#1a0602" opacity={0.6} />
      ))}
      {Array.from({length: 16}).map((_, i) => {
        const k = ((t * 0.02 + i * 0.13) % 1);
        return <path key={`h${i}`} d={`M${360 + i * 80},${480 - k * 300} q20,-30 0,-60 q-20,-30 0,-60`} stroke="#ffb070" strokeWidth={2} fill="none" opacity={0.25 * (1 - k)} />;
      })}
    </svg>
    <Glow x={W / 2} y={600} r={700} color={EMBER} o={0.35} />
  </AbsoluteFill>
);

export const OpenFlame: React.FC<{t: number}> = ({t}) => {
  const f = flicker(t, 5, 0.2);
  return (
    <AbsoluteFill style={{background: '#030202'}}>
      <Glow x={W / 2} y={520} r={600 * f} color="#ffb040" o={0.45} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={W / 2 - 70} y={620} width={140} height={200} rx={20} fill="#2a1e12" />
        <rect x={W / 2 - 90} y={600} width={180} height={30} fill="#3a2a1a" />
        {[1, 0.7, 0.45].map((k, i) => (
          <path
            key={i}
            d={`M${W / 2 - 50 * k},600 Q${W / 2 - 60 * k + noise(t * 0.2, i) * 20},${520 - 60 * k} ${W / 2 + noise(t * 0.3, i + 4) * 26},${440 - 140 * k * f} Q${W / 2 + 60 * k + noise(t * 0.25, i + 8) * 20},${520 - 60 * k} ${W / 2 + 50 * k},600 Z`}
            fill={['#ff7a20', '#ffb040', '#fff2c0'][i]}
            opacity={0.9}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** a cap lamp lying on the floor of a dark roadway, its beam through drifting dust; `fade` dims it */
export const LoneLamp: React.FC<{t: number; fade?: number; smoke?: number; cold?: boolean}> = ({t, fade = 0, smoke = 0, cold = false}) => {
  const col = cold ? COLD : '#ffd9a0';
  const f = flicker(t, 8, 0.25) * (1 - fade);
  return (
    <AbsoluteFill style={{background: '#020202', overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="ll-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={col} stopOpacity={0.5 * f} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points={`760,800 ${W + 200},520 ${W + 200},1060`} fill="url(#ll-beam)" />
        <rect x={0} y={840} width={W} height={240} fill="#060505" />
        <ellipse cx={1300} cy={860} rx={600} ry={60} fill={col} opacity={0.08 * f} />
        {/* helmet on its side */}
        <path d="M600,850 Q600,760 690,750 Q780,760 790,850 Z" fill="#0c0b0a" />
        <rect x={580} y={840} width={230} height={14} rx={6} fill="#0c0b0a" />
        <circle cx={770} cy={800} r={14} fill={col} opacity={0.9 * f + 0.1} />
        <Dust t={t} n={90} seed={61} o={0.6 * f + 0.1} color={col} area={[700, 400, 1220, 620]} />
      </svg>
      <Glow x={770} y={800} r={160} color={col} o={0.7 * f} />
      {smoke > 0 ? <AbsoluteFill style={{background: `rgba(60,58,55,${0.45 * smoke})`}} /> : null}
    </AbsoluteFill>
  );
};

/** big year counter rolling from `from` to `to` over `dur` frames, over drifting dust */
export const YearRoll: React.FC<{t: number; from: number; to: number; dur?: number; sepia?: boolean; label?: string}> = ({t, from, to, dur = 70, sepia = true, label}) => {
  const k = easeInOut(clamp(t / dur));
  const y = Math.round(lerp(from, to, k));
  const blur = Math.abs(Math.sin((k * Math.PI) / 1)) * 3 * (1 - k);
  return (
    <AbsoluteFill style={{background: sepia ? `radial-gradient(ellipse at 50% 50%, rgba(60,44,28,${k}) 0%, #050403 75%)` : '#05070c', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dust t={t * (2 - k)} n={80} seed={71} o={0.45} wind={-6 * (1 - k)} />
      </svg>
      <div style={{fontFamily: F.title, fontSize: 260, color: '#f6e6c8', filter: blur > 0.3 ? `blur(${blur}px)` : undefined, textShadow: '0 0 40px rgba(255,150,60,0.3)', letterSpacing: 6}}>{y}</div>
      {label ? <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: '#e2c08a', opacity: clamp((t - dur) / 15), textShadow: shadow}}>{label}</div> : null}
    </AbsoluteFill>
  );
};

/** split screen 1958 (sepia, left) | 2026 (night, right) with a centre label */
export const SplitEras: React.FC<{t: number; mid?: string; open?: number}> = ({t, mid, open = 1}) => {
  const k = easeOut(clamp(t / 20)) * open;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{clipPath: `inset(0 ${50 + (1 - k) * 50}% 0 0)`}}>
        <Pithead t={t} era="1958" sky="sepia" workers={0.5} pan={-200} />
        <AbsoluteFill style={{background: 'rgba(120,80,30,0.25)', mixBlendMode: 'multiply'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${50 + (1 - k) * 50}%)`}}>
        <Pithead t={t} era="2026" sky="night" workers={0.3} emergency={0.6} pan={200} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: W / 2 - 2, top: 0, width: 4, height: H, background: 'linear-gradient(180deg, transparent, #ffb85c, transparent)', opacity: k}} />
      {[
        ['1958', W / 4],
        ['2026', (W * 3) / 4],
      ].map(([y, x]) => (
        <div key={y as string} style={{position: 'absolute', left: (x as number) - 200, width: 400, top: 120, textAlign: 'center', fontFamily: F.title, fontSize: 110, color: '#f6e6c8', opacity: clamp((t - 10) / 16), textShadow: shadow}}>
          {y}
        </div>
      ))}
      {mid ? (
        <div style={{position: 'absolute', left: W / 2 - 220, width: 440, top: 470, textAlign: 'center', fontFamily: F.title, fontSize: 84, color: '#ffd9a0', background: 'rgba(0,0,0,0.6)', padding: '10px 0', opacity: clamp((t - 24) / 16), textShadow: shadow}}>
          {mid}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** 1774: sepia countryside with shallow pits worked by wooden windlasses, basket carriers and a bullock cart */
export const EarlyPits: React.FC<{t: number; failed?: number; pan?: number; sky?: Sky}> = ({t, failed = 0, pan = 0, sky = 'sepia'}) => {
  const ink = '#140f0a';
  const work = 1 - failed;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SkyBG t={t} sky={sky} />
      <AbsoluteFill style={{transform: `translateX(${-pan}px)`}}>
        <svg width={W * 1.4} height={H} style={{position: 'absolute'}}>
          <path d={`M0,700 Q500,640 1000,690 T2000,680 T2700,700 L2700,${H} L0,${H} Z`} fill="#3a2c1e" />
          {/* river */}
          <path d={`M0,860 Q600,820 1200,870 T2700,850 L2700,920 Q1800,940 1200,930 T0,930 Z`} fill="#6a5a44" opacity={0.6} />
          {/* palms */}
          {[150, 420, 1650, 2300].map((x, i) => (
            <g key={i}>
              <path d={`M${x},720 Q${x + 10},600 ${x + 4},480`} stroke={ink} strokeWidth={10} fill="none" />
              {Array.from({length: 6}).map((_, j) => (
                <path key={j} d={`M${x + 4},480 q${Math.cos(j) * 70},${-20 + Math.sin(j * 2) * 30 + Math.sin(t * 0.03 + j) * 4} ${Math.cos(j) * 120},${30}`} stroke={ink} strokeWidth={8} fill="none" />
              ))}
            </g>
          ))}
          {/* bell pits with windlasses */}
          {[700, 1050, 1400].map((x, i) => {
            const turn = t * 0.08 * work + i;
            return (
              <g key={`p${i}`}>
                <ellipse cx={x} cy={712} rx={70} ry={14} fill="#0a0806" />
                <path d={`M${x - 70},712 L${x - 40 + failed * 20},590 M${x + 70},712 L${x + 40},590`} stroke={ink} strokeWidth={8} />
                <line x1={x - 46} y1={594} x2={x + 46} y2={594} stroke={ink} strokeWidth={10} />
                <line x1={x + 46} y1={594} x2={x + 46 + Math.cos(turn) * 28} y2={594 + Math.sin(turn) * 28} stroke={ink} strokeWidth={6} />
                <line x1={x} y1={594} x2={x} y2={680 - 40 * (0.5 + 0.5 * Math.sin(turn * 0.5)) * work} stroke={ink} strokeWidth={2} />
                {work > 0 ? <Miner x={x + 80} y={716} s={0.8} t={t} pose="push" lamp={false} rim="#e8c48a" rimO={0.25} phase={i} speed={0.08} /> : null}
              </g>
            );
          })}
          {/* basket carriers walking to the river bank */}
          {work > 0
            ? Array.from({length: 5}).map((_, i) => <Miner key={`c${i}`} x={((t * 0.9 + i * 300) % 2200) + 200} y={760} s={0.9} t={t} pose="carry" tool="basket" lamp={false} rim="#e8c48a" rimO={0.25} phase={i * 1.3} />)
            : null}
          {/* bullock cart */}
          <g transform={`translate(${1800 + (work ? Math.sin(t * 0.01) * 20 : 0)} 0)`}>
            <rect x={0} y={700} width={160} height={50} fill={ink} />
            <circle cx={50} cy={762} r={30} fill="none" stroke={ink} strokeWidth={8} />
            <path d="M160,720 L260,730" stroke={ink} strokeWidth={6} />
            <ellipse cx={300} cy={730} rx={50} ry={26} fill={ink} />
            <circle cx={350} cy={712} r={14} fill={ink} />
            {[270, 290, 320, 335].map((lx) => (
              <line key={lx} x1={lx} y1={748} x2={lx} y2={790} stroke={ink} strokeWidth={6} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(120,80,30,0.18)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  );
};

/** miners' village at dawn or dusk: huts, smoke from hearths, workers walking towards a far headframe */
export const Village: React.FC<{t: number; dusk?: boolean; walkers?: number; hearths?: number; pan?: number}> = ({t, dusk = false, walkers = 1, hearths = 1, pan = 0}) => {
  const ink = '#0c0907';
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SkyBG t={t} sky={dusk ? 'dusk' : 'dawn'} />
      <AbsoluteFill style={{transform: `translateX(${-pan}px)`}}>
        <svg width={W * 1.3} height={H} style={{position: 'absolute'}}>
          {/* far headframe */}
          <g opacity={0.7}>
            <polygon points="2000,690 2040,560 2080,690" fill="none" stroke="#1a1410" strokeWidth={6} />
            <circle cx={2040} cy={560} r={14} fill="none" stroke="#1a1410" strokeWidth={4} />
          </g>
          <path d={`M0,700 Q800,670 1600,700 T2600,690 L2600,${H} L0,${H} Z`} fill="#140f0b" />
          {Array.from({length: 7}).map((_, i) => {
            const x = 80 + i * 230;
            const lit = hearths * flicker(t, i + 2, 0.2);
            return (
              <g key={i}>
                <rect x={x} y={690} width={170} height={110} fill={ink} />
                <polygon points={`${x - 20},694 ${x + 85},620 ${x + 190},694`} fill={ink} />
                <rect x={x + 70} y={736} width={34} height={64} fill="#ff9a40" opacity={0.6 * lit} />
                {hearths > 0 ? (
                  <g opacity={hearths}>
                    {Array.from({length: 5}).map((_, j) => {
                      const k = (t * 0.006 + j / 5 + i * 0.11) % 1;
                      return <circle key={j} cx={x + 120 + k * 60 + noise(k * 3 + i, j) * 10} cy={620 - k * 220} r={14 + k * 40} fill="#5a4a40" opacity={0.35 * Math.sin(k * Math.PI)} />;
                    })}
                  </g>
                ) : null}
              </g>
            );
          })}
          {walkers > 0
            ? Array.from({length: Math.round(8 * walkers)}).map((_, i) => (
                <Miner key={`w${i}`} x={((t * 1.1 + i * 240) % 2500) - 100} y={880 + (i % 3) * 30} s={1.0 + (i % 3) * 0.12} t={t} pose="walk" phase={i * 1.1} tool={i % 3 === 0 ? 'lantern' : undefined} rim="#ffb070" rimO={0.3} />
              ))
            : null}
          <rect x={0} y={960} width={W * 1.3} height={120} fill="#070504" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** a hearth outside a hut at dusk: a woman and child by the fire; `cold` 0..1 lets the fire die */
export const Hearth: React.FC<{t: number; cold?: number}> = ({t, cold = 0}) => {
  const f = flicker(t, 4, 0.25) * (1 - cold);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#141a28 0%,#2a2228 55%,#1a120c 100%)', overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={180} y={380} width={720} height={480} fill="#0b0806" />
        <polygon points="130,390 540,170 950,390" fill="#0b0806" />
        <rect x={470} y={600} width={120} height={260} fill="#ff9a40" opacity={0.25 * f} />
        <rect x={0} y={860} width={W} height={220} fill="#090605" />
        {/* clay stove */}
        <path d="M1180,860 Q1180,780 1260,770 Q1340,780 1340,860 Z" fill="#3a2414" />
        {f > 0.02
          ? [1, 0.65].map((k, i) => (
              <path key={i} d={`M${1230},790 Q${1240 + noise(t * 0.3, i) * 10},${740 - 40 * k * f} ${1260 + noise(t * 0.4, i + 3) * 12},${700 - 50 * k * f} Q${1280},${745 - 30 * k} ${1290},790 Z`} fill={i ? '#fff0b0' : '#ff8a30'} opacity={0.9 * f} />
            ))
          : null}
        {cold > 0.5 ? <path d="M1260,770 q10,-60 -6,-120 q-14,-50 8,-110" stroke="#7a6a60" strokeWidth={6} fill="none" opacity={0.4 * cold} /> : null}
        <Woman x={1080} y={870} s={2.2} t={t} pose={cold > 0.4 ? 'grieve' : 'stand'} rim="#ffa050" rimO={0.4 * Math.max(0.2, f)} />
        <Child x={1420} y={870} s={2.0} t={t} rim="#ffa050" rimO={0.4 * Math.max(0.2, f)} />
      </svg>
      <Glow x={1260} y={760} r={520} color="#ff9a40" o={0.5 * f} />
    </AbsoluteFill>
  );
};

/** ownership diagram: owner (public sector) → operator (private MDO) */
export const OrgChart: React.FC<{t: number}> = ({t}) => {
  const a = easeOut(clamp(t / 20));
  const b = easeOut(clamp((t - 90) / 20));
  const line = clamp((t - 70) / 24);
  const box = (k: number, top: string, mid: string, sub: string, color: string): React.ReactNode => (
    <div style={{width: 640, padding: '26px 30px', background: 'rgba(8,10,14,0.82)', border: `2px solid ${color}`, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, textAlign: 'center'}}>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color, letterSpacing: 2}}>{top}</div>
      <div style={{fontFamily: F.title, fontSize: 64, color: '#f2ead8', lineHeight: 1.3}}>{mid}</div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 28, color: 'rgba(230,225,210,0.7)'}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 0}}>
      {box(a, 'मालिक', 'ईस्टर्न कोलफ़ील्ड्स', 'सरकारी कंपनी (ECL)', '#9cc4ff')}
      <div style={{width: 4, height: 110 * line, background: '#e8dcc8', margin: '0'}} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 26, color: '#e8dcc8', margin: '6px 0 10px', opacity: line}}>खनन का काम सौंपा गया</div>
      {box(b, 'संचालन', 'निजी कंपनी', 'MDO · माइन डेवलपर एंड ऑपरेटर', AMBER)}
    </AbsoluteFill>
  );
};

/** checklist overlay; items appear at their frame offsets */
export const Checklist: React.FC<{t: number; items: {text: string; at: number}[]; title?: string; x?: number; y?: number}> = ({t, items, title, x = 140, y = 260}) => (
  <div style={{position: 'absolute', left: x, top: y, padding: '30px 40px', background: 'rgba(6,8,10,0.78)', borderLeft: `4px solid ${AMBER}`, maxWidth: 1100}}>
    {title ? <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: AMBER, marginBottom: 16, opacity: clamp(t / 14)}}>{title}</div> : null}
    {items.map((it, i) => {
      const k = easeOut(clamp((t - it.at) / 14));
      return (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, margin: '14px 0', opacity: k, transform: `translateX(${(1 - k) * -20}px)`}}>
          <div style={{width: 44, height: 44, border: `3px solid ${AMBER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: AMBER}}>{k > 0.6 ? '✓' : ''}</div>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 42, color: '#f4ecdc', textShadow: shadow}}>{it.text}</div>
        </div>
      );
    })}
  </div>
);

/** small corner tag naming the chapter (used where a full card would interrupt) */
/** set by the film for Shorts, which carry their own title */
export const HideTags = React.createContext(false);

export const CornerTag: React.FC<{t: number; d: number; n: number; title: string}> = ({t, d, n, title}) => {
  const hide = React.useContext(HideTags);
  if (hide) return null;
  const o = clamp(t / 16) * (1 - clamp((t - (d - 16)) / 16));
  return (
    <div style={{position: 'absolute', left: 72, top: 84, opacity: o, fontFamily: F.sans}}>
      <div style={{fontWeight: 700, fontSize: 24, color: AMBER, letterSpacing: 4}}>अध्याय {n}</div>
      <div style={{fontWeight: 700, fontSize: 36, color: '#f2e6d0', textShadow: shadow}}>{title}</div>
    </div>
  );
};

/** a short note card (for legal nuance or claims): small, factual, unobtrusive */
export const NoteCard: React.FC<{t: number; lines: string[]; y?: number; color?: string}> = ({t, lines, y = 200, color = AMBER}) => {
  const k = easeOut(clamp(t / 18));
  return (
    <div style={{position: 'absolute', right: 110, top: y, maxWidth: 820, padding: '20px 30px', background: 'rgba(6,8,10,0.8)', borderRight: `4px solid ${color}`, opacity: k, transform: `translateX(${(1 - k) * 20}px)`, textAlign: 'right'}}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: F.sans, fontWeight: i === 0 ? 800 : 500, fontSize: i === 0 ? 40 : 32, color: i === 0 ? '#f6ecd8' : 'rgba(240,230,210,0.82)', lineHeight: 1.35, opacity: clamp((t - i * 14) / 14)}}>
          {l}
        </div>
      ))}
    </div>
  );
};
