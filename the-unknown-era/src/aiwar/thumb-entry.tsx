// Separate Remotion entry for the thumbnail only: npx remotion still src/aiwar/thumb-entry.tsx AIWar-Thumbnail out.png
import React from 'react';
import {Still, registerRoot} from 'remotion';
import {AIWarThumbnail} from './Thumbnail';

const ThumbRoot: React.FC = () => <Still id="AIWar-Thumbnail" component={AIWarThumbnail} width={1280} height={720} />;
registerRoot(ThumbRoot);
