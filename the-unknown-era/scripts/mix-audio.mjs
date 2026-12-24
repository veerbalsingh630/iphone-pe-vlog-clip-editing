/**
 * Builds the full 10:00 audio mix for WW3Doc outside the browser: every chapter narration WAV is
 * placed at the frame its <Sequence> starts on (same rounding as Documentary.tsx) and summed with
 * the synthesized score (music + ambience + SFX). Plain sum, no normalisation, like Remotion's mixer.
 * Usage: node scripts/mix-audio.mjs out/chunks/mix.wav [ww3doc|aidoc|...] [bed file in public/<proj>/audio, default score.wav]
 */
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const out = process.argv[2] ?? 'out/chunks/mix.wav';
const PROJ = process.argv[3] ?? 'ww3doc'; // which film: ww3doc | aidoc
const FPS = 30;
const man = JSON.parse(readFileSync(`src/${PROJ}/data/voice-manifest.json`, 'utf8'));
const BED = process.argv[4] ?? 'score.wav';
const inputs = ['-i', `public/${PROJ}/audio/${BED}`];
const chains = [];
man.chapters.forEach((ch, i) => {
  inputs.push('-i', `public/${ch.file}`);
  const ms = Math.round((Math.round(ch.start * FPS) / FPS) * 1000);
  chains.push(`[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${ms}|${ms}[v${i}]`);
});
const n = man.chapters.length;
const filter = [
  '[0:a]aresample=48000,aformat=channel_layouts=stereo[s]',
  ...chains,
  `[s]${man.chapters.map((_, i) => `[v${i}]`).join('')}amix=inputs=${n + 1}:normalize=0:duration=longest,atrim=0:${man.total}[m]`,
].join(';');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', filter, '-map', '[m]', '-c:a', 'pcm_s24le', out], {stdio: 'inherit'});
console.log('wrote', out);
