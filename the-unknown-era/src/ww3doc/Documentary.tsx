/**
 * THE UNKNOWN ERA — "Could AI Start World War 3?" (10:00, 1920×1080, 30 fps)
 * One continuous shot list anchored to the Kokoro narration manifest, plus narration,
 * music and sound-design tracks.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Shot, ShotList} from './components/Shots';
import {Caption} from './components/FX';
import {CHAPTERS, FPS, TOTAL_FRAMES, allCaptions} from './lib/time';
import {Finishing, introShots} from './scenes/Intro';
import {ch1Shots} from './scenes/ArmsRace';
import {ch2Shots} from './scenes/Machines';
import {ch3Shots} from './scenes/WrongSignal';
import {ch4Shots} from './scenes/Nuclear';
import {ch5Shots} from './scenes/PowerRace';
import {ch6Shots} from './scenes/Humans';
import {finalShots} from './scenes/Final';

export const allShots = (): Shot[] => [...introShots(), ...ch1Shots(), ...ch2Shots(), ...ch3Shots(), ...ch4Shots(), ...ch5Shots(), ...ch6Shots(), ...finalShots()];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {allCaptions().map((c) =>
        frame >= c.from && frame < Math.max(c.to, c.from + 110) ? <Caption key={c.id} text={c.caption} t={frame - c.from} d={Math.max(c.to, c.from + 110) - c.from} /> : null,
      )}
    </>
  );
};

export const Documentary: React.FC<{audio?: boolean; score?: boolean}> = ({audio = true, score = false}) => {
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
      {audio && score ? <Audio src={staticFile('ww3doc/audio/score.wav')} /> : null}
    </AbsoluteFill>
  );
};
