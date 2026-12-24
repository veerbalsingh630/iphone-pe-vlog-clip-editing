import React from 'react';
import {AbsoluteFill, Easing, Interactive, interpolate, random, useCurrentFrame} from 'remotion';
import {anton, montserrat, rajdhani, COLORS} from '../lib/fonts';
import {CLAMP} from '../lib/anim';

type Word = {text: string; hl?: boolean};

/**
 * Kinetic scene headline: words slam in one by one (scale + blur-free
 * motion), keywords in yellow, cyan kicker line, glitch flicker, then exit.
 * Place inside a <Sequence>; timing is local.
 */
export const SceneTitle: React.FC<{
  kicker?: string;
  lines: Word[][];
  top?: number;
  size?: number;
  dur: number;
  stagger?: number;
  align?: 'center' | 'left';
}> = ({kicker, lines, top = 230, size = 118, dur, stagger = 3, align = 'center'}) => {
  const frame = useCurrentFrame();
  let idx = 0;
  const exit = interpolate(frame, [dur - 10, dur], [1, 0], CLAMP);
  const glitch = frame < 14 && random('tg' + frame) > 0.6 ? (random('tgx' + frame) - 0.5) * 18 : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Interactive.Div
        name="Scene title"
        style={{
          position: 'absolute',
          top,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: align === 'center' ? 'center' : 'flex-start',
          opacity: interpolate(frame, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        <div style={{opacity: exit, translate: `${glitch}px 0px`, display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start'}}>
          {kicker ? (
            <div
              style={{
                fontFamily: rajdhani,
                fontWeight: 700,
                fontSize: 34,
                letterSpacing: 10,
                color: COLORS.cyan,
                marginBottom: 10,
                opacity: interpolate(frame, [0, 8], [0, 1], CLAMP),
                translate: `0px ${interpolate(frame, [0, 10], [14, 0], {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)})}px`,
                textShadow: '0 0 18px rgba(63,227,255,0.8)',
              }}
            >
              {kicker}
            </div>
          ) : null}
          {lines.map((line, li) => (
            <div key={li} style={{display: 'flex', gap: size * 0.22, justifyContent: align === 'center' ? 'center' : 'flex-start', flexWrap: 'wrap', lineHeight: 1.02}}>
              {line.map((w) => {
                const start = 2 + idx * stagger;
                idx++;
                const p = interpolate(frame, [start, start + 7], [0, 1], {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)});
                return (
                  <span
                    key={w.text + idx}
                    style={{
                      fontFamily: anton,
                      fontSize: size,
                      color: w.hl ? COLORS.yellow : COLORS.white,
                      textTransform: 'uppercase',
                      opacity: p,
                      display: 'inline-block',
                      scale: `${1.6 - 0.6 * p}`,
                      translate: `0px ${(1 - p) * -30}px`,
                      textShadow: w.hl ? '0 0 30px rgba(255,210,31,0.55), 0 6px 0 rgba(0,0,0,0.6)' : '0 0 24px rgba(0,0,0,0.9), 0 6px 0 rgba(0,0,0,0.6)',
                      WebkitTextStroke: '2px rgba(0,0,0,0.65)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </div>
          ))}
          <div
            style={{
              marginTop: 18,
              height: 6,
              width: interpolate(frame, [4, 18], [0, 260], {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)}),
              background: `linear-gradient(90deg, ${COLORS.cyan}, rgba(63,227,255,0))`,
              boxShadow: '0 0 18px rgba(63,227,255,0.9)',
            }}
          />
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** Documentary lower-third name plate. */
export const LowerThird: React.FC<{name: string; role: string; top?: number; dur: number}> = ({name, role, top = 1060, dur}) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [dur - 10, dur], [1, 0], CLAMP);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Interactive.Div
        name="Lower third"
        style={{
          position: 'absolute',
          left: 80,
          top,
          display: 'flex',
          flexDirection: 'column',
          opacity: interpolate(frame, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: interpolate(frame, [0, 12], ['-40px 0px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)}),
        }}
      >
        <div style={{opacity: out, display: 'flex', alignItems: 'stretch', gap: 18}}>
          <div style={{width: 8, background: COLORS.yellow, boxShadow: '0 0 16px rgba(255,210,31,0.8)'}} />
          <div style={{display: 'flex', flexDirection: 'column', background: 'rgba(4,8,14,0.72)', padding: '14px 26px 16px 20px', backdropFilter: 'blur(2px)'}}>
            <div style={{fontFamily: anton, fontSize: 64, color: COLORS.white, letterSpacing: 3, lineHeight: 1}}>{name}</div>
            <div style={{fontFamily: rajdhani, fontWeight: 700, fontSize: 32, color: COLORS.cyan, letterSpacing: 3, marginTop: 6}}>{role}</div>
          </div>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** Small factual chip (e.g. "xAI · FOUNDED 2023"). */
export const FactChip: React.FC<{label: string; value: string; top?: number; dur: number}> = ({label, value, top = 300, dur}) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [dur - 8, dur], [1, 0], CLAMP);
  const typed = Math.floor(interpolate(frame, [4, 20], [0, value.length], CLAMP));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Interactive.Div
        name="Fact chip"
        style={{
          position: 'absolute',
          left: 80,
          top,
          opacity: interpolate(frame, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        <div style={{opacity: out, display: 'flex', alignItems: 'center', gap: 16, border: `2px solid ${COLORS.cyan}`, background: 'rgba(2,14,22,0.75)', padding: '12px 22px', boxShadow: '0 0 24px rgba(63,227,255,0.35)'}}>
          <div style={{fontFamily: anton, fontSize: 48, color: COLORS.yellow, letterSpacing: 2}}>{label}</div>
          <div style={{width: 2, alignSelf: 'stretch', background: COLORS.cyan}} />
          <div style={{fontFamily: rajdhani, fontWeight: 700, fontSize: 38, color: COLORS.white, letterSpacing: 4}}>
            {value.slice(0, typed)}
            <span style={{opacity: frame % 10 < 5 ? 1 : 0, color: COLORS.cyan}}>▍</span>
          </div>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** Disclaimer tag separating speculation from established fact. */
export const ScenarioTag: React.FC<{text?: string; dur: number}> = ({text = 'SPECULATIVE SCENARIO', dur}) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [dur - 8, dur], [1, 0], CLAMP);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Interactive.Div
        name="Scenario tag"
        style={{
          position: 'absolute',
          left: 80,
          top: 168,
          opacity: interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        <div style={{opacity: out * 0.92, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', border: '1.5px solid rgba(255,255,255,0.55)', background: 'rgba(0,0,0,0.45)'}}>
          <div style={{width: 10, height: 10, borderRadius: 5, background: COLORS.red, opacity: frame % 30 < 18 ? 1 : 0.3}} />
          <div style={{fontFamily: rajdhani, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: 'rgba(255,255,255,0.9)'}}>{text}</div>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** HUD label used inside scenes (reticles, systems). */
export const Hud: React.FC<{x: number; y: number; text: string; color?: string; size?: number; opacity?: number; align?: 'left' | 'center'}> = ({x, y, text, color = COLORS.cyan, size = 24, opacity = 1, align = 'left'}) => (
  <div
    style={{
      position: 'absolute',
      left: align === 'center' ? x - 400 : x,
      width: align === 'center' ? 800 : undefined,
      textAlign: align,
      top: y,
      fontFamily: rajdhani,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: 3,
      color,
      opacity,
      textShadow: `0 0 12px ${color}`,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

export const captionFont = montserrat;
