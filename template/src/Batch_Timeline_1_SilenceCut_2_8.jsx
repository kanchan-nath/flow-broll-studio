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
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: nunitoFamily } = loadNunito("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

// ~5% spring overshoot easing curve
const easeOutBack5 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

// Solid Iconify mdi:google-spreadsheet path fetched via fetch_iconify.py
const SPREADSHEET_ICON_PATH =
  "M19 11V9h-8V5H9v4H5v2h4v8h2v-8zm0-8c.5 0 1 .2 1.39.61C20.8 4 21 4.5 21 5v14c0 .5-.2 1-.61 1.39c-.39.41-.89.61-1.39.61H5c-.5 0-1-.2-1.39-.61C3.2 20 3 19.5 3 19V5c0-.5.2-1 .61-1.39C4 3.2 4.5 3 5 3z";

const COLUMN_COUNT = 11;
const ROW_COUNT = 6;

// Deterministic cell fill ratios so every column looks like real structured data
const CELL_FILLS = [
  [0.72, 0.55, 0.84, 0.62, 0.78, 0.48],
  [0.58, 0.82, 0.46, 0.76, 0.64, 0.88],
  [0.86, 0.64, 0.72, 0.52, 0.82, 0.62],
  [0.48, 0.74, 0.88, 0.66, 0.54, 0.78],
  [0.78, 0.52, 0.64, 0.86, 0.72, 0.56],
  [0.64, 0.88, 0.58, 0.72, 0.84, 0.68],
  [0.82, 0.62, 0.76, 0.48, 0.66, 0.86],
  [0.54, 0.78, 0.66, 0.84, 0.58, 0.74],
  [0.74, 0.58, 0.86, 0.64, 0.78, 0.52],
  [0.68, 0.84, 0.52, 0.78, 0.62, 0.82],
  [0.88, 0.72, 0.82, 0.68, 0.86, 0.76],
];

/**
 * Tactile 2.5D realistic spreadsheet grid object with 11 distinct columns,
 * top-left key light specular highlights, extruded 3D card depth, and 0 12px 24px drop shadow.
 * Contains zero text/letters to strictly honor no-extra-words constraints.
 */
const SpreadsheetGrid25D = ({ activeCols, sheenProgress }) => {
  const cardX = 34;
  const cardY = 58;
  const cardW = 296;
  const cardH = 224;
  const depth = 11;

  const headerH = 38;
  const colHeaderH = 22;
  const gridX = cardX + 14;
  const gridY = cardY + headerH + 10;
  const gridW = cardW - 28;
  const gridH = cardH - headerH - 24;
  const colW = gridW / COLUMN_COUNT;
  const bodyY = gridY + colHeaderH;
  const rowH = (gridH - colHeaderH) / ROW_COUNT;

  const sheenX = interpolate(sheenProgress, [0, 1], [-140, 420]);

  return (
    <svg
      width="370"
      height="350"
      viewBox="0 0 370 350"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.24))",
      }}
    >
      <defs>
        <linearGradient id="sheetSurface" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F5F6F5" />
          <stop offset="100%" stopColor="#E4E7E5" />
        </linearGradient>
        <linearGradient id="sheetHeaderBar" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#35885B" />
          <stop offset="60%" stopColor="#266B46" />
          <stop offset="100%" stopColor="#1B5134" />
        </linearGradient>
        <linearGradient id="sheetSideBevel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#BCC1BE" />
          <stop offset="100%" stopColor="#949B97" />
        </linearGradient>
        <linearGradient id="sheetBottomBevel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A6ACA9" />
          <stop offset="100%" stopColor="#858C88" />
        </linearGradient>
        <linearGradient id="amberColGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(228, 156, 48, 0.26)" />
          <stop offset="100%" stopColor="rgba(228, 156, 48, 0.08)" />
        </linearGradient>
        <linearGradient id="glossSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.44)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.44)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <clipPath id="sheetCardClip">
          <rect x={cardX} y={cardY} width={cardW} height={cardH} rx="14" />
        </clipPath>
      </defs>

      {/* Soft ground shadow anchor */}
      <ellipse cx={cardX + cardW / 2 + 6} cy={cardY + cardH + 28} rx="134" ry="15" fill="rgba(0,0,0,0.14)" />

      {/* Back stacked secondary sheet layer for crisp 2.5D physical depth */}
      <rect
        x={cardX + 12}
        y={cardY - 12}
        width={cardW - 8}
        height={cardH - 8}
        rx="13"
        fill="#CFD4D1"
        stroke="#B3B9B5"
        strokeWidth="1.2"
      />

      {/* 2.5D Extruded Right & Bottom Slab Edges */}
      <polygon
        points={`${cardX + cardW - 6},${cardY + 4} ${cardX + cardW + depth},${cardY + 12} ${cardX + cardW + depth},${cardY + cardH + depth - 4} ${cardX + cardW - 6},${cardY + cardH - 4}`}
        fill="url(#sheetSideBevel)"
      />
      <polygon
        points={`${cardX + 6},${cardY + cardH - 4} ${cardX + cardW - 4},${cardY + cardH - 4} ${cardX + cardW + depth - 2},${cardY + cardH + depth - 4} ${cardX + 14},${cardY + cardH + depth - 4}`}
        fill="url(#sheetBottomBevel)"
      />

      {/* Main Front Spreadsheet Card */}
      <rect
        x={cardX}
        y={cardY}
        width={cardW}
        height={cardH}
        rx="14"
        fill="url(#sheetSurface)"
        stroke="#FFFFFF"
        strokeWidth="2"
      />

      {/* Clipped interior */}
      <g clipPath="url(#sheetCardClip)">
        {/* Top Green-Slate Spreadsheet Header Bar */}
        <rect x={cardX} y={cardY} width={cardW} height={headerH} fill="url(#sheetHeaderBar)" />
        {/* Top-left glossy rim highlight along header */}
        <line
          x1={cardX + 10}
          y1={cardY + 2}
          x2={cardX + cardW - 14}
          y2={cardY + 2}
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="2"
        />

        {/* Iconify mdi:google-spreadsheet badge in header */}
        <g transform={`translate(${cardX + 14}, ${cardY + 8}) scale(0.92)`}>
          <path d={SPREADSHEET_ICON_PATH} fill="#FFFFFF" opacity="0.96" />
        </g>

        {/* Clean non-text toolbar pills */}
        <rect x={cardX + 46} y={cardY + 14} width="64" height="9" rx="4.5" fill="rgba(255,255,255,0.86)" />
        <rect x={cardX + 118} y={cardY + 15} width="34" height="7" rx="3.5" fill="rgba(255,255,255,0.42)" />
        <circle cx={cardX + cardW - 44} cy={cardY + 19} r="4" fill="rgba(255,255,255,0.45)" />
        <circle cx={cardX + cardW - 31} cy={cardY + 19} r="4" fill="rgba(255,255,255,0.65)" />
        <circle cx={cardX + cardW - 18} cy={cardY + 19} r="4" fill="#F2BB6D" />

        {/* Inner Grid Frame */}
        <rect
          x={gridX}
          y={gridY}
          width={gridW}
          height={gridH}
          rx="6"
          fill="#FFFFFF"
          stroke="#CBD1CE"
          strokeWidth="1.2"
        />

        {/* Column Header Band */}
        <rect x={gridX} y={gridY} width={gridW} height={colHeaderH} rx="5" fill="#E8ECE9" />

        {/* Alternating Row Shading */}
        {Array.from({ length: ROW_COUNT }).map((_, r) =>
          r % 2 === 1 ? (
            <rect
              key={`row-bg-${r}`}
              x={gridX + 1}
              y={bodyY + r * rowH}
              width={gridW - 2}
              height={rowH}
              fill="#F5F7F6"
            />
          ) : null
        )}

        {/* 11 Distinct Data Columns (Illuminated progressively as counter climbs 0 -> 11) */}
        {Array.from({ length: COLUMN_COUNT }).map((_, c) => {
          const cx = gridX + c * colW;
          const isLit = c < activeCols;
          const isLead = c === activeCols - 1 && activeCols > 0;

          return (
            <g key={`col-${c}`}>
              {/* Active column highlight wash */}
              {isLit && (
                <rect
                  x={cx + 0.5}
                  y={gridY + 0.5}
                  width={colW - 1}
                  height={gridH - 1}
                  fill={isLead ? "url(#amberColGrad)" : "rgba(228, 156, 48, 0.11)"}
                />
              )}

              {/* Column header indicator bar */}
              <rect
                x={cx + 4}
                y={gridY + 7}
                width={colW - 8}
                height="8"
                rx="3"
                fill={isLit ? "#E49C30" : "#B6BEBA"}
              />

              {/* Cell data pill bars inside each row of the column */}
              {Array.from({ length: ROW_COUNT }).map((__, r) => {
                const ratio = CELL_FILLS[c][r];
                const barW = Math.max(6, (colW - 9) * ratio);
                return (
                  <rect
                    key={`cell-${c}-${r}`}
                    x={cx + 4.5}
                    y={bodyY + r * rowH + rowH * 0.34}
                    width={barW}
                    height={Math.max(4, rowH * 0.32)}
                    rx="2.5"
                    fill={isLit ? (r === 0 ? "#2D7A51" : "#E49C30") : "#C8CECB"}
                    opacity={isLit ? (r === 0 ? 0.85 : 0.72) : 0.85}
                  />
                );
              })}

              {/* Vertical column divider line */}
              {c > 0 && (
                <line
                  x1={cx}
                  y1={gridY}
                  x2={cx}
                  y2={gridY + gridH}
                  stroke={isLit ? "#DFB36B" : "#D3D8D5"}
                  strokeWidth="1"
                />
              )}
            </g>
          );
        })}

        {/* Horizontal row gridlines */}
        {Array.from({ length: ROW_COUNT }).map((_, r) => (
          <line
            key={`hline-${r}`}
            x1={gridX}
            y1={bodyY + r * rowH}
            x2={gridX + gridW}
            y2={bodyY + r * rowH}
            stroke={r === 0 ? "#B8C0BC" : "#DCE0DE"}
            strokeWidth={r === 0 ? "1.3" : "1"}
          />
        ))}

        {/* Static top-left glossy diagonal reflection */}
        <polygon
          points={`${cardX},${cardY} ${cardX + 115},${cardY} ${cardX + 42},${cardY + cardH} ${cardX},${cardY + cardH}`}
          fill="rgba(255,255,255,0.22)"
        />

        {/* Animated gloss sheen sweep (settles cleanly off-card before 3.4s hold) */}
        {sheenProgress > 0 && sheenProgress < 1 && (
          <polygon
            points={`${sheenX},${cardY} ${sheenX + 68},${cardY} ${sheenX + 12},${cardY + cardH} ${sheenX - 56},${cardY + cardH}`}
            fill="url(#glossSheen)"
          />
        )}
      </g>
    </svg>
  );
};

export const Batch_Timeline_1_SilenceCut_2_8 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s (frames 0-17) SNAP-IN: empty #D8D8D8 paper with faint 36px #CCCCCC square grid.
  // 0.6s (frame 18): 1px dotted ring draws on at (48%, 34%) over 0.5s (frames 18-33).
  const ringDiameter = 396;
  const ringRadius = ringDiameter / 2 - 4;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDrawProgress = easeOutCubic(
    interpolate(frame, [18, 33], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const ringDashOffset = ringCircumference * (1 - ringDrawProgress);

  // 0.6s (frame 18): Realistic 2.5D spreadsheet grid rises into circular mask (~300ms = 9 frames, 5% overshoot)
  const propEnterP = interpolate(frame, [18, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propSpring = easeOutBack5(propEnterP);
  const propTranslateY = interpolate(propSpring, [0, 1], [240, 4]);
  const propOpacity = interpolate(frame, [18, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propBlur = 8 * (1 - easeOutCubic(propEnterP));

  // Primary pop at 1.6s (frame 48): 5% overshoot with ~300ms (9 frames) settle
  const popP = interpolate(frame, [48, 57], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propScale = frame < 48 || frame > 57 ? 1 : 1 + 0.05 * Math.sin(popP * Math.PI);

  // Glossy specular sheen sweep across spreadsheet (1.65s-2.95s, settled before 3.4s hold)
  const sheenProgress = interpolate(frame, [50, 88], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Numeral "11" at (48%, 56%): enters at 0.6s (frame 18), counts up 0 -> 11 by 1.6s (frame 48)
  const numEnterP = interpolate(frame, [18, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numSpring = easeOutBack5(numEnterP);
  const numSlideY = 10 * (1 - numSpring);
  const numBlur = 8 * (1 - easeOutCubic(numEnterP));
  const numOpacity = interpolate(frame, [18, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const countProgress = easeOutCubic(
    interpolate(frame, [18, 48], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const currentNum = Math.round(countProgress * 11);

  // Primary pop on numeral "11" at 1.6s (frame 48 -> 57)
  const numScale = frame >= 48 && frame <= 57 ? 1 + 0.05 * Math.sin(popP * Math.PI) : 1;

  // "Data Columns" bold-italic serif #111111 with 200ms (6-frame) stagger
  // Word 1 ("Data") at 1.6s (frame 48), Word 2 ("Columns") at 1.8s (frame 54)
  // Each reveals from 8px blur to sharp with 10px upward slide + springy 5% overshoot (~300ms = 9 frames)
  const words = [
    { text: "Data", startFrame: 48 },
    { text: "Columns", startFrame: 54 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#D8D8D8",
        overflow: "hidden",
      }}
    >
      {/* Soft top-left key-light studio paper illumination */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 22% 18%, rgba(255,255,255,0.34) 0%, rgba(216,216,216,0.0) 58%, rgba(168,168,168,0.22) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Faint 36px #CCCCCC square grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, #CCCCCC 1px, transparent 1px),
            linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          opacity: 0.9,
          pointerEvents: "none",
        }}
      />

      {/* Sound Design: 4s light instrumental pulse + soft_pop on ring draw & pop + tick_counter through count-up */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 4, 102, 120], [0, 0.36, 0.36, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={18} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.82} />
      </Sequence>
      <Sequence from={18} durationInFrames={32}>
        <Audio
          src={staticFile("audio/tick_counter.wav")}
          volume={(f) =>
            interpolate(f, [0, 26, 32], [0.58, 0.58, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      <Sequence from={48} durationInFrames={10}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.68} />
      </Sequence>

      {/* 1px Dotted Ring + Circular Mask for Spreadsheet Grid Object at (48%, 34%) */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "34%",
          width: ringDiameter,
          height: ringDiameter,
          transform: "translate(-50%, -50%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={ringDiameter}
          height={ringDiameter}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <circle
            cx={ringDiameter / 2}
            cy={ringDiameter / 2}
            r={ringRadius}
            fill="none"
            stroke="#111111"
            strokeWidth={1.2}
            strokeDasharray="4 6"
            strokeDashoffset={ringDashOffset}
            opacity={frame >= 18 ? 0.72 : 0}
          />
        </svg>

        {/* Circular Mask */}
        <div
          style={{
            width: ringDiameter - 14,
            height: ringDiameter - 14,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              opacity: propOpacity,
              filter: `blur(${propBlur.toFixed(2)}px)`,
              transform: `translateY(${propTranslateY.toFixed(2)}px) scale(${propScale.toFixed(4)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SpreadsheetGrid25D activeCols={currentNum} sheenProgress={sheenProgress} />
          </div>
        </div>
      </div>

      {/* Warm radial glow behind numeral "11" */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "62%",
          width: 460,
          height: 220,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(ellipse at center, rgba(242, 187, 109, 0.72) 0%, rgba(242, 187, 109, 0.28) 42%, rgba(242, 187, 109, 0) 74%)",
          filter: "blur(16px)",
          opacity: numOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Rounded geometric sans #E49C30 numeral counting up to 11 at (48%, 56%) */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "56%",
          transform: `translate(-50%, 0) translateY(${numSlideY.toFixed(2)}px) scale(${numScale.toFixed(
            4
          )})`,
          fontFamily: nunitoFamily,
          fontSize: 138,
          fontWeight: 800,
          lineHeight: 1,
          color: "#E49C30",
          opacity: numOpacity,
          filter: `blur(${numBlur.toFixed(2)}px)`,
          textShadow: "0 0 28px rgba(242, 187, 109, 0.65), 0 12px 24px rgba(0, 0, 0, 0.14)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {currentNum}
      </div>

      {/* Bold-italic serif #111111 "Data Columns" at 200ms stagger */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "73%",
          transform: "translate(-50%, 0)",
          display: "flex",
          gap: 24,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.startFrame, w.startFrame + 9], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const s = easeOutBack5(p);
          const opacity = interpolate(frame, [w.startFrame, w.startFrame + 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const blur = 8 * (1 - easeOutCubic(p));
          const slideY = 10 * (1 - s);
          return (
            <span
              key={w.text}
              style={{
                fontFamily: playfairFamily,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 88,
                lineHeight: 1.1,
                color: "#111111",
                opacity,
                filter: `blur(${blur.toFixed(2)}px)`,
                transform: `translateY(${slideY.toFixed(2)}px)`,
                textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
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
