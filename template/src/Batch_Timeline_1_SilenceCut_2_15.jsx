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
 */
const heroEnter = (tSec, startSec, settleSec = 0.36, overshoot = 0.05) => {
  if (tSec <= startSec) return 0;
  const local = clamp01((tSec - startSec) / settleSec);
  if (local >= 1) return 1;
  if (local <= 0.6) {
    return heroBezier(local / 0.6) * (1 + overshoot);
  }
  return 1 + overshoot * (1 - heroBezier((local - 0.6) / 0.4));
};

// Monotonic ease-out progress strictly capped at 1.0 (no overshoot)
const heroProgress = (tSec, startSec, durSec = 0.32) => {
  if (tSec <= startSec) return 0;
  return heroBezier(clamp01((tSec - startSec) / durSec));
};

// Solid Iconify mdi: paths fetched via template/scripts/fetch_iconify.py into public/assets/
const MDI_PATHS = {
  briefcase:
    "M10 2h4a2 2 0 0 1 2 2v2h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8c0-1.11.89-2 2-2h4V4c0-1.11.89-2 2-2m4 4V4h-4v2z",
  cashMultiple:
    "M5 6h18v12H5zm9 3a3 3 0 0 1 3 3a3 3 0 0 1-3 3a3 3 0 0 1-3-3a3 3 0 0 1 3-3M9 8a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2v-4a2 2 0 0 1-2-2zm-8 2h2v10h16v2H1z",
  cash100:
    "M2 5h20v15H2zm18 13V7H4v11zM17 8a2 2 0 0 0 2 2v5a2 2 0 0 0-2 2H7a2 2 0 0 0-2-2v-5a2 2 0 0 0 2-2zm0 5v-1c0-1.1-.67-2-1.5-2s-1.5.9-1.5 2v1c0 1.1.67 2 1.5 2s1.5-.9 1.5-2m-1.5-2a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5M13 13v-1c0-1.1-.67-2-1.5-2s-1.5.9-1.5 2v1c0 1.1.67 2 1.5 2s1.5-.9 1.5-2m-1.5-2a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5M8 15h1v-5H8l-1 .5v1l1-.5z",
  tableLarge:
    "M4 3h16a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m0 4v3h4V7zm6 0v3h4V7zm10 3V7h-4v3zM4 12v3h4v-3zm0 8h4v-3H4zm6-8v3h4v-3zm0 8h4v-3h-4zm10 0v-3h-4v3zm0-8h-4v3h4z",
};

const WORDS = [
  { text: "Free", weight: 800, color: "#FF0708", startSec: 0.72, isRed: true },
  { text: "Sheet", weight: 600, color: "#FFFFFF", startSec: 0.88, isRed: false },
  { text: "vs", weight: 600, color: "#FFFFFF", startSec: 1.04, isRed: false },
  { text: "$200", weight: 600, color: "#FFFFFF", startSec: 1.2, isRed: false },
  { text: "Stack", weight: 600, color: "#FFFFFF", startSec: 1.36, isRed: false },
];

export const Batch_Timeline_1_SilenceCut_2_15 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0.00s .. 4.00s (frames 0..100 at 25fps)

  // Flat locked 50mm frame with ~3% slow push-in (0.0s -> 3.4s), static hold 3.4s -> 4.0s
  const pushP = clamp01(t / 3.4);
  const cameraScale = 1 + 0.03 * pushP;

  // 0.0s-0.6s SNAP-IN: empty #030303 black field with faint red bloom + subtle dot-grid
  const snapBloomP = heroProgress(t, 0.0, 0.48);
  const dotGridOpacity = 0.22 + 0.48 * snapBloomP;

  // 0.6s VISUAL PROOF: Open cash briefcase tilted -8 degrees at (45%, 50%)
  const briefcaseE = heroEnter(t, 0.6, 0.36, 0.05);
  const briefcaseOpacity = clamp01((t - 0.6) / 0.12);
  const briefcaseBlur = 10 * (1 - heroProgress(t, 0.6, 0.26));

  // 1.2s VISUAL PROOF: Small blank grid-sheet card slides in and beats the bills
  const sheetE = heroEnter(t, 1.2, 0.36, 0.055);
  const sheetOpacity = clamp01((t - 1.2) / 0.12);
  const sheetBlur = 9 * (1 - heroProgress(t, 1.2, 0.24));

  // As the blank grid-sheet card lands at 1.2s, the briefcase yields & dims (card beats the bills)
  const beatP = heroProgress(t, 1.2, 0.38);
  const briefcaseBeatScale = 1 - 0.13 * beatP;
  const briefcaseBeatX = -54 * beatP;
  const briefcaseBeatDim = 1 - 0.38 * beatP;

  // 1.6s PRIMARY POP: crisp bell-shaped impulse settling cleanly by ~1.96s
  const popUp = heroProgress(t, 1.6, 0.12);
  const popDown = heroProgress(t, 1.72, 0.24);
  const popImpulse = t < 1.6 ? 0 : t <= 1.72 ? popUp : 1 - popDown;

  // Expanding #FF0708 bloom ring on 1.60s primary pop
  const ringP = clamp01((t - 1.6) / 0.44);
  const ringOpacity =
    t >= 1.6 && t <= 2.04
      ? interpolate(t, [1.6, 1.68, 2.04], [0, 0.68, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const ringScale = 1 + 0.38 * heroBezier(ringP);

  // Gloss sheen sweep across blank grid-sheet card (1.60s -> 2.12s)
  const sheenP = clamp01((t - 1.6) / 0.52);
  const sheenX = -140 + 520 * Easing.bezier(0.22, 1, 0.36, 1)(sheenP);
  const sheenOpacity =
    t >= 1.6 && t <= 2.12
      ? interpolate(t, [1.6, 1.75, 2.12], [0, 0.36, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Highlight sweep inside the blank grid-sheet card cells (1.35s -> 1.85s)
  const cellHighlightP = heroProgress(t, 1.35, 0.45);

  const briefcaseFinalScale =
    (0.86 + 0.14 * briefcaseE) * briefcaseBeatScale;
  const sheetSlideX = 210 * (1 - sheetE);
  const sheetFinalScale = (0.88 + 0.12 * sheetE) * (1 + 0.05 * popImpulse);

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
          interpolate(f, [0, 6, 85, 100], [0, 0.34, 0.34, 0.06], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Tactile thump on prop landing: 0.60s briefcase (f15), 1.20s blank sheet card (f30) */}
      <Sequence from={15} durationInFrames={6}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.56} />
      </Sequence>
      <Sequence from={30} durationInFrames={6}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.62} />
      </Sequence>

      {/* Soft whoosh per word reveal (0.72s, 0.88s, 1.04s, 1.20s, 1.36s) */}
      <Sequence from={17} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={21} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.26} />
      </Sequence>
      <Sequence from={25} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.24} />
      </Sequence>
      <Sequence from={29} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.30} />
      </Sequence>
      <Sequence from={33} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.28} />
      </Sequence>

      {/* 1.60s Primary Pop (frame 40) */}
      <Sequence from={40} durationInFrames={5}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.68} />
      </Sequence>
      <Sequence from={40} durationInFrames={4}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.48} />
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
              id="darkDotGrid15"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="16" cy="16" r="1.4" fill="rgba(255, 255, 255, 0.13)" />
            </pattern>
            <radialGradient id="dotMaskGrad15" cx="50%" cy="52%" r="54%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="68%" stopColor="white" stopOpacity="0.62" />
              <stop offset="100%" stopColor="white" stopOpacity="0.06" />
            </radialGradient>
            <mask id="dotGridMask15">
              <rect width="1920" height="1080" fill="url(#dotMaskGrad15)" />
            </mask>
          </defs>
          <rect
            width="1920"
            height="1080"
            fill="url(#darkDotGrid15)"
            mask="url(#dotGridMask15)"
          />
        </svg>

        {/* 0.0s-0.6s SNAP-IN: Faint #FF0708 red bloom on #030303 black field */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 52% 44% at 48% 52%, rgba(255, 7, 8, ${(
              0.13 * snapBloomP
            ).toFixed(4)}) 0%, rgba(255, 7, 8, ${(0.04 * snapBloomP).toFixed(
              4
            )}) 46%, rgba(3, 3, 3, 0) 76%)`,
            pointerEvents: "none",
          }}
        />

        {/* Subtle white studio key-light behind props once briefcase enters at 0.6s */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 40% 34% at 45% 52%, rgba(255, 255, 255, ${(
              0.08 * briefcaseOpacity * briefcaseBeatDim
            ).toFixed(4)}) 0%, rgba(255, 255, 255, 0) 72%)`,
            pointerEvents: "none",
          }}
        />

        {/* Focused #FF0708 victory bloom behind blank grid-sheet card when it beats the bills */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 30% 32% at 62% 56%, rgba(255, 7, 8, ${(
              0.24 * beatP +
              0.12 * popImpulse
            ).toFixed(4)}) 0%, rgba(255, 7, 8, 0) 72%)`,
            pointerEvents: "none",
          }}
        />

        {/* LOCKED TYPOGRAPHY & COLOR: "Free Sheet vs $200 Stack" curved on -12 degree arc */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          <defs>
            {/* Smooth -12° tangent arc centered at (960, 175) well within x:8%-92%, y:8%-92% */}
            <path id="headlineArc15" d="M 300 242 Q 960 176 1620 242" />
            <filter id="redWordBloom15" x="-30%" y="-60%" width="160%" height="220%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation={11 + 5 * popImpulse}
                floodColor="#FF0708"
                floodOpacity={0.62 + 0.25 * popImpulse}
              />
            </filter>
            <filter id="whiteWordBloom15" x="-30%" y="-60%" width="160%" height="220%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="10"
                floodColor="#FFFFFF"
                floodOpacity="0.26"
              />
            </filter>
          </defs>

          {WORDS.map((activeWord, activeIdx) => {
            const wordE = heroEnter(t, activeWord.startSec, 0.34, 0.05);
            const wordOpacity = clamp01((t - activeWord.startSec) / 0.12);
            const wordBlur = 8 * (1 - clamp01((t - activeWord.startSec) / 0.22));
            const riseY = (1 - wordE) * 22;
            const redScaleBoost = activeWord.isRed ? 1 + 0.045 * popImpulse : 1;

            return (
              <text
                key={activeWord.text}
                style={{
                  fontFamily: interFamily,
                  fontSize: 84,
                  letterSpacing: "-0.03em",
                  opacity: wordOpacity,
                  transform: `translateY(${riseY.toFixed(2)}px) scale(${redScaleBoost.toFixed(4)})`,
                  transformOrigin: activeWord.isRed ? "520px 210px" : "960px 210px",
                  filter: [
                    activeWord.isRed ? "url(#redWordBloom15)" : "url(#whiteWordBloom15)",
                    wordBlur > 0.15 ? `blur(${wordBlur.toFixed(2)}px)` : "",
                  ]
                    .filter(Boolean)
                    .join(" "),
                }}
              >
                <textPath
                  href="#headlineArc15"
                  startOffset="50%"
                  textAnchor="middle"
                >
                  {WORDS.map((w, idx) => (
                    <tspan
                      key={w.text}
                      fill={w.color}
                      fontWeight={w.weight}
                      fillOpacity={idx === activeIdx ? 1 : 0}
                    >
                      {idx > 0 ? " " : ""}
                      {w.text}
                    </tspan>
                  ))}
                </textPath>
              </text>
            );
          })}
        </svg>

        {/* PROP 1 (0.6s): Open Cash Briefcase tilted -8 degrees at (45%, 50%) */}
        <div
          style={{
            position: "absolute",
            left: "45%",
            top: "50%",
            width: 580,
            height: 450,
            opacity: briefcaseOpacity * briefcaseBeatDim,
            transform: `translate(-50%, -50%) translateX(${briefcaseBeatX.toFixed(
              2
            )}px) rotate(-8deg) scale(${briefcaseFinalScale.toFixed(4)})`,
            filter: [
              `drop-shadow(0 0 26px rgba(255, 255, 255, ${(
                0.24 * briefcaseBeatDim
              ).toFixed(3)}))`,
              "drop-shadow(0 28px 46px rgba(0, 0, 0, 0.78))",
              briefcaseBlur > 0.15 ? `blur(${briefcaseBlur.toFixed(2)}px)` : "",
            ]
              .filter(Boolean)
              .join(" "),
            pointerEvents: "none",
          }}
        >
          <svg
            width="580"
            height="450"
            viewBox="0 0 580 450"
            style={{ display: "block", overflow: "visible" }}
          >
            <defs>
              <linearGradient id="lidOuter15" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#262932" />
                <stop offset="100%" stopColor="#14161C" />
              </linearGradient>
              <linearGradient id="lidInner15" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#12141A" />
                <stop offset="100%" stopColor="#090A0D" />
              </linearGradient>
              <linearGradient id="trayOuter15" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2B2F3A" />
                <stop offset="100%" stopColor="#14171D" />
              </linearGradient>
              <linearGradient id="billBody15" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2F7D56" />
                <stop offset="100%" stopColor="#1A4C33" />
              </linearGradient>
              <linearGradient id="billTop15" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#46A676" />
                <stop offset="100%" stopColor="#2C7852" />
              </linearGradient>
            </defs>

            {/* Briefcase top handle */}
            <path
              d="M236 46 V26 C236 16 244 10 254 10 H326 C336 10 344 16 344 26 V46"
              fill="none"
              stroke="#3B414F"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M236 46 V26 C236 16 244 10 254 10 H326 C336 10 344 16 344 26 V46"
              fill="none"
              stroke="#687287"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Open hinged briefcase top lid */}
            <path
              d="M72 46 H508 C524 46 536 58 538 74 L554 202 H26 L42 74 C44 58 56 46 72 46 Z"
              fill="url(#lidOuter15)"
              stroke="#484F5E"
              strokeWidth="3"
            />
            {/* Inner recessed felt lid pocket */}
            <path
              d="M84 66 H496 C506 66 514 74 516 84 L528 184 H52 L64 84 C66 74 74 66 84 66 Z"
              fill="url(#lidInner15)"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            {/* Subtle interior pocket seam + solid mdi:briefcase emblem */}
            <line
              x1="74"
              y1="138"
              x2="506"
              y2="138"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="2"
            />
            <g transform="translate(262, 82) scale(2.3)" opacity="0.22">
              <path d={MDI_PATHS.briefcase} fill="#FFFFFF" />
            </g>

            {/* Twin metallic hinges at the fold */}
            <rect x="118" y="192" width="44" height="18" rx="4" fill="#8C96AA" />
            <rect x="418" y="192" width="44" height="18" rx="4" fill="#8C96AA" />

            {/* Lower open briefcase tray */}
            <rect
              x="22"
              y="202"
              width="536"
              height="226"
              rx="22"
              fill="url(#trayOuter15)"
              stroke="#535B6C"
              strokeWidth="3.5"
            />
            {/* Deep recessed tray interior */}
            <rect
              x="44"
              y="222"
              width="492"
              height="182"
              rx="14"
              fill="#090B0E"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="2"
            />

            {/* Packed $200 Cash Stacks inside the open tray (3 chunky multi-layered stacks) */}
            {[
              { x: 64, y: 242, rot: -4 },
              { x: 214, y: 236, rot: 2 },
              { x: 364, y: 244, rot: -2 },
            ].map((stack, i) => (
              <g
                key={i}
                transform={`translate(${stack.x}, ${stack.y}) rotate(${stack.rot}, 76, 68)`}
              >
                {/* Stack depth layers */}
                <rect
                  x="0"
                  y="32"
                  width="152"
                  height="96"
                  rx="8"
                  fill="#123624"
                  stroke="#2B6E4C"
                  strokeWidth="1.5"
                />
                <rect
                  x="0"
                  y="22"
                  width="152"
                  height="96"
                  rx="8"
                  fill="#17442E"
                  stroke="#36875D"
                  strokeWidth="1.5"
                />
                <rect
                  x="0"
                  y="12"
                  width="152"
                  height="96"
                  rx="8"
                  fill="url(#billBody15)"
                  stroke="#49A878"
                  strokeWidth="1.5"
                />
                {/* Top crisp banknote */}
                <rect
                  x="0"
                  y="0"
                  width="152"
                  height="96"
                  rx="8"
                  fill="url(#billTop15)"
                  stroke="#95E4B8"
                  strokeWidth="2"
                />
                {/* Solid mdi:cash-100 vector detail inside bill */}
                <g transform="translate(14, 10) scale(5.1, 3.3)" opacity="0.28">
                  <path d={MDI_PATHS.cash100} fill="#E9FFF2" />
                </g>
                {/* Currency strap band */}
                <rect
                  x="56"
                  y="-1"
                  width="40"
                  height="129"
                  rx="3"
                  fill="#E8EDF2"
                  stroke="rgba(15, 23, 42, 0.25)"
                  strokeWidth="1.5"
                />
                {/* Subtle red/dark seal dot on strap (no extra text) */}
                <circle cx="76" cy="48" r="10" fill="#1D553A" opacity="0.9" />
                <circle cx="76" cy="48" r="5" fill="#95E4B8" />
              </g>
            ))}

            {/* Foreground fanned solid cash-multiple accent crest */}
            <g transform="translate(242, 326) scale(3.8)" opacity="0.92">
              <path
                d={MDI_PATHS.cashMultiple}
                fill="#7FE0AE"
                stroke="#0B1F15"
                strokeWidth="0.6"
              />
            </g>

            {/* Front briefcase metallic latches */}
            <rect
              x="140"
              y="412"
              width="52"
              height="20"
              rx="5"
              fill="#9AA4B8"
              stroke="#1E222B"
              strokeWidth="2"
            />
            <rect
              x="388"
              y="412"
              width="52"
              height="20"
              rx="5"
              fill="#9AA4B8"
              stroke="#1E222B"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* 1.60s Expanding #FF0708 bloom ring behind blank grid-sheet card */}
        {ringOpacity > 0.005 && (
          <div
            style={{
              position: "absolute",
              left: "62%",
              top: "56%",
              width: 390,
              height: 440,
              borderRadius: 28,
              border: "3px solid #FF0708",
              opacity: ringOpacity,
              transform: `translate(-50%, -50%) rotate(4deg) scale(${ringScale.toFixed(
                4
              )})`,
              boxShadow: "0 0 28px rgba(255, 7, 8, 0.55)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* PROP 2 (1.2s): Small Blank Grid-Sheet Card slides in & beats the bills */}
        <div
          style={{
            position: "absolute",
            left: "62%",
            top: "56%",
            width: 364,
            height: 420,
            borderRadius: 24,
            backgroundColor: "#FAFAFC",
            border: "2.5px solid rgba(255, 255, 255, 0.96)",
            opacity: sheetOpacity,
            transform: `translate(-50%, -50%) translateX(${sheetSlideX.toFixed(
              2
            )}px) rotate(4deg) scale(${sheetFinalScale.toFixed(4)})`,
            boxShadow: `0 0 ${(26 + 10 * popImpulse).toFixed(
              1
            )}px rgba(255, 7, 8, ${(0.38 + 0.24 * popImpulse).toFixed(
              3
            )}), 0 0 24px rgba(255, 255, 255, 0.24), 0 28px 60px rgba(0, 0, 0, 0.82)`,
            filter:
              sheetBlur <= 0.15 ? "none" : `blur(${sheetBlur.toFixed(2)}px)`,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            padding: 20,
            boxSizing: "border-box",
            pointerEvents: "none",
          }}
        >
          {/* Card top header bar with solid mdi:table-large badge (zero extra text) */}
          <div
            style={{
              height: 48,
              borderRadius: 12,
              backgroundColor: "#111319",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 14px",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d={MDI_PATHS.tableLarge} fill="#FF0708" />
              </svg>
              <div
                style={{
                  width: 96,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: "rgba(255, 255, 255, 0.88)",
                }}
              />
            </div>
            {/* Solid #FF0708 Free Status Dot */}
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 999,
                backgroundColor: "#FF0708",
                boxShadow: "0 0 14px rgba(255, 7, 8, 0.85)",
              }}
            />
          </div>

          {/* Crisp Blank Grid-Sheet Cells (4 columns x 6 rows, zero text inside) */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(6, 1fr)",
              border: "2px solid #D5DAE4",
              borderRadius: 12,
              overflow: "hidden",
              backgroundColor: "#FFFFFF",
              position: "relative",
            }}
          >
            {Array.from({ length: 24 }).map((_, cellIdx) => {
              const row = Math.floor(cellIdx / 4);
              const col = cellIdx % 4;
              const isHeaderCell = row === 0;
              const isActiveCell = row === 1 && col === 0;

              return (
                <div
                  key={cellIdx}
                  style={{
                    borderRight: col < 3 ? "1.5px solid #E1E5EE" : "none",
                    borderBottom: row < 5 ? "1.5px solid #E1E5EE" : "none",
                    backgroundColor: isHeaderCell
                      ? "#F1F3F8"
                      : isActiveCell
                      ? `rgba(255, 7, 8, ${(0.12 * cellHighlightP).toFixed(3)})`
                      : "#FFFFFF",
                    boxShadow: isActiveCell
                      ? `inset 0 0 0 ${(2.5 * cellHighlightP).toFixed(
                          2
                        )}px rgba(255, 7, 8, ${cellHighlightP.toFixed(3)})`
                      : "none",
                  }}
                />
              );
            })}
          </div>

          {/* Diagonal Gloss Sheen Sweep on 1.60s primary pop */}
          {sheenOpacity > 0.005 && (
            <div
              style={{
                position: "absolute",
                top: -40,
                bottom: -40,
                left: sheenX,
                width: 110,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)",
                transform: "skewX(-20deg)",
                opacity: sheenOpacity,
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
