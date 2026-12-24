// Separate Remotion entry for the thumbnail only: npx remotion still src/degree/thumb-entry.tsx Degree-Thumbnail out.png
import React from 'react';
import {Still, registerRoot} from 'remotion';
import {DegreeThumbnail} from './Thumbnail';

const ThumbRoot: React.FC = () => <Still id="Degree-Thumbnail" component={DegreeThumbnail} width={1280} height={720} />;
registerRoot(ThumbRoot);
