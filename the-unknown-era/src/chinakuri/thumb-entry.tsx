// Thumbnails for the Chinakuri film: npx remotion still src/chinakuri/thumb-entry.tsx Chinakuri-Thumb out.png --props='{"variant":"A"}' --scale=0.6667
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ChinakuriThumb, ThumbVariant} from './Thumbnail';

const Root: React.FC = () => <Composition id="Chinakuri-Thumb" component={ChinakuriThumb} width={1920} height={1080} fps={30} durationInFrames={1} defaultProps={{variant: 'A' as ThumbVariant}} />;
registerRoot(Root);
