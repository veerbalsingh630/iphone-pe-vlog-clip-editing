// Export the Chinakuri film's shot list (frames, transitions, ambience, hits) for QC and the sound design.
// npx esbuild scripts/export-chinakuri-cues.tsx --bundle --platform=node --format=esm --jsx=automatic --packages=external --outfile=node_modules/.cache/export-chinakuri-cues.mjs && node node_modules/.cache/export-chinakuri-cues.mjs
import fs from 'node:fs';
import {part1} from '../src/chinakuri/scenes/Part1';
import {part2} from '../src/chinakuri/scenes/Part2';
import {part3} from '../src/chinakuri/scenes/Part3';
import {TOTAL_FRAMES} from '../src/chinakuri/lib/time';

const sorted = [...part1(), ...part2(), ...part3()].sort((a, b) => a.at - b.at);
const shots = sorted.map((s, i) => ({at: s.at, end: sorted[i + 1]?.at ?? TOTAL_FRAMES, tr: s.tr ?? 'cut', amb: s.amb ?? '', hits: s.hits ?? []}));
fs.writeFileSync(process.argv[2] ?? 'src/chinakuri/data/cues.json', JSON.stringify({fps: 30, total: TOTAL_FRAMES, shots}, null, 1));
console.log(`cues: ${shots.length} shots`);
