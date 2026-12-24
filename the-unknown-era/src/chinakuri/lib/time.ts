/** Narration manifest (src/chinakuri/data/voice-manifest.json) → frame math. Cuts are anchored to sentences. */
import manifest from '../data/voice-manifest.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TOTAL_FRAMES = manifest.totalFrames;

type Sentence = {id: string; text: string; s: number; e: number; para: number; caption?: string};
type Chapter = {id: string; title: string; titleEn: string; file: string; duration: number; start: number; sentences: Sentence[]};

export const CHAPTERS = manifest.chapters as Chapter[];

const index = new Map<string, {ch: Chapter; s: Sentence}>();
for (const ch of CHAPTERS) for (const s of ch.sentences) index.set(s.id, {ch, s});

export const chapter = (id: string) => {
  const ch = CHAPTERS.find((c) => c.id === id);
  if (!ch) throw new Error(`no chapter ${id}`);
  return {...ch, from: Math.round(ch.start * FPS), frames: Math.round(ch.duration * FPS), to: Math.round((ch.start + ch.duration) * FPS)};
};

export const sent = (id: string) => {
  const hit = index.get(id);
  if (!hit) throw new Error(`no sentence ${id}`);
  return {start: hit.ch.start + hit.s.s, end: hit.ch.start + hit.s.e, text: hit.s.text, caption: hit.s.caption, chapter: hit.ch.id};
};

/** global frame where a sentence starts (+ optional seconds offset) */
export const fAt = (id: string, plus = 0) => Math.round((sent(id).start + plus) * FPS);
export const fEnd = (id: string, plus = 0) => Math.round((sent(id).end + plus) * FPS);
/** frame at fraction k through a sentence */
export const fMid = (id: string, k = 0.5) => {
  const s = sent(id);
  return Math.round((s.start + (s.end - s.start) * k) * FPS);
};

export const allCaptions = () =>
  CHAPTERS.flatMap((ch) =>
    ch.sentences.filter((s) => s.caption).map((s) => ({id: s.id, caption: s.caption as string, from: Math.round((ch.start + s.s) * FPS), to: Math.round((ch.start + s.e) * FPS)})),
  );
