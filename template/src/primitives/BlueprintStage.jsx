import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Reusable Flow-grade editorial blueprint stage:
 * - Soft top-left key-light studio paper gradient over base paper color
 * - 36px blueprint grid with gentle micro-parallax (stops smoothly for final hold)
 * - Hairline ruler ticks, geometric crosshairs, and corner safe-zone markers
 */
export const BlueprintStage = ({
  baseColor = "#D8D8D8",
  gridColor = "#CCCCCC",
  gridSize = 36,
  holdStartSec = 4.4,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Continuous subtle parallax drift that settles cleanly before final hold
  const motionGain = interpolate(t, [holdStartSec - 0.5, holdStartSec], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftX = Math.sin(t * 0.9) * 5 * motionGain;
  const driftY = Math.cos(t * 0.7) * 4 * motionGain;

  return (
    <AbsoluteFill style={{ backgroundColor: baseColor, overflow: "hidden" }}>
      {/* Soft top-left key-light studio paper illumination + subtle vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 22% 18%, rgba(255,255,255,0.42) 0%, rgba(216,216,216,0.0) 58%, rgba(165,165,165,0.28) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 36px #CCCCCC square grid with subtle drift */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          backgroundPosition: `${driftX.toFixed(2)}px ${driftY.toFixed(2)}px`,
          opacity: 0.9,
          pointerEvents: "none",
        }}
      />

      {/* Fine blueprint geometric details (hairline axis, safe-zone ticks, sparkle marks — zero text) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.45 }}
      >
        {/* Subtle vertical divider axis separating left typographic column and right hero prop */}
        <line x1="998" y1="120" x2="998" y2="960" stroke="#A8A8A8" strokeWidth="1" strokeDasharray="3 7" />

        {/* Safe-zone corner L-brackets at 8%–92% (153, 86) to (1766, 993) */}
        <path d="M 154 114 L 154 86 L 182 86" fill="none" stroke="#999999" strokeWidth="1.2" />
        <path d="M 1738 86 L 1766 86 L 1766 114" fill="none" stroke="#999999" strokeWidth="1.2" />
        <path d="M 154 966 L 154 994 L 182 994" fill="none" stroke="#999999" strokeWidth="1.2" />
        <path d="M 1738 994 L 1766 994 L 1766 966" fill="none" stroke="#999999" strokeWidth="1.2" />

        {/* Ruler ticks along top & bottom safe edges */}
        {Array.from({ length: 17 }).map((_, i) => {
          const x = 240 + i * 90;
          const tickH = i % 4 === 0 ? 10 : 5;
          return (
            <g key={i}>
              <line x1={x} y1={86} x2={x} y2={86 + tickH} stroke="#A4A4A4" strokeWidth="1" />
              <line x1={x} y1={994 - tickH} x2={x} y2={994} stroke="#A4A4A4" strokeWidth="1" />
            </g>
          );
        })}

        {/* Geometric registration crosshairs */}
        <g transform="translate(210, 210)" stroke="#9C9C9C" strokeWidth="1">
          <line x1="-10" y1="0" x2="10" y2="0" />
          <line x1="0" y1="-10" x2="0" y2="10" />
          <circle cx="0" cy="0" r="4" fill="none" />
        </g>
        <g transform="translate(1680, 860)" stroke="#9C9C9C" strokeWidth="1">
          <line x1="-10" y1="0" x2="10" y2="0" />
          <line x1="0" y1="-10" x2="0" y2="10" />
          <circle cx="0" cy="0" r="4" fill="none" />
        </g>
      </svg>

      {children}
    </AbsoluteFill>
  );
};
