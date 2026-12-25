/**
 * VEERBAL LODHI — "चिनाकुरी: ज़मीन के नीचे का सच" (11:49, 1920×1080, 30 fps, Hindi)
 * One continuous shot list anchored to the Hindi narration (ElevenLabs Brian, 1.2x), Hindi captions for key statements,
 * film finish, narration and (when mixed) the sound-design/score bed.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ShotList} from '../ww3doc/components/Shots';
import {Finish} from './components/Atmos';
import {Caption} from './components/Cards';
import {HideTags} from './components/Extras';
import {loadFonts} from './lib/fonts';
import {allCaptions, CHAPTERS, FPS, TOTAL_FRAMES} from './lib/time';
import type {CShot} from './scenes/kit';
import {part1} from './scenes/Part1';
import {part2} from './scenes/Part2';
import {part3} from './scenes/Part3';

loadFonts();

export const allShots = (): CShot[] => [...part1(), ...part2(), ...part3()].sort((a, b) => a.at - b.at);

/** captions already shown on screen in another form (date stamps, name card, timelines, toll cards, org chart) */
const SHOWN_ELSEWHERE = new Set(['h6', 'd1', 'f1', 'b7', 'b8', 'c3', 'q12', 'f2', 'f23']);

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const caps = allCaptions().filter((c) => !SHOWN_ELSEWHERE.has(c.id));
  return (
    <>
      {caps.map((c, i) => {
        // stay up at least ~3.7 s, but leave before the next caption arrives
        const next = caps[i + 1]?.from ?? Infinity;
        const to = Math.min(Math.max(c.to + 12, c.from + 110), next - 2);
        return frame >= c.from && frame < to ? <Caption key={c.id} text={c.caption} t={frame - c.from} d={to - c.from} /> : null;
      })}
    </>
  );
};

export const ChinakuriDocumentary: React.FC<{audio?: boolean; bed?: boolean; hideChapterTags?: boolean}> = ({audio = true, bed = false, hideChapterTags = false}) => {
  const frame = useCurrentFrame();
  return (
    <HideTags.Provider value={hideChapterTags}>
      <AbsoluteFill style={{background: '#000'}}>
        <ShotList shots={allShots()} end={TOTAL_FRAMES} />
        <Captions />
        <Finish t={frame} />
        {audio
          ? CHAPTERS.map((ch) => (
              <Sequence key={ch.id} from={Math.round(ch.start * FPS)} durationInFrames={Math.ceil(ch.duration * FPS) + 2}>
                <Audio src={staticFile(ch.file)} />
              </Sequence>
            ))
          : null}
        {audio && bed ? <Audio src={staticFile('chinakuri/audio/bed.wav')} /> : null}
      </AbsoluteFill>
    </HideTags.Provider>
  );
};
