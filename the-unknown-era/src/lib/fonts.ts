import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fonts are bundled locally in public/fonts (SIL Open Font License) so renders
// work fully offline and never depend on a CDN at render time.
export const anton = 'Anton';
export const montserrat = 'Montserrat';
export const rajdhani = 'Rajdhani';

const faces: {family: string; file: string; weight: string}[] = [
  {family: anton, file: 'fonts/Anton-Regular.woff2', weight: '400'},
  // Montserrat ships as one variable font that covers weights 100–900.
  {family: montserrat, file: 'fonts/Montserrat-Variable.woff2', weight: '100 900'},
  {family: rajdhani, file: 'fonts/Rajdhani-Medium.woff2', weight: '500'},
  {family: rajdhani, file: 'fonts/Rajdhani-Bold.woff2', weight: '700'},
];

for (const f of faces) {
  loadFont({family: f.family, url: staticFile(f.file), weight: f.weight, format: 'woff2'}).catch((err) => {
    console.error(`Failed to load font ${f.family} (${f.file})`, err);
  });
}

export const COLORS = {
  ink: '#05070c',
  night: '#070b14',
  steel: '#1a2230',
  cyan: '#3fe3ff',
  cyanSoft: '#8df0ff',
  red: '#ff2a3a',
  amber: '#ffb347',
  yellow: '#ffd21f',
  white: '#f4f7fb',
  skin: '#c98d6b',
};
