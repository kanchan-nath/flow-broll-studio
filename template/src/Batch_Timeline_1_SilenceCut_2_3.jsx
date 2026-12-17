import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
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

// Exact cubic-bezier(0.16, 1, 0.3, 1) easing per prompt spec
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

// Solid mdi: icon paths fetched via template/scripts/fetch_iconify.py -> public/assets/*.svg
const ICON_PATHS = {
  tooth:
    "M7 2C4 2 2 5 2 8c0 2.11 1 5 2 6s2 8 4 8c4.54 0 2-7 4-7s-.54 7 4 7c2 0 3-7 4-8s2-3.89 2-6c0-3-2-6-5-6s-3 1-5 1s-2-1-5-1",
  wrench:
    "m22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9c-2-2-5-2.4-7.4-1.3L9 6L6 9L1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4",
  scissors:
    "m19 3l-6 6l2 2l7-7V3m-10 9.5a.5.5 0 0 1-.5-.5a.5.5 0 0 1 .5-.5a.5.5 0 0 1 .5.5a.5.5 0 0 1-.5.5M6 20a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2M6 8a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2m3.64-.36c.23-.5.36-1.05.36-1.64a4 4 0 0 0-4-4a4 4 0 0 0-4 4a4 4 0 0 0 4 4c.59 0 1.14-.13 1.64-.36L10 12l-2.36 2.36C7.14 14.13 6.59 14 6 14a4 4 0 0 0-4 4a4 4 0 0 0 4 4a4 4 0 0 0 4-4c0-.59-.13-1.14-.36-1.64L12 14l7 7h3v-1z",
  bolt: "M11 15H6l7-14v8h5l-7 14z",
  book:
    "M12 21.5c-1.35-.85-3.8-1.5-5.5-1.5c-1.65 0-3.35.3-4.75 1.05c-.1.05-.15.05-.25.05c-.25 0-.5-.25-.5-.5V6c.6-.45 1.25-.75 2-1c1.11-.35 2.33-.5 3.5-.5c1.95 0 4.05.4 5.5 1.5c1.45-1.1 3.55-1.5 5.5-1.5c1.17 0 2.39.15 3.5.5c.75.25 1.4.55 2 1v14.6c0 .25-.25.5-.5.5c-.1 0-.15 0-.25-.05c-1.4-.75-3.1-1.05-4.75-1.05c-1.7 0-4.15.65-5.5 1.5M12 8v11.5c1.35-.85 3.8-1.5 5.5-1.5c1.2 0 2.4.15 3.5.5V7c-1.1-.35-2.3-.5-3.5-.5c-1.7 0-4.15.65-5.5 1.5m1 3.5c1.11-.68 2.6-1 4.5-1c.91 0 1.76.09 2.5.28V9.23c-.87-.15-1.71-.23-2.5-.23q-2.655 0-4.5.84zm4.5.17c-1.71 0-3.21.26-4.5.79v1.69c1.11-.65 2.6-.99 4.5-.99c1.04 0 1.88.08 2.5.24v-1.5c-.87-.16-1.71-.23-2.5-.23m2.5 2.9c-.87-.16-1.71-.24-2.5-.24c-1.83 0-3.33.27-4.5.8v1.69c1.11-.66 2.6-.99 4.5-.99c1.04 0 1.88.08 2.5.24z",
  laptop:
    "M4 6h16v10H4m16 2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4c-1.11 0-2 .89-2 2v10a2 2 0 0 0 2 2H0v2h24v-2z",
};

// 500ms spacing at 60fps = 30 frames per pill (0.6s .. 3.1s, settling by 3.4s = frame 204)
const PILLS = [
  { key: "tooth", filled: true, startFrame: 36, slideDir: -1 },
  { key: "wrench", filled: false, startFrame: 66, slideDir: 1 },
  { key: "scissors", filled: true, startFrame: 96, slideDir: -1, primaryPop: true },
  { key: "bolt", filled: false, startFrame: 126, slideDir: 1 },
  { key: "book", filled: true, startFrame: 156, slideDir: -1 },
  { key: "laptop", filled: false, startFrame: 186, slideDir: 1 },
];

const RINGS = [
  { r: 165, strokeWidth: 2.5, start: 0, end: 24 },
  { r: 270, strokeWidth: 2.0, start: 6, end: 30 },
  { r: 375, strokeWidth: 1.8, start: 12, end: 36 },
];

export const Batch_Timeline_1_SilenceCut_2_3 = () => {
  const frame = useCurrentFrame();

  // Primary pop at 1.6s (frame 96) -> settles smoothly back to 1.0 before 3.4s hold
  const popOutP = interpolate(frame, [96, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const popInP = interpolate(frame, [108, 126], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const ringPopScale =
    frame < 96 ? 1 : frame <= 108 ? 1 + 0.04 * popOutP : 1 + 0.04 * (1 - popInP);

  // Locked Typography: "6 Niches Pre-Researched" at (50%, 14%)
  const titleWords = [
    { text: "6", start: 36, color: "#040404", font: interFamily, italic: false },
    { text: "Niches", start: 42, color: "#040404", font: interFamily, italic: false },
    {
      text: "Pre-Researched",
      start: 48,
      color: "#FC6C4C",
      font: playfairFamily,
      italic: true,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FCFCFC",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: ~71 BPM light instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 6, 204, 240], [0, 0.36, 0.36, 0.16], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Airy whooshes on SNAP-IN rings, VISUAL PROOF entry, and 1.6s primary pop */}
      <Sequence from={2} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={36} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.46} />
      </Sequence>
      <Sequence from={96} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.42} />
      </Sequence>

      {/* Crisp ticks on headline numeral/words */}
      <Sequence from={36} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={42} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={48} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.5} />
      </Sequence>

      {/* Soft pops on each of the 6 pills at 500ms spacing */}
      {PILLS.map((p) => (
        <Sequence key={p.key} from={p.startFrame} durationInFrames={10}>
          <Audio
            src={staticFile("audio/soft_pop.wav")}
            volume={p.primaryPop ? 0.85 : 0.68}
          />
        </Sequence>
      ))}

      {/* 0.0s-0.6s SNAP-IN: Faint #FCECEC concentric rings */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          transform: `scale(${ringPopScale.toFixed(5)})`,
          transformOrigin: "960px 610px",
        }}
      >
        {RINGS.map((ring) => {
          const p = interpolate(frame, [ring.start, ring.end], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutExpo,
          });
          const circ = 2 * Math.PI * ring.r;
          return (
            <circle
              key={ring.r}
              cx="960"
              cy="610"
              r={ring.r * (0.72 + 0.28 * p)}
              fill="none"
              stroke="#FCECEC"
              strokeWidth={ring.strokeWidth}
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - p)}
              opacity={p}
            />
          );
        })}
      </svg>

      {/* Locked Typography: "6 Niches Pre-Researched" at (50%, 14%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "14%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 24,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {titleWords.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutExpo,
          });
          const blurPx = (1 - p) * 14;
          return (
            <span
              key={w.text}
              style={{
                fontFamily: w.font,
                fontStyle: w.italic ? "italic" : "normal",
                fontWeight: 700,
                fontSize: 88,
                letterSpacing: w.italic ? "-0.01em" : "-0.025em",
                color: w.color,
                opacity: p,
                filter: p >= 0.999 ? "none" : `blur(${blurPx.toFixed(2)}px)`,
                transform: `translateY(${((1 - p) * 16).toFixed(2)}px)`,
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>

      {/* 0.6s-3.4s VISUAL PROOF: 6 Pills (~5.3%–6.3% tall, full-round) inside safe bounds x 8%-92%, y 8%-92% */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "56.5%",
          transform: "translate(-50%, -50%)",
          display: "grid",
          gridTemplateColumns: "repeat(3, 272px)",
          gridTemplateRows: "repeat(2, 68px)",
          gap: "72px 68px",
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

          // Primary pop on Pill 3 at 1.6s (frame 96): crisp scale pop settling back to 1.0 by frame 120
          let popScale = 1;
          if (pill.primaryPop && frame >= 96 && frame < 120) {
            const up = interpolate(frame, [96, 106], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            });
            const down = interpolate(frame, [106, 120], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            });
            popScale = frame <= 106 ? 1 + 0.08 * up : 1 + 0.08 * (1 - down);
          }

          const blurPx = (1 - p) * 14;
          const slideX = (1 - p) * 32 * pill.slideDir;
          const slideY = (1 - p) * 18;
          const iconColor = pill.filled ? "#FFFFFF" : "#040404";

          return (
            <div
              key={pill.key}
              style={{
                boxSizing: "border-box",
                width: 272,
                height: 68,
                borderRadius: 999,
                backgroundColor: pill.filled ? "#FC545C" : "#FCFCFC",
                border: pill.filled ? "none" : "1.5px solid #040404",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: p,
                filter: p >= 0.999 ? "none" : `blur(${blurPx.toFixed(2)}px)`,
                transform: `translate(${slideX.toFixed(2)}px, ${slideY.toFixed(
                  2
                )}px) scale(${popScale.toFixed(5)})`,
              }}
            >
              <svg width={46} height={46} viewBox="0 0 24 24">
                <path fill={iconColor} d={ICON_PATHS[pill.key]} />
              </svg>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
