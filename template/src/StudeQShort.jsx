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

const formatAnimatedStat = (statText, localFrame) => {
  const match = String(statText || "").match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return statText;
  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr);
  if (!Number.isFinite(target) || target <= 1) return statText;
  const progress = interpolate(localFrame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - progress, 3);
  const current = target * eased;
  const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
  const formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
  return `${prefix}${formatted}${suffix}`;
};

const GridBackdrop = ({ isDark, theme }) => {
  const bg = isDark ? theme.inkHeading : theme.bg;
  const line = isDark ? "rgba(239,233,253,0.08)" : "rgba(28,25,38,0.06)";
  const glow = isDark ? "rgba(124,58,237,0.26)" : "rgba(124,58,237,0.14)";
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
            ? "linear-gradient(180deg, rgba(28,25,38,0.54) 0%, rgba(28,25,38,0.30) 45%, rgba(28,25,38,0.72) 100%)"
            : "linear-gradient(180deg, rgba(251,250,246,0.58) 0%, rgba(251,250,246,0.28) 45%, rgba(251,250,246,0.75) 100%)",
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

const BeatHeroCard = ({ activeBeat, activeBeatIdx, pkg, theme, isDark, localFrame, pop, headlineBlur }) => {
  const visualType = String(activeBeat.visual_type || "").toUpperCase();
  const statText = String(activeBeat.stat_big || "").trim();
  const onScreenText = String(activeBeat.on_screen || pkg?.first_frame_text || "STUDY SMARTER").trim();
  const subLabel = String(activeBeat.sub_label || "").trim();
  const statFontSize = statText.length > 5 ? 120 : statText.length > 3 ? 152 : 186;
  const cardFontSize = onScreenText.length > 26 ? 52 : onScreenText.length > 18 ? 62 : 74;

  const containerStyle = {
    position: "absolute",
    top: 295,
    left: SAFE_LEFT,
    right: SAFE_RIGHT,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    transform: `scale(${0.92 + 0.08 * pop})`,
    filter: `blur(${headlineBlur}px)`,
    zIndex: 20,
  };

  // Layout 1: HOOK_CARD — high-contrast tension badge + butter highlight headline
  if (visualType === "HOOK_CARD" || activeBeatIdx === 0) {
    return (
      <div style={containerStyle}>
        <div
          style={{
            padding: "8px 22px",
            borderRadius: 999,
            backgroundColor: theme.papercutRed,
            color: "#FFFFFF",
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: 22,
            boxShadow: "0 8px 24px rgba(210,40,54,0.35)",
          }}
        >
          STOP STUDYING WRONG
        </div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: cardFontSize + 4,
            fontWeight: 700,
            lineHeight: 1.06,
            maxWidth: "100%",
            overflowWrap: "break-word",
            color: theme.inkHeading,
            backgroundColor: theme.surface,
            border: `4px solid ${theme.inkHeading}`,
            borderBottom: `12px solid ${theme.primary}`,
            borderRadius: 30,
            padding: "34px 36px",
            boxShadow: "0 28px 64px rgba(28,25,38,0.26)",
          }}
        >
          <span
            style={{
              backgroundColor: theme.butter,
              padding: "4px 14px",
              borderRadius: 12,
              boxDecorationBreak: "clone",
            }}
          >
            {onScreenText}
          </span>
        </div>
      </div>
    );
  }

  // Layout 4: STUDEQ_CTA — branded conversion card + pulsing CTA button
  if (visualType === "STUDEQ_CTA") {
    const pulse = 1 + 0.03 * Math.sin(localFrame / 5);
    return (
      <div style={containerStyle}>
        <div
          style={{
            width: "100%",
            backgroundColor: theme.surface,
            border: `3px solid ${theme.borderLavender}`,
            borderBottom: `12px solid ${theme.primary}`,
            borderRadius: 32,
            padding: "38px 34px",
            boxShadow: "0 28px 68px rgba(124,58,237,0.28)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              padding: "8px 20px",
              borderRadius: 999,
              backgroundColor: theme.lavenderTint,
              color: theme.primaryHover,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.06em",
            }}
          >
            FREE AI STUDY TOOL
          </div>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: cardFontSize,
              fontWeight: 700,
              lineHeight: 1.06,
              color: theme.inkHeading,
            }}
          >
            {onScreenText}
          </div>
          <div
            style={{
              transform: `scale(${pulse})`,
              backgroundColor: theme.primary,
              color: "#FFFFFF",
              fontFamily: bodyFont,
              fontWeight: 800,
              fontSize: 34,
              padding: "16px 36px",
              borderRadius: 18,
              boxShadow: "0 14px 32px rgba(124,58,237,0.42)",
            }}
          >
            studeq.onrender.com
          </div>
          <div
            style={{
              fontFamily: bodyFont,
              fontWeight: 700,
              fontSize: 24,
              color: theme.inkMuted,
            }}
          >
            {subLabel || "Link in pinned comment"}
          </div>
        </div>
      </div>
    );
  }

  // Layout 3: KINETIC_CARD — academic flashcard action tip with badge
  if (visualType === "KINETIC_CARD") {
    return (
      <div style={containerStyle}>
        <div
          style={{
            width: "100%",
            backgroundColor: theme.surface,
            border: `3px solid ${isDark ? theme.borderLavender : theme.borderSubtle}`,
            borderLeft: `12px solid ${theme.primary}`,
            borderRadius: 28,
            padding: "32px 34px",
            boxShadow: "0 24px 60px rgba(28,25,38,0.28)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 12,
                backgroundColor: theme.primary,
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: 24,
                letterSpacing: "0.05em",
              }}
            >
              {statText || "THE FIX"}
            </span>
            <span
              style={{
                padding: "8px 16px",
                borderRadius: 12,
                backgroundColor: theme.butter,
                color: theme.inkHeading,
                fontWeight: 800,
                fontSize: 22,
              }}
            >
              ACTION STEP
            </span>
          </div>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: cardFontSize,
              fontWeight: 700,
              lineHeight: 1.08,
              color: theme.inkHeading,
              maxWidth: "100%",
              overflowWrap: "break-word",
            }}
          >
            {onScreenText}
          </div>
          {subLabel ? (
            <div style={{ fontSize: 26, fontWeight: 600, color: theme.inkMuted }}>{subLabel}</div>
          ) : null}
        </div>
      </div>
    );
  }

  // Layout 2 (default): STOCK_AND_STAT — animated count-up hero metric + contrast label card
  const animatedStat = statText ? formatAnimatedStat(statText, localFrame) : "";
  return (
    <div style={containerStyle}>
      {animatedStat ? (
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
          {animatedStat}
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
        {onScreenText}
      </div>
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
  const categoryBadge = String(pkg?.category_badge || "STUDY SCIENCE").toUpperCase().slice(0, 22);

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
          flexDirection: "column",
          gap: 14,
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
            {categoryBadge}
          </div>
        </div>

        {/* Segmented Beat Progress Indicator */}
        <div style={{ display: "flex", gap: 10 }}>
          {beats.map((b, idx) => {
            const isPast = idx < activeBeatIdx;
            const isCurr = idx === activeBeatIdx;
            const beatDur = Math.max(0.5, b.end_sec - b.start_sec);
            const pct = isPast ? 100 : isCurr ? Math.min(100, Math.max(0, ((currentSec - b.start_sec) / beatDur) * 100)) : 0;
            return (
              <div
                key={`seg-${idx}`}
                style={{
                  flex: 1,
                  height: 7,
                  borderRadius: 999,
                  backgroundColor: isDark ? "rgba(255,255,255,0.18)" : "rgba(28,25,38,0.12)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    backgroundColor: isDark ? theme.butter : theme.primary,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Beat-Specific Safe-Zone Hero Card */}
      <BeatHeroCard
        activeBeat={activeBeat}
        activeBeatIdx={activeBeatIdx}
        pkg={pkg}
        theme={theme}
        isDark={isDark}
        localFrame={localFrame}
        pop={pop}
        headlineBlur={headlineBlur}
      />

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
        <Audio src={staticFile(sfx["bgm_editorial_pulse.wav"])} volume={0.09} loop />
      ) : null}
      {/* Opening hook sub-impact accent */}
      {sfx["sub_impact_clean.wav"] ? (
        <Sequence from={0} durationInFrames={24}>
          <Audio src={staticFile(sfx["sub_impact_clean.wav"])} volume={0.28} />
        </Sequence>
      ) : null}
      {/* Beat transition SFX: whoosh on body beats, crisp pop on CTA */}
      {beats.map((b, idx) => {
        if (idx === 0) return null;
        const isCta = String(b.visual_type || "").toUpperCase() === "STUDEQ_CTA";
        const sfxKey = isCta && sfx["pop_wood.wav"] ? "pop_wood.wav" : "whoosh_fast.wav";
        if (!sfx[sfxKey]) return null;
        return (
          <Sequence key={`sfx-${idx}`} from={Math.round((b.start_sec || 0) * fps)} durationInFrames={30}>
            <Audio src={staticFile(sfx[sfxKey])} volume={isCta ? 0.38 : 0.32} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
