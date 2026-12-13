import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import {
  AnimatedCaption,
  CaptionTransitionType,
  WordTiming,
} from './AnimatedCaption';
import { OutroCard } from './OutroCard';

const sceneSchema = z.object({
  type: z.enum(['solid', 'image', 'video']),
  color: z.string().optional(),
  src: z.string().optional(),
  startFrame: z.number(),
  durationFrames: z.number(),
  zoomStart: z.number().optional(),
  zoomEnd: z.number().optional(),
  panXStart: z.number().optional(),
  panXEnd: z.number().optional(),
  panYStart: z.number().optional(),
  panYEnd: z.number().optional(),
});

const voiceoverSchema = z.object({
  src: z.string(),
  startFrame: z.number(),
  durationFrames: z.number(),
  volume: z.number().optional(),
});

const wordTimingSchema = z.object({
  word: z.string(),
  startFrame: z.number(),
  endFrame: z.number(),
});

const captionSchema = z.object({
  text: z.string(),
  startFrame: z.number(),
  durationFrames: z.number(),
  wordsTiming: z.array(wordTimingSchema).optional(),
  glideFrames: z.number().optional(),
  transitionType: z
    .enum(['none', 'slide-left', 'slide-up', 'wipe-right', 'wipe-down'])
    .optional(),
  transitionFrames: z.number().optional(),
});

const outroSchema = z.object({
  enabled: z.boolean(),
  startFrame: z.number(),
  durationFrames: z.number(),
  headline: z.string(),
  subtext: z.string(),
  ctaLabel: z.string(),
  handle: z.string(),
});

const progressBarSchema = z.object({
  enabled: z.boolean(),
  position: z.enum(['top', 'bottom']),
  thickness: z.number(),
  trackColor: z.string(),
});

export const verticalVideoSchema = z.object({
  backgroundColor: z.string(),
  accentColor: z.string(),
  mediaType: z.enum(['none', 'image', 'video']),
  mediaSrc: z.string(),
  backgroundScenes: z.array(sceneSchema).optional(),
  voiceovers: z.array(voiceoverSchema).optional(),
  duckAttackFrames: z.number().optional(),
  duckReleaseFrames: z.number().optional(),
  musicSrc: z.string(),
  musicVolume: z.number(),
  duckedVolume: z.number().optional(),
  cutSfxSrc: z.string().optional(),
  cutSfxVolume: z.number().optional(),
  captionSfxSrc: z.string().optional(),
  captionSfxVolume: z.number().optional(),
  captions: z.array(captionSchema),
  outro: outroSchema,
  progressBar: progressBarSchema.optional(),
});

export type VerticalVideoProps = z.infer<typeof verticalVideoSchema>;

const resolveMediaSrc = (src: string): string => {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, ''));
};

export const VerticalVideo: React.FC<VerticalVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();

  const {
    backgroundColor,
    accentColor,
    mediaType,
    mediaSrc,
    backgroundScenes,
    voiceovers = [],
    duckAttackFrames = 10,
    duckReleaseFrames = 18,
    musicSrc,
    musicVolume,
    duckedVolume = Math.min(musicVolume * 0.35, 0.14),
    cutSfxSrc,
    cutSfxVolume = 0.3,
    captionSfxSrc,
    captionSfxVolume = 0.25,
    captions,
    outro,
    progressBar,
  } = props;

  const hasActiveVoiceover = voiceovers.some(
    (vo) => frame >= vo.startFrame && frame <= vo.startFrame + vo.durationFrames
  );

  const computedMusicVolume = (() => {
    if (!musicSrc) return 0;
    if (voiceovers.length === 0) return musicVolume;

    const target = hasActiveVoiceover ? duckedVolume : musicVolume;
    const transitionSpeed = hasActiveVoiceover
      ? Math.max(1, duckAttackFrames)
      : Math.max(1, duckReleaseFrames);

    return interpolate(
      frame,
      [Math.max(0, frame - transitionSpeed), frame],
      [musicVolume, target],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  })();

  const progressRatio =
    durationInFrames > 1
      ? Math.min(1, Math.max(0, frame / (durationInFrames - 1)))
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      {backgroundScenes && backgroundScenes.length > 0 ? (
        backgroundScenes.map((scene, index) => {
          const localFrame = frame - scene.startFrame;
          const zoomStart = scene.zoomStart ?? 1;
          const zoomEnd = scene.zoomEnd ?? zoomStart;
          const panXStart = scene.panXStart ?? 0;
          const panXEnd = scene.panXEnd ?? panXStart;
          const panYStart = scene.panYStart ?? 0;
          const panYEnd = scene.panYEnd ?? panYStart;

          const scale = interpolate(
            localFrame,
            [0, Math.max(1, scene.durationFrames)],
            [zoomStart, zoomEnd],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const translateX = interpolate(
            localFrame,
            [0, Math.max(1, scene.durationFrames)],
            [panXStart, panXEnd],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const translateY = interpolate(
            localFrame,
            [0, Math.max(1, scene.durationFrames)],
            [panYStart, panYEnd],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const resolved = scene.src ? resolveMediaSrc(scene.src) : '';

          return (
            <Sequence
              key={`scene-${index}`}
              from={scene.startFrame}
              durationInFrames={scene.durationFrames}
            >
              <AbsoluteFill
                style={{
                  backgroundColor: scene.color ?? backgroundColor,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
                    transformOrigin: 'center center',
                  }}
                >
                  {scene.type === 'image' && resolved ? (
                    <Img
                      src={resolved}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : null}
                  {scene.type === 'video' && resolved ? (
                    <OffthreadVideo
                      src={resolved}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : null}
                </div>
              </AbsoluteFill>
            </Sequence>
          );
        })
      ) : (
        <>
          {mediaType === 'image' && mediaSrc ? (
            <Img
              src={resolveMediaSrc(mediaSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : null}
          {mediaType === 'video' && mediaSrc ? (
            <OffthreadVideo
              src={resolveMediaSrc(mediaSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : null}
        </>
      )}

      {musicSrc ? (
        <Audio
          src={resolveMediaSrc(musicSrc)}
          volume={
            voiceovers.length > 0
              ? hasActiveVoiceover
                ? duckedVolume
                : musicVolume
              : musicVolume
          }
          loop
        />
      ) : null}

      {voiceovers.map((vo, idx) => (
        <Sequence
          key={`vo-${idx}`}
          from={vo.startFrame}
          durationInFrames={vo.durationFrames}
        >
          <Audio src={resolveMediaSrc(vo.src)} volume={vo.volume ?? 1} />
        </Sequence>
      ))}

      {cutSfxSrc && backgroundScenes && backgroundScenes.length > 1
        ? backgroundScenes.slice(1).map((scene, idx) => (
            <Sequence
              key={`cut-sfx-${idx}`}
              from={scene.startFrame}
              durationInFrames={20}
            >
              <Audio
                src={resolveMediaSrc(cutSfxSrc)}
                volume={cutSfxVolume}
              />
            </Sequence>
          ))
        : null}

      {captionSfxSrc
        ? captions.map((cap, idx) => (
            <Sequence
              key={`cap-sfx-${idx}`}
              from={cap.startFrame}
              durationInFrames={20}
            >
              <Audio
                src={resolveMediaSrc(captionSfxSrc)}
                volume={captionSfxVolume}
              />
            </Sequence>
          ))
        : null}

      {captions.map((cap, idx) => (
        <Sequence
          key={`cap-${idx}`}
          from={cap.startFrame}
          durationInFrames={cap.durationFrames}
        >
          <AnimatedCaption
            text={cap.text}
            accentColor={accentColor}
            wordsTiming={cap.wordsTiming as WordTiming[] | undefined}
            glideFrames={cap.glideFrames}
            transitionType={cap.transitionType as CaptionTransitionType | undefined}
            transitionFrames={cap.transitionFrames}
          />
        </Sequence>
      ))}

      {outro.enabled ? (
        <Sequence
          from={outro.startFrame}
          durationInFrames={outro.durationFrames}
        >
          <OutroCard
            headline={outro.headline}
            subtext={outro.subtext}
            ctaLabel={outro.ctaLabel}
            handle={outro.handle}
            accentColor={accentColor}
          />
        </Sequence>
      ) : null}

      {progressBar && progressBar.enabled ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: progressBar.position === 'top' ? 0 : undefined,
            bottom: progressBar.position === 'bottom' ? 0 : undefined,
            height: progressBar.thickness,
            backgroundColor: progressBar.trackColor,
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: `${progressRatio * width}px`,
              height: '100%',
              backgroundColor: accentColor,
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
