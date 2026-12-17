import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

const PILLS = [
  { icon: "assets/icon_tooth_solid.svg", filled: true, startFrame: 36 },
  { icon: "assets/icon_wrench_solid.svg", filled: false, startFrame: 66 },
  { icon: "assets/icon_scissors_solid.svg", filled: true, startFrame: 96 },
  { icon: "assets/icon_bolt_solid.svg", filled: false, startFrame: 126 },
  { icon: "assets/icon_book_solid.svg", filled: true, startFrame: 156 },
  { icon: "assets/icon_laptop_solid.svg", filled: false, startFrame: 186 },
];

export const BRoll3 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s (frames 0-36): faint #FCECEC rings
  const ringProgress = interpolate(frame, [0, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Title words reveal with 14px blur-to-sharp
  const titleWords = [
    { text: "6", start: 10, color: "#040404", font: interFamily, italic: false },
    { text: "Niches", start: 18, color: "#040404", font: interFamily, italic: false },
    { text: "Pre-Researched", start: 26, color: "#FC6C4C", font: playfairFamily, italic: true },
  ];

  // Primary pop at 1.6s (frame 96)
  const popProgress = interpolate(frame, [96, 108, 120], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gridPopScale = 1 + 0.025 * popProgress;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FCFCFC",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: Real CC0 Openverse 4s BGM + timed SFX */}
      <Audio src={staticFile("audio/bgm_openverse_4s.wav")} volume={0.38} />
      <Sequence from={10} durationInFrames={24}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.48} />
      </Sequence>
      {PILLS.map((p) => (
        <Sequence key={p.icon} from={p.startFrame} durationInFrames={14}>
          <Audio src={staticFile("audio/soft_pop.wav")} volume={0.72} />
        </Sequence>
      ))}

      {/* Faint #FCECEC Rings */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <circle
          cx="960"
          cy="580"
          r={340 * ringProgress}
          fill="none"
          stroke="#FCECEC"
          strokeWidth="2.5"
        />
        <circle
          cx="960"
          cy="580"
          r={510 * ringProgress}
          fill="none"
          stroke="#FCECEC"
          strokeWidth="2"
        />
      </svg>

      {/* Locked Typography at (50%, 14%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "14%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 22,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {titleWords.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutExpo,
          });
          return (
            <span
              key={w.text}
              style={{
                fontFamily: w.font,
                fontStyle: w.italic ? "italic" : "normal",
                fontWeight: 700,
                fontSize: 90,
                color: w.color,
                opacity: p,
                filter: `blur(${(1 - p) * 14}px)`,
                transform: `translateY(${(1 - p) * 14}px)`,
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>

      {/* 6 Chunky Hero Pills Grid with Solid-Fill Icons (inside safe bounds x 8%-92%, y 8%-92%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "56%",
          transform: `translate(-50%, -50%) scale(${gridPopScale})`,
          display: "grid",
          gridTemplateColumns: "repeat(3, 380px)",
          gridTemplateRows: "repeat(2, 168px)",
          gap: "52px 56px",
        }}
      >
        {PILLS.map((pill) => {
          const p = interpolate(
            frame,
            [pill.startFrame, pill.startFrame + 18],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            }
          );
          return (
            <div
              key={pill.icon}
              style={{
                width: 380,
                height: 168,
                borderRadius: 999,
                backgroundColor: pill.filled ? "#FC545C" : "#FCFCFC",
                border: pill.filled ? "none" : "2.5px solid #040404",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: p,
                filter: `blur(${(1 - p) * 14}px)`,
                transform: `translateY(${(1 - p) * 20}px)`,
              }}
            >
              <Img
                src={staticFile(pill.icon)}
                style={{
                  width: 86,
                  height: 86,
                  filter: pill.filled ? "brightness(0) invert(1)" : "brightness(0)",
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
