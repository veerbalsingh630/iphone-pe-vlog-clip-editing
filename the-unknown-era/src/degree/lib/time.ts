/** Narration manifest (src/degree/data/voice-manifest.json) → frame math. Every cut is anchored to a sentence or a word in it. */
import manifest from '../data/voice-manifest.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TOTAL_FRAMES = Math.round(manifest.total * FPS);

type Sentence = {id: string; text: string; s: number; e: number; caption?: string; words: {w: string; s: number; e: number}[]};
type Chapter = {id: string; title: string; file: string; duration: number; start: number; sentences: Sentence[]};

export const CHAPTERS = manifest.chapters as Chapter[];

const index = new Map<string, {ch: Chapter; s: Sentence}>();
for (const ch of CHAPTERS) for (const s of ch.sentences) index.set(s.id, {ch, s});

export const chapter = (id: string) => {
  const ch = CHAPTERS.find((c) => c.id === id);
  if (!ch) throw new Error(`no chapter ${id}`);
  return {...ch, from: Math.round(ch.start * FPS), frames: Math.round(ch.duration * FPS)};
};

/** global seconds of a sentence start/end; word = index of a word inside the sentence */
export const sent = (id: string) => {
  const hit = index.get(id);
  if (!hit) throw new Error(`no sentence ${id}`);
  return {start: hit.ch.start + hit.s.s, end: hit.ch.start + hit.s.e, text: hit.s.text, caption: hit.s.caption, chapter: hit.ch.id, words: hit.s.words.map((w) => ({...w, s: w.s + hit.ch.start, e: w.e + hit.ch.start}))};
};

/** global frame where a sentence (optionally a word in it) starts */
export const fAt = (id: string, word?: number | string, nth = 0) => {
  const s = sent(id);
  if (word === undefined) return Math.round(s.start * FPS);
  const hits = typeof word === 'number' ? [word] : s.words.map((w, i) => (w.w.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(word.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
  const idx = hits[nth] ?? -1;
  if (idx < 0) throw new Error(`word ${word} not in ${id}`);
  return Math.round(s.words[idx].s * FPS);
};
export const fEnd = (id: string) => Math.round(sent(id).end * FPS);

export const allCaptions = () =>
  CHAPTERS.flatMap((ch) => ch.sentences.filter((s) => s.caption).map((s) => ({id: s.id, caption: s.caption!, from: Math.round((ch.start + s.s) * FPS), to: Math.round((ch.start + s.e) * FPS)})));
