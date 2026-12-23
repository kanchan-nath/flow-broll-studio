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

// YouTube Shorts 9:16 (1080x1920) Safe-Zone Constants:
// Top 0-120px: status/search bar | Right 920-1080px: Like/Comment/Share rail | Bottom 1500-1920px: channel/title/audio bar
const SAFE_LEFT = 64;
const SAFE_RIGHT = 164;
const SAFE_TOP_HEADER = 132;
const SAFE_BOTTOM_CAPTIONS = 440;

const normalizeBeats = (rawBeats, totalSec, firstFrameText) => {
  const base =
    Array.isArray(rawBeats) && rawBeats.length > 0
      ? rawBeats
      : [
          { start_sec: 0, end_sec: 4, visual_type: "HOOK_CARD", on_screen: firstFrameText || "STOP REREADING" },
          { start_sec: 4, end_sec: 22, visual_type: "STOCK_AND_STAT", stat_big: "55%", on_screen: "Passive Study Trap" },
          { start_sec: 22, end_sec: 40, visual_type: "KINETIC_CARD", stat_big: "2X", on_screen: "Test Recall Daily" },
          { start_sec: 40, end_sec: 55, visual_type: "STUDEQ_CTA", on_screen: "Try StudeQ Free" },
        ];

  const declaredEnd = Math.max(
    1,
    Number(base[base.length - 1]?.end_sec || 0),
    base.reduce((acc, b) => Math.max(acc, Number(b?.end_sec || 0)), 0)
  );
  const scale = totalSec / declaredEnd;

  return base.map((b, idx) => {
    const start = idx === 0 ? 0 : Number(b.start_sec || 0) * scale;
    const end = idx === base.length - 1 ? totalSec : Number(b.end_sec || 0) * scale;
    return {
      ...b,
      start_sec: start,
      end_sec: Math.max(start + 0.5, end),
    };
  });
};

const GridBackdrop = ({ isDark, theme }) => {
  const bg = isDark ? theme.inkHeading : theme.bg;
  const line = isDark ? "rgba(239,233,253,0.08)" : "rgba(28,25,38,0.06)";
  const glow = isDark ? "rgba(124,58,237,0.24)" : "rgba(124,58,237,0.14)";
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
          background: `radial-gradient(circle at 46% 40%, ${glow}, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const StockLayer = ({ src, opacity = 0.4, isDark }) => {
  const frame = useCurrentFrame();
  if (!src) return null;
  const isVideo = /\.(mp4|mov|webm)$/i.test(src);
  const scale = interpolate(frame, [0, 300], [1.03, 1.14], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ width: "100%", height: "100%", opacity, transform: `scale(${scale})` }}>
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
      {/* Contrast scrim so hero text and captions remain crisp over bright or busy footage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isDark
            ? "linear-gradient(180deg, rgba(28,25,38,0.52) 0%, rgba(28,25,38,0.28) 45%, rgba(28,25,38,0.68) 100%)"
            : "linear-gradient(180deg, rgba(251,250,246,0.55) 0%, rgba(251,250,246,0.25) 45%, rgba(251,250,246,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const WordCaptions = ({ words, theme, isDark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cleanWords = (words || []).filter((w) => w && String(w.word || "").trim().length > 0);
  if (cleanWords.length === 0) return null;

  // Find active word, or hold the most recently spoken word for up to 0.55s across natural pauses
  let activeIdx = cleanWords.findIndex((w) => t >= w.start && t <= w.end + 0.12);
  if (activeIdx < 0) {
    for (let i = cleanWords.length - 1; i >= 0; i -= 1) {
      if (t >= cleanWords[i].start && t <= cleanWords[i].end + 0.55) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx < 0) return null;

  const groupStart = Math.floor(activeIdx / 3) * 3;
  const chunk = cleanWords.slice(groupStart, groupStart + 3);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_LEFT,
        right: SAFE_RIGHT,
        bottom: SAFE_BOTTOM_CAPTIONS,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 12,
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
              fontSize: isActive ? 54 : 46,
              lineHeight: 1.1,
              padding: "8px 18px",
              borderRadius: 14,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              backgroundColor: isActive
                ? theme.primary
                : isDark
                  ? theme.surface
                  : theme.inkHeading,
              color: isActive ? "#FFFFFF" : isDark ? theme.inkHeading : "#FFFFFF",
              border: isActive ? `2px solid ${theme.butter}` : `2px solid ${theme.borderLavender}`,
              boxShadow: "0 10px 26px rgba(28,25,38,0.28)",
              transform: isActive ? "scale(1.05)" : "scale(1)",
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
  stockFiles = [],
  sfx = {},
  words = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalSec = durationInFrames / Math.max(1, fps);
  const theme = { ...STUDEQ_THEME, ...(rawTheme || {}) };
  const beats = normalizeBeats(pkg?.beats, totalSec, pkg?.first_frame_text);

  const currentSec = frame / fps;
  let activeBeatIdx = beats.findIndex((b) => currentSec >= b.start_sec && currentSec < b.end_sec);
  if (activeBeatIdx < 0) {
    activeBeatIdx = currentSec >= (beats[beats.length - 1]?.start_sec || 0) ? beats.length - 1 : 0;
  }
  const activeBeat = beats[activeBeatIdx] || beats[beats.length - 1];
  const isDark = activeBeatIdx % 2 === 1;
  const stockSrc = stockFiles.length > 0 ? stockFiles[activeBeatIdx % stockFiles.length] : "";

  const beatStartFrame = Math.round((activeBeat.start_sec || 0) * fps);
  const localFrame = Math.max(0, frame - beatStartFrame);
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 180 } });
  const headlineBlur = interpolate(localFrame, [0, 8], [10, 0], { extrapolateRight: "clamp" });
  const isBeatFlash = localFrame < 2 && frame > 2;

  const statText = String(activeBeat.stat_big || "").trim();
  const onScreenText = String(activeBeat.on_screen || pkg?.first_frame_text || "STUDY SMARTER").trim();
  const statFontSize = statText.length > 5 ? 124 : statText.length > 3 ? 156 : 188;
  const cardFontSize = onScreenText.length > 26 ? 54 : onScreenText.length > 18 ? 64 : 74;

  return (
    <AbsoluteFill style={{ fontFamily: bodyFont }}>
      <GridBackdrop isDark={isDark} theme={theme} />
      <StockLayer src={stockSrc} opacity={isDark ? 0.42 : 0.32} isDark={isDark} />

      {/* Header Pill Bar — clears YouTube Shorts top 120px safe zone */}
      <div
        style={{
          position: "absolute",
          top: SAFE_TOP_HEADER,
          left: SAFE_LEFT,
          right: SAFE_LEFT,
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
            boxShadow: "0 6px 20px rgba(124,58,237,0.35)",
          }}
        >
          STUDEQ
        </div>
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: isDark ? "rgba(28,25,38,0.72)" : theme.lavenderTint,
            border: `2px solid ${theme.borderLavender}`,
            color: isDark ? "#FFFFFF" : theme.primaryHover,
            fontWeight: 700,
            fontSize: 24,
          }}
        >
          STUDY SCIENCE
        </div>
      </div>

      {/* Safe-Zone Hero Card + Stat — clears right YouTube Shorts rail (164px) and bottom captions */}
      <div
        style={{
          position: "absolute",
          top: 290,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `scale(${0.92 + 0.08 * pop})`,
          filter: `blur(${headlineBlur}px)`,
          zIndex: 20,
        }}
      >
        {statText ? (
          <div
            style={{
              fontFamily: displayFont,
              fontSize: statFontSize,
              fontWeight: 700,
              lineHeight: 0.95,
              maxWidth: "100%",
              overflowWrap: "break-word",
              color: isDark ? theme.butter : theme.primary,
              fontVariantNumeric: "tabular-nums",
              marginBottom: 22,
              textShadow: isDark ? "0 12px 36px rgba(124,58,237,0.55)" : "0 8px 24px rgba(255,255,255,0.85)",
            }}
          >
            {statText}
          </div>
        ) : null}

        <div
          style={{
            fontFamily: displayFont,
            fontSize: cardFontSize,
            fontWeight: 700,
            lineHeight: 1.08,
            maxWidth: "100%",
            overflowWrap: "break-word",
            color: theme.inkHeading,
            backgroundColor: theme.surface,
            border: `3px solid ${isDark ? theme.borderLavender : theme.borderSubtle}`,
            borderBottom: `10px solid ${theme.primary}`,
            borderRadius: 28,
            padding: "28px 34px",
            boxShadow: "0 24px 60px rgba(28,25,38,0.28)",
          }}
        >
          <span
            style={{
              backgroundColor: activeBeatIdx === 0 ? theme.butter : "transparent",
              padding: activeBeatIdx === 0 ? "4px 12px" : 0,
              borderRadius: 12,
            }}
          >
            {onScreenText}
          </span>
        </div>
      </div>

      <WordCaptions words={words} theme={theme} isDark={isDark} />

      {/* Papercut 2-frame violet flash on beat change */}
      {isBeatFlash ? (
        <AbsoluteFill style={{ backgroundColor: theme.primary, opacity: 0.55, zIndex: 50 }} />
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
