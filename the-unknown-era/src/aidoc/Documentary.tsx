/**
 * THE UNKNOWN ERA — "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy" (7:00, 1920×1080, 30 fps)
 * One continuous shot list anchored to the Kokoro narration manifest, plus narration and score tracks.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Caption} from '../ww3doc/components/FX';
import {Shot, ShotList} from '../ww3doc/components/Shots';
import {CHAPTERS, FPS, TOTAL_FRAMES, allCaptions} from './lib/time';
import {Finishing} from './scenes/common';
import {introShots} from './scenes/Intro';
import {ch1Shots} from './scenes/Nvidia';
import {ch2Shots} from './scenes/Musk';
import {ch3Shots} from './scenes/Trump';
import {ch4Shots} from './scenes/China';
import {ch5Shots} from './scenes/Future';
import {finalShots} from './scenes/Final';

export const allShots = (): Shot[] => [...introShots(), ...ch1Shots(), ...ch2Shots(), ...ch3Shots(), ...ch4Shots(), ...ch5Shots(), ...finalShots()];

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

export const AIDocumentary: React.FC<{audio?: boolean; score?: boolean}> = ({audio = true, score = false}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ShotList shots={allShots()} end={TOTAL_FRAMES} />
      <Captions />
      <Finishing t={frame} />
      {audio
        ? CHAPTERS.map((ch) => (
            <Sequence key={ch.id} from={Math.round(ch.start * FPS)} durationInFrames={Math.ceil(ch.duration * FPS) + 2}>
              <Audio src={staticFile(ch.file)} />
            </Sequence>
          ))
        : null}
      {audio && score ? <Audio src={staticFile('aidoc/audio/score.wav')} /> : null}
    </AbsoluteFill>
  );
};
