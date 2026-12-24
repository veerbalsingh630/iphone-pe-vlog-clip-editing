// Export the documentary's shot list (frames, transitions, ambience, hits) for the sound design.
// build+run: node scripts/export-cues.mjs  (see scripts/build-cues.sh)
import fs from 'node:fs';
import {allShots} from '../src/aiwar/Documentary';
import {TOTAL_FRAMES} from '../src/aiwar/lib/time';

const shots = allShots()
  .sort((a, b) => a.at - b.at)
  .map((s) => ({at: s.at, tr: s.tr ?? 'cut', amb: s.amb ?? '', hits: s.hits ?? []}));
fs.writeFileSync(process.argv[2] ?? 'src/aiwar/data/cues.json', JSON.stringify({fps: 30, total: TOTAL_FRAMES, shots}, null, 1));
console.log(`cues: ${shots.length} shots`);
