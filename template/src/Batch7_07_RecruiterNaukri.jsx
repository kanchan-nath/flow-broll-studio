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

const DashedChip = ({ text, startFrame, frame, top }) => {
  const p = interpolate(frame, [startFrame, startFrame + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(easeOutBack5(p), [0, 1], [0.9, 1.0]);
  const op = interpolate(frame, [startFrame, startFrame + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: "10%",
        top,
        transform: `scale(${scale.toFixed(4)})`,
        opacity: op,
        padding: "22px 38px",
        border: "2px dashed #24546C",
        backgroundColor: "rgba(255,255,255,0.58)",
        boxShadow: "0 12px 24px rgba(0,0,0,0.08)",
        fontFamily: interFamily,
        fontWeight: 800,
        fontSize: 54,
        letterSpacing: "0.02em",
        color: "#24546C",
        whiteSpace: "nowrap",
      }}
    >
      {/* Corner handles */}
      {[
        { left: -6, top: -6 },
        { right: -6, top: -6 },
        { left: -6, bottom: -6 },
        { right: -6, bottom: -6 },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#24546C",
            ...pos,
          }}
        />
      ))}
      {text}
    </div>
  );
};

export const Batch7_07_RecruiterNaukri = () => {
  const frame = useCurrentFrame(); // 90 frames @ 30fps

  const bars = [
    { h: 170, color: "#4FA8B0", delay: 0 },
    { h: 255, color: "#7860C0", delay: 3 },
    { h: 340, color: "#D86C90", delay: 6 },
    { h: 465, color: "linear-gradient(180deg, #E49C3C 0%, #D84830 100%)", delay: 9 },
  ];

  // Trend line draws 0.9s - 1.4s (27 - 42f)
  const lineP = easeOutCubic(interpolate(frame, [27, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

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
      <Sequence from={27} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.72} />
      </Sequence>
      <Sequence from={27} durationInFrames={14}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={57} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.82} />
      </Sequence>

      {/* Left: two stacked dashed-box chips */}
      <DashedChip text="RECRUITER EMAILS" startFrame={27} frame={frame} top="34%" />
      <DashedChip text="NAUKRI" startFrame={57} frame={frame} top="53%" />

      {/* Right: 4 gradient bars + trend arrow */}
      <div
        style={{
          position: "absolute",
          left: "55%",
          bottom: "20%",
          width: 640,
          height: 520,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          padding: "0 20px",
          borderBottom: "4px solid #111111",
        }}
      >
        {bars.map((b, i) => {
          const p = interpolate(frame, [b.delay, b.delay + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const h = b.h * easeOutBack5(p);
          return (
            <div
              key={i}
              style={{
                width: 112,
                height: Math.max(0, h),
                borderRadius: "14px 14px 0 0",
                background: b.color,
                boxShadow: "0 12px 24px rgba(0,0,0,0.16)",
              }}
            />
          );
        })}

        {/* Black trend line with arrowhead */}
        <svg
          width="640"
          height="520"
          viewBox="0 0 640 520"
          style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
        >
          <path
            d="M40,340 L215,245 L395,155 L565,30"
            fill="none"
            stroke="#111111"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="720"
            strokeDashoffset={720 * (1 - lineP)}
          />
          {lineP > 0.85 && (
            <polygon
              points="578,20 538,24 562,58"
              fill="#111111"
              opacity={interpolate(lineP, [0.85, 1], [0, 1])}
            />
          )}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
