import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["600", "800"],
  subsets: ["latin"],
});

const GearIcon = ({ size = 64, color = "#FDF6EF" }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path
      d="M27.6 8h8.8l1.6 6.4c1.6.5 3.1 1.1 4.5 2l5.7-3.4 6.2 6.2-3.4 5.7c.9 1.4 1.5 2.9 2 4.5L59.4 31v8.8l-6.4 1.6c-.5 1.6-1.1 3.1-2 4.5l3.4 5.7-6.2 6.2-5.7-3.4c-1.4.9-2.9 1.5-4.5 2L36.4 59h-8.8L26 52.6c-1.6-.5-3.1-1.1-4.5-2l-5.7 3.4-6.2-6.2 3.4-5.7c-.9-1.4-1.5-2.9-2-4.5L4.6 39.8V31l6.4-1.6c.5-1.6 1.1-3.1 2-4.5l-3.4-5.7 6.2-6.2 5.7 3.4c1.4-.9 2.9-1.5 4.5-2L27.6 8Z"
      stroke={color}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="33.5" r="9.5" stroke={color} strokeWidth="3.5" />
  </svg>
);

const RocketIcon = ({ size = 64, color = "#FDF6EF" }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path
      d="M32 8c8 7 12 17 12 28l-6 6H26l-6-6c0-11 4-21 12-28Z"
      stroke={color}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="26" r="4.5" stroke={color} strokeWidth="3.2" />
    <path d="M20 34l-7 7v8l7-4M44 34l7 7v8l-7-4" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M27 42l2 10 3-4 3 4 2-10" stroke={color} strokeWidth="3.2" strokeLinejoin="round" />
  </svg>
);

const RedCross = ({ progress }) => {
  const len = 76;
  const dash1 = len * (1 - interpolate(progress, [0, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const dash2 = len * (1 - interpolate(progress, [0.45, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <svg width={68} height={68} viewBox="0 0 68 68" fill="none">
      <line
        x1="14"
        y1="14"
        x2="54"
        y2="54"
        stroke="#E73C3A"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={dash1}
      />
      <line
        x1="54"
        y1="14"
        x2="14"
        y2="54"
        stroke="#E73C3A"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={dash2}
      />
    </svg>
  );
};

export const BRoll2 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ~3% slow push-in from 0.0s to 2.4s (frames 0..60), static 1.03 during 2.4s-3.0s hold
  const cameraScale = interpolate(frame, [0, 60], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0.0s-0.6s (frames 0..15): #8E8E8E pinned list card snaps in with 4-6% overshoot
  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 150, mass: 0.85 },
  });
  const cardScale = interpolate(cardSpring, [0, 1], [0.82, 1]);
  const cardOpacity = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Red pushpin drops onto card top-center
  const pinSpring = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 11, stiffness: 180, mass: 0.7 },
  });
  const pinY = interpolate(pinSpring, [0, 1], [-55, 0]);
  const pinOpacity = interpolate(frame, [3, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Row 1: 0.6s (frame 15), Row 2: 1.15s (frame 29, 550ms stagger), primary pop at 1.2s (frame 30)
  const row1Spring = spring({
    frame: Math.max(0, frame - 15),
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.8 },
  });
  const row2Spring = spring({
    frame: Math.max(0, frame - 29),
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.8 },
  });

  const cross1Progress = interpolate(frame, [18, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cross2Progress = interpolate(frame, [32, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Primary pop at 1.2s (frame 30)
  const popSpring = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 10, stiffness: 190, mass: 0.7 },
  });
  const cardPop = frame < 30 ? 1 : interpolate(popSpring, [0, 0.5, 1], [1, 1.03, 1]);

  // Text lines: "No Apify." (frame 16) and "No Apollo." (frame 30)
  const line1Spring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.8 },
  });
  const line2Spring = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.8 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FDF6EF",
        backgroundImage: "radial-gradient(#D7D5CF 1.3px, transparent 1.3px)",
        backgroundSize: "28px 28px",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: 120 BPM light instrumental pulse + timed SFX */}
      <Audio src={staticFile("audio/bgm_120bpm.wav")} volume={0.42} />
      <Sequence from={3} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={15} durationInFrames={6}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={16} durationInFrames={14}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={29} durationInFrames={6}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={30} durationInFrames={14}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.55} />
      </Sequence>

      {/* Camera push-in wrapper (~3% slow push-in, settles at 2.4s) */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale})`,
          transformOrigin: "center center",
        }}
      >
        {/* #D7D5CF Diagonal Arc Band */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <path
            d="M -120 820 Q 860 520 2040 -80 L 2040 160 Q 920 740 -120 1040 Z"
            fill="#D7D5CF"
            opacity={0.7}
          />
        </svg>

        {/* Left: #8E8E8E Pinned List Card with Red Pushpin (inside safe bounds x 8%-92%, y 8%-92%) */}
        <div
          style={{
            position: "absolute",
            left: "29%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${cardScale * cardPop})`,
            opacity: cardOpacity,
            width: 460,
            padding: "68px 44px 52px",
            borderRadius: 28,
            backgroundColor: "#8E8E8E",
            border: "1.5px solid rgba(255,255,255,0.45)",
            boxShadow: "0 16px 32px rgba(0,0,0,0.25), inset 0 2px 6px rgba(255,255,255,0.25)",
            display: "flex",
            flexDirection: "column",
            gap: 38,
          }}
        >
          {/* 3D Red Pushpin */}
          <div
            style={{
              position: "absolute",
              top: -26,
              left: "50%",
              transform: `translate(-50%, ${pinY}px)`,
              opacity: pinOpacity,
            }}
          >
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <ellipse cx="28" cy="48" rx="10" ry="4" fill="rgba(0,0,0,0.28)" />
              <rect x="26" y="30" width="4" height="16" rx="2" fill="#D7D5CF" />
              <circle cx="28" cy="24" r="16" fill="#E73C3A" />
              <circle cx="22" cy="18" r="5.5" fill="#FF8A88" opacity="0.65" />
            </svg>
          </div>

          {/* Row 1: Generic Gear Glyph + Red Cross */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 24px",
              borderRadius: 18,
              backgroundColor: "rgba(17,17,17,0.18)",
              border: "1px solid rgba(255,255,255,0.18)",
              opacity: interpolate(frame, [15, 19], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(row1Spring, [0, 1], [18, 0])}px)`,
            }}
          >
            <GearIcon size={64} color="#FDF6EF" />
            <RedCross progress={cross1Progress} />
          </div>

          {/* Row 2: Generic Rocket Glyph + Red Cross */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 24px",
              borderRadius: 18,
              backgroundColor: "rgba(17,17,17,0.18)",
              border: "1px solid rgba(255,255,255,0.18)",
              opacity: interpolate(frame, [29, 33], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(row2Spring, [0, 1], [18, 0])}px)`,
            }}
          >
            <RocketIcon size={64} color="#FDF6EF" />
            <RedCross progress={cross2Progress} />
          </div>
        </div>

        {/* Right: Locked Typography "No Apify." / "No Apollo." */}
        <div
          style={{
            position: "absolute",
            left: "69%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            fontFamily: interFamily,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}
        >
          {/* Line 1: No Apify. */}
          <div
            style={{
              fontSize: 108,
              opacity: interpolate(frame, [16, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(line1Spring, [0, 1], [22, 0])}px)`,
            }}
          >
            <span style={{ color: "#111111", fontWeight: 600 }}>No </span>
            <span style={{ color: "#E73C3A", fontWeight: 800 }}>Apify.</span>
          </div>

          {/* Line 2: No Apollo. */}
          <div
            style={{
              fontSize: 108,
              opacity: interpolate(frame, [30, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(line2Spring, [0, 1], [22, 0])}px)`,
            }}
          >
            <span style={{ color: "#111111", fontWeight: 600 }}>No </span>
            <span style={{ color: "#E73C3A", fontWeight: 800 }}>Apollo.</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
