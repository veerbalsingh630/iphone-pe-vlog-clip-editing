// Remotion entry for "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI):
//   npx remotion render src/chinakuri/entry.tsx Chinakuri-Silent out/chinakuri-video.mp4
//   Shorts (Chinakuri-Short-1..5): scripts/render-chinakuri-shorts.sh
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CHINAKURI_SHORTS, ChinakuriShort} from '../chinakurishorts/Short';
import {Dev} from './dev/Dev';
import {ChinakuriDocumentary} from './Documentary';
import {TOTAL_FRAMES} from './lib/time';

const Root: React.FC = () => (
  <>
    <Composition id="Chinakuri-Full" component={ChinakuriDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: true, bed: true}} />
    <Composition id="Chinakuri-Silent" component={ChinakuriDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: false, bed: false}} />
    {CHINAKURI_SHORTS.map((s) => (
      <Composition key={s.id} id={`Chinakuri-Short-${s.id}`} component={ChinakuriShort} width={1080} height={1920} fps={30} durationInFrames={s.duration} defaultProps={{id: s.id}} />
    ))}
    <Composition id="Chinakuri-Dev" component={Dev} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{scene: 'tunnel'}} />
  </>
);
registerRoot(Root);
