import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {BlueprintStage} from './primitives/BlueprintStage';

/**
 * Reusable 2.5s (75 frames @ 30fps) Chapter / Beat Transition Sting.
 * Matches Flow B-Roll Studio paper/grid aesthetic with SFX-only audio
 * so the main long-form video BGM continues underneath cleanly.
 */
export const ChapterTransition = ({
  chapterNumber = '03',
  label = 'CHAPTER 03',
  title = 'Clone & Edit',
  subtitle = 'Turning raw footage into a clean cut',
  currentChapter = 3,
  totalChapters = 5,
  accentColor = '#FF4D2E',
  includeBgm = false,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  // Entry blur-to-sharp zoom push (frames 0 -> 14)
  const entryBlur = interpolate(frame, [0, 12], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const entryScale = interpolate(frame, [0, 14], [1.06, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Exit fade/push (last 10 frames)
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  // Giant chapter numeral spring
  const numSpring = spring({
    frame: frame - 4,
    fps,
    config: {damping: 14, stiffness: 180, mass: 0.8},
  });
  const numY = interpolate(numSpring, [0, 1], [36, 0]);
  const numOpacity = interpolate(frame, [4, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Title stagger (starts at frame 12)
  const titleSpring = spring({
    frame: frame - 12,
    fps,
    config: {damping: 16, stiffness: 160, mass: 0.9},
  });
  const titleY = interpolate(titleSpring, [0, 1], [28, 0]);
  const titleOpacity = interpolate(frame, [12, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtitle stagger (starts at frame 20)
  const subOpacity = interpolate(frame, [20, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subY = interpolate(frame, [20, 30], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Progress bar advancing from (currentChapter - 1) to currentChapter
  const prevPct = Math.max(0, ((currentChapter - 1) / totalChapters) * 100);
  const nextPct = Math.min(100, (currentChapter / totalChapters) * 100);
  const progressSpring = spring({
    frame: frame - 16,
    fps,
    config: {damping: 18, stiffness: 120},
  });
  const barPct = interpolate(progressSpring, [0, 1], [prevPct, nextPct]);

  return (
    <AbsoluteFill
      style={{
        opacity: exitOpacity,
        filter: `blur(${entryBlur}px)`,
        transform: `scale(${entryScale})`,
      }}
    >
      <BlueprintStage accent={accentColor}>
        {/* Optional ducked BGM swell */}
        {includeBgm ? (
          <Sequence from={0} durationInFrames={durationInFrames}>
            <Audio src={staticFile('audio/bgm_114bpm.wav')} volume={0.18} />
          </Sequence>
        ) : null}

        {/* SFX-only audio stems */}
        <Sequence from={0} durationInFrames={30}>
          <Audio src={staticFile('audio/airy_whoosh.wav')} volume={0.65} />
        </Sequence>
        <Sequence from={6} durationInFrames={20}>
          <Audio src={staticFile('audio/tactile_thump.wav')} volume={0.8} />
        </Sequence>
        <Sequence from={16} durationInFrames={15}>
          <Audio src={staticFile('audio/crisp_tick.wav')} volume={0.55} />
        </Sequence>
        <Sequence from={22} durationInFrames={15}>
          <Audio src={staticFile('audio/soft_pop.wav')} volume={0.5} />
        </Sequence>

        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 140px',
          }}
        >
          {/* Top Chapter Pill */}
          <div
            style={{
              opacity: numOpacity,
              transform: `translateY(${numY * 0.5}px)`,
              padding: '8px 22px',
              borderRadius: 999,
              border: `1.5px solid ${accentColor}`,
              backgroundColor: 'rgba(255, 77, 46, 0.08)',
              color: accentColor,
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              marginBottom: 20,
            }}
          >
            {label}
          </div>

          {/* Giant Chapter Numeral */}
          <div
            style={{
              opacity: numOpacity,
              transform: `translateY(${numY}px)`,
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 164,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-0.04em',
              fontVariantNumeric: 'tabular-nums',
              color: '#111827',
              marginBottom: 16,
            }}
          >
            {chapterNumber}
          </div>

          {/* Chapter / Beat Title */}
          <div
            style={{
              opacity: titleOpacity,
              transform: `translateY(${titleY}px)`,
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#111827',
              textAlign: 'center',
              maxWidth: 1200,
              marginBottom: 16,
            }}
          >
            {title}
          </div>

          {/* Subtitle */}
          {subtitle ? (
            <div
              style={{
                opacity: subOpacity,
                transform: `translateY(${subY}px)`,
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 30,
                fontWeight: 500,
                color: '#4B5563',
                textAlign: 'center',
                maxWidth: 960,
                marginBottom: 42,
              }}
            >
              {subtitle}
            </div>
          ) : null}

          {/* Chapter Progress Bar */}
          <div
            style={{
              width: 480,
              height: 8,
              borderRadius: 999,
              backgroundColor: 'rgba(17, 24, 39, 0.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${barPct}%`,
                height: '100%',
                borderRadius: 999,
                backgroundColor: accentColor,
              }}
            />
          </div>
        </AbsoluteFill>
      </BlueprintStage>
    </AbsoluteFill>
  );
};
