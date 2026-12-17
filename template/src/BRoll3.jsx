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
  { icon: "assets/icon_tooth.svg", filled: true, startFrame: 36, row: 0, col: 0 },
  { icon: "assets/icon_wrench.svg", filled: false, startFrame: 66, row: 0, col: 1 },
  { icon: "assets/icon_scissors.svg", filled: true, startFrame: 96, row: 0, col: 2 },
  { icon: "assets/icon_bolt.svg", filled: false, startFrame: 126, row: 1, col: 0 },
  { icon: "assets/icon_book.svg", filled: true, startFrame: 156, row: 1, col: 1 },
  { icon: "assets/icon_laptop.svg", filled: false, startFrame: 186, row: 1, col: 2 },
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
      {/* Sound Design: ~71 BPM pulse + soft pops + airy whoosh */}
      <Audio src={staticFile("audio/bgm_71bpm.wav")} volume={0.42} />
      <Sequence from={10} durationInFrames={24}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.5} />
      </Sequence>
      {PILLS.map((p) => (
        <Sequence key={p.icon} from={p.startFrame} durationInFrames={14}>
          <Audio src={staticFile("audio/soft_pop.wav")} volume={0.7} />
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
          r={320 * ringProgress}
          fill="none"
          stroke="#FCECEC"
          strokeWidth="2.5"
        />
        <circle
          cx="960"
          cy="580"
          r={480 * ringProgress}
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
          gap: 20,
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
                fontSize: 82,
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

      {/* 6 Pills Grid (inside safe bounds x 8%-92%, y 8%-92%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "56%",
          transform: `translate(-50%, -50%) scale(${gridPopScale})`,
          display: "grid",
          gridTemplateColumns: "repeat(3, 240px)",
          gridTemplateRows: "repeat(2, 58px)",
          gap: "44px 48px",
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
                width: 240,
                height: 58,
                borderRadius: 999,
                backgroundColor: pill.filled ? "#FC545C" : "#FCFCFC",
                border: pill.filled ? "none" : "1.5px solid #040404",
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
                  width: 30,
                  height: 30,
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
