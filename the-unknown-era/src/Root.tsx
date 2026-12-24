import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {CharacterSheet} from './CharacterSheet';
import {UnknownEraVideo} from './Video';
import {ThumbnailLandscape, ThumbnailVertical} from './Thumbnail';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';
import {FPS, HEIGHT, SCENES, TOTAL_FRAMES, WIDTH} from './timeline';
import {AnalystTest} from './ww3/AnalystTest';
import {CommandCenterTest} from './ww3/CommandCenter';
import {EarthShot} from './ww3/EarthShot';
import {WW3_FPS, WW3_HEIGHT, WW3_WIDTH} from './ww3/timeline';
import {StickCharacterSheet} from './stickdoc/CharacterSheet';
import {GaitStrip} from './stickdoc/dev/Strip';
import {DevMaps} from './ww3doc/DevSheet';
import {Documentary} from './ww3doc/Documentary';
import {WW3Thumbnail} from './ww3doc/Thumbnail';
import {TOTAL_FRAMES as WW3DOC_FRAMES} from './ww3doc/lib/time';
import {SHORTS, WW3Short} from './ww3shorts/Short';
import {CastSheet} from './aidoc/dev/CastSheet';
import {AIDocumentary} from './aidoc/Documentary';
import {AIThumbnail} from './aidoc/Thumbnail';
import {AIThumbnail3D} from './aidoc/Thumbnail3D';
import {TOTAL_FRAMES as AIDOC_FRAMES} from './aidoc/lib/time';
import {AIDOC_SHORTS, AIDocShort} from './aidocshorts/Short';
import {AIWarDocumentary} from './aiwar/Documentary';
import {TOTAL_FRAMES as AIWAR_FRAMES} from './aiwar/lib/time';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="UnknownEraAI" component={UnknownEraVideo} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOTAL_FRAMES} />
    <Folder name="Scenes">
      <Composition id="Scene01-Hook" component={Scene01} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={SCENES.s1.duration} />
      <Composition id="Scene02-ElonWarning" component={Scene02} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={SCENES.s2.duration} />
      <Composition id="Scene03-Machines" component={Scene03} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={SCENES.s3.duration} />
      <Composition id="Scene04-Control" component={Scene04} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={SCENES.s4.duration} />
      <Composition id="Scene05-Future" component={Scene05} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={SCENES.s5.duration} />
    </Folder>
    <Folder name="Thumbnails">
      <Still id="Thumbnail-Vertical" component={ThumbnailVertical} width={1080} height={1920} />
      <Still id="Thumbnail-Landscape" component={ThumbnailLandscape} width={1280} height={720} />
    </Folder>
    <Folder name="WW3-Test">
      <Composition id="WW3-Room" component={CommandCenterTest} width={WW3_WIDTH} height={WW3_HEIGHT} fps={WW3_FPS} durationInFrames={300} />
      <Composition id="WW3-AnalystTest" component={AnalystTest} width={WW3_WIDTH} height={WW3_HEIGHT} fps={WW3_FPS} durationInFrames={60} />
      <Composition id="WW3-Earth" component={EarthShot} width={WW3_WIDTH} height={WW3_HEIGHT} fps={WW3_FPS} durationInFrames={92} />
    </Folder>
    <Folder name="StickDoc">
      <Composition id="StickDoc-GaitStrip" component={GaitStrip} width={1920} height={1080} fps={30} durationInFrames={1} />
      <Composition id="StickDoc-CharacterSheet" component={StickCharacterSheet} width={1920} height={1080} fps={30} durationInFrames={90} />
    </Folder>
    <Folder name="WW3Doc">
      <Composition id="WW3Doc-Full" component={Documentary} width={1920} height={1080} fps={30} durationInFrames={WW3DOC_FRAMES} defaultProps={{audio: true, score: true}} />
      <Composition id="WW3Doc-Preview60" component={Documentary} width={1920} height={1080} fps={30} durationInFrames={1800} defaultProps={{audio: true, score: true}} />
      <Still id="WW3Doc-Thumbnail" component={WW3Thumbnail} width={1280} height={720} />
    </Folder>
    <Folder name="WW3Shorts">
      {SHORTS.map((s) => (
        <Composition key={s.id} id={`WW3Short-${s.id}`} component={WW3Short} width={1080} height={1920} fps={30} durationInFrames={s.duration} defaultProps={{id: s.id}} />
      ))}
    </Folder>
    <Folder name="AIDoc">
      <Composition id="AIDoc-Full" component={AIDocumentary} width={1920} height={1080} fps={30} durationInFrames={AIDOC_FRAMES} defaultProps={{audio: true, score: true}} />
      <Composition id="AIDoc-Silent" component={AIDocumentary} width={1920} height={1080} fps={30} durationInFrames={AIDOC_FRAMES} defaultProps={{audio: false, score: false}} />
      <Still id="AIDoc-Thumbnail" component={AIThumbnail} width={1280} height={720} />
      <Still id="AIDoc-Thumbnail3D" component={AIThumbnail3D} width={1280} height={720} />
    </Folder>
    <Folder name="AIDocShorts">
      {AIDOC_SHORTS.map((s) => (
        <Composition key={s.id} id={`AIDocShort-${s.id}`} component={AIDocShort} width={1080} height={1920} fps={30} durationInFrames={s.duration} defaultProps={{id: s.id}} />
      ))}
    </Folder>
    <Folder name="AIWar">
      <Composition id="AIWar-Full" component={AIWarDocumentary} width={1920} height={1080} fps={30} durationInFrames={AIWAR_FRAMES} defaultProps={{audio: true, score: true}} />
      <Composition id="AIWar-Silent" component={AIWarDocumentary} width={1920} height={1080} fps={30} durationInFrames={AIWAR_FRAMES} defaultProps={{audio: false, score: false}} />
    </Folder>
    <Folder name="AIDoc-Dev">
      <Composition id="AIDoc-Cast" component={CastSheet} width={1920} height={1080} fps={30} durationInFrames={60} />
    </Folder>
    <Folder name="WW3Doc-Dev">
      <Composition id="WW3Doc-DevMaps" component={DevMaps} width={1920} height={1080} fps={30} durationInFrames={60} defaultProps={{mode: 'a'}} />
      <Composition id="WW3Doc-DevGlobe" component={DevMaps} width={1920} height={1080} fps={30} durationInFrames={60} defaultProps={{mode: 'b'}} />
    </Folder>
    <Folder name="Dev">
      <Composition id="CharacterSheet" component={CharacterSheet} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={90} />
    </Folder>
  </>
);
