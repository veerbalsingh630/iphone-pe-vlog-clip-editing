import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';
import {ColorGrade, FilmGrain, Vignette} from './components/Effects';
import {ImpactCut} from './components/Transitions';
import {Subtitles} from './components/Subtitles';
import {SoundDesign} from './components/SoundDesign';
import {SCENES} from './timeline';

/**
 * THE UNKNOWN ERA — "What Happens When AI Becomes Smarter Than Us?"
 * 1080x1920 · 30 fps · 1800 frames (60.0 s).
 *
 * Every scene sits in its exact window from the brief; cut treatments are
 * overlays, so they never shift timing. Narration, captions and SFX are all
 * placed on the master timeline.
 */
export const UnknownEraVideo: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="Scene 1 · The hook (0–7 s)" from={SCENES.s1.from} durationInFrames={SCENES.s1.duration}>
      <Scene01 />
    </Sequence>
    <Sequence name="Scene 2 · Elon Musk's AI warning (7–18 s)" from={SCENES.s2.from} durationInFrames={SCENES.s2.duration}>
      <Scene02 />
    </Sequence>
    <Sequence name="Scene 3 · Humans vs machines (18–32 s)" from={SCENES.s3.from} durationInFrames={SCENES.s3.duration}>
      <Scene03 />
    </Sequence>
    <Sequence name="Scene 4 · Can we control it? (32–47 s)" from={SCENES.s4.from} durationInFrames={SCENES.s4.duration}>
      <Scene04 />
    </Sequence>
    <Sequence name="Scene 5 · Who controls the future (47–60 s)" from={SCENES.s5.from} durationInFrames={SCENES.s5.duration}>
      <Scene05 />
    </Sequence>

    {/* scene-boundary impacts */}
    <ImpactCut at={SCENES.s2.from} seed="cut2" color="#cfefff" />
    <ImpactCut at={SCENES.s3.from} seed="cut3" color="#ffffff" />
    <ImpactCut at={SCENES.s4.from} seed="cut4" color="#ff2a3a" />
    <ImpactCut at={SCENES.s5.from} seed="cut5" color="#bfefff" />

    {/* final look: grade, vignette, grain */}
    <ColorGrade />
    <Vignette />
    <FilmGrain />

    {/* captions stop when the final title card takes over (56.25 s) */}
    <Subtitles hideFrom={56.25} />
    <SoundDesign />
  </AbsoluteFill>
);
