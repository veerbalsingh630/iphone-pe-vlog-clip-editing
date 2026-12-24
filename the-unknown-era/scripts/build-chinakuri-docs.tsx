// Builds docs/chinakuri/SCENE_BY_SCENE.md from the film itself: every shot of the shot list with its timestamp,
// the Hindi narration it carries, and visual / camera / character / environment / SFX / music / transition notes
// read from the shot's code, so the production document always matches what renders.
// npx esbuild scripts/build-chinakuri-docs.tsx --charset=utf8 --bundle --platform=node --format=esm --jsx=automatic --packages=external --outfile=node_modules/.cache/build-chinakuri-docs.mjs && node node_modules/.cache/build-chinakuri-docs.mjs
import fs from 'node:fs';
import man from '../src/chinakuri/data/voice-manifest.json';
import {part1} from '../src/chinakuri/scenes/Part1';
import {part2} from '../src/chinakuri/scenes/Part2';
import {part3} from '../src/chinakuri/scenes/Part3';
import {TOTAL_FRAMES} from '../src/chinakuri/lib/time';

const FPS = 30;
const shots = [...part1(), ...part2(), ...part3()].sort((a, b) => a.at - b.at);
const sents = man.chapters.flatMap((ch) => ch.sentences.map((s) => ({...s, ch: ch.id, title: ch.title, t0: ch.start + s.s, t1: ch.start + s.e})));
const sentById = Object.fromEntries(sents.map((s) => [s.id, s]));
const tc = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${(sec % 60).toFixed(1).padStart(4, '0')}`;

// ---------------------------------------------------------------- what each component shows
const VIS: Record<string, string> = {
  Tunnel: 'Underground roadway in one-point perspective: coal-seam walls, timber sets, roof lagging, rails and hanging lamps with pools of light',
  CoalFace: 'Coal face: miners in silhouette against lamp-lit coal, swinging picks and shovelling into a tub',
  Section: 'Earth cross-section: surface buildings, rock strata, the shaft and the worked seam deep below',
  Pithead: 'Colliery pithead: lattice headframe with turning sheaves, chimney, winding house and sheds',
  MapView: 'Symbolic map of India and the Raniganj coalfield with the Damodar river and place markers (marked "approximate")',
  CageRide: 'Inside the cage dropping down the shaft: miners packed shoulder to shoulder, shaft walls rushing upward',
  PillarPlan: 'Plan view of bord-and-pillar workings: coal pillars, roadways, lamp dots and airflow arrows',
  VentFan: 'The main ventilation fan turning',
  Methane: 'Animated gas molecules (CH₄) drifting through the air',
  GasGauge: 'Gas gauge 0–20 % methane with the 5–15 % band marked "विस्फोटक"',
  BlastFront: 'Blast front: a wall of fire and a white flash racing through the gallery',
  Searchlight: 'A single cap-lamp beam cutting through darkness',
  LoneLamp: 'A lone cap lamp glowing in the dark',
  TitleCard: 'Title card: "चिनाकुरी — ज़मीन के नीचे का सच", VEERBAL LODHI',
  ChapterCard: 'Chapter card (chapter number, Hindi title, English subtitle)',
  DateStamp: 'Date stamp typing in',
  Timeline: 'Animated timeline with year markers',
  TollCompare: 'Death-toll figures from different sources side by side (175 / 176 official / 182 / 183)',
  NameCard: 'Name card with a featureless oval silhouette (no likeness)',
  Memorial: 'A field of diyas lighting one by one',
  EndCard: 'VEERBAL LODHI end card',
  Statement: 'Full-screen statement text',
  Court: 'Court of Inquiry: featureless judge at the bench, scales of justice, silhouetted public',
  Parliament: 'Parliament building (round colonnade) at dusk',
  Report: 'Inquiry report pages with an animated stamp',
  Conference: 'Conference table seen from above, silhouetted delegates, papers',
  ShiftChange: '2026 shift change: workers in silhouette walking past a lit site cabin at night',
  SparkClose: 'Extreme close-up: a pick strikes rock and sparks fly',
  HotSurface: 'A glowing hot surface (one possible ignition source)',
  OpenFlame: 'An open flame (one possible ignition source)',
  YearRoll: 'Year counter rolling',
  SplitEras: 'Split screen: the 1958 pithead in sepia | the 2026 pithead at night',
  EarlyPits: '1774: early shallow pits with hand windlasses, workers and bullock cart',
  Village: "Miners' village at dusk: rows of huts, hearth smoke, people walking home",
  Hearth: 'A home at night: a woman and child in silhouette beside a fire',
  OrgChart: 'Ownership chart: ECL (owner) → private MDO company (operator)',
  Checklist: 'Checklist of safety lessons ticking on one by one',
  NoteCard: 'On-screen note card',
  CornerTag: 'chapter name tag in the corner',
  SteamTrain: 'A steam train crossing the frame',
  Factories: 'Factory skyline with smoking chimneys',
  Steamship: 'A steamship on the river',
  OldCity: 'Old Calcutta skyline',
};

const has = (src: string, name: string) => new RegExp(`jsxs?\\d*\\(\\s*${name}\\d*,`).test(src);
const comps = (src: string) => Object.keys(VIS).filter((c) => has(src, c));
const num = (src: string, prop: string) => {
  const m = new RegExp(`\\b${prop}: (-?[\\d.]+)`).exec(src);
  return m ? Number(m[1]) : undefined;
};
const prop = (src: string, p: string) => new RegExp(`\\b${p}: `).test(src);

function visual(src: string) {
  const c = comps(src).filter((x) => !['Methane'].includes(x) || comps(src).length === 1);
  const parts = c.map((x) => VIS[x]);
  if (has(src, 'Methane') && comps(src).length > 1) parts.push(/co: true|\bco\b/.test(src) ? 'CO and CH₄ molecules overlaid' : 'CH₄ molecules overlaid');
  if (/era: "2026"/.test(src)) parts.push('2026: floodlights, cold light');
  if (/era: "1958"/.test(src) && has(src, 'Pithead')) parts.push('1958');
  if (/sky: "(\w+)"/.test(src)) parts.push(`${/sky: "(\w+)"/.exec(src)![1]} sky`);
  if (/lamp: COLD/.test(src)) parts.push('cold blue lamps (2026)');
  const labels = [...src.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  if (labels.length) parts.push(`labels: ${labels.map((l) => `"${l}"`).join(', ')}`);
  const lines = [...src.matchAll(/(?:lines|text|title): \[?"([^"]+)"/g)].map((m) => m[1]);
  if (lines.length) parts.push(`on-screen text: ${[...new Set(lines)].map((l) => `"${l}"`).join(', ')}`);
  if (has(src, 'Rec')) parts.push('corner tag "प्रतीकात्मक दृश्य" (symbolic recreation)');
  return parts.join('; ') || 'Dark frame';
}

function camera(src: string) {
  const out: string[] = [];
  const z = /z: \[([\d.]+), ([\d.]+)\]/.exec(src);
  if (z) {
    const [a, b] = [Number(z[1]), Number(z[2])];
    out.push(b > a + 0.001 ? `slow push-in ×${a}→×${b}` : b < a - 0.001 ? `slow pull-out ×${a}→×${b}` : `held frame ×${a}`);
  }
  if (/ox: "|oy: "/.test(src)) out.push('framed off-centre on the subject');
  const sk = num(src, 'shakeK');
  if (sk) out.push(sk > 0.3 ? 'violent shake' : 'handheld tremble');
  const camZ = /camZ: ([^,}]+)/.exec(src)?.[1] ?? '';
  if (/-\s*t \*/.test(camZ)) out.push('camera pulls back along the roadway');
  else if (/t \*/.test(camZ)) out.push('dolly forward along the roadway');
  else if (camZ) out.push('camera at rest in the roadway, slight drift');
  if (/vx: Math\.sin/.test(src)) out.push('lateral sway (disorientation)');
  if (/zoom: lerp/.test(src)) out.push('zoom in');
  if (/pan: [^,]*t \*/.test(src)) out.push('slow lateral track');
  if (has(src, 'CageRide')) out.push('locked inside the descending cage');
  if (!out.length) out.push(/ChapterCard|TitleCard|Statement|DateStamp|EndCard/.test(src) ? 'locked frame, slow scale-in of text' : 'locked frame with animated elements');
  return out.join('; ');
}

function characters(src: string) {
  const out: string[] = [];
  const figs = [...src.matchAll(/\{ x: [^}]*facing: "(toward|away)"[^}]*\}/g)].map((m) => m[0]);
  if (!figs.length && /\.map\(\(x, i\) => \(\{ x, z: [^}]*facing: "toward"/.test(src)) {
    out.push('4 miners standing in a row facing the camera; their cap lamps go out one by one');
  } else if (figs.length) {
    const n = figs.length;
    const toward = figs.filter((f) => /toward/.test(f)).length;
    const still = figs.filter((f) => /walk: false/.test(f)).length;
    const resc = figs.filter((f) => /rescuer: true/.test(f)).length;
    out.push(
      `${n} miner silhouette${n > 1 ? 's' : ''}` +
        (resc ? ` (${resc === n ? 'rescue team with breathing apparatus' : `${resc} rescuers`})` : '') +
        (toward === n ? ', facing camera' : toward === 0 ? ', seen from behind' : ', some facing camera, some walking away') +
        (still === n ? ', standing still' : ', walking'),
    );
  }
  const fam = num(src, 'families');
  if (fam) out.push('families waiting at the fence (women in saris, children)');
  const w = num(src, 'workers');
  if (w && has(src, 'Pithead')) out.push('workers crossing the yard');
  if (has(src, 'CoalFace') && (w === undefined || w > 0)) out.push('miners at the coal face: pick, shovel, loading');
  if (has(src, 'Woman') || has(src, 'Hearth')) out.push('a woman and child at home');
  if (has(src, 'Village')) out.push('villagers walking home');
  if (has(src, 'CageRide')) out.push('miners standing in the cage, lamps on helmets');
  if (has(src, 'Court') || has(src, 'Conference')) out.push('featureless silhouettes only');
  if (has(src, 'ShiftChange')) out.push('workers walking in single file');
  if (has(src, 'EarlyPits')) out.push('labourers working windlasses');
  if (/miners: 1/.test(src)) out.push('tiny miners in the gallery');
  return out.join('; ') || 'none';
}

function environment(src: string) {
  const out: string[] = [];
  const s = num(src, 'smoke');
  if (s || /smoke: clamp/.test(src)) out.push((s ?? 0.5) > 0.7 ? 'thick rolling smoke' : 'drifting smoke');
  if (prop(src, 'embers')) out.push('floating embers');
  if (prop(src, 'dust')) out.push('dust motes in lamp light');
  if (num(src, 'fog')) out.push('depth fog');
  if (prop(src, 'farGlow')) out.push('fire glow pulsing at the far end');
  if (prop(src, 'emergency')) out.push('red/blue emergency light pulses');
  if (prop(src, 'damage') && (num(src, 'damage') ?? 0) > 0.5) out.push('broken, tilted timber sets');
  if (/lamps: clamp\(1 - t|lamps: t < \d+ \?|lamps: 1 - fade/.test(src)) out.push('lamps fail and go dark');
  else if ((num(src, 'lamps') ?? 1) < 0.3 && prop(src, 'lamps')) out.push('only a few lamps still alight, flickering');
  if (prop(src, 'gas')) out.push('methane seeping and spreading');
  if (prop(src, 'outburst')) out.push('gas outburst from the lower seam');
  if (prop(src, 'blast')) out.push('blast front travels the gallery');
  if (prop(src, 'fire')) out.push('fires flickering along the gallery');
  if (prop(src, 'sealed')) out.push('stoppings close off the workings');
  if (prop(src, 'flood')) out.push('water rises through the workings');
  if (prop(src, 'ruler')) out.push('depth ruler grows to ~600 m with a stacked-Eiffel-tower comparison');
  if (prop(src, 'spin')) out.push('sheaves on the headframe turning');
  if (prop(src, 'broken')) out.push('fan blades crack, the fan slows and stops');
  if (has(src, 'Memorial')) out.push('diya flames flicker');
  if (has(src, 'Pithead')) out.push('chimney smoke drifting, lit windows');
  if (has(src, 'Methane')) out.push('molecules drifting');
  if (has(src, 'Village')) out.push('hearth smoke rising');
  out.push('film grain, vignette, letterbox');
  return out.join('; ');
}

const AMB: Record<string, string> = {
  mine: 'mine air: low rumble, water drips, timber creaks',
  deep: 'deep sub-bass drone and distant drips',
  surface58: 'colliery yard 1958: wind, distant steam-engine chuffs, metal clanks',
  surface26: 'site at night 2026: generator hum, low traffic',
  night26: 'night 2026: crickets, generator hum',
  history: 'archive feel: soft wind, record-crackle texture',
  court: 'room tone with a low murmur',
  room: 'room tone and a ticking clock',
  fire: 'fire roar and crackle with sub rumble',
  water: 'rushing water, pumps, drips',
  void: 'near-silence (low hum)',
  memorial: 'near-silence (low hum)',
  map: 'airy low hum',
  village: 'evening wind and birds',
};
const HIT: Record<string, string> = {
  drone: 'rising drone', cage: 'cage gate slam and rope rush', pick: 'pick strike with metallic ring', hit: 'low impact', boom: 'EXPLOSION with debris and roar',
  boomFar: 'distant muffled explosion', rumble: 'deep rumble', siren: 'siren wail', whoosh: 'whoosh', rewind: 'tape-rewind whir with clicks', bell: 'bell toll',
  heartbeat: 'heartbeat', title: 'title impact', card: 'chapter hit (low tom + bell)', tick: 'clock tick', wind: 'gust of wind', train: 'steam train chuffs and whistle',
  horn: 'factory horn', winder: 'winding engine', fan: 'ventilation fan hum', air: 'air movement', alarm: 'alarm beeps', creak: 'timber creak', hiss: 'gas hiss',
  outburst: 'gas outburst rush and thump', spark: 'sparks crackle', fireRoar: 'fire roar', rush: 'pressure rush', fanStop: 'fan winding down and clunk', bellAlarm: 'pit alarm bell',
  cough: 'coughing (breath texture)', debris: 'falling debris', steps: 'footsteps on gravel', breath: 'breathing through a mask', thud: 'heavy thud', water: 'water rush',
  stamp: 'rubber stamp', pump: 'pump thumping',
};
const TR: Record<string, string> = {
  cut: 'hard cut', fade: 'crossfade', whip: 'whip pan →', whipL: 'whip pan ←', flash: 'white flash cut (with impact)', glitch: 'glitch cut', dip: 'dip to black', zoom: 'zoom-through', wipe: 'wipe',
};
const MUSIC: Record<string, string> = {
  ch1: 'Hook: low D drone and dark pad, slow sub pulse; pulse quickens after the blast, swell, then a sparse flute (bansuri-like) phrase before the title chord',
  ch2: 'Warmer: soft pad with gentle plucked arpeggio; a short tom build for the industrial boom',
  ch3: 'Drone and slow bass pulse in the cage and the face; ticking for the gas science; a short silence; flute theme returns for the human moments',
  ch4: 'Slow rising tension: drone, dark pad, ticks accelerating, swell into chapter 5',
  ch5: 'Pulse and toms build to the blast, then STRATEGIC SILENCE through the explosion; drone returns, flute theme at the chapter end',
  ch6: 'Very sparse: heartbeat-low pulse, faint pad, then near-silence; a single piano note at the end',
  ch7: 'Low ostinato and toms for the rescue; dark pad when hope fades; flute theme at dawn',
  ch8: 'Mournful pad, slow piano arpeggio, flute theme; low pulse under the numbers',
  ch9: 'Drone and slow ticks for the inquiry; warmer pad for the reforms; music drops out at the chapter end',
  ch10: 'Drone for 2026, a silence before the map, ticks under the facts; the long build: warm pad, toms, both flute themes, held final chord',
};

// strategic silences, as in tts/sound_design_chinakuri.py
const S = (id: string) => sentById[id].t0;
const SILENCES: [number, number][] = [
  [S('l10') + 4.0, S('l11') - 0.2],
  [S('d6') - 0.15, S('d8')],
  [S('q15') + 1.2, man.chapters.find((c) => c.id === 'ch9')!.start + man.chapters.find((c) => c.id === 'ch9')!.duration + 1],
  [S('f3') + 3.9, S('f4')],
];

const chapterAt = (sec: number) => [...man.chapters].reverse().find((c) => sec >= c.start - 6) ?? man.chapters[0];

let md = `# चिनाकुरी: ज़मीन के नीचे का सच — Scene-by-scene production sheet\n\n`;
md += `VEERBAL LODHI · Hindi · ${tc(TOTAL_FRAMES / FPS)} · 1920×1080, 30 fps · ${shots.length} scenes\n\n`;
md += `Generated from the film's code by \`scripts/build-chinakuri-docs.tsx\`, so it matches what renders. Timestamps are mm:ss.s from the start of the video. `;
md += `"Hindi VO" lists the narration sentences that begin in that scene ("…continues" means the scene plays under a sentence that started earlier). `;
md += `Every person is a silhouette or a featureless figure; recreated scenes carry the corner tag "प्रतीकात्मक दृश्य".\n\n`;
md += `Global finish on every scene: warm/cool grade, vignette, film grain, 54 px letterbox bars, Hindi lower-third captions for key statements.\n\n`;

let lastCh = '';
shots.forEach((s, i) => {
  const at = s.at / FPS;
  const end = (shots[i + 1]?.at ?? TOTAL_FRAMES) / FPS;
  const src = s.render.toString();
  const ch = chapterAt(at + 0.5);
  if (ch.id !== lastCh) {
    md += `\n## ${ch.id.replace('ch', 'अध्याय ')} · ${ch.title} (${ch.titleEn})\n\n`;
    lastCh = ch.id;
  }
  const inside = sents.filter((x) => x.t0 >= at - 0.05 && x.t0 < end - 0.05);
  const under = sents.find((x) => x.t0 < at - 0.05 && x.t1 > at + 0.3);
  const vo = inside.length ? inside.map((x) => `${x.text}`).join(' ') : under ? `…continues: "${under.text.slice(0, 60)}…"` : '— (no narration)';
  const silent = SILENCES.some(([a, b]) => at < b && end > a);
  const sfx = [AMB[s.amb ?? ''] ?? 'none', ...(s.hits ?? []).map(([f, k]) => `${HIT[k] ?? k} at +${(f / FPS).toFixed(1)}s`)];
  if (s.tr === 'whip' || s.tr === 'whipL' || s.tr === 'wipe') sfx.push('whoosh on the transition');
  if (s.tr === 'flash') sfx.push('impact on the flash');
  md += `### Scene ${String(i + 1).padStart(3, '0')} · ${tc(at)}–${tc(end)} (${(end - at).toFixed(1)} s)\n\n`;
  md += `- **Hindi VO:** ${vo}\n`;
  md += `- **Visual:** ${visual(src)}\n`;
  md += `- **Camera:** ${camera(src)}\n`;
  md += `- **Character movement:** ${characters(src)}\n`;
  md += `- **Environment animation:** ${environment(src)}\n`;
  md += `- **SFX:** ${sfx.join('; ')}\n`;
  md += `- **Music:** ${silent ? 'STRATEGIC SILENCE (score drops out; ambience and SFX only) — ' : ''}${MUSIC[ch.id]}\n`;
  md += `- **Transition in:** ${TR[s.tr ?? 'cut'] ?? s.tr}\n\n`;
});
fs.writeFileSync('docs/chinakuri/SCENE_BY_SCENE.md', md);
console.log('wrote docs/chinakuri/SCENE_BY_SCENE.md', shots.length, 'scenes');
