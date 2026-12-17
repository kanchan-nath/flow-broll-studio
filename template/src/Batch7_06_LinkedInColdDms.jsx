import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const easeOutBack5 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

export const Batch7_06_LinkedInColdDms = () => {
  const frame = useCurrentFrame(); // 75 frames @ 25fps

  // 0.0s - 0.6s: LinkedIn blur-in at center
  const wmIn = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wmBlur = 10 * (1 - easeOutCubic(wmIn));

  // Ripple expands 0.6s - 1.1s (15-27.5f)
  const rippleP = easeOutCubic(interpolate(frame, [15, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const rippleOp = interpolate(frame, [15, 19, 28], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Iris circle wipe 1.0s - 1.25s (25-31.25f)
  const irisP = easeOutCubic(interpolate(frame, [25, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const irisRadius = irisP * 1150;

  // LinkedIn shrinks to footer chip at (50%, 85%)
  const shrinkP = easeOutCubic(interpolate(frame, [25, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const wmY = interpolate(shrinkP, [0, 1], [50, 85]);
  const wmScale = interpolate(shrinkP, [0, 1], [1.0, 0.34]);

  // "COLD" at 1.3s (32.5f), "DMs" at 1.5s (37.5f)
  const w1P = interpolate(frame, [32, 39], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2P = interpolate(frame, [37, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 50%, #F7B4AA 0%, #FFCDDC 100%)",
        overflow: "hidden",
      }}
    >
      {/* Cream iris wipe field */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: irisRadius * 2,
          height: irisRadius * 2,
          borderRadius: "50%",
          backgroundColor: "#FDF6EF",
          transform: "translate(-50%, -50%)",
          backgroundImage: "radial-gradient(rgba(17,17,17,0.08) 1.2px, transparent 1.2px)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* Red ripple stroke */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 260 + rippleP * 680,
          height: 260 + rippleP * 680,
          borderRadius: "50%",
          border: "8px solid #E73C3A",
          transform: "translate(-50%, -50%)",
          opacity: rippleOp,
          pointerEvents: "none",
        }}
      />

      <Audio
        src={staticFile("audio/bgm_120bpm.wav")}
        volume={(f) => interpolate(f, [0, 2, 63, 75], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={3} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={25} durationInFrames={12}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={38} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.82} />
      </Sequence>

      {/* Plain-text wordmark "LinkedIn" (no logo/icon) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: `${wmY.toFixed(2)}%`,
          transform: `translate(-50%, -50%) scale(${wmScale.toFixed(4)})`,
          fontFamily: interFamily,
          fontWeight: 800,
          fontSize: 158,
          letterSpacing: "-0.03em",
          color: "#111111",
          filter: `blur(${wmBlur.toFixed(2)}px)`,
          padding: shrinkP > 0.2 ? "14px 44px" : "0px",
          borderRadius: 999,
          backgroundColor: shrinkP > 0.2 ? "rgba(17,17,17,0.06)" : "transparent",
          border: shrinkP > 0.2 ? "3px solid rgba(17,17,17,0.14)" : "none",
          whiteSpace: "nowrap",
        }}
      >
        LinkedIn
      </div>

      {/* "COLD DMs" at (50%, 48%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "47%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 32,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: interFamily,
            fontWeight: 800,
            fontSize: 162,
            letterSpacing: "-0.03em",
            color: "#111111",
            opacity: interpolate(frame, [32, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            filter: `blur(${(10 * (1 - easeOutCubic(w1P))).toFixed(2)}px)`,
            transform: `scale(${interpolate(easeOutBack5(w1P), [0, 1], [0.9, 1.0]).toFixed(4)})`,
          }}
        >
          COLD
        </span>
        <span
          style={{
            fontFamily: interFamily,
            fontWeight: 800,
            fontSize: 162,
            letterSpacing: "-0.03em",
            color: "#E73C3A",
            opacity: interpolate(frame, [37, 41], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            filter: `blur(${(10 * (1 - easeOutCubic(w2P))).toFixed(2)}px)`,
            transform: `scale(${interpolate(easeOutBack5(w2P), [0, 1], [0.9, 1.0]).toFixed(4)})`,
            textShadow: "0 12px 26px rgba(231,60,58,0.28)",
          }}
        >
          DMs
        </span>
      </div>
    </AbsoluteFill>
  );
};
