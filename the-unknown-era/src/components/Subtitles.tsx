import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import narration from '../data/narration.json';
import {montserrat, COLORS} from '../lib/fonts';
import {CLAMP} from '../lib/anim';

type W = {text: string; start: number; end: number; highlight: boolean; scene: number};
type Page = {words: W[]; start: number; end: number};

const MAX_WORDS = 3;
const MAX_CHARS = 17;

/** Group Kokoro word timings into short, punchy caption pages. */
const buildPages = (words: W[], hideFrom: number): Page[] => {
  const pages: Page[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) pages.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    if (w.start >= hideFrom) return;
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    const prev = cur[cur.length - 1];
    if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || (prev && w.start - prev.end > 0.4) || prev.scene !== w.scene)) flush();
    cur.push(w);
    if (/[.,?!…]$/.test(w.text) || i === words.length - 1) flush();
  });
  flush();
  // display windows: from slightly before the first word until the next page (max +0.6 s)
  return pages.map((p, i) => {
    const next = pages[i + 1];
    const end = Math.min(p.end + 0.6, next ? next.start - 0.02 : p.end + 0.6);
    return {...p, start: p.start - 0.06, end};
  });
};

/**
 * Word-synced animated subtitles: bold white uppercase with selective
 * yellow keywords; the word being spoken pops.
 */
export const Subtitles: React.FC<{hideFrom?: number; top?: number}> = ({hideFrom = 999, top = 1205}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pages = useMemo(() => buildPages(narration.words as W[], hideFrom), [hideFrom]);
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const pf = (t - page.start) * fps;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Interactive.Div
        name="Subtitles"
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0px 34px',
            scale: `${interpolate(pf, [0, 5], [0.86, 1], {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)})}`,
            opacity: interpolate(pf, [0, 3], [0, 1], CLAMP) * interpolate(t, [page.end - 0.08, page.end], [1, 0], CLAMP),
          }}
        >
          {page.words.map((w, i) => {
            const active = t >= w.start - 0.03 && t < w.end + 0.08;
            const spoken = t >= w.start - 0.03;
            const pop = interpolate((t - w.start) * fps, [-1, 2, 6], [1, 1.1, 1.04], CLAMP);
            return (
              <span
                key={i}
                style={{
                  fontFamily: montserrat,
                  fontWeight: 900,
                  fontSize: 80,
                  lineHeight: 1.12,
                  letterSpacing: -1,
                  color: w.highlight ? COLORS.yellow : COLORS.white,
                  opacity: spoken ? 1 : 0.62,
                  display: 'inline-block',
                  scale: `${active ? pop : 1}`,
                  translate: `0px ${active ? -4 : 0}px`,
                  WebkitTextStroke: '10px #000',
                  paintOrder: 'stroke fill',
                  textShadow: w.highlight && active ? '0 0 26px rgba(255,210,31,0.75), 0 8px 18px rgba(0,0,0,0.85)' : '0 8px 18px rgba(0,0,0,0.85)',
                }}
              >
                {/xai/i.test(w.text) ? w.text.replace(/xai/i, 'xAI') : w.text.toUpperCase()}
              </span>
            );
          })}
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
