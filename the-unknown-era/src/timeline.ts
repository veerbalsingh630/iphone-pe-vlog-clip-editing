/**
 * Master timeline for "What Happens When AI Becomes Smarter Than Us?"
 * 30 fps, 1800 frames = exactly 60 s.
 *
 * Scene windows follow the brief exactly. Shot boundaries inside each scene
 * are cut to the Kokoro narration (see src/data/narration.json) so every
 * visual lands on the words it illustrates, with a new image every ~2-3 s.
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 60 * FPS;

const s = (seconds: number) => Math.round(seconds * FPS);

export const SCENES = {
  s1: {from: 0, duration: s(7)}, // 0-7   THE HOOK
  s2: {from: s(7), duration: s(11)}, // 7-18  ELON MUSK'S WARNING
  s3: {from: s(18), duration: s(14)}, // 18-32 THE AI REVOLUTION
  s4: {from: s(32), duration: s(15)}, // 32-47 WHEN AI GETS TOO SMART
  s5: {from: s(47), duration: s(13)}, // 47-60 THE FINAL TWIST
} as const;

/** Shot cut points, in frames LOCAL to each scene. */
export const SHOTS = {
  s1: [0, s(2.2), s(4.6), s(7)],
  s2: [0, s(3.6), s(6.67), s(8.67), s(11)],
  s3: [0, s(3.05), s(4.85), s(6.65), s(8.6), s(10.7), s(14)],
  s4: [0, s(3.4), s(5.5), s(7.9), s(10.8), s(15)],
  s5: [0, s(4.3), s(7.2), s(9.2), s(13)],
} as const;

export const sec = s;
