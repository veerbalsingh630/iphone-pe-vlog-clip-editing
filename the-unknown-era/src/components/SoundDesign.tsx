import React from 'react';
import {Audio} from '@remotion/media';
import {interpolate, Sequence, staticFile} from 'remotion';
import {FPS, TOTAL_FRAMES} from '../timeline';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Master fade: the last 1.5 s decays to silence so no tail is chopped at 60.0 s. */
const FADE_FROM = TOTAL_FRAMES - 45;
const tail = (globalFrame: number) => interpolate(globalFrame, [FADE_FROM, TOTAL_FRAMES - 1], [1, 0], CLAMP);

/**
 * Full soundtrack:
 *  - Kokoro narration (public/audio/narration.wav, already placed in time)
 *  - original dark score (public/music/dark-cinematic-score.wav, pre-ducked
 *    under the narration by scripts/generate_sound_design.py)
 *  - cue-sheet of synthesized SFX, each placed on the beat it supports.
 */

type Cue = {at: number; sfx: string; vol: number; name: string};

// at = seconds on the master timeline. Risers are placed so their peak lands on the cut.
const CUES: Cue[] = [
  // SCENE 1 — THE HOOK
  {at: 0.0, sfx: 'city-ambience', vol: 0.5, name: 'City rain ambience'},
  {at: 0.08, sfx: 'braam', vol: 0.5, name: 'Hook braam'},
  {at: 0.15, sfx: 'eye-ignite', vol: 0.45, name: 'AI eye opens'},
  {at: 2.2, sfx: 'whoosh-fast', vol: 0.4, name: 'Cut to street'},
  {at: 2.35, sfx: 'scanner', vol: 0.4, name: 'Crowd scan'},
  {at: 2.7, sfx: 'data-blips', vol: 0.28, name: 'Face ID blips'},
  {at: 2.55, sfx: 'riser', vol: 0.32, name: 'Riser into title'},
  {at: 4.6, sfx: 'glitch', vol: 0.45, name: 'Cut to face'},
  {at: 4.65, sfx: 'scanner', vol: 0.35, name: 'Morph scan'},
  {at: 5.05, sfx: 'impact', vol: 0.48, name: 'Title slam'},
  {at: 5.4, sfx: 'reverse-swell', vol: 0.45, name: 'Swell into scene 2'},
  // SCENE 2 — ELON MUSK'S WARNING
  {at: 7.0, sfx: 'braam', vol: 0.4, name: 'Scene 2 braam'},
  {at: 7.0, sfx: 'impact-soft', vol: 0.34, name: 'Scene 2 hit'},
  {at: 7.25, sfx: 'shimmer', vol: 0.3, name: 'Neural shimmer'},
  {at: 8.2, sfx: 'data-blips-2', vol: 0.2, name: 'Network chatter'},
  {at: 10.55, sfx: 'whoosh', vol: 0.35, name: 'Cut to close-up'},
  {at: 10.7, sfx: 'type-on', vol: 0.3, name: 'Lower third'},
  {at: 13.62, sfx: 'whoosh-fast', vol: 0.45, name: 'Cut to data center'},
  {at: 13.67, sfx: 'hum', vol: 0.5, name: 'Server hum'},
  {at: 14.2, sfx: 'type-on', vol: 0.3, name: 'xAI chip'},
  {at: 15.67, sfx: 'glitch-2', vol: 0.35, name: 'Cut to brain'},
  {at: 15.8, sfx: 'data-blips', vol: 0.3, name: 'Brain synapses'},
  {at: 14.0, sfx: 'riser-long', vol: 0.4, name: 'Race riser'},
  // SCENE 3 — THE AI REVOLUTION
  {at: 18.0, sfx: 'impact', vol: 0.55, name: 'Scene 3 impact'},
  {at: 17.95, sfx: 'glitch-3', vol: 0.35, name: 'Scene 3 glitch'},
  {at: 18.3, sfx: 'type-on', vol: 0.3, name: 'Blueprint routing'},
  {at: 19.0, sfx: 'data-blips-2', vol: 0.25, name: 'Design compute'},
  {at: 20.2, sfx: 'servo-3', vol: 0.3, name: 'Chip extrude'},
  {at: 21.0, sfx: 'whoosh-fast', vol: 0.45, name: 'Cut to factory'},
  {at: 21.08, sfx: 'clank', vol: 0.45, name: 'Factory clank'},
  {at: 21.15, sfx: 'servo-2', vol: 0.4, name: 'Arm servo'},
  {at: 21.1, sfx: 'sparks', vol: 0.4, name: 'Welding sparks'},
  {at: 22.82, sfx: 'whoosh-fast', vol: 0.4, name: 'Cut to globe'},
  {at: 22.9, sfx: 'data-blips-2', vol: 0.32, name: 'Global systems'},
  {at: 24.62, sfx: 'whoosh', vol: 0.32, name: 'Cut to robot hands'},
  {at: 24.8, sfx: 'servo-3', vol: 0.38, name: 'Precision servo'},
  {at: 26.7, sfx: 'servo-2', vol: 0.32, name: 'Assembly line'},
  {at: 26.75, sfx: 'clank', vol: 0.3, name: 'Assembly clank'},
  {at: 26.2, sfx: 'riser', vol: 0.4, name: 'Riser into title'},
  {at: 28.7, sfx: 'impact', vol: 0.55, name: 'HUMANS VS MACHINES'},
  {at: 28.7, sfx: 'braam', vol: 0.36, name: 'Versus braam'},
  // SCENE 4 — WHEN AI GETS TOO SMART
  {at: 32.0, sfx: 'sub-drop', vol: 0.4, name: 'Scene 4 drop'},
  {at: 32.0, sfx: 'impact-soft', vol: 0.34, name: 'Scene 4 hit'},
  {at: 32.6, sfx: 'heartbeat', vol: 0.45, name: 'Heartbeat 1'},
  {at: 33.7, sfx: 'heartbeat', vol: 0.45, name: 'Heartbeat 2'},
  {at: 34.8, sfx: 'heartbeat', vol: 0.5, name: 'Heartbeat 3'},
  {at: 33.4, sfx: 'servo', vol: 0.3, name: 'Robot head tilt'},
  {at: 35.4, sfx: 'eye-ignite', vol: 0.55, name: 'Robot eye ignites'},
  {at: 35.6, sfx: 'servo-3', vol: 0.3, name: 'Aperture'},
  {at: 37.5, sfx: 'glitch', vol: 0.4, name: 'Cut to monitors'},
  {at: 37.6, sfx: 'data-blips-2', vol: 0.32, name: 'Rapid evolution'},
  {at: 38.8, sfx: 'glitch-2', vol: 0.25, name: 'Monitor glitch'},
  {at: 39.9, sfx: 'whoosh-down', vol: 0.35, name: 'Cut to human'},
  {at: 40.2, sfx: 'heartbeat', vol: 0.55, name: 'Heartbeat 4'},
  {at: 41.2, sfx: 'heartbeat', vol: 0.55, name: 'Heartbeat 5'},
  {at: 42.2, sfx: 'heartbeat', vol: 0.6, name: 'Heartbeat 6'},
  {at: 42.8, sfx: 'impact', vol: 0.55, name: 'CAN WE CONTROL'},
  {at: 42.8, sfx: 'braam', vol: 0.36, name: 'Control braam'},
  {at: 43.0, sfx: 'riser-long', vol: 0.42, name: 'Riser into finale'},
  // SCENE 5 — THE FINAL TWIST
  {at: 47.0, sfx: 'braam', vol: 0.4, name: 'Scene 5 braam'},
  {at: 47.0, sfx: 'impact-soft', vol: 0.34, name: 'Scene 5 hit'},
  {at: 47.4, sfx: 'shimmer', vol: 0.3, name: 'Network shimmer'},
  {at: 51.3, sfx: 'whoosh', vol: 0.32, name: 'Cut to Earth'},
  {at: 51.45, sfx: 'data-blips', vol: 0.25, name: 'Planet links'},
  {at: 54.2, sfx: 'whoosh', vol: 0.28, name: 'Cut to hands'},
  {at: 54.4, sfx: 'shimmer', vol: 0.28, name: 'Hands shimmer'},
  {at: 53.7, sfx: 'riser', vol: 0.38, name: 'Riser into black'},
  {at: 56.2, sfx: 'sub-drop', vol: 0.5, name: 'Cut to black'},
  {at: 56.3, sfx: 'glitch-2', vol: 0.25, name: 'WHO'},
  {at: 56.58, sfx: 'glitch-2', vol: 0.25, name: 'CONTROL'},
  {at: 57.23, sfx: 'glitch-2', vol: 0.25, name: 'FUTURE'},
  {at: 57.95, sfx: 'braam-final', vol: 0.5, name: 'Logo braam'},
  {at: 57.95, sfx: 'impact', vol: 0.46, name: 'Logo impact'},
  {at: 58.05, sfx: 'shimmer', vol: 0.3, name: 'Logo shimmer'},
];

export const SoundDesign: React.FC = () => (
  <>
    <Audio name="Narration (Kokoro am_adam)" src={staticFile('audio/narration.wav')} volume={1} />
    <Audio
      name="Score"
      src={staticFile('music/dark-cinematic-score.wav')}
      volume={(f) => interpolate(f, [0, 6], [0, 0.42], CLAMP) * tail(f)}
    />
    {CUES.map((c, i) => {
      const from = Math.round(c.at * FPS);
      return (
        <Sequence key={i} from={from} name={`SFX ${c.name}`} layout="none">
          <Audio src={staticFile(`sound-effects/${c.sfx}.wav`)} volume={(f) => c.vol * tail(from + f)} />
        </Sequence>
      );
    })}
  </>
);
