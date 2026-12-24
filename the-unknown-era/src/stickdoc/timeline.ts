/** StickDoc test — 10 s, 1920×1080 @ 30 fps. All beats are in frames. */
import vo from './vo.json';

export const SD_FPS = 30;
export const SD_FRAMES = 300;

const sec = (s: number) => Math.round(s * SD_FPS);
const word = (line: string, w: string) => {
  const l = vo.lines.find((x) => x.id === line)!;
  return l.words.find((x) => x.w.toLowerCase().startsWith(w))!;
};

export const SHOT = {
  a: {from: 0, to: 83}, // host walk-and-talk on the gallery
  b: {from: 83, to: 212}, // the alarm: orbit around Petrov
  c: {from: 212, to: 300}, // the phone: close-up
};

export const BEAT = {
  hostStop: 46,
  hostTurn: 50,
  hostPoint: sec(word('date', 'eighty').s) - 4,
  whipOut: 77,
  alarm: 87, // first siren hit, just before "Soviet"
  launch1: sec(word('alarm', 'soviet').s),
  launchMore: sec(word('alarm', 'five').s),
  petrovStand: 112,
  operatorIn: 122,
  operatorPoint: sec(word('alarm', 'american').s) + 2,
  phoneReach: 220,
  phoneLift: 238,
  phoneEar: 256,
  decide: sec(word('decide', 'decide').s),
};

export const LAUNCHES = [BEAT.launch1, BEAT.launchMore, BEAT.launchMore + 4, BEAT.launchMore + 8, BEAT.launchMore + 12];

export const LINES = {host: ['date'], narrator: ['alarm', 'decide']};
