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

// Solid Iconify mdi: paths fetched via fetch_iconify.py -> public/assets/*.svg
const ICON_PATHS = {
  phone:
    "M6.62 10.79c1.44 2.83 3.76 5.15 6.59 6.59l2.2-2.2c.28-.28.67-.36 1.02-.25c1.12.37 2.32.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57c.11.35.03.74-.25 1.02z",
  handshake:
    "M11 6h3l3.29-3.3a1 1 0 0 1 1.42 0l2.58 2.59a1 1 0 0 1 0 1.41L19 9h-8v2a1 1 0 0 1-1 1a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2m-6 5v4l-2.29 2.29a1 1 0 0 0 0 1.41l2.58 2.59a1 1 0 0 0 1.42 0L11 17h4a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h-7v1a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Z",
  revenue:
    "M7 15h2c0 1.08 1.37 2 3 2s3-.92 3-2c0-1.1-1.04-1.5-3.24-2.03C9.64 12.44 7 11.78 7 9c0-1.79 1.47-3.31 3.5-3.82V3h3v2.18C15.53 5.69 17 7.21 17 9h-2c0-1.08-1.37-2-3-2s-3 .92-3 2c0 1.1 1.04 1.5 3.24 2.03C14.36 11.56 17 12.22 17 15c0 1.79-1.47 3.31-3.5 3.82V21h-3v-2.18C8.47 18.31 7 16.79 7 15",
};

const BASE_Y = 382;
const BAR_WIDTH = 108;

const BARS = [
  {
    id: "bar-1",
    x: 110,
    height: 128,
    startFrame: 18,
    frontTop: "#5BB8C0",
    frontBot: "#42959E",
    sideColor: "#32767D",
    capColor: "#90E3EA",
  },
  {
    id: "bar-2",
    x: 294,
    height: 192,
    startFrame: 22,
    frontTop: "#856DCE",
    frontBot: "#6850B5",
    sideColor: "#4D398F",
    capColor: "#B8A7EE",
  },
  {
    id: "bar-3",
    x: 478,
    height: 258,
    startFrame: 26,
    frontTop: "#E0799B",
    frontBot: "#C9587E",
    sideColor: "#9B3F5E",
    capColor: "#F8B0C8",
  },
  {
    id: "bar-4",
    x: 662,
    height: 326,
    startFrame: 30,
    frontTop: "#F0A442",
    frontBot: "#D84830",
    sideColor: "#A6311E",
    capColor: "#FAD28E",
  },
];

// Cubic Bezier trend line gliding cleanly above all 4 bar caps
const TREND_PATH = "M 92 204 C 275 160, 510 64, 804 -10";
const TREND_LENGTH = 744;
const ARROW_ANGLE_DEG = (Math.atan2(-10 - 64, 804 - 510) * 180) / Math.PI; // -14.13 deg

// Three locked-copy chips in dashed selection boxes; primary pop at 2.0s (frame 60)
const CHIPS = [
  {
    label: "Calls.",
    icon: ICON_PATHS.phone,
    leftPct: "25%",
    startFrame: 46,
    isPrimary: false,
  },
  {
    label: "Deals.",
    icon: ICON_PATHS.handshake,
    leftPct: "50%",
    startFrame: 53,
    isPrimary: false,
  },
  {
    label: "Revenue.",
    icon: ICON_PATHS.revenue,
    leftPct: "75%",
    startFrame: 60,
    isPrimary: true,
  },
];

export const Batch_Timeline_1_SilenceCut_2_13 = () => {
  const frame = useCurrentFrame(); // 0..150 at 30fps (5.0s)

  // 0.0s-0.6s (frames 0-18) SNAP-IN: empty #D8D8D8 paper grid with soft top-left key light
  const gridOpacity = interpolate(frame, [0, 8], [0.8, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 1.0s-1.53s (frames 30-46): Trend line draws on smoothly
  const trendRaw = interpolate(frame, [30, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trendProgress = easeOutCubic(trendRaw);
  const trendDashOffset = TREND_LENGTH * (1 - trendProgress);

  // Arrowhead pops cleanly as line reaches its tip (frames 43-51)
  const arrowP = interpolate(frame, [43, 51], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowScale = frame < 43 ? 0 : easeOutBack5(arrowP);
  const arrowOpacity = interpolate(frame, [43, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Primary pop at 2.0s (frame 60): crisp emphasis pulse settling cleanly by frame 74
  const primaryPulseRaw =
    frame >= 60 && frame <= 74
      ? Math.sin(((frame - 60) / 14) * Math.PI)
      : 0;
  const bar4PopScale = 1 + 0.035 * primaryPulseRaw;

  // Glossy specular sheen sweep across Bar 4 (frames 72-88) & Chip 3 (frames 90-108), settled well before 4.4s (frame 132)
  const barSheenX = interpolate(frame, [72, 88], [-60, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barSheenOpacity =
    frame >= 72 && frame <= 88
      ? interpolate(frame, [72, 80, 88], [0, 0.48, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const chipSheenX = interpolate(frame, [90, 110], [-140, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chipSheenOpacity =
    frame >= 90 && frame <= 110
      ? interpolate(frame, [90, 100, 110], [0, 0.42, 0], {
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
      {/* Soft top-left key-light studio illumination (locked 35mm orthographic camera) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 82% at 22% 18%, rgba(255,255,255,0.38) 0%, rgba(216,216,216,0.0) 60%, rgba(168,168,168,0.22) 100%)",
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

      {/* SOUND DESIGN: Light instrumental pulse + airy_whoosh on trend line + soft_pop per chip */}
      <Audio
        src={staticFile("audio/bgm_openverse_5s.wav")}
        endAt={150}
        volume={(f) =>
          interpolate(f, [0, 6, 130, 148], [0, 0.34, 0.34, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={18} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={30} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.76} />
      </Sequence>
      <Sequence from={46} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.78} />
      </Sequence>
      <Sequence from={53} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.78} />
      </Sequence>
      <Sequence from={60} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.86} />
      </Sequence>

      {/* Four 2.5D Gradient Bars + Trend Line with Arrowhead centered inside safe bounds */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "38%",
          width: 920,
          height: 410,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <svg
          width="920"
          height="410"
          viewBox="0 0 920 410"
          style={{ overflow: "visible" }}
        >
          <defs>
            {BARS.map((bar) => (
              <linearGradient
                key={bar.id}
                id={`${bar.id}-grad`}
                x1="0%"
                y1="0%"
                x2="18%"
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
              <rect
                x={662}
                y={BASE_Y - 326}
                width={BAR_WIDTH}
                height={326}
                rx={9}
              />
            </clipPath>
          </defs>

          {/* Baseline shelf line under bars (appears smoothly at 0.6s) */}
          <line
            x1="68"
            y1={BASE_Y + 3}
            x2="852"
            y2={BASE_Y + 3}
            stroke="#AFAFAF"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity={interpolate(frame, [18, 26], [0, 0.88], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />

          {/* 4 Isolated 2.5D Gradient Bars with soft 0 12px 24px drop shadows */}
          {BARS.map((bar, idx) => {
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

            const scaleMult = idx === 3 ? bar4PopScale : 1;
            const curH = Math.max(0.1, bar.height * spring * scaleMult);
            const topY = BASE_Y - curH;
            const depthX = 16;
            const depthY = -13;

            return (
              <g
                key={bar.id}
                opacity={barOpacity}
                style={{
                  filter: "drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.22))",
                }}
              >
                {/* 2.5D right extruded side bevel */}
                <polygon
                  points={`${bar.x + BAR_WIDTH},${topY + 5} ${
                    bar.x + BAR_WIDTH + depthX
                  },${topY + 5 + depthY} ${bar.x + BAR_WIDTH + depthX},${
                    BASE_Y + depthY
                  } ${bar.x + BAR_WIDTH},${BASE_Y}`}
                  fill={bar.sideColor}
                />
                {/* 2.5D top bevel face catching top-left key light */}
                <polygon
                  points={`${bar.x + 5},${topY} ${bar.x + 5 + depthX},${
                    topY + depthY
                  } ${bar.x + BAR_WIDTH + depthX},${topY + depthY} ${
                    bar.x + BAR_WIDTH
                  },${topY}`}
                  fill={bar.capColor}
                />
                {/* Main front gradient bar */}
                <rect
                  x={bar.x}
                  y={topY}
                  width={BAR_WIDTH}
                  height={curH}
                  rx={9}
                  fill={`url(#${bar.id}-grad)`}
                />
                {/* Glossy top-left key light specular edge highlight */}
                <rect
                  x={bar.x + 7}
                  y={topY + 7}
                  width={9}
                  height={Math.max(0, curH - 16)}
                  rx={4.5}
                  fill="rgba(255, 255, 255, 0.30)"
                />
                <line
                  x1={bar.x + 8}
                  y1={topY + 2}
                  x2={bar.x + BAR_WIDTH - 8}
                  y2={topY + 2}
                  stroke="rgba(255, 255, 255, 0.70)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Brief glossy specular sheen sweep across Bar 4 before static hold */}
          {barSheenOpacity > 0 && (
            <g clipPath="url(#bar4Clip)" opacity={barSheenOpacity}>
              <polygon
                points={`${662 + barSheenX},40 ${698 + barSheenX},40 ${
                  638 + barSheenX
                },390 ${602 + barSheenX},390`}
                fill="rgba(255,255,255,0.68)"
              />
            </g>
          )}

          {/* Trend Line + Arrowhead drawing on over ~530ms (frames 30-46) */}
          {frame >= 30 && (
            <g
              style={{
                filter: "drop-shadow(0px 10px 18px rgba(36, 0, 156, 0.24))",
              }}
            >
              <path
                d={TREND_PATH}
                fill="none"
                stroke="url(#trendGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={TREND_LENGTH}
                strokeDashoffset={trendDashOffset}
              />
              {/* Specular highlight line on trend ribbon */}
              <path
                d={TREND_PATH}
                fill="none"
                stroke="rgba(255, 255, 255, 0.46)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray={TREND_LENGTH}
                strokeDashoffset={trendDashOffset}
                transform="translate(-1, -2.5)"
              />

              {/* Crisp geometric arrowhead aligned to exact curve tangent */}
              <g
                transform={`translate(804, -10) rotate(${ARROW_ANGLE_DEG.toFixed(
                  2
                )}) scale(${arrowScale.toFixed(4)})`}
                opacity={arrowOpacity}
              >
                <path
                  d="M -8 -16 L 28 0 L -8 16 L 1 0 Z"
                  fill="#24009C"
                  stroke="rgba(255,255,255,0.62)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Subtle progression dashed connectors between chips (no extra words) */}
      {[
        { left: "37.5%", start: 51 },
        { left: "62.5%", start: 58 },
      ].map((conn, idx) => {
        const cp = interpolate(frame, [conn.start, conn.start + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg
            key={idx}
            width="84"
            height="24"
            viewBox="0 0 84 24"
            style={{
              position: "absolute",
              left: conn.left,
              top: "75%",
              transform: "translate(-50%, -50%)",
              opacity: cp * 0.72,
              pointerEvents: "none",
            }}
          >
            <line
              x1="6"
              y1="12"
              x2="66"
              y2="12"
              stroke="#5B5496"
              strokeWidth="2.4"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            <path
              d="M 62 6 L 74 12 L 62 18"
              fill="none"
              stroke="#24009C"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}

      {/* Three Chips in Dashed Selection Boxes: 'Calls.' 'Deals.' 'Revenue.' at y=75% */}
      {CHIPS.map((chip) => {
        // Chip container pop: 0.9 -> 1.0 with 5% overshoot over ~300ms (9 frames)
        const popRaw = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 9],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const popSpring = easeOutBack5(popRaw);
        const primaryExtra =
          chip.isPrimary && frame >= 60 && frame <= 74
            ? 0.04 * primaryPulseRaw
            : 0;
        const chipScale =
          (frame < chip.startFrame ? 0.9 : 0.9 + 0.1 * popSpring) +
          primaryExtra;
        const chipOpacity = interpolate(
          frame,
          [chip.startFrame, chip.startFrame + 3],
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
              left: chip.leftPct,
              top: "75%",
              transform: `translate(-50%, -50%) scale(${chipScale.toFixed(4)})`,
              opacity: chipOpacity,
              pointerEvents: "none",
            }}
          >
            {/* Dashed selection box with crisp selection corner handles */}
            <div
              style={{
                position: "relative",
                padding: "6px",
                borderRadius: 18,
                border: chip.isPrimary
                  ? "2.5px dashed #24009C"
                  : "2px dashed #5B5496",
                backgroundColor: chip.isPrimary
                  ? "rgba(255, 255, 255, 0.28)"
                  : "rgba(255, 255, 255, 0.18)",
              }}
            >
              {/* Four corner selection anchor squares */}
              {[
                { top: -5, left: -5 },
                { top: -5, right: -5 },
                { bottom: -5, left: -5 },
                { bottom: -5, right: -5 },
              ].map((pos, idx) => (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    width: 8,
                    height: 8,
                    backgroundColor: "#FFFFFF",
                    border: "1.8px solid #24009C",
                    borderRadius: 1.5,
                    ...pos,
                  }}
                />
              ))}

              {/* Isolated 2.5D Glossy Keyword Chip */}
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  minWidth: 320,
                  height: 92,
                  padding: "0 34px",
                  borderRadius: 13,
                  background: chip.isPrimary
                    ? "linear-gradient(155deg, #FFFFFF 0%, #F1EFFE 58%, #DFDAFB 100%)"
                    : "linear-gradient(155deg, #FFFFFF 0%, #F4F4F9 60%, #E5E4F0 100%)",
                  border: "1.5px solid rgba(255, 255, 255, 0.96)",
                  boxShadow:
                    "0 12px 24px rgba(0, 0, 0, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.98)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                }}
              >
                {/* Brief glossy sheen sweep across primary Revenue chip before hold */}
                {chip.isPrimary && chipSheenOpacity > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: -20,
                      left: chipSheenX,
                      width: 68,
                      height: 140,
                      transform: "skewX(-22deg)",
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.72) 50%, rgba(255,255,255,0) 100%)",
                      opacity: chipSheenOpacity,
                      pointerEvents: "none",
                    }}
                  />
                )}

                {/* Chunky solid Iconify mdi: emblem inside 2.5D glossy badge */}
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 11,
                    background:
                      "linear-gradient(145deg, #3A12CC 0%, #24009C 100%)",
                    boxShadow:
                      "0 5px 10px rgba(36, 0, 156, 0.25), inset 0 1.5px 2px rgba(255, 255, 255, 0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24">
                    <path fill="#FFFFFF" d={chip.icon} />
                  </svg>
                </div>

                {/* Locked word: 'Calls.' / 'Deals.' / 'Revenue.' in bold geometric sans #24009C */}
                <span
                  style={{
                    fontFamily: poppinsFamily,
                    fontWeight: 700,
                    fontSize: 42,
                    lineHeight: 1.05,
                    letterSpacing: "-0.015em",
                    color: "#24009C",
                    whiteSpace: "nowrap",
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
