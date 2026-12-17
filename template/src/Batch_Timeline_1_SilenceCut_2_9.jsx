import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

// Exact cubic-bezier(0.16, 1.0, 0.3, 1.0) evaluator
const cubicBezier = (x1, y1, x2, y2, t) => {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped === 0 || clamped === 1) return clamped;
  let u = clamped;
  for (let i = 0; i < 8; i++) {
    const inv = 1 - u;
    const x =
      3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u - clamped;
    const dx =
      3 * inv * inv * x1 +
      6 * inv * u * (x2 - x1) +
      3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    u = Math.max(0, Math.min(1, u - x / dx));
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
};

// hero_enter: cubic-bezier(0.16, 1.0, 0.3, 1.0) with ~5% overshoot settling cleanly at t=1
const heroEnter = (t) => {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped <= 0) return 0;
  if (clamped >= 1) return 1;
  const base = cubicBezier(0.16, 1.0, 0.3, 1.0, clamped);
  const overshootPhase = Math.max(0, (clamped - 0.22) / 0.78);
  const overshoot = 0.056 * Math.sin(Math.PI * overshootPhase);
  return base + overshoot;
};

const easeOutCubic = (t) =>
  1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

// Solid Iconify mdi:lock-open path fetched via fetch_iconify.py -> public/assets/lock-open.svg
const MDI_LOCK_OPEN_PATH =
  "M18 8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h9V6a3 3 0 0 0-3-3a3 3 0 0 0-3 3H7a5 5 0 0 1 5-5a5 5 0 0 1 5 5v2zm-6 9a2 2 0 0 0 2-2a2 2 0 0 0-2-2a2 2 0 0 0-2 2a2 2 0 0 0 2 2";

// Solid Iconify mdi:alert path fetched via fetch_iconify.py -> public/assets/alert.svg
const MDI_ALERT_PATH = "M13 14h-2V9h2m0 9h-2v-2h2M1 21h22L12 2z";

/**
 * 3D Tactile Open-Shackle Padlock Emoji built from solid Iconify mdi:lock-open geometry
 * with extruded depth, metallic brushed-steel shackle, top-left soft key light, and crisp specular edge.
 */
const OpenPadlockEmoji3D = () => (
  <svg
    width={248}
    height={248}
    viewBox="0 0 24 24"
    style={{
      overflow: "visible",
      filter: "drop-shadow(0px 14px 20px rgba(0, 0, 0, 0.36))",
    }}
  >
    <defs>
      {/* 3D brushed-steel shackle gradient (top-left key light) */}
      <linearGradient id="shackleMetal" x1="15%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="32%" stopColor="#E4E7EC" />
        <stop offset="68%" stopColor="#A6B0BD" />
        <stop offset="100%" stopColor="#6D7785" />
      </linearGradient>
      {/* 3D warm gold/amber padlock body gradient (top-left key light) */}
      <linearGradient id="lockBodyGold" x1="10%" y1="8%" x2="90%" y2="94%">
        <stop offset="0%" stopColor="#FFE47A" />
        <stop offset="35%" stopColor="#FBBF24" />
        <stop offset="76%" stopColor="#EA8C15" />
        <stop offset="100%" stopColor="#B85D0B" />
      </linearGradient>
      {/* Extruded 3D bevel base */}
      <linearGradient id="lockExtrude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9E4B06" />
        <stop offset="100%" stopColor="#6E3002" />
      </linearGradient>
      {/* Top-left specular highlight rim */}
      <linearGradient id="lockSpecularRim" x1="0%" y1="0%" x2="80%" y2="80%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
        <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </linearGradient>
    </defs>

    {/* 3D Extruded depth shadow silhouette behind mdi:lock-open */}
    <g transform="translate(0.55, 0.75)">
      <path d={MDI_LOCK_OPEN_PATH} fill="url(#lockExtrude)" />
    </g>

    {/* Metallic Open Shackle (solid steel fill over shackle region) */}
    <path
      d="M15 8V6a3 3 0 0 0-3-3a3 3 0 0 0-3 3H7a5 5 0 0 1 5-5a5 5 0 0 1 5 5v2z"
      fill="url(#shackleMetal)"
      stroke="rgba(255,255,255,0.75)"
      strokeWidth="0.18"
    />

    {/* Main 3D Padlock Body from mdi:lock-open silhouette */}
    <rect
      x="4"
      y="8"
      width="16"
      height="14"
      rx="2.3"
      fill="url(#lockBodyGold)"
      stroke="url(#lockSpecularRim)"
      strokeWidth="0.34"
    />

    {/* Top-left glossy specular pill on lock body */}
    <rect
      x="5.1"
      y="9.1"
      width="8.8"
      height="1.6"
      rx="0.8"
      fill="rgba(255, 255, 255, 0.45)"
    />

    {/* Recessed keyhole slot + crimson danger core */}
    <circle cx="12" cy="14.2" r="2.1" fill="#2A1806" />
    <path
      d="M11.15 15.1 L12.85 15.1 L13.25 18.6 L10.75 18.6 Z"
      fill="#2A1806"
    />
    <circle cx="12" cy="14.2" r="1.2" fill="#E73C3A" />
  </svg>
);

/**
 * 3D Glossy Warning-Sign Emoji built from solid Iconify mdi:alert geometry,
 * positioned as a cropped corner badge inside the 3D prop card.
 */
const CornerWarningEmoji3D = () => (
  <svg
    width={176}
    height={176}
    viewBox="0 0 24 24"
    style={{
      overflow: "visible",
      filter: "drop-shadow(0px 10px 18px rgba(0, 0, 0, 0.4))",
    }}
  >
    <defs>
      <linearGradient id="warnBodyGrad" x1="18%" y1="6%" x2="88%" y2="94%">
        <stop offset="0%" stopColor="#FFE169" />
        <stop offset="45%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D94826" />
      </linearGradient>
      <linearGradient id="warnEdgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#7C2D12" stopOpacity="0.45" />
      </linearGradient>
    </defs>

    {/* Extruded 3D thickness layer */}
    <path
      d="M1 21h22L12 2z"
      transform="translate(0.55, 0.85)"
      fill="#8A2413"
      stroke="#8A2413"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />

    {/* Main rounded 3D warning triangle */}
    <path
      d="M1 21h22L12 2z"
      fill="url(#warnBodyGrad)"
      stroke="url(#warnEdgeGrad)"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />

    {/* Crisp inner exclamation mark directly from mdi:alert geometry */}
    <path
      d="M13 14h-2V9h2m0 9h-2v-2h2"
      fill="#1A1512"
      stroke="#1A1512"
      strokeWidth="0.35"
      strokeLinejoin="round"
    />

    {/* Subtle top-left specular sheen */}
    <path
      d={MDI_ALERT_PATH}
      fill="none"
      stroke="rgba(255,255,255,0.12)"
      strokeWidth="0.2"
    />
  </svg>
);

export const Batch_Timeline_1_SilenceCut_2_9 = () => {
  const frame = useCurrentFrame();

  // ~3% slow push-in over 0.0s-2.4s (frames 0..60), locked static 1.03 during 2.4s-3.0s hold (frames 60..75)
  const cameraScale = interpolate(frame, [0, 60], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0.0s-0.6s (frames 0..15) SNAP-IN: #D7D5CF diagonal arc band sweeps in cleanly
  const arcT = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arcSlide = interpolate(heroEnter(arcT), [0, 1], [-120, 0]);
  const arcOpacity = interpolate(frame, [0, 6], [0, 0.74], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0.6s (frame 15) VISUAL PROOF: 3D Padlock Card (~30% wide) lands at (50%, 48%), 360ms = 9 frames settle
  const cardT = interpolate(frame, [15, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardScale = interpolate(heroEnter(cardT), [0, 1], [0.8, 1]);
  const cardOpacity = interpolate(frame, [15, 19], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardBlur = 6 * (1 - easeOutCubic(cardT));

  // Primary pop at 1.2s (frame 30, 320ms = 8 frames settle, ~5% overshoot pulse)
  const popT = interpolate(frame, [30, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardPop =
    frame >= 30 && frame <= 38 ? 1 + 0.055 * Math.sin(popT * Math.PI) : 1;

  // Cropped corner warning-sign emoji snaps in on primary pop at 1.2s (frames 30..39)
  const warnT = interpolate(frame, [30, 39], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const warnScale = interpolate(heroEnter(warnT), [0, 1], [0.45, 1]);
  const warnOpacity = interpolate(frame, [30, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle specular card sheen sweep (frames 42..56, fully settled well before 2.4s hold at frame 60)
  const sheenX = interpolate(frame, [42, 56], [-260, 740], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sheenOpacity =
    frame >= 42 && frame <= 56
      ? interpolate(frame, [42, 49, 56], [0, 0.35, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Word-by-word reveal helper (360ms = 9 frames settle, hero_enter + 8px blur -> sharp)
  const wordMotion = (startFrame, extraRotateDeg = 0) => {
    const t = interpolate(frame, [startFrame, startFrame + 9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const s = heroEnter(t);
    const opacity = interpolate(frame, [startFrame, startFrame + 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const blur = 8 * (1 - easeOutCubic(t));
    const y = 16 * (1 - s);
    return {
      display: "inline-block",
      opacity,
      filter: `blur(${blur.toFixed(2)}px)`,
      transform: `translateY(${y.toFixed(2)}px) rotate(${extraRotateDeg}deg)`,
    };
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FDF6EF",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: Openverse CC0 light instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 3, 62, 75], [0, 0.36, 0.36, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {/* Tactile thump on prop landing (0.6s -> 0.72s) */}
      <Sequence from={18} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.8} />
      </Sequence>
      {/* Primary pop at 1.2s (frame 30): tactile thump + soft pop */}
      <Sequence from={30} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={30} durationInFrames={6}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.78} />
      </Sequence>
      {/* Soft whoosh per word reveal */}
      <Sequence from={15} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={20} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={33} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={38} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.38} />
      </Sequence>

      {/* Camera push-in wrapper (~3% slow push-in 0.0s-2.4s, static 2.4s-3.0s) */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale.toFixed(5)})`,
          transformOrigin: "center center",
        }}
      >
        {/* Top-left soft key light studio illumination */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 85% 80% at 18% 16%, rgba(255,255,255,0.58) 0%, rgba(253,246,239,0) 64%)",
            pointerEvents: "none",
          }}
        />

        {/* Faint dot-grid (#D7D5CF) */}
        <AbsoluteFill
          style={{
            backgroundImage:
              "radial-gradient(#D7D5CF 1.5px, transparent 1.5px)",
            backgroundSize: "30px 30px",
            opacity: 0.9,
            pointerEvents: "none",
          }}
        />

        {/* #D7D5CF Diagonal Arc Band (SNAP-IN 0.0s-0.6s) */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            transform: `translate(${arcSlide.toFixed(2)}px, ${(-arcSlide * 0.35).toFixed(2)}px)`,
          }}
        >
          <path
            d="M -160 850 Q 860 530 2080 -100 L 2080 140 Q 920 750 -160 1070 Z"
            fill="#D7D5CF"
            opacity={arcOpacity}
          />
        </svg>

        {/* Top Line: "No HTTPS." ('HTTPS.' #E73C3A weight 800, main keyword tilts -4 degrees) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 132,
            transform: "translateX(-50%)",
            fontFamily: interFamily,
            fontSize: 118,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.0,
            whiteSpace: "nowrap",
            textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
          }}
        >
          <span
            style={{
              ...wordMotion(15, 0),
              color: "#111111",
              fontWeight: 700,
              marginRight: "0.24em",
            }}
          >
            No
          </span>
          <span
            style={{
              ...wordMotion(20, -4),
              color: "#E73C3A",
              fontWeight: 800,
              transformOrigin: "center center",
            }}
          >
            HTTPS.
          </span>
        </div>

        {/* Center Hero 3D Padlock Prop Card (~30% wide = 560px) at (50%, 48%) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            transform: `translate(-50%, -50%) scale(${(cardScale * cardPop).toFixed(5)})`,
            opacity: cardOpacity,
            filter: `blur(${cardBlur.toFixed(2)}px)`,
            width: 560,
            height: 340,
            borderRadius: 42,
            overflow: "hidden",
            background:
              "linear-gradient(145deg, #2B2826 0%, #1C1A19 56%, #121110 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.42)",
            boxShadow:
              "0 16px 32px rgba(0, 0, 0, 0.25), inset 0 2px 5px rgba(255, 255, 255, 0.38)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Top-left studio key light inside card */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 80% 75% at 22% 18%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 65%)",
              pointerEvents: "none",
            }}
          />

          {/* Subtle glossy specular sheen sweep */}
          {sheenOpacity > 0 && (
            <div
              style={{
                position: "absolute",
                top: -60,
                left: sheenX,
                width: 140,
                height: 480,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)",
                transform: "rotate(22deg)",
                opacity: sheenOpacity,
                pointerEvents: "none",
              }}
            />
          )}

          {/* 3D Open-Shackle Padlock Emoji centered */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <OpenPadlockEmoji3D />
          </div>

          {/* Cropped Corner Warning-Sign Emoji (pops in at 1.2s, cropped cleanly by card corner) */}
          <div
            style={{
              position: "absolute",
              top: -26,
              right: -24,
              zIndex: 3,
              opacity: warnOpacity,
              transform: `rotate(12deg) scale(${warnScale.toFixed(4)})`,
              transformOrigin: "center center",
              pointerEvents: "none",
            }}
          >
            <CornerWarningEmoji3D />
          </div>
        </div>

        {/* Bottom Line: "No Trust." ('Trust.' #E73C3A weight 800) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 768,
            transform: "translateX(-50%)",
            fontFamily: interFamily,
            fontSize: 118,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.0,
            whiteSpace: "nowrap",
            textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
          }}
        >
          <span
            style={{
              ...wordMotion(33, 0),
              color: "#111111",
              fontWeight: 700,
              marginRight: "0.24em",
            }}
          >
            No
          </span>
          <span
            style={{
              ...wordMotion(38, 0),
              color: "#E73C3A",
              fontWeight: 800,
            }}
          >
            Trust.
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
