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
  weights: ["600", "800"],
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

export const Batch7_02_95Ignored = () => {
  const frame = useCurrentFrame(); // 75 frames @ 25fps (3.0s)

  // 0.0s - 0.36s (0-9f): blur-scale 0.92 -> 1.02 -> 1.00
  const figP = interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figScale = interpolate(easeOutBack5(figP), [0, 1], [0.92, 1.0]);
  const figBlur = 10 * (1 - easeOutCubic(figP));

  // Slow 3% push-in until 2.4s (frame 60), then hold static
  const pushIn = interpolate(Math.min(frame, 60), [0, 60], [1.0, 1.03]);

  // "95%" inside head at 0.8s (frame 20)
  const pctP = interpolate(frame, [20, 27], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pctOp = interpolate(frame, [20, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pctBlur = 8 * (1 - easeOutCubic(pctP));

  // "IGNORED" at 1.2s (frame 30)
  const ignP = interpolate(frame, [30, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ignOp = interpolate(frame, [30, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ignBlur = 10 * (1 - easeOutCubic(ignP));
  const ignScale = interpolate(easeOutBack5(ignP), [0, 1], [0.9, 1.0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#030303", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          opacity: 0.45,
        }}
      />

      <Audio
        src={staticFile("audio/bgm_120bpm.wav")}
        volume={(f) => interpolate(f, [0, 2, 63, 75], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={20} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={25} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={30} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.85} />
      </Sequence>

      <AbsoluteFill style={{ transform: `scale(${pushIn.toFixed(4)})` }}>
        {/* Halftone-dot suit figure at (50%, 64%) */}
        <svg
          width="540"
          height="420"
          viewBox="0 0 540 420"
          style={{
            position: "absolute",
            left: "50%",
            top: "66%",
            transform: `translate(-50%, -50%) scale(${figScale.toFixed(4)})`,
            filter: `blur(${figBlur.toFixed(2)}px)`,
          }}
        >
          <defs>
            <pattern id="halftone" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="3.4" fill="#8E8E8E" />
            </pattern>
            <linearGradient id="tieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#8E8E8E" />
            </linearGradient>
          </defs>
          {/* Shoulders & torso */}
          <path
            d="M40,420 C40,220 110,95 210,70 L330,70 C430,95 500,220 500,420 Z"
            fill="url(#halftone)"
          />
          {/* Shirt V & lapels */}
          <polygon points="210,70 270,225 330,70" fill="#181818" />
          {/* Crisp tie */}
          <polygon points="256,82 284,82 276,120 264,120" fill="url(#tieGrad)" />
          <polygon points="264,124 276,124 290,260 270,295 250,260" fill="url(#tieGrad)" />
          {/* Crisp top-left edge highlight */}
          <path
            d="M62,380 C66,222 128,112 214,82"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        {/* Glowing white circle head at (50%, 34%) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "34%",
            width: 340,
            height: 340,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            transform: `translate(-50%, -50%) scale(${figScale.toFixed(4)})`,
            boxShadow: "0 0 36px 12px rgba(255,255,255,0.68), 0 0 85px 24px rgba(255,255,255,0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 800,
              fontSize: 122,
              letterSpacing: "-0.04em",
              color: "#030303",
              opacity: pctOp,
              filter: `blur(${pctBlur.toFixed(2)}px)`,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            95%
          </span>
        </div>

        {/* Caption "IGNORED" in #FF0708 at (50%, 86%) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "84%",
            transform: `translate(-50%, -50%) scale(${ignScale.toFixed(4)})`,
            fontFamily: interFamily,
            fontWeight: 800,
            fontSize: 108,
            letterSpacing: "-0.03em",
            color: "#FF0708",
            opacity: ignOp,
            filter: `blur(${ignBlur.toFixed(2)}px)`,
            textShadow: "0 0 28px rgba(255,7,8,0.85), 0 0 58px rgba(255,7,8,0.45)",
            whiteSpace: "nowrap",
          }}
        >
          IGNORED
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
