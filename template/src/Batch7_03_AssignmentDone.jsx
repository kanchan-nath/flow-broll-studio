import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});
const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["900"],
  subsets: ["latin"],
});

const easeOutBack6 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.95;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

export const Batch7_03_AssignmentDone = () => {
  const frame = useCurrentFrame(); // 90 frames @ 30fps

  const blobP = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blobScale = easeOutBack6(blobP);

  const clipP = interpolate(frame, [16, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const clipScale = easeOutBack6(clipP);
  const clipOp = interpolate(frame, [16, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const checkDraw = easeOutCubic(interpolate(frame, [26, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // "assignment" at 1.0s (frame 30)
  const w1P = interpolate(frame, [30, 39], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w1Op = interpolate(frame, [30, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w1Blur = 8 * (1 - easeOutCubic(w1P));

  // "DONE" at 1.6s (frame 48) with vertical motion blur settle over 250ms (7.5f)
  const w2P = interpolate(frame, [48, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2Op = interpolate(frame, [48, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2Blur = 12 * (1 - easeOutCubic(w2P));
  const w2Scale = frame >= 48 && frame <= 57 ? 1 + 0.05 * Math.sin(w2P * Math.PI) : 1;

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
      <Sequence from={30} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={48} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.82} />
      </Sequence>

      {/* Left: bold-italic serif "assignment" over condensed black "DONE" */}
      <div
        style={{
          position: "absolute",
          left: "12%",
          top: "30%",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: playfairFamily,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 106,
            lineHeight: 1.0,
            color: "#111111",
            opacity: w1Op,
            filter: `blur(${w1Blur.toFixed(2)}px)`,
            transform: `translateY(${(10 * (1 - easeOutBack6(w1P))).toFixed(2)}px)`,
          }}
        >
          assignment
        </div>
        <div
          style={{
            fontFamily: interFamily,
            fontWeight: 900,
            fontSize: 196,
            lineHeight: 0.92,
            letterSpacing: "-0.05em",
            background: "linear-gradient(180deg, #111111 0%, #8A8A8A 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: w2Op,
            filter: `blur(${w2Blur.toFixed(2)}px) drop-shadow(0 12px 24px rgba(0,0,0,0.14))`,
            transform: `scale(${w2Scale.toFixed(4)})`,
          }}
        >
          DONE
        </div>
      </div>

      {/* Right: #7818C0 organic blob behind glossy 3D clipboard */}
      <div
        style={{
          position: "absolute",
          left: "69%",
          top: "54%",
          width: 480,
          height: 480,
          transform: `translate(-50%, -50%) scale(${blobScale.toFixed(4)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="480" height="480" viewBox="0 0 480 480" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="purpleBlob" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#9A36E0" />
              <stop offset="100%" stopColor="#7818C0" />
            </radialGradient>
          </defs>
          <path
            d="M390,115 C445,175 458,285 405,355 C352,425 232,455 152,412 C72,369 28,262 62,172 C96,82 182,42 268,54 C318,61 355,77 390,115 Z"
            fill="url(#purpleBlob)"
            filter="drop-shadow(0 18px 28px rgba(120,24,192,0.34))"
          />
        </svg>

        {/* Glossy 3D clipboard */}
        <svg
          width="320"
          height="360"
          viewBox="0 0 260 300"
          style={{
            position: "relative",
            opacity: clipOp,
            transform: `scale(${clipScale.toFixed(4)}) rotate(-4deg)`,
            filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.28))",
          }}
        >
          <defs>
            <linearGradient id="boardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4A3F55" />
              <stop offset="100%" stopColor="#261F2E" />
            </linearGradient>
            <linearGradient id="paperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EAE6F0" />
            </linearGradient>
            <linearGradient id="clipMetal" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F2ECF7" />
              <stop offset="50%" stopColor="#B8AFC4" />
              <stop offset="100%" stopColor="#7C728A" />
            </linearGradient>
            <linearGradient id="checkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3EE69C" />
              <stop offset="100%" stopColor="#129E63" />
            </linearGradient>
          </defs>
          <rect x="26" y="38" width="208" height="242" rx="20" fill="url(#boardGrad)" />
          <rect x="44" y="60" width="172" height="202" rx="10" fill="url(#paperGrad)" />
          {/* Metal clip */}
          <rect x="86" y="20" width="88" height="36" rx="12" fill="url(#clipMetal)" />
          <circle cx="130" cy="36" r="7" fill="#4A3F55" />
          {/* Placeholder lines */}
          <rect x="68" y="88" width="124" height="10" rx="5" fill="#D5CFE0" />
          <rect x="68" y="112" width="96" height="10" rx="5" fill="#E1DCEB" />
          {/* Big bold green checkmark badge */}
          <circle cx="130" cy="186" r="50" fill="url(#checkGrad)" />
          <path
            d="M104,186 L122,204 L158,166"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="92"
            strokeDashoffset={92 * (1 - checkDraw)}
          />
          {/* Specular sheen */}
          <line x1="38" y1="46" x2="212" y2="46" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>

      {/* Top-right 4-point mauve star */}
      <svg
        width="136"
        height="136"
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          right: "3%",
          top: "3%",
          transform: `scale(${blobScale.toFixed(4)})`,
          filter: "drop-shadow(0 8px 18px rgba(153,97,158,0.32))",
        }}
      >
        <defs>
          <linearGradient id="mauveStar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C77FC0" />
            <stop offset="100%" stopColor="#99619E" />
          </linearGradient>
        </defs>
        <path d="M50,2 Q54,46 98,50 Q54,54 50,98 Q46,54 2,50 Q46,46 50,2 Z" fill="url(#mauveStar)" />
      </svg>
    </AbsoluteFill>
  );
};
