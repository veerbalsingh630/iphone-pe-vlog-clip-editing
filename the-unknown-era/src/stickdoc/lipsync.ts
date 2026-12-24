/**
 * Lip sync: Kokoro phoneme timings (vo.json) → mouth shapes per frame.
 *
 * Each IPA phoneme maps to a viseme. The mouth at time t is a weighted blend of
 * the visemes around t (so shapes ease into each other instead of popping), with
 * two rules animators use: bilabials (p b m) always close the lips fully, and the
 * picture leads the sound by ~1 frame because the eye reads lips before the ear.
 */
import vo from './vo.json';
import {Mouth, NEUTRAL_MOUTH, mixMouth} from './rig';

export type Viseme = 'rest' | 'MBP' | 'FV' | 'TH' | 'L' | 'ETC' | 'CH' | 'WQ' | 'O' | 'AI' | 'E' | 'EE' | 'R';

export const VISEMES: Record<Viseme, Mouth> = {
  rest: {...NEUTRAL_MOUTH, smile: 0.1},
  MBP: {open: 0, wide: 0.42, round: 0, teeth: 0, smile: 0, lipIn: 1},
  FV: {open: 0.16, wide: 0.55, round: 0, teeth: 1, smile: 0.05, lipIn: 0.6},
  TH: {open: 0.24, wide: 0.6, round: 0, teeth: 0.8, smile: 0.05, lipIn: 0},
  L: {open: 0.36, wide: 0.6, round: 0, teeth: 0.7, smile: 0.05, lipIn: 0},
  ETC: {open: 0.3, wide: 0.62, round: 0, teeth: 0.6, smile: 0.05, lipIn: 0},
  CH: {open: 0.26, wide: 0.45, round: 0.55, teeth: 0.8, smile: 0, lipIn: 0},
  WQ: {open: 0.22, wide: 0.25, round: 1, teeth: 0, smile: 0, lipIn: 0},
  O: {open: 0.55, wide: 0.35, round: 0.85, teeth: 0, smile: 0, lipIn: 0},
  AI: {open: 0.8, wide: 0.7, round: 0, teeth: 0.3, smile: 0.05, lipIn: 0},
  E: {open: 0.48, wide: 0.75, round: 0, teeth: 0.5, smile: 0.1, lipIn: 0},
  EE: {open: 0.26, wide: 0.95, round: 0, teeth: 0.7, smile: 0.3, lipIn: 0},
  R: {open: 0.3, wide: 0.4, round: 0.55, teeth: 0.3, smile: 0, lipIn: 0},
};

const MAP: [RegExp, Viseme][] = [
  [/^[pbm]$/, 'MBP'],
  [/^[fv]$/, 'FV'],
  [/^[θð]$/, 'TH'],
  [/^[l]$/, 'L'],
  [/^(ʃ|ʒ|ʧ|ʤ|tʃ|dʒ)$/, 'CH'],
  [/^[wuʊ]$/, 'WQ'],
  [/^[oɔ]$/, 'O'],
  [/^[ɑaæʌɐ]$/, 'AI'],
  [/^[ɛeəɚɜ]$/, 'E'],
  [/^[iɪᵻj]$/, 'EE'],
  [/^[ɹr]$/, 'R'],
  [/^[tdnszɾkgŋhx]$/, 'ETC'],
];

export const visemeFor = (p: string): Viseme | null => {
  if (/^[ˈˌːˑ\s,.!?;:—…-]*$/.test(p)) return null; // stress marks, length, punctuation
  for (const [re, v] of MAP) if (re.test(p)) return v;
  return 'ETC';
};

type Seg = {s: number; e: number; v: Viseme};

const buildSegments = (lineIds: string[]): Seg[] => {
  const segs: Seg[] = [];
  for (const line of vo.lines) {
    if (!lineIds.includes(line.id)) continue;
    for (const ph of line.phonemes) {
      const v = visemeFor(ph.p);
      if (!v) {
        // stress marks: give their time to the following phoneme
        continue;
      }
      const prev = segs[segs.length - 1];
      // extend the previous segment to close tiny gaps from removed stress marks
      if (prev && ph.s - prev.e < 0.12 && ph.s > prev.e) prev.e = ph.s;
      segs.push({s: ph.s, e: ph.e, v});
    }
  }
  return segs;
};

const cache = new Map<string, Seg[]>();

/** mouth shape for a speaker at time t (seconds) */
export const mouthAt = (lineIds: string[], t: number, lead = 1 / 30): Mouth => {
  const key = lineIds.join('|');
  if (!cache.has(key)) cache.set(key, buildSegments(lineIds));
  const segs = cache.get(key)!;
  const tt = t + lead;
  const at = (x: number): Mouth => {
    for (const s of segs) if (x >= s.s && x < s.e) return VISEMES[s.v];
    return VISEMES.rest;
  };
  // 3-tap blend ≈ 50 ms window, like a co-articulated mouth
  const a = at(tt - 0.035);
  const b = at(tt);
  const c = at(tt + 0.035);
  let m = mixMouth(mixMouth(a, c, 0.5), b, 0.6);
  // bilabials must read as a full closure
  for (const s of segs) {
    if (s.v === 'MBP' && tt >= s.s - 0.01 && tt < s.e + 0.01) {
      m = mixMouth(m, VISEMES.MBP, 0.85);
      break;
    }
  }
  return m;
};

/** is the speaker talking at time t (for head bobs / eyebrow accents) */
export const speakingAt = (lineIds: string[], t: number) =>
  vo.lines.some((l) => lineIds.includes(l.id) && t >= l.start && t <= l.end);

/** word-level emphasis envelope (peaks at stressed vowels) for gesture/head beats */
export const emphasisAt = (lineIds: string[], t: number) => {
  let e = 0;
  for (const line of vo.lines) {
    if (!lineIds.includes(line.id)) continue;
    line.phonemes.forEach((ph, i) => {
      if (ph.p === 'ˈ') {
        const next = line.phonemes[i + 1];
        const c = next ? next.s : ph.e;
        const d = Math.abs(t - c);
        e = Math.max(e, Math.max(0, 1 - d / 0.12));
      }
    });
  }
  return e;
};

export const VO = vo;
