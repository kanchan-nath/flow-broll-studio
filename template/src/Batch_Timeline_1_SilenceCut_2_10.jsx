import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const { fontFamily: montserratFamily } = loadMontserrat("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});

// Pure monotonic easing curves — strictly NO overshoot
const easeOutCubic = (t) => {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
};

const easeOutQuart = (t) => {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Solid Iconify mdi:layers path fetched via fetch_iconify.py -> public/assets/layers.svg
const LAYERS_PATH =
  "m12 16l7.36-5.73L21 9l-9-7l-9 7l1.63 1.27M12 18.54l-7.38-5.73L3 14.07l9 7l9-7l-1.63-1.27z";

// Solid Iconify mdi:content-copy path fetched via fetch_iconify.py -> public/assets/content-copy.svg
const CONTENT_COPY_PATH =
  "M19 21H8V7h11m0-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m-3-4H4a2 2 0 0 0-2 2v14h2V3h12z";

// Solid Iconify mdi:check-circle path fetched via fetch_iconify.py -> public/assets/check-circle.svg
const CHECK_CIRCLE_PATH =
  "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z";

// Deterministic 10x6 dot matrix for the ghost duplicate card dissolve at 1.4s
const DISSOLVE_DOTS = Array.from({ length: 60 }, (_, idx) => {
  const col = idx % 10;
  const row = Math.floor(idx / 10);
  const nx = (col + 0.5) / 10; // 0..1 across 380px card width
  const ny = (row + 0.5) / 6; // 0..1 across 236px card height
  // Deterministic pseudo-random spread biased slightly up-right away from stack
  const hash = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
  const rand = hash - Math.floor(hash);
  const hash2 = Math.sin(idx * 93.9898 + 19.133) * 24634.6345;
  const rand2 = hash2 - Math.floor(hash2);

  return {
    id: idx,
    baseX: 28 + nx * 324,
    baseY: 22 + ny * 192,
    driftX: 28 + (nx - 0.35) * 85 + (rand - 0.5) * 34,
    driftY: -22 + (ny - 0.65) * 70 + (rand2 - 0.5) * 34,
    delaySec: (1 - ny) * 0.08 + nx * 0.09,
    size: 7 + (idx % 3) * 2,
  };
});

export const Batch_Timeline_1_SilenceCut_2_10 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 0.0s–0.6s SNAP-IN: warm #FDFBF7 paper, dashed grid, radial vignette & leaf shadows
  const stageEnter = easeOutCubic(clamp01(t / 0.38));
  const gridOpacity = 0.25 + 0.45 * stageEnter;
  const leafOpacity = 0.02 + 0.068 * stageEnter;

  // 0.6s–0.9s: Card 1 (back card in stack) slides cleanly into (-34, +24)
  const card1P = easeOutQuart(clamp01((t - 0.6) / 0.3));
  const card1Opacity = clamp01((t - 0.6) / 0.1);
  const card1X = -34 - 58 * (1 - card1P);
  const card1Y = 24 + 36 * (1 - card1P);
  const card1Scale = 0.92 + 0.08 * card1P;

  // 0.85s–1.20s: Card 2 (front card in stack) slides cleanly into (+20, -16), primary pop at 1.2s
  const card2P = easeOutQuart(clamp01((t - 0.85) / 0.35));
  const card2Opacity = clamp01((t - 0.85) / 0.1);
  const card2X = 20 + 64 * (1 - card2P);
  const card2Y = -16 - 46 * (1 - card2P);
  const card2Scale = 0.93 + 0.07 * card2P;

  // Primary pop at 1.20s: crisp glossy sheen sweep & subtle monochrome ring highlight (no overshoot)
  const primaryPopActive = t >= 1.2 && t <= 1.56;
  const sheenP = clamp01((t - 1.2) / 0.3);
  const sheenX = -120 + 540 * easeOutCubic(sheenP);
  const sheenOpacity = primaryPopActive
    ? interpolate(t, [1.2, 1.3, 1.56], [0, 0.38, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const popRingP = clamp01((t - 1.2) / 0.34);
  const popRingOpacity =
    t >= 1.2 && t <= 1.54
      ? interpolate(t, [1.2, 1.26, 1.54], [0, 0.35, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const popRingScale = 1 + 0.07 * easeOutCubic(popRingP);

  // Ghost duplicate of top card: peels out 1.05s–1.38s, dissolves into dots at 1.40s
  const ghostPeelP = easeOutCubic(clamp01((t - 1.05) / 0.32));
  const ghostFadeIn = clamp01((t - 1.05) / 0.12);
  const ghostDissolveOut = 1 - easeOutCubic(clamp01((t - 1.4) / 0.16));
  const ghostOpacity = t >= 1.4 ? 0.52 * ghostDissolveOut : 0.52 * ghostFadeIn;
  const ghostX = 20 + 105 * ghostPeelP;
  const ghostY = -16 - 72 * ghostPeelP;

  // Small '0' badge pops cleanly at top-right corner of top card (1.58s–1.92s, no overshoot)
  const badgeP = easeOutQuart(clamp01((t - 1.58) / 0.28));
  const badgeOpacity = clamp01((t - 1.58) / 0.1);
  const badgeScale = 0.45 + 0.55 * badgeP;

  // Locked typography: "Zero Duplicates" at (50%, 82%), 250ms word stagger, no overshoot
  const zeroP = easeOutCubic(clamp01((t - 1.55) / 0.28));
  const zeroOpacity = clamp01((t - 1.55) / 0.12);
  const zeroY = 14 * (1 - zeroP);
  const zeroBlur = 5 * (1 - zeroP);

  const dupStart = 1.8; // exactly +250ms stagger after 1.55s
  const dupP = easeOutCubic(clamp01((t - dupStart) / 0.28));
  const dupOpacity = clamp01((t - dupStart) / 0.12);
  const dupY = 14 * (1 - dupP);
  const dupBlur = 5 * (1 - dupP);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FDFBF7",
        overflow: "hidden",
        fontFamily: montserratFamily,
      }}
    >
      {/* Soft top-left key light illumination over warm #FDFBF7 paper */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 78% 74% at 18% 14%, rgba(255,255,255,0.72) 0%, rgba(253,251,247,0) 64%)",
          pointerEvents: "none",
        }}
      />

      {/* Faint dashed grid across #FDFBF7 paper */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          opacity: gridOpacity,
          pointerEvents: "none",
        }}
      >
        <defs>
          <pattern
            id="dashedPaperGrid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="48"
              y2="0"
              stroke="#DDD4C6"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="48"
              stroke="#DDD4C6"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#dashedPaperGrid)" />
      </svg>

      {/* Warm radial vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 84% 80% at 50% 48%, rgba(253,251,247,0) 54%, rgba(185,174,158,0.20) 86%, rgba(128,118,104,0.34) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Black leaf shadows in top-left and bottom-right corners */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          opacity: leafOpacity,
          pointerEvents: "none",
        }}
      >
        <defs>
          <filter id="leafShadowBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g filter="url(#leafShadowBlur)" fill="#000000">
          {/* Top-left botanical leaf cluster */}
          <path d="M -30 -30 C 90 10, 210 65, 310 155 C 225 140, 115 110, -25 25 Z" />
          <path d="M -20 40 C 80 105, 165 190, 225 295 C 145 250, 55 180, -30 95 Z" />
          <path d="M 45 -35 C 165 -5, 290 20, 395 85 C 305 90, 195 70, 85 15 Z" />

          {/* Bottom-right botanical leaf cluster */}
          <path d="M 1950 1110 C 1810 1050, 1680 980, 1575 885 C 1665 900, 1785 940, 1945 1035 Z" />
          <path d="M 1945 1020 C 1835 940, 1750 845, 1685 735 C 1770 790, 1860 865, 1955 955 Z" />
          <path d="M 1860 1115 C 1735 1085, 1605 1055, 1495 990 C 1590 985, 1705 1005, 1815 1065 Z" />
        </g>
      </svg>

      {/* Sound Design: ~94 BPM instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        endAt={90}
        volume={(f) =>
          interpolate(f, [0, 6, 74, 90], [0, 0.3, 0.3, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={18} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={26} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={36} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={42} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={47} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.78} />
      </Sequence>
      <Sequence from={48} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.72} />
      </Sequence>
      <Sequence from={54} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.78} />
      </Sequence>

      {/* Two glossy monochrome #222222 cards stacked at (50%, 48%), inside safe bounds */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "48%",
          width: 440,
          height: 300,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        {/* Card 1 (back card in stack) */}
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 32,
            width: 380,
            height: 236,
            borderRadius: 26,
            opacity: card1Opacity,
            transform: `translate(${card1X.toFixed(2)}px, ${card1Y.toFixed(
              2
            )}px) scale(${card1Scale.toFixed(4)})`,
            background:
              "linear-gradient(142deg, #323232 0%, #222222 52%, #171717 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.22)",
            borderLeft: "1.5px solid rgba(255,255,255,0.18)",
            borderRight: "1px solid rgba(0,0,0,0.45)",
            borderBottom: "1px solid rgba(0,0,0,0.55)",
            boxShadow:
              "4px 6px 0px #121212, 18px 26px 40px rgba(24, 20, 16, 0.22), 6px 10px 14px rgba(24, 20, 16, 0.12)",
            display: "flex",
            alignItems: "center",
            padding: "0 36px",
            gap: 24,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              backgroundColor: "#2C2C2C",
              borderTop: "1px solid rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24">
              <path d={LAYERS_PATH} fill="#A8A49E" />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              flex: 1,
            }}
          >
            <div
              style={{
                width: "82%",
                height: 16,
                borderRadius: 8,
                backgroundColor: "#3A3A3A",
              }}
            />
            <div
              style={{
                width: "56%",
                height: 12,
                borderRadius: 6,
                backgroundColor: "#2F2F2F",
              }}
            />
          </div>
        </div>

        {/* Card 2 (front glossy monochrome #222222 card, primary pop at 1.2s) */}
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 32,
            width: 380,
            height: 236,
            borderRadius: 26,
            opacity: card2Opacity,
            transform: `translate(${card2X.toFixed(2)}px, ${card2Y.toFixed(
              2
            )}px) scale(${card2Scale.toFixed(4)})`,
            background:
              "linear-gradient(138deg, #3A3A3A 0%, #222222 46%, #161616 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.32)",
            borderLeft: "1.5px solid rgba(255,255,255,0.24)",
            borderRight: "1px solid rgba(0,0,0,0.45)",
            borderBottom: "1px solid rgba(0,0,0,0.6)",
            boxShadow:
              "5px 7px 0px #101010, 22px 30px 46px rgba(20, 16, 12, 0.26), 8px 12px 18px rgba(20, 16, 12, 0.14)",
            boxSizing: "border-box",
          }}
        >
          {/* Clipped glossy specular highlight & 1.2s light sweep */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 25,
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            {/* Static soft top-left studio reflection */}
            <div
              style={{
                position: "absolute",
                left: -30,
                top: -40,
                width: 240,
                height: 160,
                background:
                  "radial-gradient(ellipse at center, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 70%)",
              }}
            />
            {/* Glossy sheen sweep at primary pop (1.2s) */}
            {sheenOpacity > 0.005 && (
              <div
                style={{
                  position: "absolute",
                  top: -40,
                  left: sheenX,
                  width: 90,
                  height: 320,
                  transform: "rotate(22deg)",
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)",
                  opacity: sheenOpacity,
                }}
              />
            )}
          </div>

          {/* Primary pop monochrome ring pulse at 1.2s (zero overshoot) */}
          {popRingOpacity > 0.005 && (
            <div
              style={{
                position: "absolute",
                inset: -4,
                borderRadius: 30,
                border: "2px solid #222222",
                opacity: popRingOpacity,
                transform: `scale(${popRingScale.toFixed(4)})`,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Card face geometric emblem + clean monochrome bars (no extra words) */}
          <div
            style={{
              position: "relative",
              height: "100%",
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              gap: 24,
            }}
          >
            <div
              style={{
                width: 78,
                height: 78,
                borderRadius: 20,
                background:
                  "linear-gradient(145deg, #353535 0%, #262626 100%)",
                borderTop: "1px solid rgba(255,255,255,0.22)",
                borderLeft: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "4px 6px 14px rgba(0,0,0,0.32)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="44" height="44" viewBox="0 0 24 24">
                <path d={CHECK_CIRCLE_PATH} fill="#FDFBF7" />
              </svg>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: "88%",
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: "#E8E4DC",
                  opacity: 0.9,
                }}
              />
              <div
                style={{
                  width: "62%",
                  height: 13,
                  borderRadius: 6.5,
                  backgroundColor: "#5C5C5C",
                }}
              />
              <div
                style={{
                  width: "40%",
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: "#3D3D3D",
                }}
              />
            </div>
          </div>

          {/* Small '0' badge popped cleanly at top-right corner of the top card */}
          <div
            style={{
              position: "absolute",
              right: -20,
              top: -20,
              width: 58,
              height: 58,
              borderRadius: "50%",
              backgroundColor: "#1E1E1E",
              border: "3.5px solid #FDFBF7",
              boxShadow:
                "6px 10px 18px rgba(20, 16, 12, 0.28), inset 1px 1px 2px rgba(255,255,255,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: badgeOpacity,
              transform: `scale(${badgeScale.toFixed(4)})`,
            }}
          >
            <span
              style={{
                color: "#FDFBF7",
                fontFamily: montserratFamily,
                fontWeight: 500,
                fontSize: 28,
                lineHeight: 1,
              }}
            >
              0
            </span>
          </div>
        </div>

        {/* Ghost duplicate card that peels out above Card 2 and dissolves into dots at 1.4s */}
        {ghostOpacity > 0.005 && (
          <div
            style={{
              position: "absolute",
              left: 30,
              top: 32,
              width: 380,
              height: 236,
              borderRadius: 26,
              opacity: ghostOpacity,
              transform: `translate(${ghostX.toFixed(2)}px, ${ghostY.toFixed(
                2
              )}px)`,
              background:
                "linear-gradient(142deg, rgba(64,64,64,0.42) 0%, rgba(34,34,34,0.34) 100%)",
              border: "2px dashed rgba(34,34,34,0.72)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            <svg width="64" height="64" viewBox="0 0 24 24">
              <path d={CONTENT_COPY_PATH} fill="#222222" opacity="0.65" />
            </svg>
          </div>
        )}

        {/* Dissolve dot cloud emitted at 1.4s from the ghost card's position (above Card 2) */}
        {t >= 1.4 && t <= 2.1 && (
          <div
            style={{
              position: "absolute",
              left: 30 + 125,
              top: 32 - 88,
              width: 380,
              height: 236,
              pointerEvents: "none",
            }}
          >
            {DISSOLVE_DOTS.map((dot) => {
              const localT = t - 1.4 - dot.delaySec;
              if (localT < 0) return null;
              const p = easeOutCubic(clamp01(localT / 0.48));
              const dotFadeIn = clamp01(localT / 0.04);
              const dotFadeOut = 1 - easeOutCubic(clamp01((localT - 0.14) / 0.34));
              const op = 0.92 * dotFadeIn * dotFadeOut;
              if (op <= 0.005) return null;

              const x = dot.baseX + dot.driftX * p;
              const y = dot.baseY + dot.driftY * p;
              const size = (dot.size + 1.5) * (1 - 0.72 * p);

              return (
                <div
                  key={dot.id}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    backgroundColor: dot.id % 2 === 0 ? "#222222" : "#444444",
                    opacity: op,
                    transform: "translate(-50%, -50%)",
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* LOCKED TYPOGRAPHY & COLOR: "Zero Duplicates" at (50%, 82%), 250ms word stagger */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "82%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 24,
          whiteSpace: "nowrap",
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily: montserratFamily,
            fontWeight: 800,
            fontSize: 82,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#1E1E1E",
            opacity: zeroOpacity,
            transform: `translateY(${zeroY.toFixed(2)}px)`,
            filter: `blur(${zeroBlur.toFixed(2)}px)`,
            textShadow: "4px 6px 14px rgba(30, 30, 30, 0.08)",
          }}
        >
          Zero
        </span>
        <span
          style={{
            fontFamily: montserratFamily,
            fontWeight: 700,
            fontSize: 82,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#808080",
            opacity: dupOpacity,
            transform: `translateY(${dupY.toFixed(2)}px)`,
            filter: `blur(${dupBlur.toFixed(2)}px)`,
            textShadow: "4px 6px 14px rgba(30, 30, 30, 0.05)",
          }}
        >
          Duplicates
        </span>
      </div>
    </AbsoluteFill>
  );
};
