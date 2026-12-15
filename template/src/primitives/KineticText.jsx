import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutBack5, easeOutCubic } from "./HeroProp";

/**
 * Editorial kinetic typography block:
 * - Soft breathing radial glow behind dominant stat
 * - Rolling ticker counter (no sudden single-step jumps)
 * - Word-by-word reveal from 8px blur + 10px upward slide + 5% overshoot settle
 */
export const KineticText = ({
  statFont,
  captionFont,
  leftX = "29%",
  statY = "40%",
  captionY = "60%",
  statStartSec = 1.85,
  statEndSec = 2.98,
  holdStartSec = 4.4,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Breathing #F2BB6D glow behind stat (soft, wide, zero hard box)
  const glowFade = interpolate(t, [statStartSec - 0.1, statStartSec + 0.25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeGain = interpolate(t, [holdStartSec - 0.4, holdStartSec], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowBreath = 1 + Math.sin(t * 2.5) * 0.08 * activeGain;

  // Rolling ticker counter from 1.85s -> 2.98s
  let statOpacity = 0;
  let statBlur = 8;
  let statSlide = 10;
  let statScale = 1;
  let statText = "10–11 min";

  if (t >= statStartSec) {
    const enterP = Math.max(0, Math.min(1, (t - statStartSec) / 0.28));
    statOpacity = Math.max(0, Math.min(1, enterP / 0.4));
    statBlur = 8 * (1 - easeOutCubic(enterP));
    statSlide = 10 * (1 - easeOutBack5(enterP));

    const countP = Math.max(0, Math.min(1, (t - statStartSec) / (statEndSec - statStartSec)));
    if (countP < 1) {
      // Smooth rolling steps so ticker visibly climbs frame-by-frame
      const eased = easeOutCubic(countP);
      const low = Math.max(1, Math.min(10, Math.floor(1 + eased * 9.6)));
      const high = Math.max(2, Math.min(11, Math.floor(2 + eased * 9.6)));
      statText = `${low}–${high} min`;
    } else {
      statText = "10–11 min";
    }

    // Primary pop at 2.98s (5% overshoot settling cleanly)
    if (t >= statEndSec && t <= statEndSec + 0.32) {
      const popP = (t - statEndSec) / 0.32;
      statScale = 1 + 0.055 * Math.sin(popP * Math.PI);
    }
  }

  const wordStyle = (startSec) => {
    const p = Math.max(0, Math.min(1, (t - startSec) / 0.3));
    const s = easeOutBack5(p);
    const y = 10 * (1 - s);
    const blur = 8 * (1 - easeOutCubic(p));
    const opacity = Math.max(0, Math.min(1, p / 0.38));
    return {
      display: "inline-block",
      opacity,
      filter: `blur(${blur.toFixed(2)}px)`,
      transform: `translateY(${y.toFixed(2)}px)`,
    };
  };

  return (
    <>
      {/* Large soft radial #F2BB6D glow bloom */}
      <div
        style={{
          position: "absolute",
          left: leftX,
          top: statY,
          width: 720,
          height: 360,
          transform: `translate(-50%, -50%) scale(${glowBreath.toFixed(3)})`,
          background:
            "radial-gradient(ellipse at center, rgba(242, 187, 109, 0.72) 0%, rgba(242, 187, 109, 0.28) 38%, rgba(242, 187, 109, 0) 72%)",
          filter: "blur(18px)",
          opacity: glowFade,
          pointerEvents: "none",
        }}
      />

      {/* Rounded geometric semibold #E49C30 numeral (~12.6% frame height) */}
      <div
        style={{
          position: "absolute",
          left: leftX,
          top: statY,
          transform: `translate(-50%, -50%) translateY(${statSlide.toFixed(
            2
          )}px) scale(${statScale.toFixed(4)})`,
          fontFamily: statFont,
          fontWeight: 600,
          fontSize: 136,
          lineHeight: 1.02,
          color: "#E49C30",
          whiteSpace: "nowrap",
          opacity: statOpacity,
          filter: `blur(${statBlur.toFixed(2)}px)`,
          textShadow: "0 12px 24px rgba(0, 0, 0, 0.14)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {statText}
      </div>

      {/* Bold-italic serif #111111 two-line editorial headline (~8.2% per line for strong Flow hierarchy) */}
      <div
        style={{
          position: "absolute",
          left: leftX,
          top: captionY,
          transform: "translate(-50%, -50%)",
          fontFamily: captionFont,
          fontWeight: 700,
          fontStyle: "italic",
          fontSize: 92,
          lineHeight: 1.06,
          letterSpacing: "-0.01em",
          color: "#111111",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
        }}
      >
        <span style={wordStyle(1.18)}>Long-Form</span>
        <span style={wordStyle(1.38)}>Videos</span>
      </div>
    </>
  );
};
