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

const DEFAULT_THEME = {
  bg: "#0B0F19",
  surface: "#111827",
  primary: "#6366F1",
  accent: "#D22836",
  highlight: "#22D3EE",
  text: "#F9FAFB",
  muted: "#9CA3AF",
  paper: "#F6F3EC",
  paperInk: "#141414",
};

const GridBackdrop = ({ isPaper, theme }) => {
  const bg = isPaper ? theme.paper : theme.bg;
  const line = isPaper ? "rgba(20,20,20,0.07)" : "rgba(255,255,255,0.06)";
  const glow = isPaper ? "rgba(99,102,241,0.10)" : "rgba(34,211,238,0.16)";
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

const StockLayer = ({ src, opacity = 0.28 }) => {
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

const WordCaptions = ({ words, theme, isPaper }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (!words || words.length === 0) return null;

  // Group into 3-word windows for fast Shorts legibility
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
        bottom: 360,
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
              fontSize: isActive ? 64 : 56,
              lineHeight: 1.1,
              padding: "8px 18px",
              borderRadius: 14,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              backgroundColor: isActive
                ? theme.accent
                : isPaper
                  ? "rgba(20,20,20,0.88)"
                  : "rgba(17,24,39,0.88)",
              color: "#FFFFFF",
              boxShadow: "0 10px 28px rgba(0,0,0,0.32)",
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
  const theme = { ...DEFAULT_THEME, ...(rawTheme || {}) };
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
  const isPaper = activeBeatIdx % 2 === 1;
  const stockSrc = stockFiles.length > 0 ? stockFiles[activeBeatIdx % stockFiles.length] : "";

  const beatStartFrame = Math.round((activeBeat.start_sec || 0) * fps);
  const localFrame = Math.max(0, frame - beatStartFrame);
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 180 } });
  const headlineBlur = interpolate(localFrame, [0, 8], [10, 0], { extrapolateRight: "clamp" });

  // 2-frame Papercut bar flash on beat change
  const isBeatFlash = localFrame < 2 && frame > 2;

  return (
    <AbsoluteFill style={{ fontFamily: bodyFont }}>
      <GridBackdrop isPaper={isPaper} theme={theme} />
      <StockLayer src={stockSrc} opacity={isPaper ? 0.16 : 0.34} />

      {/* Header Pill */}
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
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: isPaper ? theme.paperInk : "rgba(255,255,255,0.12)",
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: "0.04em",
          }}
        >
          STUDEQ.APP
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 999,
            border: `2px solid ${theme.primary}`,
            color: isPaper ? theme.paperInk : theme.text,
            fontWeight: 700,
            fontSize: 24,
          }}
        >
          STUDY SCIENCE
        </div>
      </div>

      {/* Main Beat Card / Stat Hero */}
      <div
        style={{
          position: "absolute",
          top: 260,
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
              fontSize: 210,
              fontWeight: 700,
              lineHeight: 0.95,
              color: theme.accent,
              fontVariantNumeric: "tabular-nums",
              marginBottom: 24,
              textShadow: isPaper ? "none" : "0 12px 40px rgba(210,40,54,0.35)",
            }}
          >
            {activeBeat.stat_big}
          </div>
        ) : null}

        <div
          style={{
            fontFamily: displayFont,
            fontSize: 82,
            fontWeight: 700,
            lineHeight: 1.08,
            color: isPaper ? theme.paperInk : theme.text,
            backgroundColor: isPaper ? "rgba(255,255,255,0.86)" : "rgba(17,24,39,0.78)",
            border: `3px solid ${isPaper ? theme.paperInk : theme.primary}`,
            borderRadius: 28,
            padding: "32px 36px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
          }}
        >
          {activeBeat.on_screen || pkg?.first_frame_text || "STUDY SMARTER"}
        </div>
      </div>

      {/* Founder Trust Facecam: Hero 0-4s, then Circular Corner PiP */}
      {facecamSrc ? (
        <div
          style={{
            position: "absolute",
            right: currentSec < 4 ? "50%" : 54,
            bottom: currentSec < 4 ? 620 : 120,
            transform: currentSec < 4 ? "translateX(50%)" : "none",
            width: currentSec < 4 ? 460 : 220,
            height: currentSec < 4 ? 460 : 220,
            borderRadius: currentSec < 4 ? 36 : 999,
            overflow: "hidden",
            border: `5px solid ${theme.highlight}`,
            boxShadow: "0 18px 44px rgba(0,0,0,0.45)",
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

      <WordCaptions words={words} theme={theme} isPaper={isPaper} />

      {/* Papercut 2-frame transition bar flash */}
      {isBeatFlash ? (
        <AbsoluteFill style={{ backgroundColor: theme.accent, opacity: 0.72, zIndex: 50 }} />
      ) : null}

      {/* Progress bar at very top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 10,
          width: `${(frame / Math.max(1, durationInFrames)) * 100}%`,
          backgroundColor: theme.highlight,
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
