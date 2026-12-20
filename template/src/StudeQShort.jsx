import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadSpaceGrotesk("normal", {
  weights: ["700"],
  subsets: ["latin"],
});
const { fontFamily: bodyFont } = loadInter("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});

// Academic Violet Studio — exact tokens from StudeQ-App (DESIGN.md / index.css / globals.css)
export const STUDEQ_THEME = {
  bg: "#fbfaf6",           // --bg-canvas (warm paper background)
  surface: "#ffffff",      // --bg-surface (card surface)
  surfaceMuted: "#f3efe6", // --bg-surface-muted
  lavenderTint: "#efe9fd", // --bg-lavender-tint
  butter: "#fff4cb",       // --bg-butter (inline marker highlight)
  primary: "#7c3aed",      // --brand-violet
  primaryHover: "#6d28d9",
  primaryEdge: "#5b21b6",
  inkHeading: "#1c1926",   // --ink-heading (also used for dark-grid Papercut contrast beats)
  inkBody: "#3e3a47",      // --ink-body
  inkMuted: "#686274",     // --ink-muted
  borderSubtle: "#e9e4d9",
  borderLavender: "#d9ccf8",
  featureBlue: "#2563eb",
  featureEmerald: "#059669",
  featureAmber: "#d97706",
  papercutRed: "#D22836",
};

const GridBackdrop = ({ isDark, theme }) => {
  const bg = isDark ? theme.inkHeading : theme.bg;
  const line = isDark ? "rgba(239,233,253,0.08)" : "rgba(28,25,38,0.06)";
  const glow = isDark ? "rgba(124,58,237,0.22)" : "rgba(124,58,237,0.12)";
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
          backgroundSize: "54px 54px",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 34%, ${glow}, transparent 62%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const StockLayer = ({ src, opacity = 0.22 }) => {
  const frame = useCurrentFrame();
  if (!src) return null;
  const isVideo = /\.(mp4|mov|webm)$/i.test(src);
  const scale = interpolate(frame, [0, 300], [1.02, 1.12], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      <div style={{ width: "100%", height: "100%", transform: `scale(${scale})` }}>
        {isVideo ? (
          <OffthreadVideo
            src={staticFile(src)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(src)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

const WordCaptions = ({ words, theme, isDark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (!words || words.length === 0) return null;

  const activeIdx = words.findIndex((w) => t >= w.start && t <= w.end + 0.15);
  if (activeIdx < 0) return null;
  const groupStart = Math.floor(activeIdx / 3) * 3;
  const chunk = words.slice(groupStart, groupStart + 3);

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: 350,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 14,
        zIndex: 30,
      }}
    >
      {chunk.map((item, idx) => {
        const isActive = groupStart + idx === activeIdx;
        return (
          <span
            key={`${groupStart}-${idx}`}
            style={{
              fontFamily: bodyFont,
              fontWeight: 800,
              fontSize: isActive ? 62 : 54,
              lineHeight: 1.1,
              padding: "10px 20px",
              borderRadius: 16,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              backgroundColor: isActive
                ? theme.primary
                : isDark
                  ? theme.surface
                  : theme.inkHeading,
              color: isActive ? "#FFFFFF" : isDark ? theme.inkHeading : "#FFFFFF",
              border: isActive ? `2px solid ${theme.butter}` : `2px solid ${theme.borderLavender}`,
              boxShadow: "0 12px 30px rgba(28,25,38,0.24)",
              transform: isActive ? "scale(1.06)" : "scale(1)",
            }}
          >
            {item.word}
          </span>
        );
      })}
    </div>
  );
};

export const StudeQShort = ({
  theme: rawTheme,
  package: pkg,
  voiceSrc,
  facecamSrc,
  stockFiles = [],
  sfx = {},
  words = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = { ...STUDEQ_THEME, ...(rawTheme || {}) };
  const beats = pkg?.beats || [
    { start_sec: 0, end_sec: 4, visual_type: "FACECAM", on_screen: pkg?.first_frame_text || "STOP REREADING" },
    { start_sec: 4, end_sec: 22, visual_type: "STOCK_AND_STAT", stat_big: "55%", on_screen: "Passive Study Trap" },
    { start_sec: 22, end_sec: 40, visual_type: "KINETIC_CARD", on_screen: "Test Recall Daily" },
    { start_sec: 40, end_sec: 55, visual_type: "STUDEQ_CTA", on_screen: "Try StudeQ Free" },
  ];

  const currentSec = frame / fps;
  const activeBeatIdx = Math.max(
    0,
    beats.findIndex((b) => currentSec >= b.start_sec && currentSec < b.end_sec)
  );
  const activeBeat = beats[activeBeatIdx] || beats[beats.length - 1];
  // Alternate Warm Paper (#fbfaf6) and Dark Ink (#1c1926) Papercut polarity per beat
  const isDark = activeBeatIdx % 2 === 1;
  const stockSrc = stockFiles.length > 0 ? stockFiles[activeBeatIdx % stockFiles.length] : "";

  const beatStartFrame = Math.round((activeBeat.start_sec || 0) * fps);
  const localFrame = Math.max(0, frame - beatStartFrame);
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 180 } });
  const headlineBlur = interpolate(localFrame, [0, 8], [10, 0], { extrapolateRight: "clamp" });
  const isBeatFlash = localFrame < 2 && frame > 2;

  return (
    <AbsoluteFill style={{ fontFamily: bodyFont }}>
      <GridBackdrop isDark={isDark} theme={theme} />
      <StockLayer src={stockSrc} opacity={isDark ? 0.28 : 0.16} />

      {/* Header Pill Bar */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: theme.primary,
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: "0.04em",
            boxShadow: `0 6px 20px rgba(124,58,237,0.35)`,
          }}
        >
          STUDEQ
        </div>
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : theme.lavenderTint,
            border: `2px solid ${theme.borderLavender}`,
            color: isDark ? "#FFFFFF" : theme.primaryHover,
            fontWeight: 700,
            fontSize: 24,
          }}
        >
          STUDY SCIENCE
        </div>
      </div>

      {/* Main Academic Violet Studio Card */}
      <div
        style={{
          position: "absolute",
          top: 250,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `scale(${0.92 + 0.08 * pop})`,
          filter: `blur(${headlineBlur}px)`,
          zIndex: 20,
        }}
      >
        {activeBeat.stat_big ? (
          <div
            style={{
              fontFamily: displayFont,
              fontSize: 204,
              fontWeight: 700,
              lineHeight: 0.95,
              color: isDark ? theme.butter : theme.primary,
              fontVariantNumeric: "tabular-nums",
              marginBottom: 22,
              textShadow: isDark ? "0 12px 36px rgba(124,58,237,0.45)" : "none",
            }}
          >
            {activeBeat.stat_big}
          </div>
        ) : null}

        <div
          style={{
            fontFamily: displayFont,
            fontSize: 78,
            fontWeight: 700,
            lineHeight: 1.08,
            color: theme.inkHeading,
            backgroundColor: theme.surface,
            border: `3px solid ${isDark ? theme.borderLavender : theme.borderStrong || "#d9d2c2"}`,
            borderBottom: `8px solid ${theme.primary}`,
            borderRadius: 28,
            padding: "32px 38px",
            boxShadow: "0 20px 50px rgba(28,25,38,0.18)",
          }}
        >
          <span
            style={{
              backgroundColor: activeBeatIdx === 0 ? theme.butter : "transparent",
              padding: activeBeatIdx === 0 ? "4px 12px" : 0,
              borderRadius: 10,
            }}
          >
            {activeBeat.on_screen || pkg?.first_frame_text || "STUDY SMARTER"}
          </span>
        </div>
      </div>

      {/* Founder Trust Facecam: Hero 0-4s, then Circular Corner PiP */}
      {facecamSrc ? (
        <div
          style={{
            position: "absolute",
            right: currentSec < 4 ? "50%" : 54,
            bottom: currentSec < 4 ? 610 : 120,
            transform: currentSec < 4 ? "translateX(50%)" : "none",
            width: currentSec < 4 ? 460 : 220,
            height: currentSec < 4 ? 460 : 220,
            borderRadius: currentSec < 4 ? 36 : 999,
            overflow: "hidden",
            border: `5px solid ${theme.primary}`,
            boxShadow: "0 18px 44px rgba(28,25,38,0.38)",
            zIndex: 25,
          }}
        >
          <OffthreadVideo
            src={staticFile(facecamSrc)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      ) : null}

      <WordCaptions words={words} theme={theme} isDark={isDark} />

      {/* Papercut 2-frame violet/butter transition flash */}
      {isBeatFlash ? (
        <AbsoluteFill style={{ backgroundColor: theme.primary, opacity: 0.65, zIndex: 50 }} />
      ) : null}

      {/* Top progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 10,
          width: `${(frame / Math.max(1, durationInFrames)) * 100}%`,
          backgroundColor: theme.primary,
          zIndex: 60,
        }}
      />

      {/* Audio Tracks */}
      {voiceSrc ? <Audio src={staticFile(voiceSrc)} volume={1.0} /> : null}
      {sfx["bgm_editorial_pulse.wav"] ? (
        <Audio src={staticFile(sfx["bgm_editorial_pulse.wav"])} volume={0.11} loop />
      ) : null}
      {beats.map((b, idx) =>
        idx > 0 && sfx["whoosh_fast.wav"] ? (
          <Sequence key={`sfx-${idx}`} from={Math.round((b.start_sec || 0) * fps)} durationInFrames={30}>
            <Audio src={staticFile(sfx["whoosh_fast.wav"])} volume={0.35} />
          </Sequence>
        ) : null
      )}
    </AbsoluteFill>
  );
};
