/**
 * Final audio mastering for THE UNKNOWN ERA.
 *
 * Remotion mixes narration, score and SFX but has no master bus limiter.
 * This step measures the mix, applies make-up gain towards -14 LUFS (YouTube's
 * playback reference) and a true-peak-safe limiter, then remuxes with the
 * video stream copied untouched.
 *
 * Usage: node scripts/master-audio.mjs <video-in.mp4> <out.mp4> [audio-in]
 *   audio-in defaults to the audio of video-in (e.g. a WAV rendered with
 *   `remotion render UnknownEraAI out/mix.wav --codec=wav`).
 * Requires ffmpeg on PATH (or set FFMPEG=/path/to/ffmpeg).
 */
import {execFileSync, spawnSync} from 'node:child_process';

const [, , videoIn, out, audioIn = videoIn] = process.argv;
if (!videoIn || !out) {
  console.error('Usage: node scripts/master-audio.mjs <video-in.mp4> <out.mp4> [audio-in]');
  process.exit(1);
}
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const TARGET_LUFS = -14;
const CEILING = 0.79; // -2 dBFS sample ceiling -> stays below -1 dBTP after AAC

const measure = (input, filters = '') => {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', input, '-vn', '-af', `${filters}${filters ? ',' : ''}ebur128=peak=true`, '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 256 * 1024 * 1024});
  const txt = r.stderr;
  const I = parseFloat(/I:\s+(-?[\d.]+) LUFS/.exec(txt.slice(txt.lastIndexOf('Summary')))[1]);
  const TP = parseFloat(/Peak:\s+(-?[\d.]+) dBFS/.exec(txt.slice(txt.lastIndexOf('Summary')))[1]);
  return {I, TP};
};

const before = measure(audioIn);
const chain = (gain) => `volume=${gain.toFixed(2)}dB,alimiter=limit=${CEILING}:attack=4:release=60:level=false`;
// The limiter shaves a little loudness off the peaks; iterate twice to land on target.
let gain = TARGET_LUFS - before.I;
let after = measure(audioIn, chain(gain));
gain += TARGET_LUFS - after.I;
after = measure(audioIn, chain(gain));
console.log(`mix in : ${before.I.toFixed(1)} LUFS, true peak ${before.TP.toFixed(1)} dBTP`);
console.log(`master : ${after.I.toFixed(1)} LUFS, true peak ${after.TP.toFixed(1)} dBTP (gain ${gain.toFixed(2)} dB)`);

execFileSync(
  FFMPEG,
  ['-hide_banner', '-loglevel', 'error', '-y', '-i', videoIn, '-i', audioIn, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', chain(gain), '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out],
  {stdio: 'inherit'},
);
console.log(`wrote ${out}`);
