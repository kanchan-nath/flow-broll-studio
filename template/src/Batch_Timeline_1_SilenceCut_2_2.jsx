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
  weights: ["600", "800"],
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
  const overshoot = 0.068 * Math.sin(Math.PI * overshootPhase);
  return base + overshoot;
};

const easeOutCubic = (t) =>
  1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

// Solid mdi:cog path fetched via fetch_iconify.py -> public/assets/cog.svg
const MDI_COG_PATH =
  "M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1s.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64z";

// Solid mdi:rocket path fetched via fetch_iconify.py -> public/assets/rocket.svg
const MDI_ROCKET_PATH =
  "m20 22l-3.86-1.55c.7-1.53 1.2-3.11 1.51-4.72zM7.86 20.45L4 22l2.35-6.27c.31 1.61.81 3.19 1.51 4.72M12 2s5 2 5 10c0 3.1-.75 5.75-1.67 7.83A2 2 0 0 1 13.5 21h-3a2 2 0 0 1-1.83-1.17C7.76 17.75 7 15.1 7 12c0-8 5-10 5-10m0 10c1.1 0 2-.9 2-2s-.9-2-2-2s-2 .9-2 2s.9 2 2 2";

const GearGlyph = () => (
  <svg
    width={88}
    height={88}
    viewBox="0 0 24 24"
    style={{
      filter: "drop-shadow(0px 6px 10px rgba(0, 0, 0, 0.24))",
      flexShrink: 0,
    }}
  >
    <defs>
      <linearGradient id="gearKey" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#FDF6EF" />
        <stop offset="100%" stopColor="#DDD2C6" />
      </linearGradient>
    </defs>
    <path
      d={MDI_COG_PATH}
      fill="url(#gearKey)"
      stroke="rgba(255, 255, 255, 0.72)"
      strokeWidth="0.35"
    />
  </svg>
);

const RocketGlyph = () => (
  <svg
    width={88}
    height={88}
    viewBox="0 0 24 24"
    style={{
      filter: "drop-shadow(0px 6px 10px rgba(0, 0, 0, 0.24))",
      flexShrink: 0,
    }}
  >
    <defs>
      <linearGradient id="rocketKey" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#FDF6EF" />
        <stop offset="100%" stopColor="#DDD2C6" />
      </linearGradient>
    </defs>
    <path
      d={MDI_ROCKET_PATH}
      fill="url(#rocketKey)"
      stroke="rgba(255, 255, 255, 0.72)"
      strokeWidth="0.35"
    />
  </svg>
);

const RedCross = ({ progress }) => {
  const strokeLen = 58;
  const p1 = interpolate(progress, [0, 0.52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2 = interpolate(progress, [0.44, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dash1 = strokeLen * (1 - easeOutCubic(p1));
  const dash2 = strokeLen * (1 - easeOutCubic(p2));

  return (
    <svg
      width={72}
      height={72}
      viewBox="0 0 72 72"
      fill="none"
      style={{
        filter: "drop-shadow(0px 4px 8px rgba(231, 60, 58, 0.28))",
        flexShrink: 0,
      }}
    >
      <line
        x1="15"
        y1="15"
        x2="57"
        y2="57"
        stroke="#E73C3A"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeDasharray={strokeLen}
        strokeDashoffset={dash1}
        opacity={p1 > 0 ? 1 : 0}
      />
      <line
        x1="57"
        y1="15"
        x2="15"
        y2="57"
        stroke="#E73C3A"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeDasharray={strokeLen}
        strokeDashoffset={dash2}
        opacity={p2 > 0 ? 1 : 0}
      />
    </svg>
  );
};

export const Batch_Timeline_1_SilenceCut_2_2 = () => {
  const frame = useCurrentFrame();

  // ~3% slow push-in over 0.0s-2.4s (frames 0..60), locked static 1.03 during 2.4s-3.0s hold (frames 60..75)
  const cameraScale = interpolate(frame, [0, 60], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0.0s-0.6s (frames 0..15) SNAP-IN: #8E8E8E pinned list card enters (360ms = 9 frames settle)
  const cardEnterT = interpolate(frame, [0, 9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardScale = interpolate(heroEnter(cardEnterT), [0, 1], [0.84, 1]);
  const cardOpacity = interpolate(frame, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardBlur = 6 * (1 - easeOutCubic(cardEnterT));

  // Red pushpin drops onto top-center of card (frames 2..11, 360ms settle)
  const pinEnterT = interpolate(frame, [2, 11], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pinY = interpolate(heroEnter(pinEnterT), [0, 1], [-58, 0]);
  const pinOpacity = interpolate(frame, [2, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Row 1 (0.6s = frame 15, 320ms = 8 frames settle)
  const row1T = interpolate(frame, [15, 23], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const row1Slide = interpolate(heroEnter(row1T), [0, 1], [22, 0]);
  const row1Opacity = interpolate(frame, [15, 19], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cross1Progress = interpolate(frame, [18, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Row 2 (550ms stagger -> 1.15s = frame 29, 320ms = 8 frames settle)
  const row2T = interpolate(frame, [29, 37], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const row2Slide = interpolate(heroEnter(row2T), [0, 1], [22, 0]);
  const row2Opacity = interpolate(frame, [29, 33], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cross2Progress = interpolate(frame, [32, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Primary pop at 1.2s (frame 30, 320ms = 8 frames settle, 5% overshoot pulse)
  const popT = interpolate(frame, [30, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardPop =
    frame >= 30 && frame <= 38 ? 1 + 0.05 * Math.sin(popT * Math.PI) : 1;

  // Word-by-word reveal helper (360ms = 9 frames settle, hero_enter + 8px blur -> sharp)
  const wordMotion = (startFrame) => {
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
    const y = 14 * (1 - s);
    return {
      display: "inline-block",
      opacity,
      filter: `blur(${blur.toFixed(2)}px)`,
      transform: `translateY(${y.toFixed(2)}px)`,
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
          interpolate(f, [0, 3, 64, 75], [0, 0.36, 0.36, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {/* Tactile thump on prop landing */}
      <Sequence from={6} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.78} />
      </Sequence>
      {/* Crisp tick per list row */}
      <Sequence from={15} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.68} />
      </Sequence>
      <Sequence from={29} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.68} />
      </Sequence>
      {/* Soft whoosh per word reveal */}
      <Sequence from={15} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={20} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={29} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={34} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.36} />
      </Sequence>

      {/* Camera push-in wrapper (~3% slow push-in, static 2.4s-3.0s) */}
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
              "radial-gradient(ellipse 85% 80% at 18% 16%, rgba(255,255,255,0.55) 0%, rgba(253,246,239,0) 64%)",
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

        {/* #D7D5CF Diagonal Arc Band */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <path
            d="M -160 850 Q 860 530 2080 -100 L 2080 140 Q 920 750 -160 1070 Z"
            fill="#D7D5CF"
            opacity={0.72}
          />
        </svg>

        {/* Left: #8E8E8E Pinned List Card with Red Pushpin (inside safe bounds x 8%-92%, y 8%-92%) */}
        <div
          style={{
            position: "absolute",
            left: "30%",
            top: "52%",
            transform: `translate(-50%, -50%) scale(${(cardScale * cardPop).toFixed(
              5
            )})`,
            opacity: cardOpacity,
            filter: `blur(${cardBlur.toFixed(2)}px)`,
            width: 492,
            padding: "76px 46px 52px",
            borderRadius: 30,
            background:
              "linear-gradient(145deg, #9C9C9C 0%, #8E8E8E 52%, #7D7D7D 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.52)",
            boxShadow:
              "0 16px 32px rgba(0, 0, 0, 0.25), inset 0 2px 4px rgba(255, 255, 255, 0.45)",
            display: "flex",
            flexDirection: "column",
            gap: 34,
          }}
        >
          {/* 3D Red Pushpin with top-left soft key + crisp specular highlight */}
          <div
            style={{
              position: "absolute",
              top: -34,
              left: "50%",
              transform: `translate(-50%, ${pinY.toFixed(2)}px)`,
              opacity: pinOpacity,
              filter: "drop-shadow(0px 10px 16px rgba(0, 0, 0, 0.28))",
            }}
          >
            <svg width="76" height="76" viewBox="0 0 76 76" fill="none">
              <defs>
                <radialGradient
                  id="pinHeadGrad"
                  cx="32%"
                  cy="28%"
                  r="68%"
                >
                  <stop offset="0%" stopColor="#FF7A78" />
                  <stop offset="48%" stopColor="#E73C3A" />
                  <stop offset="100%" stopColor="#A61D1C" />
                </radialGradient>
                <linearGradient
                  id="pinNeedleGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#F5F5F5" />
                  <stop offset="50%" stopColor="#BDBDBD" />
                  <stop offset="100%" stopColor="#7A7A7A" />
                </linearGradient>
              </defs>
              {/* Soft contact shadow on card top */}
              <ellipse cx="38" cy="64" rx="14" ry="5" fill="rgba(0,0,0,0.28)" />
              {/* Metallic needle */}
              <rect
                x="35.5"
                y="41"
                width="5"
                height="22"
                rx="2.5"
                fill="url(#pinNeedleGrad)"
              />
              {/* Pushpin rim base */}
              <ellipse cx="38" cy="39" rx="19" ry="8" fill="#B52220" />
              {/* 3D Pushpin dome */}
              <circle cx="38" cy="29" r="21" fill="url(#pinHeadGrad)" />
              {/* Crisp top-left specular highlight */}
              <ellipse
                cx="30"
                cy="21"
                rx="7.5"
                ry="4.5"
                transform="rotate(-28 30 21)"
                fill="rgba(255,255,255,0.72)"
              />
            </svg>
          </div>

          {/* Row 1: Generic Gear Glyph + Red Cross */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "22px 30px",
              borderRadius: 20,
              backgroundColor: "rgba(17, 17, 17, 0.22)",
              border: "1.5px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "inset 0 1px 3px rgba(255, 255, 255, 0.2)",
              opacity: row1Opacity,
              transform: `translateY(${row1Slide.toFixed(2)}px)`,
            }}
          >
            <GearGlyph />
            <RedCross progress={cross1Progress} />
          </div>

          {/* Row 2: Generic Rocket Glyph + Red Cross */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "22px 30px",
              borderRadius: 20,
              backgroundColor: "rgba(17, 17, 17, 0.22)",
              border: "1.5px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "inset 0 1px 3px rgba(255, 255, 255, 0.2)",
              opacity: row2Opacity,
              transform: `translateY(${row2Slide.toFixed(2)}px)`,
            }}
          >
            <RocketGlyph />
            <RedCross progress={cross2Progress} />
          </div>
        </div>

        {/* Right: Locked Typography "No Apify." / "No Apollo." */}
        <div
          style={{
            position: "absolute",
            left: "51%",
            top: "52%",
            transform: "translate(0, -50%)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            fontFamily: interFamily,
            letterSpacing: "-0.03em",
            lineHeight: 1.04,
            whiteSpace: "nowrap",
          }}
        >
          {/* Line 1: No Apify. */}
          <div
            style={{
              fontSize: 120,
              textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
            }}
          >
            <span
              style={{
                ...wordMotion(15),
                color: "#111111",
                fontWeight: 600,
                marginRight: "0.24em",
              }}
            >
              No
            </span>
            <span
              style={{
                ...wordMotion(20),
                color: "#E73C3A",
                fontWeight: 800,
              }}
            >
              Apify.
            </span>
          </div>

          {/* Line 2: No Apollo. */}
          <div
            style={{
              fontSize: 120,
              textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
            }}
          >
            <span
              style={{
                ...wordMotion(29),
                color: "#111111",
                fontWeight: 600,
                marginRight: "0.24em",
              }}
            >
              No
            </span>
            <span
              style={{
                ...wordMotion(34),
                color: "#E73C3A",
                fontWeight: 800,
              }}
            >
              Apollo.
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
