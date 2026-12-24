/**
 * THE UNKNOWN ERA — "America vs China: The Secret War for AI Supremacy" (13:37, 1920×1080, 30 fps)
 * One continuous shot list anchored to the Kokoro narration manifest, chapter tags, captions, narration and score.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Caption, ChapterTag} from '../ww3doc/components/FX';
import {Shot, ShotList} from '../ww3doc/components/Shots';
import {Finishing} from '../aidoc/scenes/common';
import {CHAPTERS, FPS, TOTAL_FRAMES, allCaptions} from './lib/time';
import {introShots} from './scenes/Intro';
import {chipsShots} from './scenes/Chips';
import {nvidiaShots} from './scenes/Nvidia';
import {chinaShots} from './scenes/China';
import {chipWarShots} from './scenes/ChipWar';
import {trumpShots} from './scenes/Trump';
import {h200Shots} from './scenes/H200';
import {muskShots} from './scenes/Musk';
import {energyShots} from './scenes/Energy';
import {finalShots} from './scenes/Final';

export const allShots = (): Shot[] => [...introShots(), ...chipsShots(), ...nvidiaShots(), ...chinaShots(), ...chipWarShots(), ...trumpShots(), ...h200Shots(), ...muskShots(), ...energyShots(), ...finalShots()];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {allCaptions().map((c) => {
        const to = Math.max(c.to, c.from + 110);
        return frame >= c.from && frame < to ? <Caption key={c.id} text={c.caption} t={frame - c.from} d={to - c.from} /> : null;
      })}
    </>
  );
};

/** "CHAPTER 0N" tags at the start of chapters 2–10 (the hook runs untitled into the title card) */
const ChapterTags: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {CHAPTERS.slice(1).map((ch, i) => {
        const from = Math.round(ch.start * FPS);
        return frame >= from && frame < from + 160 ? <ChapterTag key={ch.id} num={i + 2} title={ch.title} t={frame - from} d={160} /> : null;
      })}
    </>
  );
};

export const AIWarDocumentary: React.FC<{audio?: boolean; score?: boolean}> = ({audio = true, score = false}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ShotList shots={allShots()} end={TOTAL_FRAMES} />
      <ChapterTags />
      <Captions />
      <Finishing t={frame} />
      {audio
        ? CHAPTERS.map((ch) => (
            <Sequence key={ch.id} from={Math.round(ch.start * FPS)} durationInFrames={Math.ceil(ch.duration * FPS) + 2}>
              <Audio src={staticFile(ch.file)} />
            </Sequence>
          ))
        : null}
      {audio && score ? <Audio src={staticFile('aiwar/audio/score.wav')} /> : null}
    </AbsoluteFill>
  );
};
