// Separate Remotion entry for the Gwalior-to-Panipat vlog: npx remotion render src/vlog/entry.tsx Vlog-Panipat out.mp4
import React from 'react';
import {Composition, Still, registerRoot} from 'remotion';
import {VlogThumbnail} from './Thumbnail';
import {ThumbBale, ThumbShop} from './Thumbnail2';
import {Vlog, VLOG_TOTAL} from './Vlog';

const VlogRoot: React.FC = () => (
  <>
    <Composition id="Vlog-Panipat" component={Vlog} width={1920} height={1080} fps={30} durationInFrames={VLOG_TOTAL} />
    <Still id="Vlog-Thumbnail" component={VlogThumbnail} width={1280} height={720} />
    <Still id="Vlog-Thumb-Bale" component={ThumbBale} width={1280} height={720} />
    <Still id="Vlog-Thumb-Shop" component={ThumbShop} width={1280} height={720} />
  </>
);
registerRoot(VlogRoot);
