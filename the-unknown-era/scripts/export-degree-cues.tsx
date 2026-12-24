// Export the degree film's shot list (frames, names, transitions, ambience, hits) for QC and the sound design.
// build+run: ./scripts/build-degree-cues.sh
import fs from 'node:fs';
import {allShots} from '../src/degree/Documentary';
import {TOTAL_FRAMES} from '../src/degree/lib/time';

const sorted = allShots().sort((a, b) => a.at - b.at);
const shots = sorted.map((s, i) => ({at: s.at, end: sorted[i + 1]?.at ?? TOTAL_FRAMES, name: s.name ?? '', tr: s.tr ?? 'cut', amb: s.amb ?? '', hits: s.hits ?? []}));
fs.writeFileSync(process.argv[2] ?? 'src/degree/data/cues.json', JSON.stringify({fps: 30, total: TOTAL_FRAMES, shots}, null, 1));
console.log(`cues: ${shots.length} shots`);
