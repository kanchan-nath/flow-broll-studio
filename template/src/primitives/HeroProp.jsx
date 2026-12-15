import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const easeOutBack5 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.85; // ~5% spring overshoot
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/**
 * Photoreal 3D Hero Prop inside a 410px dotted ring stage.
 * - Ring draws on over 0.0s–0.5s
 * - Prop pushes into focus from blur(14px) + scale(0.72) + upward rise with 5% overshoot
 * - Subtle living micro-float & tilt during active middle beat, settling cleanly for final hold
 */
export const HeroProp = ({
  assetPath,
  centerX = "72%",
  centerY = "50%",
  ringDiameter = 410,
  propSize = 445,
  holdStartSec = 4.4,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 0.0s–0.5s dotted ring draw-on
  const r = ringDiameter / 2 - 1;
  const circum = 2 * Math.PI * r;
  const ringP = easeOutCubic(t / 0.5);
  const ringOffset = circum * (1 - ringP);

  // Outer faint secondary orbital guide ring (adds editorial depth)
  const outerRingP = easeOutCubic((t - 0.1) / 0.55);
  const outerCircum = 2 * Math.PI * (r + 34);
  const outerOffset = outerCircum * (1 - outerRingP);

  // 0.05s–0.60s hero prop reveal: rise + zoom-focus push + 5% overshoot
  const enterP = Math.max(0, Math.min(1, (t - 0.05) / 0.55));
  const enterSpring = easeOutBack5(enterP);
  const enterY = 140 * (1 - enterSpring);
  const enterScale = 0.72 + 0.28 * enterSpring;
  const enterBlur = 14 * (1 - easeOutCubic(enterP));
  const enterOpacity = Math.max(0, Math.min(1, enterP / 0.25));

  // Continuous living micro-motion from 0.6s until 4.4s hold (never pixel-dead)
  const activeGain =
    interpolate(t, [0.55, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
    interpolate(t, [holdStartSec - 0.45, holdStartSec], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const floatY = Math.sin(t * 2.2) * 5.5 * activeGain;
  const tiltDeg = Math.sin(t * 1.4) * 1.4 * activeGain;
  const breathScale = 1 + Math.sin(t * 1.8) * 0.012 * activeGain;
  const ringRotate = t * 6 * activeGain;

  return (
    <div
      style={{
        position: "absolute",
        left: centerX,
        top: centerY,
        width: ringDiameter,
        height: ringDiameter,
        transform: "translate(-50%, -50%)",
      }}
    >
      {/* Secondary faint outer blueprint arc */}
      <svg
        width={ringDiameter + 100}
        height={ringDiameter + 100}
        viewBox={`0 0 ${ringDiameter + 100} ${ringDiameter + 100}`}
        style={{
          position: "absolute",
          left: -50,
          top: -50,
          overflow: "visible",
          pointerEvents: "none",
          transform: `rotate(${(-ringRotate * 0.5).toFixed(2)}deg)`,
        }}
      >
        <circle
          cx={(ringDiameter + 100) / 2}
          cy={(ringDiameter + 100) / 2}
          r={r + 34}
          fill="none"
          stroke="#B4B4B4"
          strokeWidth="1"
          strokeDasharray="2 10"
          strokeDashoffset={outerOffset}
          opacity={0.75}
        />
      </svg>

      {/* Primary 1px dotted ring (410px diameter) */}
      <svg
        width={ringDiameter}
        height={ringDiameter}
        viewBox={`0 0 ${ringDiameter} ${ringDiameter}`}
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
          pointerEvents: "none",
          transform: `rotate(${ringRotate.toFixed(2)}deg)`,
        }}
      >
        <defs>
          <mask id="heroRingDrawMask">
            <circle
              cx={ringDiameter / 2}
              cy={ringDiameter / 2}
              r={r}
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeDasharray={circum}
              strokeDashoffset={ringOffset}
              transform={`rotate(-90 ${ringDiameter / 2} ${ringDiameter / 2})`}
            />
          </mask>
        </defs>
        <circle
          cx={ringDiameter / 2}
          cy={ringDiameter / 2}
          r={r}
          fill="none"
          stroke="#4F4F4F"
          strokeWidth="1.25"
          strokeDasharray="4 6"
          mask="url(#heroRingDrawMask)"
        />
      </svg>

      {/* Soft studio radial anchor shadow inside ring */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "82%",
          width: propSize * 0.68,
          height: 44,
          transform: `translate(-50%, -50%) scale(${(0.85 + 0.15 * enterSpring).toFixed(3)})`,
          background: "radial-gradient(ellipse, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 72%)",
          filter: "blur(6px)",
          opacity: enterOpacity * 0.85,
          pointerEvents: "none",
        }}
      />

      {/* Photoreal 3D Prop PNG with soft 0 12px 24px drop shadow */}
      <div
        style={{
          position: "absolute",
          inset: -30,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: enterOpacity,
          filter: `blur(${enterBlur.toFixed(2)}px) drop-shadow(0 16px 26px rgba(0,0,0,0.24))`,
          transform: `translateY(${(enterY + floatY).toFixed(2)}px) scale(${(
            enterScale * breathScale
          ).toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`,
        }}
      >
        <Img
          src={staticFile(assetPath)}
          style={{
            width: propSize,
            height: propSize,
            objectFit: "contain",
          }}
        />
      </div>
    </div>
  );
};
