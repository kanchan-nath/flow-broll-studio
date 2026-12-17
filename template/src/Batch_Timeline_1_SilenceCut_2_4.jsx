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
  magnify:
    "M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5l-1.5 1.5l-5-5v-.79l-.27-.27A6.52 6.52 0 0 1 9.5 16A6.5 6.5 0 0 1 3 9.5A6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14S14 12 14 9.5S12 5 9.5 5",
  web: "M16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2m-5.15 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56M14.34 14H9.66c-.1-.66-.16-1.32-.16-2s.06-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2M12 19.96c-.83-1.2-1.5-2.53-1.91-3.96h3.82c-.41 1.43-1.08 2.76-1.91 3.96M8 8H5.08A7.92 7.92 0 0 1 9.4 4.44C8.8 5.55 8.35 6.75 8 8m-2.92 8H8c.35 1.25.8 2.45 1.4 3.56A8.01 8.01 0 0 1 5.08 16m-.82-2C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2M12 4.03c.83 1.2 1.5 2.54 1.91 3.97h-3.82c.41-1.43 1.08-2.77 1.91-3.97M18.92 8h-2.95a15.7 15.7 0 0 0-1.38-3.56c1.84.63 3.37 1.9 4.33 3.56M12 2C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2",
  alertCircle:
    "M13 13h-2V7h2m0 10h-2v-2h2M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2",
};

const DOTTED_RINGS = [
  { r: 305, stroke: "#BEB9C5", strokeWidth: 2.2, dash: "4 9", start: 0, end: 16 },
  { r: 425, stroke: "#CCC7D2", strokeWidth: 1.6, dash: "3 11", start: 3, end: 18 },
];

export const Batch_Timeline_1_SilenceCut_2_4 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s (frames 0-18) SNAP-IN: dot grid + dotted rings on #EEEBEF paper
  const dotGridOpacity = interpolate(frame, [0, 12], [0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // 0.6s (frame 18): Grayscale browser-window cut-out (~50% wide = 940px) centered at (44%, 50%)
  const browserP = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Magnifier glides over browser window from 0.73s (frame 22) and settles by 3.0s (frame 90)
  // Static hold guaranteed across 3.4s-4.0s (frames 102-120)
  const magOpacity = interpolate(frame, [22, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const magSeg1 = interpolate(frame, [22, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const magSeg2 = interpolate(frame, [48, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const magSeg3 = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  let magX = -290;
  let magY = 55;
  if (frame <= 46) {
    magX = interpolate(magSeg1, [0, 1], [-290, -163]);
    magY = interpolate(magSeg1, [0, 1], [55, -8]);
  } else if (frame <= 66) {
    magX = interpolate(magSeg2, [0, 1], [-163, 242]);
    magY = interpolate(magSeg2, [0, 1], [-8, 132]);
  } else {
    magX = interpolate(magSeg3, [0, 1], [242, 242]);
    magY = interpolate(magSeg3, [0, 1], [132, 132]);
  }

  // Two small #C8202A defect circles: primary pop at 1.6s (frame 48), secondary at 2.2s (frame 66)
  const defect1P = interpolate(frame, [48, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const defect1Pulse = interpolate(frame, [48, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const defect2P = interpolate(frame, [66, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const defect2Pulse = interpolate(frame, [66, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Locked Typography at (50%, 84%): "Scans Sites. Finds Problems."
  // 120ms word stagger = 3.6 frames at 30fps, completely settled by frame 75 (2.5s)
  const words = [
    {
      text: "Scans",
      start: 50,
      font: interFamily,
      weight: 700,
      italic: false,
      size: 74,
      tracking: "-0.02em",
    },
    {
      text: "Sites.",
      start: 53.6,
      font: interFamily,
      weight: 700,
      italic: false,
      size: 74,
      tracking: "-0.02em",
    },
    {
      text: "Finds",
      start: 57.2,
      font: instrumentSerifFamily,
      weight: 400,
      italic: true,
      size: 88,
      tracking: "-0.015em",
    },
    {
      text: "Problems.",
      start: 60.8,
      font: instrumentSerifFamily,
      weight: 400,
      italic: true,
      size: 88,
      tracking: "-0.015em",
    },
  ];

  // Center coordinates for (44%, 50%) in 1920x1080
  const centerX = 1920 * 0.44; // 844.8px
  const centerY = 1080 * 0.5; // 540px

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

      {/* Sound Design: 4s instrumental pulse + paper-slide whooshes + soft pops + one paper tick on keyword */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 5, 102, 120], [0, 0.34, 0.34, 0.16], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Paper-slide whooshes on browser entry (0.6s) and magnifier sweep (1.6s) */}
      <Sequence from={18} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.52} />
      </Sequence>
      <Sequence from={46} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.38} />
      </Sequence>

      {/* Soft pops on cut-out landing (0.73s), primary pop (1.6s), secondary pop (2.2s) */}
      <Sequence from={22} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.56} />
      </Sequence>
      <Sequence from={48} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.82} />
      </Sequence>
      <Sequence from={66} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.72} />
      </Sequence>

      {/* One paper tick on the keyword ("Problems.") */}
      <Sequence from={61} durationInFrames={6}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.68} />
      </Sequence>

      {/* 0.0s-0.6s SNAP-IN: Dotted rings around (44%, 50%) */}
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
              cx={centerX}
              cy={centerY}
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

      {/* 0.6s-3.4s VISUAL PROOF: Grayscale Browser-Window Cut-Out (~50% wide = 940px at (44%, 50%)) */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          top: "50%",
          width: 940,
          height: 470,
          transform: `translate(-50%, -50%) translateY(${((1 - browserP) * 28).toFixed(2)}px) scale(${(0.95 + 0.05 * browserP).toFixed(5)})`,
          opacity: browserP,
          backgroundColor: "#F9F8FA",
          borderRadius: 20,
          border: "2px solid #BFB9C6",
          padding: 9,
          boxSizing: "border-box",
          boxShadow:
            "0 20px 44px rgba(10, 10, 10, 0.13), 0 4px 14px rgba(10, 10, 10, 0.07)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            backgroundColor: "#F2F0F4",
            borderRadius: 12,
            border: "1.5px solid #D4D0DA",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Browser Chrome Bar */}
          <div
            style={{
              height: 46,
              backgroundColor: "#E1DEE5",
              borderBottom: "1.5px solid #CFCAD4",
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              gap: 9,
              flexShrink: 0,
            }}
          >
            <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#8E8995" }} />
            <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#ACA7B3" }} />
            <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#C7C2CD" }} />
            <div
              style={{
                marginLeft: 16,
                height: 26,
                width: 440,
                borderRadius: 13,
                backgroundColor: "#F6F5F8",
                border: "1px solid #D1CCD7",
                display: "flex",
                alignItems: "center",
                padding: "0 10px",
                gap: 8,
              }}
            >
              <svg width={15} height={15} viewBox="0 0 24 24">
                <path fill="#85808D" d={ICON_PATHS.web} />
              </svg>
              <div style={{ width: 185, height: 7, borderRadius: 4, backgroundColor: "#CCC7D2" }} />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <div style={{ width: 34, height: 8, borderRadius: 4, backgroundColor: "#C4BFC9" }} />
              <div style={{ width: 34, height: 8, borderRadius: 4, backgroundColor: "#C4BFC9" }} />
            </div>
          </div>

          {/* Grayscale Website Wireframe Body */}
          <div
            style={{
              flex: 1,
              padding: "24px 36px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {/* Sub-header nav strip */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ width: 112, height: 20, borderRadius: 6, backgroundColor: "#9D98A4" }} />
              <div style={{ display: "flex", gap: 14 }}>
                <div style={{ width: 52, height: 12, borderRadius: 6, backgroundColor: "#D3CFD9" }} />
                <div style={{ width: 52, height: 12, borderRadius: 6, backgroundColor: "#D3CFD9" }} />
                <div style={{ width: 52, height: 12, borderRadius: 6, backgroundColor: "#D3CFD9" }} />
              </div>
            </div>

            {/* Two-column wireframe */}
            <div style={{ display: "flex", gap: 28, flex: 1 }}>
              {/* Left Column: Broken Hero Visual + Headline bars */}
              <div style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 16 }}>
                <div
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: "#E5E2E9",
                    border: "1.5px solid #D1CCD7",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* Subtle grayscale wireframe mountain/media silhouette */}
                  <svg width="240" height="120" viewBox="0 0 240 120" opacity="0.45">
                    <rect x="20" y="14" width="200" height="92" rx="8" fill="#D4D0DA" />
                    <circle cx="72" cy="48" r="14" fill="#B5B0BC" />
                    <polygon points="40,94 98,52 142,84 174,62 204,94" fill="#AEAAAF" />
                  </svg>
                </div>
                <div style={{ width: "78%", height: 24, borderRadius: 6, backgroundColor: "#C5C0CC" }} />
                <div style={{ width: "54%", height: 16, borderRadius: 6, backgroundColor: "#DAD6DF" }} />
              </div>

              {/* Right Column: Copy lines + Broken CTA Form */}
              <div style={{ flex: 0.85, display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ width: "92%", height: 20, borderRadius: 6, backgroundColor: "#C8C3CF" }} />
                <div style={{ width: "76%", height: 16, borderRadius: 6, backgroundColor: "#DCD8E2" }} />
                <div style={{ width: "84%", height: 16, borderRadius: 6, backgroundColor: "#DCD8E2" }} />
                <div
                  style={{
                    marginTop: 8,
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: "#EAE7EE",
                    border: "1.5px solid #CFCAD5",
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ width: "100%", height: 32, borderRadius: 8, backgroundColor: "#F6F5F8", border: "1px solid #D1CCD7" }} />
                  <div style={{ width: "100%", height: 32, borderRadius: 8, backgroundColor: "#F6F5F8", border: "1px solid #D1CCD7" }} />
                  <div style={{ width: "58%", height: 38, borderRadius: 19, backgroundColor: "#8C8794" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Defect 1: #C8202A Circle on Left Hero Visual (Primary pop at 1.6s = frame 48) */}
          <div
            style={{
              position: "absolute",
              left: 285,
              top: 205,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
            }}
          >
            {frame >= 48 && defect1Pulse < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  border: "2.5px solid #C8202A",
                  transform: `translate(-50%, -50%) scale(${(1 + 0.85 * defect1Pulse).toFixed(4)})`,
                  opacity: (1 - defect1Pulse) * 0.65,
                }}
              />
            )}
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "50%",
                border: "4.5px solid #C8202A",
                backgroundColor: "rgba(200, 32, 42, 0.14)",
                boxShadow: "0 4px 16px rgba(200, 32, 42, 0.22)",
                transform: `scale(${(0.35 + 0.65 * defect1P).toFixed(5)})`,
                opacity: defect1P,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={26} height={26} viewBox="0 0 24 24">
                <path fill="#C8202A" d={ICON_PATHS.alertCircle} />
              </svg>
            </div>
          </div>

          {/* Defect 2: #C8202A Circle on Right CTA Form (Pop at 2.2s = frame 66) */}
          <div
            style={{
              position: "absolute",
              left: 690,
              top: 345,
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
            }}
          >
            {frame >= 66 && defect2Pulse < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  border: "2.5px solid #C8202A",
                  transform: `translate(-50%, -50%) scale(${(1 + 0.85 * defect2Pulse).toFixed(4)})`,
                  opacity: (1 - defect2Pulse) * 0.65,
                }}
              />
            )}
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "50%",
                border: "4.5px solid #C8202A",
                backgroundColor: "rgba(200, 32, 42, 0.14)",
                boxShadow: "0 4px 16px rgba(200, 32, 42, 0.22)",
                transform: `scale(${(0.35 + 0.65 * defect2P).toFixed(5)})`,
                opacity: defect2P,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={26} height={26} viewBox="0 0 24 24">
                <path fill="#C8202A" d={ICON_PATHS.alertCircle} />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Grayscale Magnifier Cut-Out Gliding Over Browser Window */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          top: "50%",
          transform: `translate(-50%, -50%) translate(${magX.toFixed(2)}px, ${magY.toFixed(2)}px)`,
          opacity: magOpacity,
          pointerEvents: "none",
          filter: "drop-shadow(0 16px 26px rgba(10, 10, 10, 0.22))",
        }}
      >
        <svg width="210" height="210" viewBox="0 0 24 24">
          {/* Frosted paper-glass lens circle behind solid mdi:magnify frame */}
          <circle cx="9.5" cy="9.5" r="5.2" fill="rgba(255, 255, 255, 0.45)" />
          <path
            d="M6.4 7.6 A3.8 3.8 0 0 1 10.6 5.9"
            fill="none"
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path fill="#2B2930" d={ICON_PATHS.magnify} />
        </svg>
      </div>

      {/* Locked Typography at (50%, 84%): "Scans Sites. Finds Problems." */}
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
