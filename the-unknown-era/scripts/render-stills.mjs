// Visual QA helper: bundle once, render several frames of a composition to PNG.
// usage: node scripts/render-stills.mjs <compositionId> <outDir> <frame,frame,...> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, outDir, framesArg, scaleArg] = process.argv.slice(2);
const frames = framesArg.split(',').map(Number);
const scale = Number(scaleArg ?? 0.5);
const browserExecutable = process.env.REMOTION_BROWSER || null;
// WebGL compositions (src/ww3) need a GL backend in headless Chrome, e.g. REMOTION_GL=swangle
const chromiumOptions = process.env.REMOTION_GL ? {gl: process.env.REMOTION_GL} : {};
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve(process.env.REMOTION_ENTRY || 'src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions});
for (const frame of frames) {
  const output = path.join(outDir, `${id}-${String(frame).padStart(5, '0')}.png`);
  await renderStill({composition, serveUrl, output, frame, scale, browserExecutable, chromiumOptions});
  console.log(output);
}
// the bundle copies public/ (GBs): remove it so repeated QC runs don't fill the disk
fs.rmSync(serveUrl, {recursive: true, force: true});
