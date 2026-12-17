import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});
const { fontFamily: nunitoFamily } = loadNunito("normal", {
  weights: ["600", "800"],
  subsets: ["latin"],
});

const easeOutBack5 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

const PaperStack = () => {
  const sheets = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg
      width="350"
      height="350"
      viewBox="0 0 320 320"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 12px 24px rgba(0,0,0,0.22))",
      }}
    >
      <defs>
        <linearGradient id="sheetTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F4F2EE" />
          <stop offset="100%" stopColor="#E1DDD6" />
        </linearGradient>
        <linearGradient id="sheetEdge" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#CFCBC2" />
          <stop offset="100%" stopColor="#B5B0A6" />
        </linearGradient>
        <linearGradient id="stampRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E65245" />
          <stop offset="100%" stopColor="#B82B20" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="264" rx="108" ry="18" fill="rgba(0,0,0,0.16)" />
      {sheets.map((i) => {
        const y = 242 - i * 10.5;
        const rot = ((i % 5) - 2) * 1.4;
        const xOff = ((i % 3) - 1) * 3.5;
        return (
          <g key={i} transform={`translate(${xOff}, ${y}) rotate(${rot}, 160, 0)`}>
            <polygon points="74,0 160,-34 246,0 160,34" fill="url(#sheetEdge)" />
            <polygon
              points="74,-5 160,-39 246,-5 160,29"
              fill="url(#sheetTop)"
              stroke="#D8D4CC"
              strokeWidth="1"
            />
          </g>
        );
      })}
      {/* Top sheet details: CV header & lines */}
      <g transform="translate(0, 96) rotate(-1.4, 160, 0)">
        <polygon points="108,-18 148,-33 176,-22 136,-7" fill="#D4D0C7" opacity="0.8" />
        <line x1="126" y1="-8" x2="196" y2="16" stroke="#C5C0B6" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="142" y1="-15" x2="212" y2="9" stroke="#C5C0B6" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="112" y1="0" x2="180" y2="24" stroke="#D2CDC4" strokeWidth="3" strokeLinecap="round" />
        <circle cx="192" cy="-14" r="14" fill="url(#stampRed)" opacity="0.92" />
        <path
          d="M186,-14 L198,-14 M192,-20 L192,-8"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          transform="rotate(45, 192, -14)"
        />
      </g>
    </svg>
  );
};

export const Batch7_01_100Applications = () => {
  const frame = useCurrentFrame(); // 90 frames @ 30fps (3.0s)

  const ringD = 460;
  const ringR = ringD / 2 - 4;
  const ringCirc = 2 * Math.PI * ringR;
  const ringP = easeOutCubic(interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const stackP = interpolate(frame, [18, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stackSpring = easeOutBack5(stackP);
  const stackY = interpolate(stackSpring, [0, 1], [320, 18]);
  const stackOp = interpolate(frame, [18, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const popP = interpolate(frame, [27, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const popScale = frame >= 27 && frame <= 36 ? 1 + 0.05 * Math.sin(popP * Math.PI) : 1;

  const countP = easeOutCubic(interpolate(frame, [18, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const currentNum = Math.round(countP * 100);
  const numEnter = easeOutBack5(interpolate(frame, [18, 27], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const numOp = interpolate(frame, [18, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const words = [
    { text: "applications", start: 24 },
    { text: "wasted", start: 30 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#D8D8D8", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.28) 0%, rgba(216,216,216,0) 68%)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, #CCCCCC 1px, transparent 1px),
            linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          opacity: 0.9,
        }}
      />

      <Audio
        src={staticFile("audio/bgm_114bpm.wav")}
        volume={(f) => interpolate(f, [0, 3, 76, 90], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={1} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={18} durationInFrames={36}>
        <Audio
          src={staticFile("audio/tick_counter.wav")}
          volume={(f) => interpolate(f, [0, 30, 36], [0.55, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>
      <Sequence from={54} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>

      {/* Left: bold-italic serif caption "applications wasted" at (28%, 50%) */}
      <div
        style={{
          position: "absolute",
          left: "10%",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const s = easeOutBack5(p);
          const op = interpolate(frame, [w.start, w.start + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const blur = 8 * (1 - easeOutCubic(p));
          const slideY = 10 * (1 - s);
          return (
            <span
              key={w.text}
              style={{
                fontFamily: playfairFamily,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 108,
                lineHeight: 1.05,
                color: "#111111",
                opacity: op,
                filter: `blur(${blur.toFixed(2)}px)`,
                transform: `translateY(${slideY.toFixed(2)}px)`,
                textShadow: "0 10px 20px rgba(0,0,0,0.08)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>

      {/* Right: 1px dotted ring at (70%, 42%) with masked paper stack */}
      <div
        style={{
          position: "absolute",
          left: "70%",
          top: "42%",
          width: ringD,
          height: ringD,
          transform: "translate(-50%, -50%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={ringD} height={ringD} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <circle
            cx={ringD / 2}
            cy={ringD / 2}
            r={ringR}
            fill="none"
            stroke="#111111"
            strokeWidth={1.5}
            strokeDasharray="5 7"
            strokeDashoffset={ringCirc * (1 - ringP)}
            opacity={0.78}
          />
        </svg>
        <div
          style={{
            width: ringD - 16,
            height: ringD - 16,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              opacity: stackOp,
              transform: `translateY(${stackY.toFixed(2)}px) scale(${popScale.toFixed(4)})`,
            }}
          >
            <PaperStack />
          </div>
        </div>
      </div>

      {/* Glow behind numeral "100" */}
      <div
        style={{
          position: "absolute",
          left: "70%",
          top: "76%",
          width: 440,
          height: 190,
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(ellipse at center, rgba(242,187,109,0.75) 0%, rgba(242,187,109,0.22) 45%, rgba(242,187,109,0) 75%)",
          filter: "blur(18px)",
          opacity: numOp,
        }}
      />

      {/* Rounded geometric semibold #E49C30 numeral "100" at (70%, 70%) */}
      <div
        style={{
          position: "absolute",
          left: "70%",
          top: "68%",
          transform: `translate(-50%, 0) translateY(${(12 * (1 - numEnter)).toFixed(2)}px) scale(${popScale.toFixed(4)})`,
          fontFamily: nunitoFamily,
          fontSize: 152,
          fontWeight: 800,
          lineHeight: 1,
          color: "#E49C30",
          opacity: numOp,
          fontVariantNumeric: "tabular-nums",
          textShadow: "0 0 28px rgba(242,187,109,0.65), 0 10px 22px rgba(0,0,0,0.14)",
        }}
      >
        {currentNum}
      </div>
    </AbsoluteFill>
  );
};
