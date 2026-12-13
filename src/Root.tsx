import React from 'react';
import { Composition } from 'remotion';
import { VerticalVideo, verticalVideoSchema } from './VerticalVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VerticalShort"
        component={VerticalVideo}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={verticalVideoSchema}
        defaultProps={{
          backgroundColor: '#0f172a',
          accentColor: '#facc15',
          mediaType: 'none',
          mediaSrc: '',
          backgroundScenes: [
            {
              type: 'solid',
              color: '#0f172a',
              startFrame: 0,
              durationFrames: 100,
            },
            {
              type: 'solid',
              color: '#1e1b4b',
              startFrame: 100,
              durationFrames: 100,
            },
            {
              type: 'solid',
              color: '#172554',
              startFrame: 200,
              durationFrames: 100,
            },
          ],
          voiceovers: [],
          duckAttackFrames: 10,
          duckReleaseFrames: 18,
          musicSrc: '',
          musicVolume: 0.35,
          duckedVolume: 0.12,
          cutSfxSrc: '',
          cutSfxVolume: 0.3,
          captionSfxSrc: '',
          captionSfxVolume: 0.25,
          captions: [
            {
              text: 'STOP SCROLLING!',
              startFrame: 15,
              durationFrames: 60,
              wordsTiming: [
                { word: 'STOP', startFrame: 0, endFrame: 22 },
                { word: 'SCROLLING!', startFrame: 22, endFrame: 60 },
              ],
              glideFrames: 6,
              transitionType: 'slide-left',
              transitionFrames: 10,
            },
            {
              text: 'This video was built',
              startFrame: 75,
              durationFrames: 60,
              glideFrames: 6,
              transitionType: 'wipe-right',
              transitionFrames: 12,
            },
            {
              text: '100% with React code.',
              startFrame: 135,
              durationFrames: 75,
              glideFrames: 6,
              transitionType: 'wipe-down',
              transitionFrames: 12,
            },
          ],
          outro: {
            enabled: true,
            startFrame: 225,
            durationFrames: 75,
            headline: 'Part 2 Coming Soon',
            subtext: 'Save this post and follow for more short stories.',
            ctaLabel: 'Follow Now',
            handle: '@yourhandle',
          },
          progressBar: {
            enabled: true,
            position: 'top',
            thickness: 8,
            trackColor: 'rgba(255, 255, 255, 0.18)',
          },
        }}
      />
    </>
  );
};
