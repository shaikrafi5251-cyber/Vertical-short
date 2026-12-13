import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
}

export type CaptionTransitionType =
  | 'none'
  | 'slide-left'
  | 'slide-up'
  | 'wipe-right'
  | 'wipe-down';

export interface AnimatedCaptionProps {
  text: string;
  accentColor: string;
  wordsTiming?: WordTiming[];
  glideFrames?: number;
  transitionType?: CaptionTransitionType;
  transitionFrames?: number;
}

export const AnimatedCaption: React.FC<AnimatedCaptionProps> = ({
  text,
  accentColor,
  wordsTiming,
  glideFrames = 6,
  transitionType = 'slide-up',
  transitionFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const tProgress =
    transitionFrames > 0
      ? interpolate(frame, [0, transitionFrames], [0, 1], {
          extrapolateRight: 'clamp',
        })
      : 1;

  let transform = 'none';
  let clipPath = 'none';

  switch (transitionType) {
    case 'slide-left': {
      const x = interpolate(tProgress, [0, 1], [120, 0]);
      transform = `translateX(${x}px)`;
      break;
    }
    case 'slide-up': {
      const y = interpolate(entrance, [0, 1], [48, 0]);
      transform = `translateY(${y}px)`;
      break;
    }
    case 'wipe-right': {
      const pct = interpolate(tProgress, [0, 1], [100, 0]);
      clipPath = `inset(0 ${pct}% 0 0)`;
      break;
    }
    case 'wipe-down': {
      const pct = interpolate(tProgress, [0, 1], [100, 0]);
      clipPath = `inset(0 0 ${pct}% 0)`;
      break;
    }
    default:
      break;
  }

  const opacity = interpolate(frame, [0, Math.max(1, glideFrames)], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const tokens =
    wordsTiming && wordsTiming.length > 0
      ? wordsTiming
      : text.split(/\s+/).map((word) => ({
          word,
          startFrame: 0,
          endFrame: Number.MAX_SAFE_INTEGER,
        }));

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 300,
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: 'none',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          opacity,
          transform,
          clipPath,
          backgroundColor: 'rgba(10, 15, 30, 0.78)',
          padding: '22px 36px',
          borderRadius: 24,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '12px 16px',
          maxWidth: 940,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        {tokens.map((item, idx) => {
          const isActive = frame >= item.startFrame && frame <= item.endFrame;
          const isPast = frame > item.endFrame;
          const scale = isActive ? 1.08 : 1;

          return (
            <span
              key={`${item.word}-${idx}`}
              style={{
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.15,
                color: isActive
                  ? accentColor
                  : isPast
                    ? 'rgba(255, 255, 255, 0.92)'
                    : '#ffffff',
                transform: `scale(${scale})`,
                display: 'inline-block',
                textShadow: '0 4px 14px rgba(0, 0, 0, 0.6)',
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
