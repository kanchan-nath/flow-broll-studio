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
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: instrumentSerifFamily } = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

// Strict cubic-bezier(0.16, 1, 0.3, 1) easing with zero bounce
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

// Solid mdi: paths fetched via template/scripts/fetch_iconify.py -> public/assets/*.svg
const ICON_PATHS = {
  tableLarge:
    "M4 3h16a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m0 4v3h4V7zm6 0v3h4V7zm10 3V7h-4v3zM4 12v3h4v-3zm0 8h4v-3H4zm6-8v3h4v-3zm0 8h4v-3h-4zm10 0v-3h-4v3zm0-8h-4v3h4z",
  arrowRightThick:
    "M4 10v4h9l-3.5 3.5l2.42 2.42L19.84 12l-7.92-7.92L9.5 6.5L13 10z",
};

// Concentric dotted rings on #EEEBEF paper (kept inside 8%-92% safe bounds)
const DOTTED_RINGS = [
  { r: 290, stroke: "#BEB9C5", strokeWidth: 2.2, dash: "4 9", start: 0, end: 15 },
  { r: 382, stroke: "#CCC7D2", strokeWidth: 1.6, dash: "3 11", start: 3, end: 18 },
];

// 5 clean grayscale queue rows (no extra text inside cells)
const ROWS = [
  { id: 1, primaryW: "68%", secondaryW: "56%", pillW: 66 },
  { id: 2, primaryW: "84%", secondaryW: "72%", pillW: 78 },
  { id: 3, primaryW: "60%", secondaryW: "64%", pillW: 62 },
  { id: 4, primaryW: "78%", secondaryW: "50%", pillW: 72 },
  { id: 5, primaryW: "88%", secondaryW: "76%", pillW: 84 },
];

// Layout constants inside the 884x460 spreadsheet cut-out
const SHEET_W = 884; // ~46.0% of 1920px
const SHEET_H = 460;
const INNER_PAD = 10;
const CHROME_H = 46;
const COL_HEAD_H = 38;
const BODY_H = SHEET_H - INNER_PAD * 2 - CHROME_H - COL_HEAD_H - 4; // 362px
const ROW_H = BODY_H / ROWS.length; // 72.4px per row

const getRowCenterY = (rowIndex) =>
  INNER_PAD + CHROME_H + COL_HEAD_H + rowIndex * ROW_H + ROW_H / 2;

export const Batch_Timeline_1_SilenceCut_2_14 = () => {
  const frame = useCurrentFrame(); // 0..120 at 30fps (4.0s)

  // 0.0s-0.6s (frames 0-18) SNAP-IN: faint dot grid + dotted rings on #EEEBEF paper
  const dotGridOpacity = interpolate(frame, [0, 12], [0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // 0.6s (frame 18): Grayscale spreadsheet sheet cut-out (~46% wide = 884px) snaps in
  const sheetEnterP = interpolate(frame, [18, 33], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Arrow marker appears on Row 1 at 1.2s (frame 36), then steps down at 400ms (12-frame) intervals:
  // Row 0 -> frame 36 (1.2s)
  // Row 1 -> frame 48 (1.6s, primary pop)
  // Row 2 -> frame 60 (2.0s)
  // Row 3 -> frame 72 (2.4s)
  // Row 4 -> frame 84 (2.8s, stops on last row; settled by frame 92 before 3.4s hold)
  const arrowOpacity = interpolate(frame, [34, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const arrowEnterX = interpolate(frame, [34, 43], [-28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const step1 = interpolate(frame, [48, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const step2 = interpolate(frame, [60, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const step3 = interpolate(frame, [72, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const step4 = interpolate(frame, [84, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const currentRowFloat = step1 + step2 + step3 + step4; // 0.0 -> 4.0
  const arrowY = getRowCenterY(currentRowFloat);

  // Primary pop at 1.6s (frame 48): crisp #C8202A pulse halo & gentle lift (no bounce)
  const primaryPopRing = interpolate(frame, [48, 63], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const primaryPopScale =
    frame >= 48 && frame <= 62
      ? 1 + 0.08 * Math.sin(((frame - 48) / 14) * Math.PI)
      : 1;

  // Determine discrete active row index once each step begins
  const activeRowIndex =
    frame < 34
      ? -1
      : frame < 48
      ? 0
      : frame < 60
      ? 1
      : frame < 72
      ? 2
      : frame < 84
      ? 3
      : 4;

  // Locked Typography at (50%, 84%): "Rotation Queue Sheet"
  // 120ms word stagger = 3.6 frames at 30fps, starting at 1.6s (frame 48)
  const words = [
    {
      text: "Rotation",
      start: 48,
      font: interFamily,
      weight: 700,
      italic: false,
      size: 74,
      tracking: "-0.02em",
    },
    {
      text: "Queue",
      start: 51.6,
      font: interFamily,
      weight: 700,
      italic: false,
      size: 74,
      tracking: "-0.02em",
    },
    {
      text: "Sheet",
      start: 55.2,
      font: instrumentSerifFamily,
      weight: 400,
      italic: true,
      size: 88,
      tracking: "-0.015em",
    },
  ];

  const ringCenterX = 1920 * 0.5; // 960px
  const ringCenterY = 1080 * 0.44; // 475.2px

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EEEBEF",
        overflow: "hidden",
      }}
    >
      {/* Faint Dot Grid on #EEEBEF paper */}
      <AbsoluteFill
        style={{
          opacity: dotGridOpacity,
          backgroundImage: "radial-gradient(#C7C2CE 1.45px, transparent 1.45px)",
          backgroundSize: "28px 28px",
          pointerEvents: "none",
        }}
      />

      {/* SOUND DESIGN: ~110 BPM light instrumental pulse + paper-slide whooshes + soft pops + one paper tick on keyword */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        endAt={120}
        volume={(f) =>
          interpolate(f, [0, 5, 102, 120], [0, 0.34, 0.34, 0.14], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Paper-slide whooshes on sheet entry (0.6s) and arrow entry (1.13s) */}
      <Sequence from={18} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.54} />
      </Sequence>
      <Sequence from={34} durationInFrames={12}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.32} />
      </Sequence>

      {/* Soft pops on cut-out landing & 400ms row steps, primary pop at 1.6s (frame 48) */}
      <Sequence from={36} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={48} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.84} />
      </Sequence>
      <Sequence from={60} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.58} />
      </Sequence>
      <Sequence from={72} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.58} />
      </Sequence>
      <Sequence from={84} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.74} />
      </Sequence>

      {/* One paper tick on the keyword ("Sheet") */}
      <Sequence from={56} durationInFrames={6}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.7} />
      </Sequence>

      {/* 0.0s-0.6s SNAP-IN: Dotted rings on #EEEBEF paper */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {DOTTED_RINGS.map((ring) => {
          const p = interpolate(frame, [ring.start, ring.end], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutExpo,
          });
          return (
            <circle
              key={ring.r}
              cx={ringCenterX}
              cy={ringCenterY}
              r={ring.r * (0.76 + 0.24 * p)}
              fill="none"
              stroke={ring.stroke}
              strokeWidth={ring.strokeWidth}
              strokeDasharray={ring.dash}
              opacity={p}
            />
          );
        })}
      </svg>

      {/* 0.6s-3.4s VISUAL PROOF: Grayscale Spreadsheet Sheet Cut-Out (~46% wide = 884px) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "44%",
          width: SHEET_W,
          height: SHEET_H,
          transform: `translate(-50%, -50%) translateY(${((1 - sheetEnterP) * 26).toFixed(2)}px) scale(${(0.95 + 0.05 * sheetEnterP).toFixed(5)})`,
          opacity: sheetEnterP,
          backgroundColor: "#FAF9FB",
          borderRadius: 20,
          border: "2px solid #BFB9C6",
          padding: INNER_PAD,
          boxSizing: "border-box",
          boxShadow:
            "0 22px 48px rgba(10, 10, 10, 0.13), 0 5px 14px rgba(10, 10, 10, 0.07)",
        }}
      >
        {/* Inner Sheet Card */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            backgroundColor: "#F5F3F7",
            borderRadius: 12,
            border: "1.5px solid #D3CED9",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Spreadsheet Top Chrome Bar (grayscale paper cut-out aesthetic) */}
          <div
            style={{
              height: CHROME_H,
              backgroundColor: "#E0DCE5",
              borderBottom: "1.5px solid #CDC7D4",
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#8E8995" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#ACA7B3" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#C7C2CD" }} />

            <div
              style={{
                marginLeft: 10,
                width: 26,
                height: 26,
                borderRadius: 6,
                backgroundColor: "#635F6B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={16} height={16} viewBox="0 0 24 24">
                <path fill="#FAF9FB" d={ICON_PATHS.tableLarge} />
              </svg>
            </div>

            <div style={{ width: 132, height: 10, borderRadius: 5, backgroundColor: "#9D97A5" }} />
            <div style={{ width: 72, height: 8, borderRadius: 4, backgroundColor: "#BEB8C6" }} />

            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <div style={{ width: 42, height: 10, borderRadius: 5, backgroundColor: "#C5C0CD" }} />
              <div style={{ width: 28, height: 10, borderRadius: 5, backgroundColor: "#B3AEBC" }} />
            </div>
          </div>

          {/* Column Header Strip */}
          <div
            style={{
              height: COL_HEAD_H,
              backgroundColor: "#EAE7EF",
              borderBottom: "1.5px solid #D3CED9",
              display: "grid",
              gridTemplateColumns: "68px 1.55fr 1fr 126px",
              alignItems: "center",
              padding: "0 22px 0 34px",
              gap: 18,
              flexShrink: 0,
            }}
          >
            <div style={{ width: 26, height: 8, borderRadius: 4, backgroundColor: "#AAA4B2" }} />
            <div style={{ width: 118, height: 9, borderRadius: 4.5, backgroundColor: "#9B95A3" }} />
            <div style={{ width: 84, height: 9, borderRadius: 4.5, backgroundColor: "#AAA4B2" }} />
            <div style={{ width: 64, height: 9, borderRadius: 4.5, backgroundColor: "#AAA4B2", justifySelf: "end" }} />
          </div>

          {/* 5 Queue Rows */}
          <div
            style={{
              flex: 1,
              position: "relative",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Smooth Sliding Active Row Highlight Band */}
            {activeRowIndex >= 0 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: currentRowFloat * ROW_H,
                  height: ROW_H,
                  backgroundColor: "rgba(200, 32, 42, 0.085)",
                  borderTop: "1.5px solid rgba(200, 32, 42, 0.28)",
                  borderBottom: "1.5px solid rgba(200, 32, 42, 0.28)",
                  boxSizing: "border-box",
                  opacity: arrowOpacity,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 6,
                    backgroundColor: "#C8202A",
                  }}
                />
              </div>
            )}

            {ROWS.map((row, idx) => {
              const isActive = idx === activeRowIndex;
              const isPassed = activeRowIndex > idx;

              return (
                <div
                  key={row.id}
                  style={{
                    height: ROW_H,
                    boxSizing: "border-box",
                    borderBottom: idx < ROWS.length - 1 ? "1px solid #DCD7E2" : "none",
                    backgroundColor: idx % 2 === 1 ? "rgba(232, 229, 237, 0.45)" : "transparent",
                    display: "grid",
                    gridTemplateColumns: "68px 1.55fr 1fr 126px",
                    alignItems: "center",
                    padding: "0 22px 0 34px",
                    gap: 18,
                    position: "relative",
                  }}
                >
                  {/* Col 1: Queue slot square indicator */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        backgroundColor: isActive ? "#C8202A" : isPassed ? "#B7B2BF" : "#D6D1DD",
                        border: isActive ? "1.5px solid #A81A22" : "1px solid #C2BDCB",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: isActive ? "#FAF9FB" : "#8F8998",
                        }}
                      />
                    </div>
                  </div>

                  {/* Col 2: Primary queue entry bar */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    <div
                      style={{
                        width: row.primaryW,
                        height: 13,
                        borderRadius: 6.5,
                        backgroundColor: isActive ? "#4A4652" : isPassed ? "#9E98A6" : "#B8B2C0",
                      }}
                    />
                    <div
                      style={{
                        width: "42%",
                        height: 7,
                        borderRadius: 3.5,
                        backgroundColor: isActive ? "#8C8696" : "#D2CDD9",
                      }}
                    />
                  </div>

                  {/* Col 3: Secondary field bar */}
                  <div
                    style={{
                      width: row.secondaryW,
                      height: 11,
                      borderRadius: 5.5,
                      backgroundColor: isActive ? "#706B78" : "#CCC7D4",
                    }}
                  />

                  {/* Col 4: Queue status pill */}
                  <div
                    style={{
                      justifySelf: "end",
                      width: row.pillW,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: isActive ? "#C8202A" : isPassed ? "#C9C4D0" : "#DEDAE4",
                      border: isActive ? "1px solid #A81A22" : "1px solid #C4BFC9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 10px",
                      boxSizing: "border-box",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: isActive ? "rgba(255,255,255,0.9)" : "#9D97A6",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* #C8202A Arrow Marker Stepping Down Rows at 400ms Intervals */}
        <div
          style={{
            position: "absolute",
            left: -26,
            top: arrowY,
            transform: `translate(-50%, -50%) translateX(${arrowEnterX.toFixed(2)}px) scale(${primaryPopScale.toFixed(4)})`,
            opacity: arrowOpacity * sheetEnterP,
            pointerEvents: "none",
          }}
        >
          {/* Expanding pulse ring at primary pop (1.6s = frame 48) */}
          {frame >= 48 && primaryPopRing < 1 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 62,
                height: 62,
                borderRadius: "50%",
                border: "2.5px solid #C8202A",
                transform: `translate(-50%, -50%) scale(${(1 + 0.85 * primaryPopRing).toFixed(4)})`,
                opacity: (1 - primaryPopRing) * 0.65,
              }}
            />
          )}

          {/* Paper cut-out arrow badge with crisp white halo border & soft shadow */}
          <div
            style={{
              width: 60,
              height: 50,
              borderRadius: 14,
              backgroundColor: "#C8202A",
              border: "4px solid #FAF9FB",
              boxShadow:
                "0 10px 22px rgba(200, 32, 42, 0.30), 0 4px 12px rgba(10, 10, 10, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={30} height={30} viewBox="0 0 24 24">
              <path fill="#FFFFFF" d={ICON_PATHS.arrowRightThick} />
            </svg>
          </div>
        </div>
      </div>

      {/* Locked Typography at (50%, 84%): "Rotation Queue Sheet" */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "84%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 20,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 14], [0, 1], {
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
                fontWeight: w.weight,
                fontSize: w.size,
                letterSpacing: w.tracking,
                color: "#0A0A0A",
                opacity: p,
                transform: `translateY(${((1 - p) * 16).toFixed(2)}px)`,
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
