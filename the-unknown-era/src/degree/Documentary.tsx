/**
 * THE UNKNOWN ERA — "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk" (10:43, 1920×1080, 30 fps)
 * One continuous shot list anchored to the Kokoro narration manifest, chapter tags, captions, narration and score.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Caption, ChapterTag} from '../ww3doc/components/FX';
import {Shot, ShotList} from '../ww3doc/components/Shots';
import {Finishing} from '../aidoc/scenes/common';
import {CHAPTERS, FPS, TOTAL_FRAMES, allCaptions} from './lib/time';
import {introShots} from './scenes/Intro';
import {worldShots} from './scenes/World';
import {educationShots} from './scenes/Education';
import {muskShots} from './scenes/Musk';
import {replaceShots} from './scenes/Replace';
import {universityShots} from './scenes/University';
import {skillsShots} from './scenes/Skills';
import {bigQuestionShots} from './scenes/BigQuestion';
import {finalShots} from './scenes/Final';

export const allShots = (): Shot[] => [...introShots(), ...worldShots(), ...educationShots(), ...muskShots(), ...replaceShots(), ...universityShots(), ...skillsShots(), ...bigQuestionShots(), ...finalShots()];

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

/** "CHAPTER 0N" tags at the start of chapters 2–9 (the hook runs untitled into the title card) */
const ChapterTags: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {CHAPTERS.slice(1).map((ch, i) => {
        const from = Math.round(ch.start * FPS);
        return frame >= from && frame < from + 150 ? <ChapterTag key={ch.id} num={i + 2} title={ch.title} t={frame - from} d={150} /> : null;
      })}
    </>
  );
};

export const DegreeDocumentary: React.FC<{audio?: boolean; score?: boolean; hideChapterTags?: boolean}> = ({audio = true, score = false, hideChapterTags = false}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ShotList shots={allShots()} end={TOTAL_FRAMES} />
      {hideChapterTags ? null : <ChapterTags />}
      <Captions />
      <Finishing t={frame} />
      {audio
        ? CHAPTERS.map((ch) => (
            <Sequence key={ch.id} from={Math.round(ch.start * FPS)} durationInFrames={Math.ceil(ch.duration * FPS) + 2}>
              <Audio src={staticFile(ch.file)} />
            </Sequence>
          ))
        : null}
      {audio && score ? <Audio src={staticFile('degree/audio/score.wav')} /> : null}
    </AbsoluteFill>
  );
};
