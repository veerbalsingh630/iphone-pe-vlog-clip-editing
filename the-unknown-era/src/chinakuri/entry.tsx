// Remotion entry for "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI):
//   npx remotion render src/chinakuri/entry.tsx Chinakuri-Silent out/chinakuri-video.mp4
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Dev} from './dev/Dev';
import {ChinakuriDocumentary} from './Documentary';
import {TOTAL_FRAMES} from './lib/time';

const Root: React.FC = () => (
  <>
    <Composition id="Chinakuri-Full" component={ChinakuriDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: true, bed: true}} />
    <Composition id="Chinakuri-Silent" component={ChinakuriDocumentary} width={1920} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{audio: false, bed: false}} />
    <Composition id="Chinakuri-Dev" component={Dev} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{scene: 'tunnel'}} />
  </>
);
registerRoot(Root);
