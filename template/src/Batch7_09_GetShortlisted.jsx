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
  weights: ["800", "900"],
  subsets: ["latin"],
});

const easeOutBack8 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInCubic = (t) => Math.pow(Math.max(0, Math.min(1, t)), 3);
const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

export const Batch7_09_GetShortlisted = () => {
  const frame = useCurrentFrame(); // 90 frames @ 30fps

  const dotP = easeOutBack8(interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const targetGrow = easeOutCubic(interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const targetScale = interpolate(targetGrow, [0, 1], [0.22, 1.0]);

  // Arrow flies from right 1.5s -> 2.2s (45 -> 66f)
  const arrowP = easeInCubic(interpolate(frame, [45, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const arrowX = interpolate(arrowP, [0, 1], [860, 0]);
  const arrowOp = frame >= 45 ? 1 : 0;

  // Recoil wobble 2.2s -> 2.4s (66 -> 72f)
  const wobbleP = interpolate(frame, [66, 74], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wobble = frame >= 66 && frame <= 74 ? Math.sin(wobbleP * Math.PI * 3) * (1 - wobbleP) * 6 : 0;

  // "GET SHORTLISTED" lands at 2.2s (66f)
  const textP = interpolate(frame, [64, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOp = interpolate(frame, [64, 67], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textScale = interpolate(easeOutBack8(textP), [0, 1], [0.92, 1.0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#D8D8D8", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.28) 0%, rgba(216,216,216,0) 68%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, #CCCCCC 1px, transparent 1px),
            linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          opacity: 0.9,
        }}
      />

      <Audio
        src={staticFile("audio/bgm_114bpm.wav")}
        volume={(f) => interpolate(f, [0, 3, 76, 90], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={18} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={45} durationInFrames={18}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={66} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.92} />
      </Sequence>

      {/* Left: "GET SHORTLISTED" in bold #24546C caps */}
      <div
        style={{
          position: "absolute",
          left: "10%",
          top: "48%",
          transform: `translateY(-50%) scale(${textScale.toFixed(4)})`,
          opacity: textOp,
          fontFamily: interFamily,
          fontWeight: 900,
          fontSize: 112,
          lineHeight: 0.98,
          letterSpacing: "-0.03em",
          color: "#24546C",
          textShadow: "0 12px 24px rgba(36,84,108,0.18)",
        }}
      >
        <div>GET</div>
        <div>SHORTLISTED</div>
      </div>

      {/* Right: 3D tilted archery target + arrow */}
      <div
        style={{
          position: "absolute",
          left: "69%",
          top: "52%",
          width: 460,
          height: 460,
          transform: `translate(-50%, -50%) perspective(900px) rotateY(-20deg) scale(${(dotP * targetScale).toFixed(4)}) rotate(${wobble.toFixed(2)}deg)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="460" height="460" viewBox="0 0 460 460" style={{ filter: "drop-shadow(18px 20px 30px rgba(0,0,0,0.28))" }}>
          <circle cx="242" cy="230" r="206" fill="#681414" />
          <circle cx="222" cy="230" r="204" fill="#9C2424" />
          <circle cx="222" cy="230" r="154" fill="#FFFFFF" />
          <circle cx="222" cy="230" r="106" fill="#9C2424" />
          <circle cx="222" cy="230" r="56" fill="#FFFFFF" />
          <circle cx="222" cy="230" r="28" fill="#D82B2B" />
        </svg>

        {/* Flying arrow */}
        <svg
          width="320"
          height="100"
          viewBox="0 0 320 100"
          style={{
            position: "absolute",
            left: "48%",
            top: "50%",
            transform: `translate(0, -50%) translateX(${arrowX.toFixed(1)}px) rotate(${wobble.toFixed(2)}deg)`,
            opacity: arrowOp,
            filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.26))",
          }}
        >
          <polygon points="0,50 28,38 24,50 28,62" fill="#222222" />
          <rect x="20" y="45" width="235" height="10" rx="5" fill="#4A2E19" />
          <polygon points="245,45 292,20 278,45" fill="#E73C3A" />
          <polygon points="245,55 292,80 278,55" fill="#E73C3A" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
