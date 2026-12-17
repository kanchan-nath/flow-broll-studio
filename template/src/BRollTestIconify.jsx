import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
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

export const BRollTestIconify = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const props = [
    {
      src: "assets/iconify_store.svg",
      label: "Local Store",
      startFrame: 6,
      x: "26%",
    },
    {
      src: "assets/iconify_gear.svg",
      label: "Automation",
      startFrame: 18,
      x: "50%",
    },
    {
      src: "assets/iconify_rocket.svg",
      label: "Scale",
      startFrame: 30,
      x: "74%",
    },
  ];

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FDF6EF",
        backgroundImage: "radial-gradient(#D7D5CF 1.4px, transparent 1.4px)",
        backgroundSize: "32px 32px",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/bgm_114bpm.wav")} volume={0.4} />
      <Sequence from={6} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={18} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={30} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.7} />
      </Sequence>

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: "14%",
          left: "50%",
          transform: `translate(-50%, ${interpolate(titleSpring, [0, 1], [16, 0])}px)`,
          opacity: interpolate(frame, [4, 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          fontFamily: interFamily,
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#111111",
          whiteSpace: "nowrap",
        }}
      >
        Zero-Auth <span style={{ color: "#E49C30" }}>Vector</span> Pipeline
      </div>

      {/* 3 Scaled Iconify Vector Cards */}
      {props.map((item) => {
        const s = spring({
          frame: Math.max(0, frame - item.startFrame),
          fps,
          config: { damping: 12, stiffness: 155, mass: 0.8 },
        });
        const opacity = interpolate(
          frame,
          [item.startFrame, item.startFrame + 6],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const scale = interpolate(s, [0, 1], [0.75, 1]);
        const translateY = interpolate(s, [0, 1], [28, 0]);

        return (
          <div
            key={item.label}
            style={{
              position: "absolute",
              left: item.x,
              top: "56%",
              transform: `translate(-50%, -50%) translateY(${translateY}px) scale(${scale})`,
              opacity,
              width: 340,
              height: 380,
              borderRadius: 28,
              backgroundColor: "#FFFFFF",
              border: "1.5px solid #E5DFD7",
              boxShadow: "0 16px 32px rgba(0, 0, 0, 0.14)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 28,
            }}
          >
            {/* Vector SVG scaled cleanly to 210x210 with 2.5D drop-shadow */}
            <Img
              src={staticFile(item.src)}
              style={{
                width: 210,
                height: 210,
                filter: "drop-shadow(0px 12px 20px rgba(0, 0, 0, 0.2))",
              }}
            />
            <div
              style={{
                fontFamily: interFamily,
                fontSize: 34,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "#111111",
              }}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
