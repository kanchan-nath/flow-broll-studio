import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

// Locked spec curve: cubic-bezier(0.16, 1.0, 0.3, 1.0)
const heroBezier = Easing.bezier(0.16, 1.0, 0.3, 1.0);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * hero_enter: cubic-bezier(0.16, 1.0, 0.3, 1.0) with 4-6% overshoot and 300-380ms settle.
 * Peaks at (1 + overshoot) at 60% of settleSec (~216ms), settles cleanly to 1.0 by settleSec (360ms).
 */
const heroEnter = (tSec, startSec, settleSec = 0.36, overshoot = 0.05) => {
  if (tSec <= startSec) return 0;
  const local = clamp01((tSec - startSec) / settleSec);
  if (local >= 1) return 1;
  if (local <= 0.6) {
    const up = heroBezier(local / 0.6);
    return up * (1 + overshoot);
  }
  const down = heroBezier((local - 0.6) / 0.4);
  return 1 + overshoot * (1 - down);
};

// Monotonic progress strictly capped at 1.0 (no overshoot) for opacity, blur, and fill wipes
const heroProgress = (tSec, startSec, durSec = 0.32) => {
  if (tSec <= startSec) return 0;
  return heroBezier(clamp01((tSec - startSec) / durSec));
};

// Solid Iconify mdi: paths fetched via fetch_iconify.py into public/assets/
const MESSAGE_REPLY_PATH =
  "M18 8H6V6h12zm0 3H6V9h12zm0 3H6v-2h12zm4-10a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14l4 4z";
const ACCOUNT_CIRCLE_PATH =
  "M12 19.2c-2.5 0-4.71-1.28-6-3.2c.03-2 4-3.1 6-3.1s5.97 1.1 6 3.1a7.23 7.23 0 0 1-6 3.2M12 5a3 3 0 0 1 3 3a3 3 0 0 1-3 3a3 3 0 0 1-3-3a3 3 0 0 1 3-3m0-3A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10c0-5.53-4.5-10-10-10";
const CHECK_CIRCLE_PATH =
  "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z";
const EYE_CHECK_PATH =
  "m23.5 17l-5 5l-3.5-3.5l1.5-1.5l2 2l3.5-3.5zM12 9a3 3 0 0 1 3 3a3 3 0 0 1-3 3a3 3 0 0 1-3-3a3 3 0 0 1 3-3m0 8c.5 0 .97-.07 1.42-.21c-.27.71-.42 1.43-.42 2.21v.45l-1 .05c-5 0-9.27-3.11-11-7.5c1.73-4.39 6-7.5 11-7.5s9.27 3.11 11 7.5c-.25.64-.56 1.26-.92 1.85c-.9-.54-1.96-.85-3.08-.85c-.78 0-1.5.15-2.21.42c.14-.45.21-.92.21-1.42a5 5 0 0 0-5-5a5 5 0 0 0-5 5a5 5 0 0 0 5 5";
const SEND_CHECK_PATH =
  "M2 3v7l15 2l-15 2v7l21-9m-1 3.5L18.5 19l-2-2l-1.5 1.5l3.5 3.5l5-5Z";

export const Batch_Timeline_1_SilenceCut_2_12 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0.00s .. 4.00s (frames 0..100 at 25fps)

  // Flat locked 50mm frame with ~3% slow push-in (0.0s -> 3.4s), then completely static 3.4s -> 4.0s
  const pushP = clamp01(t / 3.4);
  const cameraScale = 1 + 0.03 * pushP;

  // 0.0s-0.6s SNAP-IN: faint white bloom + faint dot-grid on #030303
  const snapBloomP = heroProgress(t, 0.0, 0.48);
  const dotGridOpacity = 0.28 + 0.48 * snapBloomP;

  // 0.6s-3.4s VISUAL PROOF: Dark glass UI card (~80% wide = 1480px) blur-scales from 92%
  const cardEnterE = heroEnter(t, 0.6, 0.36, 0.05);
  const cardRevealP = heroProgress(t, 0.6, 0.28);
  const cardScale = 0.92 + 0.08 * cardEnterE;
  const cardBlur = 12 * (1 - cardRevealP);
  const cardOpacity = clamp01((t - 0.6) / 0.14);

  // Subtle background rows inside dark glass UI card (enter slightly after card lands)
  const topRowP = heroProgress(t, 0.72, 0.28);
  const bottomRowP = heroProgress(t, 0.8, 0.28);

  // Featured chat-bubble row slides in from left at 0.86s with hero_enter
  const chatRowE = heroEnter(t, 0.86, 0.36, 0.05);
  const chatRowOpacity = clamp01((t - 0.86) / 0.12);
  const chatRowX = -68 * (1 - chatRowE);

  // Status pill fills with #FF0708 at 1.40s
  const pillFillP = heroProgress(t, 1.4, 0.32);
  const pillCheckE = heroEnter(t, 1.46, 0.32, 0.06);

  // Primary pop at 1.60s (bell-shaped impulse that settles cleanly by ~1.96s)
  const popUp = heroProgress(t, 1.6, 0.12);
  const popDown = heroProgress(t, 1.72, 0.24);
  const popImpulse = t < 1.6 ? 0 : t <= 1.72 ? popUp : 1 - popDown;

  // Gloss sheen sweep across glass card at 1.60s..2.12s
  const sheenP = clamp01((t - 1.6) / 0.52);
  const sheenX = -320 + 1960 * Easing.bezier(0.22, 1, 0.36, 1)(sheenP);
  const sheenOpacity =
    t >= 1.6 && t <= 2.12
      ? interpolate(t, [1.6, 1.75, 2.12], [0, 0.22, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Expanding #FF0708 bloom ring from status pill on 1.60s primary pop
  const ringP = clamp01((t - 1.6) / 0.42);
  const ringOpacity =
    t >= 1.6 && t <= 2.02
      ? interpolate(t, [1.6, 1.68, 2.02], [0, 0.65, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const ringScale = 1 + 0.34 * heroBezier(ringP);

  // Tracking pipeline footer dots (settle by 2.40s, well before 3.40s static hold)
  const trackLineP = heroProgress(t, 1.05, 0.65);

  // Locked typography: "Reply Status Tracked" at (50%, 18%)
  // 'Reply' @ 0.72s, 'Status' @ 0.92s, 'Tracked' @ 1.36s (after low riser)
  const wordReplyE = heroEnter(t, 0.72, 0.34, 0.045);
  const wordReplyOpacity = clamp01((t - 0.72) / 0.14);
  const wordReplyBlur = 8 * (1 - clamp01((t - 0.72) / 0.24));

  const wordStatusE = heroEnter(t, 0.92, 0.34, 0.045);
  const wordStatusOpacity = clamp01((t - 0.92) / 0.14);
  const wordStatusBlur = 8 * (1 - clamp01((t - 0.92) / 0.24));

  const wordTrackedE = heroEnter(t, 1.36, 0.36, 0.055);
  const wordTrackedOpacity = clamp01((t - 1.36) / 0.14);
  const wordTrackedBlur = 10 * (1 - clamp01((t - 1.36) / 0.24));

  // Primary pop scales the status pill + tracked keyword slightly at 1.60s and settles cleanly
  const pillPopScale = 1 + 0.055 * popImpulse;
  const trackedPopScale = 1 + 0.045 * popImpulse;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#030303",
        overflow: "hidden",
        fontFamily: interFamily,
      }}
    >
      {/* SOUND DESIGN: Light instrumental pulse (~120 BPM) + timed SFX (no voice) */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 6, 84, 100], [0, 0.32, 0.32, 0.08], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Tactile thump on prop landing (0.60s card & 0.86s chat-bubble row) */}
      <Sequence from={15} durationInFrames={6}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.58} />
      </Sequence>
      <Sequence from={21} durationInFrames={6}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.44} />
      </Sequence>

      {/* Soft whoosh per word reveal */}
      <Sequence from={18} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={23} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.34} />
      </Sequence>

      {/* Low riser into the keyword 'Tracked' (1.00s -> 1.40s) */}
      <Sequence from={25} durationInFrames={16}>
        <Audio
          src={staticFile("audio/airy_whoosh.wav")}
          playbackRate={0.62}
          volume={(f) =>
            interpolate(f, [0, 10, 15], [0.06, 0.42, 0.16], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      {/* Keyword 'Tracked' reveal whoosh + 1.40s status pill fill + 1.60s primary pop */}
      <Sequence from={34} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={35} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.52} />
      </Sequence>
      <Sequence from={40} durationInFrames={5}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.68} />
      </Sequence>
      <Sequence from={40} durationInFrames={4}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.54} />
      </Sequence>

      {/* 50mm Camera Container: ~3% slow push-in 0.0s..3.4s, static hold 3.4s..4.0s */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale.toFixed(5)})`,
          transformOrigin: "50% 50%",
        }}
      >
        {/* Faint dot-grid across #030303 */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            opacity: dotGridOpacity,
            pointerEvents: "none",
          }}
        >
          <defs>
            <pattern
              id="darkDotGrid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="16" cy="16" r="1.4" fill="rgba(255, 255, 255, 0.14)" />
            </pattern>
            <radialGradient id="dotMaskGrad" cx="50%" cy="52%" r="54%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="68%" stopColor="white" stopOpacity="0.65" />
              <stop offset="100%" stopColor="white" stopOpacity="0.08" />
            </radialGradient>
            <mask id="dotGridMask">
              <rect width="1920" height="1080" fill="url(#dotMaskGrad)" />
            </mask>
          </defs>
          <rect
            width="1920"
            height="1080"
            fill="url(#darkDotGrid)"
            mask="url(#dotGridMask)"
          />
        </svg>

        {/* 0.0s-0.6s SNAP-IN: Faint white ambient bloom on #030303 */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 56% 48% at 50% 52%, rgba(255, 255, 255, ${(
              0.095 * snapBloomP
            ).toFixed(4)}) 0%, rgba(255, 255, 255, ${(0.03 * snapBloomP).toFixed(
              4
            )}) 44%, rgba(3, 3, 3, 0) 76%)`,
            pointerEvents: "none",
          }}
        />

        {/* Subtle #FF0708 back-bloom behind card right side when pill fills at 1.40s */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 36% 28% at 68% 58%, rgba(255, 7, 8, ${(
              0.18 * pillFillP +
              0.08 * popImpulse
            ).toFixed(4)}) 0%, rgba(255, 7, 8, 0) 72%)`,
            pointerEvents: "none",
          }}
        />

        {/* LOCKED TYPOGRAPHY & COLOR: "Reply Status Tracked" at (50%, 18%), tracking -0.03em */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "18%",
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
              fontFamily: interFamily,
              fontWeight: 600,
              fontSize: 82,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              opacity: wordReplyOpacity,
              transform: `translateY(${((1 - wordReplyE) * 20).toFixed(2)}px)`,
              filter:
                wordReplyBlur <= 0.1
                  ? "none"
                  : `blur(${wordReplyBlur.toFixed(2)}px)`,
              textShadow: "0 0 22px rgba(255, 255, 255, 0.24)",
              display: "inline-block",
            }}
          >
            Reply
          </span>

          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 600,
              fontSize: 82,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              opacity: wordStatusOpacity,
              transform: `translateY(${((1 - wordStatusE) * 20).toFixed(2)}px)`,
              filter:
                wordStatusBlur <= 0.1
                  ? "none"
                  : `blur(${wordStatusBlur.toFixed(2)}px)`,
              textShadow: "0 0 22px rgba(255, 255, 255, 0.24)",
              display: "inline-block",
            }}
          >
            Status
          </span>

          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 800,
              fontSize: 82,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#FF0708",
              opacity: wordTrackedOpacity,
              transform: `translateY(${((1 - wordTrackedE) * 22).toFixed(
                2
              )}px) scale(${trackedPopScale.toFixed(4)})`,
              filter:
                wordTrackedBlur <= 0.1
                  ? "none"
                  : `blur(${wordTrackedBlur.toFixed(2)}px)`,
              textShadow: `0 0 ${(24 + 6 * popImpulse).toFixed(
                1
              )}px rgba(255, 7, 8, ${(0.55 + 0.25 * popImpulse).toFixed(
                2
              )}), 0 0 12px rgba(255, 7, 8, 0.35)`,
              display: "inline-block",
            }}
          >
            Tracked
          </span>
        </div>

        {/* 0.6s-3.4s VISUAL PROOF: Dark glass UI card (~80% wide = 1480px) inside safe bounds x 8%-92%, y 8%-92% */}
        {t >= 0.6 && (
          <div
            style={{
              position: "absolute",
              left: 220,
              top: 336,
              width: 1480,
              height: 544,
              borderRadius: 30,
              background:
                "linear-gradient(155deg, rgba(24, 26, 33, 0.90) 0%, rgba(12, 13, 17, 0.92) 60%, rgba(8, 9, 12, 0.95) 100%)",
              border: "1.5px solid rgba(255, 255, 255, 0.16)",
              boxShadow: `0 0 28px rgba(255, 255, 255, ${(
                0.08 +
                0.04 * cardRevealP
              ).toFixed(3)}), 0 0 ${(26 * pillFillP).toFixed(
                1
              )}px rgba(255, 7, 8, ${(0.16 * pillFillP).toFixed(
                3
              )}), 0 32px 80px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.20)`,
              transform: `scale(${cardScale.toFixed(5)})`,
              transformOrigin: "50% 50%",
              opacity: cardOpacity,
              filter: cardBlur <= 0.1 ? "none" : `blur(${cardBlur.toFixed(2)}px)`,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "28px 40px 30px 40px",
              boxSizing: "border-box",
            }}
          >
            {/* Glossy diagonal glass sheen at 1.6s primary pop */}
            {sheenOpacity > 0.005 && (
              <div
                style={{
                  position: "absolute",
                  top: -120,
                  left: sheenX,
                  width: 240,
                  height: 820,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)",
                  transform: "rotate(20deg)",
                  opacity: sheenOpacity,
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Top card chrome bar (no text, pure geometric & icon cues) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: 18,
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: "#FF0708",
                    boxShadow: "0 0 12px rgba(255, 7, 8, 0.55)",
                  }}
                />
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255, 255, 255, 0.22)",
                  }}
                />
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255, 255, 255, 0.14)",
                  }}
                />
                <div
                  style={{
                    width: 180,
                    height: 12,
                    borderRadius: 6,
                    marginLeft: 18,
                    backgroundColor: "rgba(255, 255, 255, 0.12)",
                  }}
                />
              </div>

              {/* Right solid mdi:eye-check tracking badge */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "8px 16px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24">
                  <path
                    fill={pillFillP > 0.5 ? "#FF0708" : "#FFFFFF"}
                    d={EYE_CHECK_PATH}
                  />
                </svg>
                <div
                  style={{
                    width: 72,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor:
                      pillFillP > 0.5
                        ? "rgba(255, 7, 8, 0.72)"
                        : "rgba(255, 255, 255, 0.28)",
                  }}
                />
              </div>
            </div>

            {/* Middle stack: muted top row, featured chat-bubble row, muted bottom row */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
                marginTop: 14,
                marginBottom: 14,
              }}
            >
              {/* Muted background row 1 */}
              <div
                style={{
                  height: 82,
                  borderRadius: 20,
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.07)",
                  padding: "0 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: 0.42 * topRowP,
                  transform: `translateY(${((1 - topRowP) * 14).toFixed(2)}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <svg width="44" height="44" viewBox="0 0 24 24">
                    <path
                      fill="rgba(255, 255, 255, 0.36)"
                      d={ACCOUNT_CIRCLE_PATH}
                    />
                  </svg>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 280,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: "rgba(255, 255, 255, 0.24)",
                      }}
                    />
                    <div
                      style={{
                        width: 190,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: "rgba(255, 255, 255, 0.14)",
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    width: 164,
                    height: 38,
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.07)",
                    border: "1px solid rgba(255, 255, 255, 0.10)",
                  }}
                />
              </div>

              {/* FEATURED ACTIVE CHAT-BUBBLE ROW (slides in at 0.86s, pill fills #FF0708 at 1.40s, primary pop at 1.60s) */}
              <div
                style={{
                  height: 152,
                  borderRadius: 24,
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.035) 100%)",
                  border: `1.5px solid rgba(255, ${Math.round(
                    255 - 190 * pillFillP
                  )}, ${Math.round(255 - 190 * pillFillP)}, ${(
                    0.22 +
                    0.35 * pillFillP
                  ).toFixed(2)})`,
                  boxShadow: `0 0 24px rgba(255, 255, 255, ${(
                    0.06 * chatRowOpacity
                  ).toFixed(3)}), 0 0 ${(26 * pillFillP).toFixed(
                    1
                  )}px rgba(255, 7, 8, ${(0.22 * pillFillP).toFixed(3)})`,
                  padding: "0 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: chatRowOpacity,
                  transform: `translateX(${chatRowX.toFixed(2)}px)`,
                }}
              >
                {/* Left cluster: Avatar + Chat-bubble container */}
                <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                  {/* Chunky solid avatar + white bloom */}
                  <div
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: "50%",
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                      border: "1.5px solid rgba(255, 255, 255, 0.24)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 0 22px rgba(255, 255, 255, 0.16)",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="56" height="56" viewBox="0 0 24 24">
                      <path fill="#FFFFFF" d={ACCOUNT_CIRCLE_PATH} />
                    </svg>
                  </div>

                  {/* Chat bubble prop with solid mdi:message-reply-text icon & abstract reply bars (zero text) */}
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      gap: 24,
                      padding: "20px 30px",
                      borderRadius: "24px 24px 24px 8px",
                      background:
                        "linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.05) 100%)",
                      border: "1.5px solid rgba(255, 255, 255, 0.22)",
                      boxShadow: "0 0 24px rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <svg
                      width="52"
                      height="52"
                      viewBox="0 0 24 24"
                      style={{
                        filter: "drop-shadow(0 0 14px rgba(255,255,255,0.35))",
                        flexShrink: 0,
                      }}
                    >
                      <path fill="#FFFFFF" d={MESSAGE_REPLY_PATH} />
                    </svg>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 420,
                          height: 16,
                          borderRadius: 8,
                          backgroundColor: "rgba(255, 255, 255, 0.88)",
                        }}
                      />
                      <div
                        style={{
                          width: 290,
                          height: 14,
                          borderRadius: 7,
                          backgroundColor: "rgba(255, 255, 255, 0.44)",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Right: STATUS PILL that fills with #FF0708 at 1.40s + primary pop at 1.60s */}
                <div
                  style={{
                    position: "relative",
                    width: 268,
                    height: 74,
                    transform: `scale(${pillPopScale.toFixed(4)})`,
                    transformOrigin: "50% 50%",
                    flexShrink: 0,
                  }}
                >
                  {/* Expanding bloom ring at 1.60s primary pop */}
                  {ringOpacity > 0.005 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: -4,
                        borderRadius: 999,
                        border: "2.5px solid #FF0708",
                        boxShadow: "0 0 26px rgba(255, 7, 8, 0.75)",
                        opacity: ringOpacity,
                        transform: `scale(${ringScale.toFixed(4)})`,
                        pointerEvents: "none",
                      }}
                    />
                  )}

                  {/* Status Pill Container */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.07)",
                      border: `2px solid rgba(255, ${Math.round(
                        255 - 200 * pillFillP
                      )}, ${Math.round(255 - 200 * pillFillP)}, ${(
                        0.24 +
                        0.72 * pillFillP
                      ).toFixed(2)})`,
                      boxShadow: `0 0 ${(28 * pillFillP + 8 * popImpulse).toFixed(
                        1
                      )}px rgba(255, 7, 8, ${(
                        0.68 * pillFillP +
                        0.22 * popImpulse
                      ).toFixed(2)})`,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 24px",
                      boxSizing: "border-box",
                    }}
                  >
                    {/* #FF0708 animated left-to-right liquid fill starting at 1.40s */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        bottom: 0,
                        width: `${(pillFillP * 100).toFixed(2)}%`,
                        background:
                          "linear-gradient(90deg, #D90405 0%, #FF0708 55%, #FF2A2B 100%)",
                        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35)",
                      }}
                    />

                    {/* Pill internal glyph & status bar (zero extra words) */}
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 16,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          backgroundColor:
                            pillFillP > 0.3
                              ? "rgba(255, 255, 255, 0.22)"
                              : "rgba(255, 255, 255, 0.10)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: `scale(${(
                            0.72 +
                            0.28 * Math.max(0.2, pillCheckE)
                          ).toFixed(4)})`,
                        }}
                      >
                        <svg width="28" height="28" viewBox="0 0 24 24">
                          <path
                            fill={
                              pillFillP > 0.3
                                ? "#FFFFFF"
                                : "rgba(255, 255, 255, 0.45)"
                            }
                            d={CHECK_CIRCLE_PATH}
                          />
                        </svg>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: "100%",
                            height: 12,
                            borderRadius: 6,
                            backgroundColor:
                              pillFillP > 0.4
                                ? "#FFFFFF"
                                : "rgba(255, 255, 255, 0.32)",
                          }}
                        />
                        <div
                          style={{
                            width: "62%",
                            height: 8,
                            borderRadius: 4,
                            backgroundColor:
                              pillFillP > 0.4
                                ? "rgba(255, 255, 255, 0.78)"
                                : "rgba(255, 255, 255, 0.18)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Muted background row 3 */}
              <div
                style={{
                  height: 82,
                  borderRadius: 20,
                  backgroundColor: "rgba(255, 255, 255, 0.025)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  padding: "0 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: 0.34 * bottomRowP,
                  transform: `translateY(${((1 - bottomRowP) * 14).toFixed(2)}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <svg width="42" height="42" viewBox="0 0 24 24">
                    <path
                      fill="rgba(255, 255, 255, 0.34)"
                      d={SEND_CHECK_PATH}
                    />
                  </svg>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 240,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: "rgba(255, 255, 255, 0.22)",
                      }}
                    />
                    <div
                      style={{
                        width: 150,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: "rgba(255, 255, 255, 0.12)",
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    width: 164,
                    height: 38,
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.09)",
                  }}
                />
              </div>
            </div>

            {/* Bottom tracking signal bar (settles cleanly before 3.4s hold) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                paddingTop: 12,
                borderTop: "1px solid rgba(255, 255, 255, 0.07)",
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255, 255, 255, 0.45)",
                }}
              />
              <div
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(trackLineP * 100).toFixed(2)}%`,
                    height: "100%",
                    borderRadius: 3,
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0.45) 0%, #FF0708 100%)",
                    boxShadow:
                      pillFillP > 0.2
                        ? "0 0 18px rgba(255, 7, 8, 0.65)"
                        : "none",
                  }}
                />
              </div>
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  backgroundColor:
                    pillFillP > 0.4 ? "#FF0708" : "rgba(255, 255, 255, 0.25)",
                  boxShadow:
                    pillFillP > 0.4
                      ? "0 0 22px rgba(255, 7, 8, 0.85)"
                      : "none",
                }}
              />
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
