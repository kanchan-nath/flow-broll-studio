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

// Composition center at (50%, 48%) inside safe bounds x 8%-92% (153.6..1766.4), y 8%-92% (86.4..993.6)
const CENTER_X = 960;
const CENTER_Y = 518;

// 0.0s-0.6s SNAP-IN: Faint #FCECEC concentric rings
const RINGS = [
  { r: 190, strokeWidth: 3.5, start: 0, end: 24 },
  { r: 305, strokeWidth: 2.5, start: 6, end: 30 },
  { r: 420, strokeWidth: 2.0, start: 12, end: 36 },
];

// 15 thin column bars alternating #D0D0D0 and #FC6C4C, 60ms stagger (3.6 frames at 60fps)
const BAR_COUNT = 15;
const BAR_WIDTH = 42;
const BAR_GAP = 46;
const BAR_STEP = BAR_WIDTH + BAR_GAP; // 88px
const TOTAL_ROW_WIDTH = (BAR_COUNT - 1) * BAR_STEP + BAR_WIDTH; // 1274px (x: 323..1597)
const BAR_HEIGHT = 256;
const BAR_TOP_Y = CENTER_Y - BAR_HEIGHT / 2; // 390px
const BAR_BASELINE_Y = CENTER_Y + BAR_HEIGHT / 2; // 646px
const PRIMARY_POP_FRAME = 96; // 1.6s at 60fps

const BARS = Array.from({ length: BAR_COUNT }, (_, idx) => {
  const x = CENTER_X - TOTAL_ROW_WIDTH / 2 + idx * BAR_STEP;
  const startFrame = 36 + idx * 3.6; // 0.6s + 60ms stagger per column
  const isAccent = idx % 2 === 1; // index 7 (center bar #8) is #FC6C4C
  return {
    id: `col-bar-${idx + 1}`,
    idx,
    x,
    color: isAccent ? "#FC6C4C" : "#D0D0D0",
    startFrame,
    sfxFrame: Math.round(startFrame),
    isCenter: idx === 7,
  };
});

// Locked Typography: "15-Column Outreach Log"
const TITLE_WORDS = [
  {
    text: "15-Column",
    start: 44,
    color: "#040404",
    font: interFamily,
    italic: false,
  },
  {
    text: "Outreach",
    start: 54,
    color: "#FC6C4C",
    font: playfairFamily,
    italic: true,
  },
  {
    text: "Log",
    start: 64,
    color: "#040404",
    font: interFamily,
    italic: false,
  },
];

export const Batch_Timeline_1_SilenceCut_2_11 = () => {
  const frame = useCurrentFrame();

  // Subtle horizontal header-row baseline track appearing at 0.6s (frames 36..56)
  const baselineP = interpolate(frame, [36, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Primary pop at 1.6s (frame 96) settles cleanly to 1.0 by frame 132 (2.2s), well before 3.4s hold
  const popUpP = interpolate(frame, [PRIMARY_POP_FRAME, PRIMARY_POP_FRAME + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const popDownP = interpolate(
    frame,
    [PRIMARY_POP_FRAME + 12, PRIMARY_POP_FRAME + 36],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOutExpo,
    }
  );
  const popWave =
    frame < PRIMARY_POP_FRAME
      ? 0
      : frame <= PRIMARY_POP_FRAME + 12
        ? popUpP
        : 1 - popDownP;

  const ringPopScale = 1 + 0.045 * popWave;
  const rowPopScale = 1 + 0.024 * popWave;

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
          interpolate(f, [0, 8, 204, 240], [0, 0.36, 0.36, 0.14], {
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
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.44} />
      </Sequence>
      <Sequence from={PRIMARY_POP_FRAME} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.42} />
      </Sequence>

      {/* Soft pops on each of the 15 column bars at 60ms stagger */}
      {BARS.map((bar) => (
        <Sequence key={bar.id} from={bar.sfxFrame} durationInFrames={10}>
          <Audio
            src={staticFile("audio/soft_pop.wav")}
            volume={bar.isCenter ? 0.45 : 0.24}
          />
        </Sequence>
      ))}

      {/* Primary pop accent + crisp ticks on typography reveal */}
      <Sequence from={PRIMARY_POP_FRAME} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.78} />
      </Sequence>
      <Sequence from={44} durationInFrames={6}>
        <Audio src={staticFile("audio/tick_counter.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={54} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={64} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.5} />
      </Sequence>

      {/* 0.0s-0.6s SNAP-IN: Faint #FCECEC concentric rings centered at (50%, 48%) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          transform: `scale(${ringPopScale.toFixed(5)})`,
          transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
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
              cx={CENTER_X}
              cy={CENTER_Y}
              r={ring.r * (0.74 + 0.26 * p)}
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

      {/* 0.6s-3.4s VISUAL PROOF: 15 thin column bars springing up L->R across (50%, 48%) as a header row */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          transform: `scale(${rowPopScale.toFixed(5)})`,
          transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
        }}
      >
        {/* Solid #FCECEC header-row baseline track */}
        <rect
          x={CENTER_X - (TOTAL_ROW_WIDTH + 48) / 2}
          y={BAR_BASELINE_Y + 14}
          width={(TOTAL_ROW_WIDTH + 48) * baselineP}
          height={4}
          rx={2}
          fill="#FCECEC"
          opacity={baselineP}
        />

        {/* Fifteen thin column bars alternating #D0D0D0 and #FC6C4C */}
        {BARS.map((bar) => {
          const p = interpolate(
            frame,
            [bar.startFrame, bar.startFrame + 24],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            }
          );

          // Center column gets extra crisp pop impulse at 1.6s (frame 96)
          const centerPopScaleY = bar.isCenter ? 1 + 0.1 * popWave : 1;
          const barScaleY = p * centerPopScaleY;
          const barCenterX = bar.x + BAR_WIDTH / 2;

          return (
            <g
              key={bar.id}
              opacity={p}
              transform={`translate(${barCenterX.toFixed(1)}, ${BAR_BASELINE_Y}) scale(1, ${barScaleY.toFixed(
                5
              )}) translate(${(-barCenterX).toFixed(1)}, ${-BAR_BASELINE_Y})`}
            >
              <rect
                x={bar.x}
                y={BAR_TOP_Y}
                width={BAR_WIDTH}
                height={BAR_HEIGHT}
                rx={10}
                fill={bar.color}
              />
            </g>
          );
        })}
      </svg>

      {/* Locked Typography: "15-Column Outreach Log" — neo-grotesque 700 #040404 with 'Outreach' italic serif #FC6C4C */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "78%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 24,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {TITLE_WORDS.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 24], [0, 1], {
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
                fontSize: 84,
                letterSpacing: w.italic ? "-0.01em" : "-0.025em",
                color: w.color,
                opacity: p,
                filter: p >= 0.999 ? "none" : `blur(${blurPx.toFixed(2)}px)`,
                transform: `translateY(${((1 - p) * 18).toFixed(2)}px)`,
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
