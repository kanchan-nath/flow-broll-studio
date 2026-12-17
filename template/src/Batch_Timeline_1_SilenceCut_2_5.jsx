import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

const { fontFamily: poppinsFamily } = loadPoppins("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

// ~5% spring overshoot settling cleanly at t = 1
const easeOutBack5 = (t) => {
  const c = Math.max(0, Math.min(1, t));
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

const BARS = [
  {
    id: "bar-1",
    x: 56,
    height: 84,
    startFrame: 18,
    topColor: "#7AD0D7",
    frontTop: "#5BB8C0",
    frontBot: "#4FA8B0",
    sideColor: "#3A838A",
    capColor: "#8CE0E6",
  },
  {
    id: "bar-2",
    x: 182,
    height: 124,
    startFrame: 21,
    topColor: "#9E89DE",
    frontTop: "#856DCE",
    frontBot: "#7860C0",
    sideColor: "#584299",
    capColor: "#B3A1EA",
  },
  {
    id: "bar-3",
    x: 308,
    height: 166,
    startFrame: 24,
    topColor: "#ED92B0",
    frontTop: "#E0799B",
    frontBot: "#D86C90",
    sideColor: "#AE4D6D",
    capColor: "#F6ABC4",
  },
  {
    id: "bar-4",
    x: 434,
    height: 208,
    startFrame: 27,
    topColor: "#F5B864",
    frontTop: "#E49C3C",
    frontBot: "#D84830",
    sideColor: "#AC3320",
    capColor: "#FAD08C",
  },
];

const CHIPS = [
  { label: "Niche", topPct: "50%", startFrame: 36, isPrimary: true },
  { label: "Rotation", topPct: "57%", startFrame: 44, isPrimary: false },
  { label: "Queue", topPct: "64%", startFrame: 51, isPrimary: false },
];

// Cubic Bezier trend line sweeping across all 4 bars; exact length ~ 468px
const TREND_PATH = "M 44 154 C 180 134, 330 88, 476 22";
const TREND_LENGTH = 468;
// Tangent at t=1: (476 - 330, 22 - 88) = (146, -66) -> -24.33 deg
const ARROW_ANGLE_DEG = (Math.atan2(-66, 146) * 180) / Math.PI;

export const Batch_Timeline_1_SilenceCut_2_5 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s (frames 0-18) SNAP-IN: empty #D8D8D8 paper grid with top-left key light
  const gridOpacity = interpolate(frame, [0, 8], [0.78, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0.83s-1.33s (frames 25-40 = 500ms): Trend line draws on smoothly
  const trendRaw = interpolate(frame, [25, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trendProgress = easeOutCubic(trendRaw);
  const trendDashOffset = TREND_LENGTH * (1 - trendProgress);

  // Arrowhead pops cleanly as the line reaches its tip (frames 36-43)
  const arrowP = interpolate(frame, [36, 43], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowScale = frame < 36 ? 0 : easeOutBack5(arrowP);
  const arrowOpacity = interpolate(frame, [36, 39], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle glossy sheen sweep over Bar 4 at frames 58-68, settled by frame 70 (< 2.4s hold)
  const sheenX = interpolate(frame, [58, 69], [-40, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sheenOpacity =
    frame >= 58 && frame <= 69
      ? interpolate(frame, [58, 63, 69], [0, 0.45, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#D8D8D8",
        overflow: "hidden",
      }}
    >
      {/* Soft top-left key-light studio illumination (locked camera, all planes sharp) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 82% at 22% 18%, rgba(255,255,255,0.36) 0%, rgba(216,216,216,0.0) 60%, rgba(168,168,168,0.22) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Faint 36px #CCCCCC square grid (locked, zero jitter) */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, #CCCCCC 1px, transparent 1px),
            linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          opacity: gridOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Sound Design: Light instrumental pulse + airy_whoosh on trend line + soft_pop per chip */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        endAt={90}
        volume={(f) =>
          interpolate(f, [0, 4, 76, 90], [0, 0.34, 0.34, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={25} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={36} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.82} />
      </Sequence>
      <Sequence from={44} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={51} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>

      {/* Four 2.5D Gradient Bars + Trend Line centered at (48%, 32%) inside safe bounds */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "32%",
          width: 560,
          height: 280,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <svg
          width="560"
          height="280"
          viewBox="0 0 560 280"
          style={{ overflow: "visible" }}
        >
          <defs>
            {BARS.map((bar) => (
              <linearGradient
                key={bar.id}
                id={`${bar.id}-grad`}
                x1="0%"
                y1="0%"
                x2="15%"
                y2="100%"
              >
                <stop offset="0%" stopColor={bar.frontTop} />
                <stop offset="100%" stopColor={bar.frontBot} />
              </linearGradient>
            ))}
            <linearGradient id="trendGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#26243F" />
              <stop offset="100%" stopColor="#24009C" />
            </linearGradient>
            <clipPath id="bar4Clip">
              <rect x={434} y={248 - 208} width={66} height={208} rx={7} />
            </clipPath>
          </defs>

          {/* Baseline shelf shadow under bars (appears smoothly at 0.6s) */}
          <line
            x1="38"
            y1="250"
            x2="528"
            y2="250"
            stroke="#AFAFAF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity={interpolate(frame, [18, 25], [0, 0.85], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />

          {/* 4 Isolated 2.5D Gradient Bars with soft 0 12px 24px drop shadows */}
          {BARS.map((bar) => {
            const p = interpolate(
              frame,
              [bar.startFrame, bar.startFrame + 12],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const spring = easeOutBack5(p);
            const barOpacity = interpolate(
              frame,
              [bar.startFrame, bar.startFrame + 3],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            const curH = Math.max(0.1, bar.height * spring);
            const baseY = 248;
            const topY = baseY - curH;
            const w = 66;
            const depthX = 11;
            const depthY = -9;

            return (
              <g
                key={bar.id}
                opacity={barOpacity}
                style={{
                  filter: "drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.20))",
                }}
              >
                {/* 2.5D right extruded side bevel */}
                <polygon
                  points={`${bar.x + w},${topY + 4} ${bar.x + w + depthX},${
                    topY + 4 + depthY
                  } ${bar.x + w + depthX},${baseY + depthY} ${bar.x + w},${baseY}`}
                  fill={bar.sideColor}
                />
                {/* 2.5D top bevel face catching top-left key light */}
                <polygon
                  points={`${bar.x + 4},${topY} ${bar.x + 4 + depthX},${
                    topY + depthY
                  } ${bar.x + w + depthX},${topY + depthY} ${bar.x + w},${topY}`}
                  fill={bar.capColor}
                />
                {/* Main front gradient bar */}
                <rect
                  x={bar.x}
                  y={topY}
                  width={w}
                  height={curH}
                  rx={6}
                  fill={`url(#${bar.id}-grad)`}
                />
                {/* Glossy top-left key light specular edge highlight */}
                <rect
                  x={bar.x + 4}
                  y={topY + 4}
                  width={6}
                  height={Math.max(0, curH - 10)}
                  rx={3}
                  fill="rgba(255, 255, 255, 0.28)"
                />
                <line
                  x1={bar.x + 5}
                  y1={topY + 1.5}
                  x2={bar.x + w - 5}
                  y2={topY + 1.5}
                  stroke="rgba(255, 255, 255, 0.62)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Brief glossy specular sheen sweep across Bar 4 before static hold */}
          {sheenOpacity > 0 && (
            <g clipPath="url(#bar4Clip)" opacity={sheenOpacity}>
              <polygon
                points={`${434 + sheenX},30 ${458 + sheenX},30 ${
                  416 + sheenX
                },255 ${392 + sheenX},255`}
                fill="rgba(255,255,255,0.65)"
              />
            </g>
          )}

          {/* Trend Line + Arrowhead drawing on over 500ms (frames 25-40) */}
          {frame >= 25 && (
            <g
              style={{
                filter: "drop-shadow(0px 10px 18px rgba(36, 0, 156, 0.24))",
              }}
            >
              <path
                d={TREND_PATH}
                fill="none"
                stroke="url(#trendGrad)"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={TREND_LENGTH}
                strokeDashoffset={trendDashOffset}
              />
              {/* Specular highlight line on trend ribbon */}
              <path
                d={TREND_PATH}
                fill="none"
                stroke="rgba(255, 255, 255, 0.42)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={TREND_LENGTH}
                strokeDashoffset={trendDashOffset}
                transform="translate(-1, -1.8)"
              />

              {/* Crisp geometric arrowhead aligned to exact curve tangent */}
              <g
                transform={`translate(476, 22) rotate(${ARROW_ANGLE_DEG.toFixed(
                  2
                )}) scale(${arrowScale.toFixed(4)})`}
                opacity={arrowOpacity}
              >
                <path
                  d="M -6 -12 L 22 0 L -6 12 L 1 0 Z"
                  fill="#24009C"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Three Keyword Chips in Dashed Selection Boxes at y=50%, 57%, 64% */}
      {CHIPS.map((chip) => {
        // Chip container pop: 0.9 -> 1.0 over 200ms (6 frames) with slight primary pop emphasis
        const popRaw = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 6],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const popSpring = easeOutBack5(popRaw);
        const chipScale =
          frame < chip.startFrame ? 0.9 : 0.9 + 0.1 * popSpring;
        const chipOpacity = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 2],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        // Word reveal: 8px blur -> sharp + 10px upward slide + 5% overshoot over ~300ms (9 frames)
        const wordRaw = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 9],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const wordSpring = easeOutBack5(wordRaw);
        const wordBlur = 8 * (1 - easeOutCubic(wordRaw));
        const wordSlideY = 10 * (1 - wordSpring);
        const wordOpacity = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 3],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        return (
          <div
            key={chip.label}
            style={{
              position: "absolute",
              left: "48%",
              top: chip.topPct,
              transform: `translate(-50%, -50%) scale(${chipScale.toFixed(4)})`,
              opacity: chipOpacity,
              pointerEvents: "none",
            }}
          >
            {/* Dashed selection box with crisp selection corner handles */}
            <div
              style={{
                position: "relative",
                padding: "4px",
                borderRadius: 15,
                border: chip.isPrimary
                  ? "2px dashed #24009C"
                  : "2px dashed #5B5496",
                backgroundColor: "rgba(255, 255, 255, 0.16)",
              }}
            >
              {/* Four corner selection anchor squares */}
              {[
                { top: -4, left: -4 },
                { top: -4, right: -4 },
                { bottom: -4, left: -4 },
                { bottom: -4, right: -4 },
              ].map((pos, idx) => (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    width: 6,
                    height: 6,
                    backgroundColor: "#FFFFFF",
                    border: "1.5px solid #24009C",
                    borderRadius: 1,
                    ...pos,
                  }}
                />
              ))}

              {/* Isolated 2.5D Glossy Keyword Chip */}
              <div
                style={{
                  minWidth: 248,
                  height: 50,
                  padding: "0 36px",
                  borderRadius: 11,
                  background:
                    "linear-gradient(155deg, #FFFFFF 0%, #F4F4F9 60%, #E5E4F0 100%)",
                  border: "1.5px solid rgba(255, 255, 255, 0.94)",
                  boxShadow:
                    "0 12px 24px rgba(0, 0, 0, 0.16), inset 0 2px 3px rgba(255, 255, 255, 0.98)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: poppinsFamily,
                    fontWeight: 700,
                    fontSize: 31,
                    lineHeight: 1.05,
                    letterSpacing: "-0.01em",
                    color: "#24009C",
                    display: "inline-block",
                    opacity: wordOpacity,
                    filter: `blur(${wordBlur.toFixed(2)}px)`,
                    transform: `translateY(${wordSlideY.toFixed(2)}px)`,
                  }}
                >
                  {chip.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
