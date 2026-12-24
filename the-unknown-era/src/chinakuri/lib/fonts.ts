/** Devanagari fonts (Google Fonts, OFL), stored in public/chinakuri/fonts and loaded once before rendering. */
import {continueRender, delayRender, staticFile} from 'remotion';
import fonts from '../data/fonts.json';

export const F = {
  title: "'Rozha One', 'Tiro Devanagari Hindi', serif",
  serif: "'Tiro Devanagari Hindi', serif",
  sans: "'Mukta', sans-serif",
};

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('chinakuri fonts');
  Promise.all(
    (fonts as {family: string; weight: string; file: string; unicodeRange: string}[]).map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(f.file)}) format('woff2')`, {weight: f.weight, unicodeRange: f.unicodeRange});
      return face.load().then((l) => document.fonts.add(l));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
