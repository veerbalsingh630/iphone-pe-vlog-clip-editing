// Render many stills from one bundle: node scripts/stills.mjs <entry> <composition> <outDir> <scale> name:frame[:propsScene] ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [entry, compId, outDir, scale, ...items] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell';
const serveUrl = await bundle({entryPoint: path.resolve(entry)});
for (const it of items) {
  const [name, frame, scene] = it.split(':');
  const inputProps = scene ? {scene} : {};
  const composition = await selectComposition({serveUrl, id: compId, inputProps, browserExecutable});
  await renderStill({composition, serveUrl, output: path.join(outDir, `${name}.png`), frame: Number(frame), inputProps, scale: Number(scale), browserExecutable});
  console.log('ok', name);
}
