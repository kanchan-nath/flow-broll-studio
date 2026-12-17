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

const GhostSvg = ({ size = 340, idSuffix = "main" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 260 260"
    style={{ filter: "drop-shadow(0 16px 32px rgba(0,0,0,0.22))" }}
  >
    <defs>
      <radialGradient id={`ghostBody_${idSuffix}`} cx="34%" cy="24%" r="72%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#F5F3F0" />
        <stop offset="100%" stopColor="#DCD8D2" />
      </radialGradient>
    </defs>
    <path
      d="M130,24 C68,24 38,76 38,142 L38,218 C38,230 52,236 60,226 C70,214 82,214 92,226 C102,238 118,238 130,224 C142,238 158,238 168,226 C178,214 190,214 200,226 C208,236 222,230 222,218 L222,142 C222,76 192,24 130,24 Z"
      fill={`url(#ghostBody_${idSuffix})`}
    />
    {/* Glossy specular glint */}
    <ellipse cx="92" cy="78" rx="18" ry="30" transform="rotate(-24 92 78)" fill="rgba(255,255,255,0.9)" />
    {/* Cute arms */}
    <ellipse cx="32" cy="144" rx="16" ry="26" transform="rotate(-28 32 144)" fill={`url(#ghostBody_${idSuffix})`} />
    <ellipse cx="228" cy="144" rx="16" ry="26" transform="rotate(28 228 144)" fill={`url(#ghostBody_${idSuffix})`} />
    {/* Expressive eyes & mouth */}
    <ellipse cx="98" cy="122" rx="12" ry="18" fill="#181818" />
    <circle cx="94" cy="116" r="4" fill="#FFFFFF" />
    <ellipse cx="162" cy="122" rx="12" ry="18" fill="#181818" />
    <circle cx="158" cy="116" r="4" fill="#FFFFFF" />
    <ellipse cx="130" cy="164" rx="15" ry="20" fill="#181818" />
    <ellipse cx="130" cy="174" rx="9" ry="7" fill="#E73C3A" opacity="0.85" />
  </svg>
);

export const Batch7_04_StillGhosted = () => {
  const frame = useCurrentFrame(); // 75 frames @ 25fps

  const arcP = easeOutCubic(interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const ghostP = interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ghostScale = interpolate(easeOutBack5(ghostP), [0, 1], [0.86, 1.0]);
  const ghostBlur = 10 * (1 - easeOutCubic(ghostP));

  const pushIn = interpolate(Math.min(frame, 60), [0, 60], [1.0, 1.03]);
  const smallGhostShift = interpolate(Math.min(frame, 60), [15, 60], [0, -34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // "STILL" at 0.6s (frame 15), "GHOSTED" at 0.8s (frame 20)
  const w1P = interpolate(frame, [15, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2P = interpolate(frame, [20, 27], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FDF6EF", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,17,0.09) 1.2px, transparent 1.2px)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* Diagonal grey arc band #D7D5CF */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <path
          d="M-120,-80 Q760,340 2060,980"
          fill="none"
          stroke="#D7D5CF"
          strokeWidth="128"
          strokeLinecap="round"
          strokeDasharray="2400"
          strokeDashoffset={2400 * (1 - arcP)}
          opacity="0.72"
        />
      </svg>

      <Audio
        src={staticFile("audio/bgm_120bpm.wav")}
        volume={(f) => interpolate(f, [0, 2, 63, 75], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={15} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={17} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={20} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.85} />
      </Sequence>

      <AbsoluteFill style={{ transform: `scale(${pushIn.toFixed(4)})` }}>
        {/* Secondary small ghost cropped top-right */}
        <div
          style={{
            position: "absolute",
            right: -60,
            top: -50,
            transform: `translateX(${smallGhostShift.toFixed(1)}px) rotate(-14deg)`,
            opacity: 0.92,
          }}
        >
          <GhostSvg size={260} idSuffix="small" />
        </div>

        {/* Center hero ghost emoji */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "43%",
            transform: `translate(-50%, -50%) scale(${ghostScale.toFixed(4)})`,
            filter: `blur(${ghostBlur.toFixed(2)}px)`,
          }}
        >
          <GhostSvg size={420} idSuffix="main" />
        </div>

        {/* Tilted -4° caption "STILL GHOSTED" at (50%, 82%) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "81%",
            transform: "translate(-50%, -50%) rotate(-4deg)",
            display: "flex",
            gap: 26,
            alignItems: "baseline",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 600,
              fontSize: 108,
              letterSpacing: "-0.03em",
              color: "#111111",
              opacity: interpolate(frame, [15, 19], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              filter: `blur(${(8 * (1 - easeOutCubic(w1P))).toFixed(2)}px)`,
            }}
          >
            STILL
          </span>
          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 800,
              fontSize: 118,
              letterSpacing: "-0.03em",
              color: "#E73C3A",
              opacity: interpolate(frame, [20, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              filter: `blur(${(8 * (1 - easeOutCubic(w2P))).toFixed(2)}px)`,
              textShadow: "0 10px 24px rgba(231,60,58,0.28)",
            }}
          >
            GHOSTED
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
