import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface OutroCardProps {
  headline: string;
  subtext: string;
  ctaLabel: string;
  handle: string;
  accentColor: string;
}

export const OutroCard: React.FC<OutroCardProps> = ({
  headline,
  subtext,
  ctaLabel,
  handle,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const ctaProgress = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 12, stiffness: 140 },
  });

  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const translateY = interpolate(cardProgress, [0, 1], [60, 0]);
  const ctaScale = interpolate(ctaProgress, [0, 1], [0.85, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: 'rgba(10, 15, 30, 0.92)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 64,
        opacity,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          transform: `translateY(${translateY}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 32,
          maxWidth: 900,
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 900,
            color: '#ffffff',
            lineHeight: 1.15,
            letterSpacing: -1.5,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: 38,
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.85)',
            lineHeight: 1.4,
          }}
        >
          {subtext}
        </div>

        <div
          style={{
            marginTop: 16,
            transform: `scale(${ctaScale})`,
            backgroundColor: accentColor,
            color: '#0f172a',
            fontSize: 42,
            fontWeight: 800,
            padding: '24px 56px',
            borderRadius: 999,
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
          }}
        >
          {ctaLabel}
        </div>

        <div
          style={{
            marginTop: 8,
            fontSize: 34,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: 0.5,
          }}
        >
          {handle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
