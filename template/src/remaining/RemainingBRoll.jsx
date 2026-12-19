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
import {
  ArcheryTargetArt,
  BrassKeyArt,
  CashBriefcase,
  FlatGlyph,
  HalftoneSuitedFigure,
  PropArt,
  TapedKeyboard,
} from "./PropArt";

// Font stacks using native macOS typography for zero network dependency & sharp rendering
const FONTS = {
  sans: '"Helvetica Neue", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  serif: '"Georgia", "Didot", "Times New Roman", serif',
  condensed: '"DIN Condensed", "Avenir Next Condensed", "Arial Narrow", "Impact", sans-serif',
  rounded: '"SF Pro Rounded", "Avenir Next", "Helvetica Neue", sans-serif',
  mono: '"SF Mono", "Menlo", "Monaco", monospace',
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutBack5 = (t) => {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// Split headline so accentWord is highlighted cleanly
const renderAccentHeadline = (headline, accentWord, accentStyle, baseStyle = {}) => {
  const text = String(headline || "");
  const acc = String(accentWord || "").trim();
  if (!acc) return <span style={baseStyle}>{text}</span>;
  const idx = text.toLowerCase().indexOf(acc.toLowerCase());
  if (idx === -1) return <span style={baseStyle}>{text}</span>;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + acc.length);
  const after = text.slice(idx + acc.length);
  return (
    <span style={baseStyle}>
      {before}
      <span style={accentStyle}>{match}</span>
      {after}
    </span>
  );
};

// Parse numeric stat like "$100", "2 HRS", "26x", "#1", "5 MIN", "300", "0" for count-up animation
const formatCountStat = (statStr, progress) => {
  const raw = String(statStr || "").trim();
  if (!raw) return "";
  const m = raw.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return raw;
  const [, prefix, numStr, suffix] = m;
  const target = parseFloat(numStr);
  const isFloat = numStr.includes(".");
  const val = target * clamp01(progress);
  const formatted = isFloat ? val.toFixed(1) : String(Math.round(val));
  return `${prefix}${formatted}${suffix}`;
};

// Pick BGM file by style/duration
const pickBgmFile = (style, duration) => {
  if (style === "Reel_Kinetic_Cream_Black") return "audio/bgm_120bpm.wav";
  if (style === "Editorial_Kinetic_Grid") return "audio/bgm_114bpm.wav";
  if (style === "Light_Flat_Kinetic") return "audio/bgm_71bpm.wav";
  return duration >= 5 ? "audio/bgm_openverse_5s.wav" : "audio/bgm_openverse_4s.wav";
};

// Synchronized sfx_bgm audio layer (ducked instrumental BGM + timed SFX, zero voice)
const AudioLayer = ({ style, duration, popSec, hasCounter }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const bgmSrc = pickBgmFile(style, duration);
  const snapFrame = Math.round(0.15 * fps);
  const popFrame = Math.min(Math.round((popSec || 1.2) * fps), Math.max(10, durationInFrames - Math.round(0.7 * fps)));
  const fadeOutStart = Math.max(snapFrame + 6, durationInFrames - Math.round(0.55 * fps));

  return (
    <>
      <Audio
        src={staticFile(bgmSrc)}
        volume={(f) =>
          interpolate(f, [0, Math.round(0.2 * fps), fadeOutStart, durationInFrames], [0, 0.28, 0.28, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={snapFrame} durationInFrames={Math.round(0.55 * fps)}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={popFrame} durationInFrames={Math.round(0.5 * fps)}>
        <Audio
          src={staticFile(
            style === "Offwhite_Collage" || style === "Reel_Kinetic_Cream_Black"
              ? "audio/tactile_thump.wav"
              : "audio/soft_pop.wav"
          )}
          volume={0.72}
        />
      </Sequence>
      {hasCounter ? (
        <Sequence from={Math.round(0.6 * fps)} durationInFrames={Math.max(12, Math.round(1.1 * fps))}>
          <Audio src={staticFile("audio/tick_counter.wav")} volume={0.45} />
        </Sequence>
      ) : (
        <Sequence from={Math.min(popFrame + Math.round(0.25 * fps), durationInFrames - 8)} durationInFrames={Math.round(0.35 * fps)}>
          <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.38} />
        </Sequence>
      )}
    </>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 1. REEL KINETIC CREAM BLACK (25fps, 120 BPM)
// ═════════════════════════════════════════════════════════════════════════════
const ReelKineticScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, icons = [], wordmark, propKey, popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [2, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + 10, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const isDark = variant === "M2" || variant === "M4" || variant === "M7";
  const isIris = variant === "M6";
  const accentColor = isDark ? "#FF0708" : "#E73C3A";
  const textColor = isDark ? "#FFFFFF" : "#111111";

  // M6 Pink -> Cream iris wipe
  const irisP = isIris
    ? easeOutCubic(interpolate(frame, [popF - 3, Math.min(popF + 10, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: isDark ? "#030303" : "#FDF6EF", overflow: "hidden" }}>
      {/* Subtle full-bleed background texture */}
      {isDark ? (
        <AbsoluteFill
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1.5px, transparent 1.5px)",
            backgroundSize: "32px 32px",
            opacity: 0.55,
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, #FFFBF6 0%, #FDF6EF 72%, #F4E9DD 100%)",
          }}
        />
      )}

      {/* M6 Iris Wipe Background Layer */}
      {isIris && (
        <>
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 50%, #F7B4AA 0%, #FFCDDC 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${0.86 + 0.14 * enterP})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 340 + enterP * 140,
                  height: 340 + enterP * 140,
                  borderRadius: "50%",
                  border: "5px solid rgba(231,60,58,0.45)",
                  opacity: 1 - irisP,
                }}
              />
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 78,
                  fontWeight: 900,
                  color: "#111111",
                  letterSpacing: "-0.02em",
                  opacity: 1 - irisP,
                }}
              >
                {wordmark || headline}
              </div>
            </div>
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              backgroundColor: "#FDF6EF",
              clipPath: `circle(${(irisP * 120).toFixed(2)}% at 50% 50%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ maxWidth: 1220, textAlign: "center", padding: "0 40px" }}>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 128,
                  fontWeight: 900,
                  lineHeight: 1.02,
                  textTransform: "uppercase",
                  color: "#111111",
                  transform: `scale(${0.92 + 0.08 * popP})`,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#E73C3A" })}
              </div>
            </div>
          </AbsoluteFill>
        </>
      )}

      {/* Central ~75% Safe Content Box for non-M6 variants */}
      {!isIris && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 1360,
            height: 760,
            transform: "translate(-50%, -50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
          }}
        >
          {variant === "M2" && (
            <>
              <div style={{ transform: `translateY(${(1 - enterP) * 40}px) scale(${0.92 + 0.08 * popP})` }}>
                <HalftoneSuitedFigure size={310} />
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 118,
                  fontWeight: 900,
                  lineHeight: 1.02,
                  color: textColor,
                  textAlign: "center",
                  maxWidth: 1180,
                  transform: `translateY(${(1 - popP) * 18}px)`,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: accentColor })}
              </div>
            </>
          )}

          {variant === "M3" && (
            <>
              <svg width="860" height="420" viewBox="0 0 860 420" style={{ position: "absolute", top: 60, opacity: 0.7 }}>
                <path d="M80 340 Q430 40 780 340" fill="none" stroke="#D7D5CF" strokeWidth="18" strokeLinecap="round" />
              </svg>
              <div
                style={{
                  fontSize: 180,
                  lineHeight: 1,
                  transform: `scale(${0.65 + 0.35 * popP}) rotate(${(1 - popP) * -12}deg)`,
                  filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.18))",
                  zIndex: 2,
                }}
              >
                {propKey || "⏳"}
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 112,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  color: "#111111",
                  textAlign: "center",
                  maxWidth: 1180,
                  transform: `rotate(-2.5deg) translateY(${(1 - enterP) * 24}px)`,
                  zIndex: 2,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#E73C3A" })}
              </div>
            </>
          )}

          {variant === "M4" && (
            <>
              <div style={{ transform: `scale(${0.84 + 0.16 * enterP})` }}>
                <CashBriefcase size={350} bloom={0.45 + 0.55 * popP} />
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 116,
                  fontWeight: 900,
                  lineHeight: 1.02,
                  color: "#FFFFFF",
                  textAlign: "center",
                  maxWidth: 1200,
                  transform: `translateY(${(1 - popP) * 20}px)`,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#FF0708" })}
              </div>
            </>
          )}

          {variant === "M5" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 68, width: "100%" }}>
              {/* Pinned Card with Red Pushpin */}
              <div
                style={{
                  position: "relative",
                  width: 440,
                  backgroundColor: "#8E8E8E",
                  borderRadius: 24,
                  padding: "42px 34px 34px",
                  boxShadow: "0 20px 36px rgba(0,0,0,0.16)",
                  transform: `rotate(-2deg) scale(${0.86 + 0.14 * enterP})`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: -18,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "radial-gradient(circle at 35% 30%, #FF6B69, #E73C3A 65%, #A11B19)",
                    boxShadow: "0 6px 12px rgba(0,0,0,0.28)",
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {(icons.length ? icons : ["check", "sliders", "export"]).slice(0, 4).map((ic, idx) => {
                    const rowP = easeOutBack5(
                      interpolate(frame, [popF - 6 + idx * 4, popF + 4 + idx * 4], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      })
                    );
                    return (
                      <div
                        key={`${ic}_${idx}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          backgroundColor: "rgba(255,255,255,0.92)",
                          borderRadius: 14,
                          padding: "12px 18px",
                          opacity: rowP,
                          transform: `translateX(${(1 - rowP) * -22}px)`,
                        }}
                      >
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            backgroundColor: "#E73C3A",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <FlatGlyph name={ic} color="#FFFFFF" size={24} />
                        </div>
                        <span
                          style={{
                            fontFamily: FONTS.sans,
                            fontSize: 24,
                            fontWeight: 800,
                            color: "#111111",
                            textTransform: "capitalize",
                          }}
                        >
                          {String(ic).replace(/[-_]/g, " ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 104,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  color: "#111111",
                  maxWidth: 620,
                  transform: `translateY(${(1 - popP) * 16}px)`,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#E73C3A" })}
              </div>
            </div>
          )}

          {variant === "M7" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
              <div style={{ transform: `scale(${0.86 + 0.14 * popP})` }}>
                <PropArt propKey={propKey || "profile_card"} mode="dark" size={320} uid={`m7_${spec.id}`} />
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 112,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  color: "#FFFFFF",
                  textAlign: "center",
                  maxWidth: 1180,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#FF0708" })}
              </div>
            </div>
          )}

          {variant === "M8" && (
            <>
              <div style={{ transform: `scale(${0.86 + 0.14 * enterP}) translateY(${(1 - popP) * 14}px)` }}>
                <TapedKeyboard size={480} />
              </div>
              <div
                style={{
                  fontFamily: FONTS.condensed,
                  fontSize: 114,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  color: "#111111",
                  textAlign: "center",
                  maxWidth: 1180,
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#E73C3A" })}
              </div>
            </>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 2. EDITORIAL KINETIC GRID (30fps, 114 BPM)
// ═════════════════════════════════════════════════════════════════════════════
const EditorialKineticScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, chips = [], stat, propKey, popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + 12, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#D8D8D8", overflow: "hidden" }}>
      {/* Soft top-left key light */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.32) 0%, rgba(216,216,216,0) 68%)",
        }}
      />
      {/* 36px #CCCCCC square grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, #CCCCCC 1px, transparent 1px), linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1360,
          height: 760,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {variant === "M1" && (
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {/* Glossy #D8F0A8 lime sphere & side blobs */}
            <div
              style={{
                position: "absolute",
                left: -96,
                top: -58,
                width: 150,
                height: 150,
                borderRadius: "50%",
                background: "radial-gradient(circle at 32% 28%, #F2FCD8, #D8F0A8 55%, #9AC15E)",
                boxShadow: "0 16px 30px rgba(0,0,0,0.16)",
                transform: `scale(${0.7 + 0.3 * popP})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -76,
                bottom: -52,
                width: 118,
                height: 118,
                borderRadius: "50%",
                background: "radial-gradient(circle at 32% 28%, #F2FCD8, #D8F0A8 60%, #8CB552)",
                boxShadow: "0 14px 26px rgba(0,0,0,0.16)",
                transform: `scale(${0.7 + 0.3 * enterP})`,
              }}
            />
            <div
              style={{
                backgroundColor: "#240C9C",
                borderRadius: 34,
                padding: "68px 84px",
                maxWidth: 1020,
                boxShadow: "0 24px 48px rgba(36, 12, 156, 0.34)",
                transform: `scale(${0.88 + 0.12 * enterP})`,
                zIndex: 2,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 82,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  color: "#FFFFFF",
                  textAlign: "center",
                  letterSpacing: "-0.02em",
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#D8F0A8" })}
              </div>
            </div>
          </div>
        )}

        {variant === "M2" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 280,
                height: 280,
                borderRadius: "50%",
                border: "2px dashed #111111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${0.82 + 0.18 * enterP})`,
              }}
            >
              <BrassKeyArt size={196} />
            </div>
            <div style={{ position: "relative", textAlign: "center" }}>
              <div
                style={{
                  position: "absolute",
                  inset: "-18px -60px",
                  background: "radial-gradient(ellipse, rgba(242,187,109,0.72) 0%, rgba(242,187,109,0) 72%)",
                  filter: "blur(12px)",
                }}
              />
              <div
                style={{
                  position: "relative",
                  fontFamily: FONTS.rounded,
                  fontSize: 132,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: "#E49C30",
                  transform: `scale(${0.86 + 0.14 * popP})`,
                }}
              >
                {stat || accentWord || "0"}
              </div>
            </div>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 78,
                color: "#111111",
                textAlign: "center",
              }}
            >
              {String(headline || "").replace(/^0\s+/, "")}
            </div>
          </div>
        )}

        {variant === "M3" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, position: "relative" }}>
            {/* 4-point plum-violet sparkle star */}
            <svg width="88" height="88" viewBox="0 0 88 88" style={{ position: "absolute", right: 160, top: -12, transform: `scale(${0.5 + 0.5 * popP}) rotate(${popP * 18}deg)` }}>
              <defs>
                <linearGradient id={`st_${spec.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C77FC0" />
                  <stop offset="100%" stopColor="#99619E" />
                </linearGradient>
              </defs>
              <path d="M44 4 L54 34 L84 44 L54 54 L44 84 L34 54 L4 44 L34 34 Z" fill={`url(#st_${spec.id})`} />
            </svg>
            <div style={{ transform: `translateY(${(1 - enterP) * 28}px) scale(${0.88 + 0.12 * popP})` }}>
              <PropArt propKey={propKey || "clipboard"} mode="purple" size={300} uid={`ed3_${spec.id}`} />
            </div>
            <div
              style={{
                fontFamily: FONTS.condensed,
                fontSize: 108,
                fontWeight: 900,
                lineHeight: 1.04,
                color: "#111111",
                textAlign: "center",
                maxWidth: 1140,
              }}
            >
              {renderAccentHeadline(headline, accentWord, {
                fontFamily: FONTS.serif,
                fontStyle: "italic",
                color: "#7818C0",
              })}
            </div>
          </div>
        )}

        {variant === "M4" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 56 }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
              <div
                style={{
                  fontFamily: FONTS.serif,
                  fontStyle: "italic",
                  fontWeight: 700,
                  fontSize: 84,
                  lineHeight: 1.08,
                  color: "#111111",
                }}
              >
                {renderAccentHeadline(headline, accentWord, { color: "#24546C" })}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                {(chips.length ? chips : ["Step 1", "Step 2", "Step 3"]).slice(0, 4).map((c, idx) => (
                  <div
                    key={`${c}_${idx}`}
                    style={{
                      border: "2px dashed #222222",
                      backgroundColor: "rgba(255,255,255,0.65)",
                      padding: "10px 22px",
                      fontFamily: FONTS.sans,
                      fontSize: 26,
                      fontWeight: 800,
                      color: "#111111",
                      position: "relative",
                      opacity: enterP,
                    }}
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>
            {/* 4 Rising Gradient Bars + Black Trend Arrow */}
            <div style={{ width: 480, height: 380, position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 28, paddingBottom: 20 }}>
              {[
                { h: 120, grad: "linear-gradient(180deg, #6BC6CE, #4FA8B0)" },
                { h: 185, grad: "linear-gradient(180deg, #9880DC, #7860C0)" },
                { h: 255, grad: "linear-gradient(180deg, #EA8CAD, #D86C90)" },
                { h: 330, grad: "linear-gradient(180deg, #E49C3C, #D84830)" },
              ].map((b, i) => {
                const barP = easeOutBack5(
                  interpolate(frame, [6 + i * 5, 22 + i * 5], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                );
                return (
                  <div
                    key={i}
                    style={{
                      width: 78,
                      height: b.h * barP,
                      borderRadius: "14px 14px 4px 4px",
                      background: b.grad,
                      boxShadow: "0 12px 24px rgba(0,0,0,0.16)",
                    }}
                  />
                );
              })}
              <svg width="460" height="360" viewBox="0 0 460 360" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                <path
                  d="M44 260 L165 186 L280 128 L398 40 M362 40 H402 V80"
                  fill="none"
                  stroke="#111111"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={popP}
                />
              </svg>
            </div>
          </div>
        )}

        {variant === "M5" && (
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
            <svg width="1100" height="520" viewBox="0 0 1100 520" style={{ position: "absolute", opacity: 0.55 }}>
              <path d="M60 440 Q550 80 1040 440" fill="none" stroke="#8A8A8A" strokeWidth="3" />
              <path d="M120 80 Q550 440 980 80" fill="none" stroke="#8A8A8A" strokeWidth="3" />
            </svg>
            {[
              { x: 140, y: 120 },
              { x: 1120, y: 540 },
            ].map((pos, i) => (
              <svg key={i} width="64" height="64" viewBox="0 0 64 64" style={{ position: "absolute", left: pos.x, top: pos.y, transform: `scale(${0.6 + 0.4 * popP})` }}>
                <path d="M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z" fill="#4A1E48" />
              </svg>
            ))}
            <div
              style={{
                fontFamily: FONTS.serif,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 96,
                lineHeight: 1.12,
                color: "#111111",
                textAlign: "center",
                maxWidth: 1120,
                transform: `scale(${0.92 + 0.08 * enterP})`,
                zIndex: 2,
              }}
            >
              {renderAccentHeadline(headline, accentWord, {
                fontFamily: FONTS.sans,
                fontStyle: "normal",
                fontWeight: 900,
                color: "#24546C",
              })}
            </div>
          </div>
        )}

        {variant === "M6" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 72 }}>
            <div style={{ transform: `scale(${0.88 + 0.12 * enterP})` }}>
              <ArcheryTargetArt size={330} arrowProgress={popP} />
            </div>
            <div
              style={{
                fontFamily: FONTS.condensed,
                fontSize: 108,
                fontWeight: 900,
                lineHeight: 1.04,
                color: "#111111",
                maxWidth: 680,
              }}
            >
              {renderAccentHeadline(headline, accentWord, { color: "#24546C" })}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 3. GRAY COLLAGE (30fps, 99 BPM)
// ═════════════════════════════════════════════════════════════════════════════
const GrayCollageScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, chips = [], stat, propKey, popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + 12, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const countP = easeOutCubic(interpolate(frame, [14, Math.max(24, holdF - 6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const blurPx = 10 * (1 - clamp01(enterP));

  const splitParts = String(propKey || "crumpled_paper|clean_table").split("|");

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 44%, #EEEEEE 0%, #C8C4C3 64%, #9B9493 100%)",
        overflow: "hidden",
      }}
    >
      {/* Sweeping dark arcs + subtle halftone */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.22 }}>
        <path d="M-80 860 Q960 220 2000 860" fill="none" stroke="#222222" strokeWidth="4" />
        <path d="M-80 240 Q960 760 2000 240" fill="none" stroke="#222222" strokeWidth="2.5" strokeDasharray="10 12" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1360,
          height: 760,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        {(variant === "M1" || variant === "M5") && (
          <>
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {variant === "M5" && (
                <svg width="390" height="390" viewBox="0 0 390 390" style={{ position: "absolute", opacity: 0.5 }}>
                  <circle cx="195" cy="195" r="176" fill="none" stroke="#222222" strokeWidth="2.5" strokeDasharray="14 10" />
                </svg>
              )}
              <div style={{ filter: `blur(${blurPx.toFixed(1)}px)`, transform: `scale(${0.86 + 0.14 * popP})` }}>
                <PropArt propKey={propKey || "push_button"} mode="gray" size={310} uid={`gc_${spec.id}`} />
              </div>
            </div>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontSize: 92,
                fontWeight: 700,
                lineHeight: 1.08,
                color: "#222222",
                textAlign: "center",
                maxWidth: 1160,
              }}
            >
              {renderAccentHeadline(headline, accentWord, { fontStyle: "italic", textDecoration: "underline", textUnderlineOffset: "8px" })}
            </div>
          </>
        )}

        {variant === "M2" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 72, width: "100%" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, transform: `scale(${0.88 + 0.12 * enterP})` }}>
              {["Pricing", "Reviews", "Features", "Traffic"].map((lbl, i) => (
                <div
                  key={lbl}
                  style={{
                    width: 210,
                    height: 140,
                    borderRadius: 16,
                    backgroundColor: i % 2 === 0 ? "#D8D5D4" : "#222222",
                    color: i % 2 === 0 ? "#222222" : "#EEEEEE",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONTS.sans,
                    fontSize: 28,
                    fontWeight: 800,
                    boxShadow: "0 14px 26px rgba(0,0,0,0.18)",
                  }}
                >
                  {lbl}
                </div>
              ))}
            </div>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontSize: 88,
                fontWeight: 700,
                lineHeight: 1.08,
                color: "#222222",
                maxWidth: 640,
              }}
            >
              {renderAccentHeadline(headline, accentWord, { fontStyle: "italic" })}
            </div>
          </div>
        )}

        {variant === "M3" && (
          <>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontSize: 176,
                fontWeight: 700,
                lineHeight: 1,
                color: "#222222",
                fontVariantNumeric: "tabular-nums",
                transform: `scale(${0.88 + 0.12 * popP})`,
              }}
            >
              {formatCountStat(stat || accentWord || "2 HRS", countP)}
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 64,
                fontWeight: 800,
                color: "#2E2C2B",
                textAlign: "center",
                maxWidth: 1120,
              }}
            >
              {headline}
            </div>
          </>
        )}

        {variant === "M4" && (
          <>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontSize: 86,
                fontWeight: 700,
                color: "#222222",
                textAlign: "center",
              }}
            >
              {renderAccentHeadline(headline, accentWord, { fontStyle: "italic" })}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28, marginTop: 12 }}>
              {(chips.length ? chips : ["Panel 1", "Panel 2", "Panel 3"]).slice(0, 3).map((ch, idx) => {
                const cP = easeOutBack5(
                  interpolate(frame, [8 + idx * 7, 22 + idx * 7], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                );
                return (
                  <div
                    key={`${ch}_${idx}`}
                    style={{
                      width: 340,
                      height: 220,
                      borderRadius: 18,
                      backgroundColor: idx === 1 ? "#222222" : "#EAE8E6",
                      color: idx === 1 ? "#F2F0EE" : "#222222",
                      border: "2px solid #222222",
                      boxShadow: "0 18px 34px rgba(0,0,0,0.18)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 28,
                      transform: `translateY(${(idx - 1) * 18 + (1 - cP) * 44}px) rotate(${(idx - 1) * 2.5}deg)`,
                      opacity: cP,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.mono, fontSize: 20, opacity: 0.65, marginBottom: 12 }}>0{idx + 1}</div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 34, fontWeight: 800, textAlign: "center" }}>{ch}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {variant === "M6" && (
          <div style={{ position: "relative", width: 1220, height: 520, display: "flex", borderRadius: 26, overflow: "hidden", boxShadow: "0 24px 48px rgba(0,0,0,0.2)" }}>
            <div style={{ flex: 1, backgroundColor: "#DCD9D7", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <PropArt propKey={splitParts[0]} mode="gray" size={230} uid={`gcs1_${spec.id}`} />
            </div>
            <div style={{ width: 4, backgroundColor: "#222222" }} />
            <div style={{ flex: 1, backgroundColor: "#B7B2B0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <PropArt propKey={splitParts[1] || "clean_table"} mode="gray" size={230} uid={`gcs2_${spec.id}`} />
            </div>
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 26,
                transform: `translateX(-50%) scale(${0.92 + 0.08 * popP})`,
                backgroundColor: "#222222",
                color: "#FFFFFF",
                padding: "16px 38px",
                borderRadius: 14,
                fontFamily: FONTS.serif,
                fontSize: 48,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              {headline}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 4. LIGHT FLAT KINETIC (60fps, 71 BPM — pure flat 2D vector, zero 3D/grain)
// ═════════════════════════════════════════════════════════════════════════════
const LightFlatScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, chips = [], stat, icons = [], popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [4, Math.round(0.5 * fps)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + Math.round(0.35 * fps), holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const countP = easeOutCubic(interpolate(frame, [Math.round(0.5 * fps), Math.max(Math.round(0.9 * fps), holdF - 6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const words = String(headline || "").split(/\s+/).filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: "#FCFCFC", overflow: "hidden" }}>
      {/* Faint pale concentric rings */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <circle cx="960" cy="540" r="320" fill="none" stroke="#EFEFEF" strokeWidth="2" />
        <circle cx="960" cy="540" r="490" fill="none" stroke="#F3F3F3" strokeWidth="2" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1360,
          height: 760,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {variant === "M1" && (
          <>
            <svg width="340" height="340" viewBox="0 0 340 340">
              <circle cx="170" cy="170" r="132" fill="none" stroke="#EAEAEA" strokeWidth="14" />
              <circle
                cx="170"
                cy="170"
                r="132"
                fill="none"
                stroke="#F5A623"
                strokeWidth="14"
                strokeDasharray="829"
                strokeDashoffset={829 * (1 - 0.65 * countP)}
                strokeLinecap="round"
                transform="rotate(-90 170 170)"
              />
              <circle cx="170" cy="38" r="14" fill="#3CBCE4" />
              <circle cx="302" cy="170" r="14" fill="#3CBCE4" />
              <g transform={`rotate(${-40 + 210 * countP} 170 170)`}>
                <line x1="170" y1="170" x2="170" y2="66" stroke="#040404" strokeWidth="10" strokeLinecap="round" />
              </g>
              <circle cx="170" cy="170" r="16" fill="#040404" />
            </svg>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#040404", textAlign: "center" }}>
              {renderAccentHeadline(headline, accentWord, { color: "#FC545C" })}
            </div>
          </>
        )}

        {variant === "M3" && (
          <>
            <div style={{ display: "flex", gap: 26 }}>
              {["“Fast setup”", "“Clear ROI”", "“Zero friction”"].map((q, idx) => (
                <div
                  key={q}
                  style={{
                    width: 340,
                    backgroundColor: "#FFFFFF",
                    border: "2px solid #E8E8E8",
                    borderRadius: 20,
                    padding: "28px 26px",
                    transform: `translateY(${(1 - enterP) * (24 + idx * 12)}px)`,
                  }}
                >
                  <div style={{ color: "#22C55E", fontSize: 32, letterSpacing: 4, marginBottom: 12 }}>★★★★★</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 700, color: "#040404" }}>{q}</div>
                </div>
              ))}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#040404", textAlign: "center" }}>
              {renderAccentHeadline(headline, accentWord, { color: "#1E88E5" })}
            </div>
          </>
        )}

        {variant === "M4" && (
          <>
            <div style={{ position: "relative", width: 320, height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="320" height="320" viewBox="0 0 320 320" style={{ position: "absolute" }}>
                <circle cx="160" cy="160" r="136" fill="none" stroke="#D0D0D0" strokeWidth="16" />
                <circle
                  cx="160"
                  cy="160"
                  r="136"
                  fill="none"
                  stroke="#FC6C4C"
                  strokeWidth="16"
                  strokeDasharray="855"
                  strokeDashoffset={855 * (1 - countP)}
                  strokeLinecap="round"
                  transform="rotate(-90 160 160)"
                />
              </svg>
              <div style={{ fontFamily: FONTS.sans, fontSize: 84, fontWeight: 900, color: "#040404", fontVariantNumeric: "tabular-nums" }}>
                {formatCountStat(stat || accentWord || "100", countP)}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 78, fontWeight: 900, color: "#040404", textAlign: "center" }}>
              {renderAccentHeadline(headline, accentWord, { color: "#FC6C4C" })}
            </div>
          </>
        )}

        {variant === "M5" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 42 }}>
              {(icons.length ? icons : ["graph", "thumb", "check"]).slice(0, 3).map((ic, idx) => (
                <React.Fragment key={`${ic}_${idx}`}>
                  {idx > 0 && <div style={{ width: 64, height: 4, backgroundColor: "#040404" }} />}
                  <div style={{ position: "relative", width: 136, height: 136, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.75 + 0.25 * popP})` }}>
                    <svg width="136" height="136" viewBox="0 0 136 136" style={{ position: "absolute" }}>
                      <polygon points="68,6 124,37 124,99 68,130 12,99 12,37" fill="#3CBCE4" />
                    </svg>
                    <div style={{ position: "relative", zIndex: 2 }}>
                      <FlatGlyph name={ic} color="#FFFFFF" size={54} />
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#040404", textAlign: "center", maxWidth: 1180 }}>
              {renderAccentHeadline(headline, accentWord, { color: "#1E88E5" })}
            </div>
          </>
        )}

        {variant === "M6" && (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
              {(chips.length ? chips : ["Step One", "Step Two"]).slice(0, 4).map((ch, idx) => (
                <div
                  key={`${ch}_${idx}`}
                  style={{
                    padding: "16px 36px",
                    borderRadius: 999,
                    backgroundColor: idx % 2 === 0 ? "#FC545C" : "transparent",
                    border: "4px solid #FC545C",
                    color: idx % 2 === 0 ? "#FFFFFF" : "#FC545C",
                    fontFamily: FONTS.sans,
                    fontSize: 34,
                    fontWeight: 800,
                    transform: `scale(${0.85 + 0.15 * popP})`,
                  }}
                >
                  {ch}
                </div>
              ))}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 86, fontWeight: 900, color: "#040404", textAlign: "center", maxWidth: 1180 }}>
              {renderAccentHeadline(headline, accentWord, { fontFamily: FONTS.serif, fontStyle: "italic", color: "#FC6C4C" })}
            </div>
          </>
        )}

        {variant === "M7" && (
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "18px 28px", maxWidth: 1160 }}>
            {words.map((w, idx) => {
              const wStart = Math.round((0.35 + idx * 0.18) * fps);
              const wP = easeOutBack5(interpolate(frame, [wStart, wStart + Math.round(0.25 * fps)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
              const isAcc = accentWord && w.toLowerCase().includes(accentWord.toLowerCase());
              return (
                <span
                  key={`${w}_${idx}`}
                  style={{
                    fontFamily: isAcc ? FONTS.serif : FONTS.sans,
                    fontStyle: isAcc ? "italic" : "normal",
                    fontSize: 106,
                    fontWeight: 900,
                    color: isAcc ? "#FC545C" : "#1E88E5",
                    opacity: wP,
                    transform: `translateY(${(1 - wP) * 20}px)`,
                    display: "inline-block",
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        )}

        {variant === "M8" && (
          <div style={{ position: "relative", textAlign: "center", maxWidth: 1180, transform: `translateX(${(1 - enterP) * -48}px)` }}>
            <div style={{ fontFamily: FONTS.sans, fontSize: 96, fontWeight: 900, color: "#040404", lineHeight: 1.12 }}>
              {renderAccentHeadline(headline, accentWord, {
                fontFamily: FONTS.serif,
                fontStyle: "italic",
                color: "#FC545C",
                padding: "4px 26px",
                border: "6px solid #E8892B",
                borderRadius: "52% 48% 54% 46% / 60% 42% 58% 40%",
                display: "inline-block",
              })}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 5. MONO PAPER EXPLAINER (30fps, 94 BPM)
// ═════════════════════════════════════════════════════════════════════════════
const MonoPaperScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, chips = [], stat, propKey, popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + 12, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const countP = easeOutCubic(interpolate(frame, [14, Math.max(24, holdF - 6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const whipP = easeOutCubic(interpolate(frame, [popF - 4, Math.min(popF + 10, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const m3Parts = String(propKey || "Stopwatch|Checklist").split("|");
  const words = String(headline || "").split(/\s+/).filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: "#FDFBF7", overflow: "hidden" }}>
      {/* Warm paper dashed grid + soft vignette */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(118,118,116,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(118,118,116,0.16) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(253,251,247,0) 56%, rgba(118,118,116,0.22) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1360,
          height: 760,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        {variant === "M1" && (
          <>
            <div style={{ filter: `blur(${(8 * (1 - clamp01(enterP))).toFixed(1)}px)`, transform: `scale(${0.86 + 0.14 * popP})` }}>
              <PropArt propKey={propKey || "folders"} mode="mono" size={310} uid={`mp1_${spec.id}`} />
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 88, fontWeight: 900, color: "#1E1E1E", textAlign: "center", maxWidth: 1140 }}>
              {renderAccentHeadline(headline, accentWord, { color: "#686866", textDecoration: "underline", textUnderlineOffset: "8px" })}
            </div>
          </>
        )}

        {variant === "M2" && (
          <>
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 96 }}>
              <div
                style={{
                  position: "absolute",
                  left: 110,
                  right: 110,
                  height: 4,
                  backgroundColor: "#1E1E1E",
                  transformOrigin: "left center",
                  transform: `scaleX(${popP})`,
                }}
              />
              {(chips.length ? chips : ["Step 1", "Step 2", "Step 3"]).slice(0, 3).map((ch, idx) => (
                <div key={`${ch}_${idx}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, zIndex: 2 }}>
                  <div
                    style={{
                      width: 144,
                      height: 144,
                      borderRadius: "50%",
                      background: "radial-gradient(circle at 32% 28%, #FFFFFF, #D4D1CB 65%, #8A8782)",
                      border: "3px solid #1E1E1E",
                      boxShadow: "0 14px 26px rgba(0,0,0,0.16)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONTS.sans,
                      fontSize: 44,
                      fontWeight: 900,
                      color: "#1E1E1E",
                      transform: `scale(${0.8 + 0.2 * enterP})`,
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800, color: "#1E1E1E", textAlign: "center", maxWidth: 230 }}>{ch}</div>
                </div>
              ))}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#1E1E1E", textAlign: "center", marginTop: 12 }}>
              {headline}
            </div>
          </>
        )}

        {variant === "M3" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
              <div
                style={{
                  width: 420,
                  height: 270,
                  borderRadius: 24,
                  backgroundColor: "#EFECE6",
                  border: "3px solid #1E1E1E",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  opacity: 1 - 0.45 * whipP,
                  transform: `scale(${1 - 0.08 * whipP})`,
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 20, color: "#808080" }}>BEFORE</div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 900, color: "#1E1E1E" }}>{m3Parts[0]}</div>
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 56, fontWeight: 900, color: "#1E1E1E" }}>→</div>
              <div
                style={{
                  width: 420,
                  height: 270,
                  borderRadius: 24,
                  backgroundColor: "#1E1E1E",
                  color: "#FDFBF7",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  boxShadow: "0 20px 36px rgba(0,0,0,0.22)",
                  transform: `translateX(${(1 - whipP) * 56}px) scale(${0.92 + 0.08 * whipP})`,
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 20, color: "#B5B3AE" }}>AFTER</div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 900 }}>{m3Parts[1] || "Done"}</div>
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 80, fontWeight: 900, color: "#1E1E1E", textAlign: "center" }}>
              {headline}
            </div>
          </>
        )}

        {variant === "M4" && (
          <>
            <div
              style={{
                backgroundColor: "#222222",
                borderRadius: 32,
                padding: "46px 92px",
                boxShadow: "0 22px 44px rgba(0,0,0,0.24)",
                transform: `scale(${0.86 + 0.14 * popP})`,
              }}
            >
              <div style={{ fontFamily: FONTS.sans, fontSize: 148, fontWeight: 900, color: "#FFFFFF", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                {formatCountStat(stat || accentWord || "#1", countP)}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 78, fontWeight: 900, color: "#1E1E1E", textAlign: "center", maxWidth: 1140 }}>
              {headline}
            </div>
          </>
        )}

        {variant === "M5" && (
          <>
            <div style={{ position: "relative", width: 920, height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {(chips.length ? chips : ["Card 1", "Card 2", "Card 3"]).slice(0, 4).map((ch, idx, arr) => {
                const offset = idx - (arr.length - 1) / 2;
                const cP = easeOutBack5(interpolate(frame, [6 + idx * 6, 20 + idx * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
                return (
                  <div
                    key={`${ch}_${idx}`}
                    style={{
                      position: "absolute",
                      width: 310,
                      height: 210,
                      borderRadius: 20,
                      backgroundColor: idx === arr.length - 1 ? "#1E1E1E" : "#EFECE6",
                      color: idx === arr.length - 1 ? "#FDFBF7" : "#1E1E1E",
                      border: "2.5px solid #1E1E1E",
                      boxShadow: "0 16px 30px rgba(0,0,0,0.16)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 24,
                      fontFamily: FONTS.sans,
                      fontSize: 34,
                      fontWeight: 800,
                      textAlign: "center",
                      transform: `translateX(${offset * 195 * cP}px) rotate(${offset * 7 * cP}deg)`,
                      opacity: cP,
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 80, fontWeight: 900, color: "#1E1E1E", textAlign: "center" }}>
              {headline}
            </div>
          </>
        )}

        {variant === "M6" && (
          <>
            <div style={{ opacity: 0.9, transform: `scale(${0.86 + 0.14 * enterP})` }}>
              <PropArt propKey={propKey || "fishing_hook"} mode="mono" size={230} uid={`mp6_${spec.id}`} />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px 24px", maxWidth: 1160 }}>
              {words.map((w, idx) => {
                const wP = easeOutCubic(interpolate(frame, [6 + idx * 5, 18 + idx * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
                return (
                  <span
                    key={`${w}_${idx}`}
                    style={{
                      fontFamily: FONTS.serif,
                      fontSize: 88,
                      fontWeight: 700,
                      color: "#1E1E1E",
                      filter: `blur(${(10 * (1 - wP)).toFixed(1)}px)`,
                      opacity: 0.25 + 0.75 * wP,
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 6. OFFWHITE COLLAGE (30fps, 110 BPM, single #C8202A red accent)
// ═════════════════════════════════════════════════════════════════════════════
const OffwhiteCollageScene = ({ spec, frame, fps, durFrames }) => {
  const { variant, headline, accentWord, chips = [], stat, propKey, popSec = 1.2 } = spec;
  const popF = Math.round(popSec * fps);
  const holdF = durFrames - Math.round(0.6 * fps);

  const enterP = easeOutBack5(interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const popP = easeOutBack5(interpolate(frame, [popF, Math.min(popF + 10, holdF)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const countP = easeOutCubic(interpolate(frame, [14, Math.max(24, holdF - 6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const splitParts = String(propKey || "line_graph_dip|thumbnail_tile").split("|");

  return (
    <AbsoluteFill style={{ backgroundColor: "#EEEBEF", overflow: "hidden" }}>
      {/* Dot grid + dotted rings */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(10,10,10,0.16) 1.4px, transparent 1.4px)",
          backgroundSize: "30px 30px",
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.28 }}>
        <circle cx="960" cy="540" r="340" fill="none" stroke="#0A0A0A" strokeWidth="2.5" strokeDasharray="6 10" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1360,
          height: 760,
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        {variant === "M1" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 64 }}>
            <div
              style={{
                fontFamily: FONTS.condensed,
                fontSize: 280,
                fontWeight: 900,
                lineHeight: 0.9,
                color: "#C8202A",
                transform: `scale(${0.82 + 0.18 * popP})`,
              }}
            >
              {stat || "3"}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 88, fontWeight: 900, lineHeight: 1.08, color: "#0A0A0A", maxWidth: 820 }}>
              {renderAccentHeadline(headline, accentWord, { fontFamily: FONTS.serif, fontStyle: "italic", color: "#C8202A" })}
            </div>
          </div>
        )}

        {(variant === "M2" || variant === "M6") && (
          <>
            <div style={{ transform: `scale(${0.86 + 0.14 * enterP})` }}>
              <PropArt
                propKey={propKey || "mic_wave"}
                mode="offwhite"
                size={310}
                uid={`ow_${spec.id}`}
                showRedStamp={variant === "M6" ? frame >= popF : true}
              />
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 86, fontWeight: 900, lineHeight: 1.08, color: "#0A0A0A", textAlign: "center", maxWidth: 1160 }}>
              {renderAccentHeadline(headline, accentWord, { fontFamily: FONTS.serif, fontStyle: "italic", color: "#C8202A" })}
            </div>
          </>
        )}

        {variant === "M3" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 68 }}>
              <div style={{ transform: `translateX(${(1 - enterP) * -40}px)` }}>
                <PropArt propKey={splitParts[0]} mode="offwhite" size={260} uid={`ow3a_${spec.id}`} />
              </div>
              <div style={{ fontFamily: FONTS.condensed, fontSize: 64, fontWeight: 900, color: "#C8202A" }}>VS</div>
              <div style={{ transform: `translateX(${(1 - popP) * 40}px)` }}>
                <PropArt propKey={splitParts[1] || "thumbnail_tile"} mode="offwhite" size={260} uid={`ow3b_${spec.id}`} />
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#0A0A0A", textAlign: "center", maxWidth: 1180 }}>
              {renderAccentHeadline(headline, accentWord, { fontFamily: FONTS.serif, fontStyle: "italic", color: "#C8202A" })}
            </div>
          </>
        )}

        {variant === "M4" && (
          <>
            <div
              style={{
                width: 390,
                height: 390,
                borderRadius: "50%",
                border: "4px dashed #0A0A0A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${0.78 + 0.22 * popP})`,
              }}
            >
              <div style={{ fontFamily: FONTS.condensed, fontSize: 158, fontWeight: 900, color: "#C8202A", fontVariantNumeric: "tabular-nums" }}>
                {formatCountStat(stat || accentWord || "5 MIN", countP)}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 80, fontWeight: 900, color: "#0A0A0A", textAlign: "center" }}>
              {headline}
            </div>
          </>
        )}

        {variant === "M5" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
              <div
                style={{
                  position: "relative",
                  padding: "34px 48px",
                  borderRadius: 20,
                  backgroundColor: "#FFFFFF",
                  border: "3px solid #0A0A0A",
                  fontFamily: FONTS.sans,
                  fontSize: 38,
                  fontWeight: 800,
                  color: "#666666",
                }}
              >
                {chips[0] || "Old Way"}
                <div
                  style={{
                    position: "absolute",
                    left: 16,
                    right: 16,
                    top: "50%",
                    height: 8,
                    backgroundColor: "#C8202A",
                    transformOrigin: "left center",
                    transform: `scaleX(${popP}) rotate(-4deg)`,
                  }}
                />
              </div>
              <div
                style={{
                  padding: "38px 54px",
                  borderRadius: 20,
                  backgroundColor: "#0A0A0A",
                  color: "#FFFFFF",
                  fontFamily: FONTS.sans,
                  fontSize: 40,
                  fontWeight: 900,
                  boxShadow: "0 20px 38px rgba(0,0,0,0.22)",
                  transform: `translateX(${(1 - popP) * 56}px) scale(${0.9 + 0.1 * popP})`,
                }}
              >
                {chips[1] || "New Way"}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 82, fontWeight: 900, color: "#0A0A0A", textAlign: "center" }}>
              {renderAccentHeadline(headline, accentWord, { color: "#C8202A" })}
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const RemainingBRoll = (spec) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const style = spec.style || "Editorial_Kinetic_Grid";
  const hasCounter = Boolean(spec.stat) && ["M2", "M3", "M4"].includes(spec.variant);

  return (
    <AbsoluteFill>
      <AudioLayer style={style} duration={spec.duration || 4} popSec={spec.popSec || 1.2} hasCounter={hasCounter} />
      {style === "Reel_Kinetic_Cream_Black" && (
        <ReelKineticScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
      {style === "Editorial_Kinetic_Grid" && (
        <EditorialKineticScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
      {style === "Gray_Collage" && (
        <GrayCollageScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
      {style === "Light_Flat_Kinetic" && (
        <LightFlatScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
      {style === "Mono_Paper_Explainer" && (
        <MonoPaperScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
      {style === "Offwhite_Collage" && (
        <OffwhiteCollageScene spec={spec} frame={frame} fps={fps} durFrames={durationInFrames} />
      )}
    </AbsoluteFill>
  );
};
