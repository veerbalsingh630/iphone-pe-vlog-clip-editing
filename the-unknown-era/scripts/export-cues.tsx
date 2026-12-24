// Export the documentary's shot list (frames, transitions, ambience, hits) for the sound design.
// build+run: node scripts/export-cues.mjs  (see scripts/build-cues.sh)
import fs from 'node:fs';
import {allShots} from '../src/ww3doc/Documentary';
import {TOTAL_FRAMES} from '../src/ww3doc/lib/time';

const shots = allShots()
  .sort((a, b) => a.at - b.at)
  .map((s) => ({at: s.at, tr: s.tr ?? 'cut', amb: s.amb ?? '', hits: s.hits ?? []}));
fs.writeFileSync(process.argv[2] ?? 'src/ww3doc/data/cues.json', JSON.stringify({fps: 30, total: TOTAL_FRAMES, shots}, null, 1));
console.log(`cues: ${shots.length} shots`);
