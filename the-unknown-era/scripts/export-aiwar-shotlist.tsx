// Docs only: the shot list with each shot's scene component name, for docs/aiwar/SHOT_LIST.md.
import fs from 'node:fs';
import {allShots} from '../src/aiwar/Documentary';

const shots = allShots()
  .sort((a, b) => a.at - b.at)
  .map((s) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = s.render(0, 100) as any;
    return {at: s.at, tr: s.tr ?? 'cut', amb: s.amb ?? '', hits: (s.hits ?? []).map((h) => h[1]), name: el?.type?.name ?? '?'};
  });
fs.writeFileSync(process.argv[2] ?? 'out/aiwar-shotlist.json', JSON.stringify(shots, null, 1));
console.log(`shots: ${shots.length}`);
