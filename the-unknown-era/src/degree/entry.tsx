// Separate Remotion entry for "What If Your College Degree Becomes WORTHLESS Tomorrow?":
//   npx remotion render src/degree/entry.tsx Degree-Silent out.mp4
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DegreeDocumentary} from './Documentary';
import {TOTAL_FRAMES} from './lib/time';
import {DEGREE_SHORTS, DegreeShort} from '../degreeshorts/Short';

const DegreeRoot: React.FC = () => (
  <>
    <Composition id="Degree-Full" component={DegreeDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: true, score: true}} />
    <Composition id="Degree-Silent" component={DegreeDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: false, score: false, hideChapterTags: false}} />
    {DEGREE_SHORTS.map((s) => (
      <Composition key={s.id} id={`Degree-Short-${s.id}`} component={DegreeShort} width={1080} height={1920} fps={30} durationInFrames={s.duration} defaultProps={{id: s.id}} />
    ))}
  </>
);
registerRoot(DegreeRoot);
