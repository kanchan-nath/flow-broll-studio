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
  weights: ["800"],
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

export const Batch7_08_UnstopIndeedEmail = () => {
  const frame = useCurrentFrame(); // 75 frames @ 25fps

  const arcP = easeOutCubic(interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cardP = interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardScale = interpolate(easeOutBack5(cardP), [0, 1], [0.86, 1.0]);
  const cardGrow = easeOutCubic(interpolate(frame, [15, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cardW = interpolate(cardGrow, [0, 1], [650, 768]);
  const cardH = interpolate(cardGrow, [0, 1], [270, 324]);

  const rows = [
    { start: 20, color: "#4FA8B0" },
    { start: 34, color: "#7860C0" },
    { start: 48, color: "#E73C3A" },
  ];

  const headline = [
    { text: "UNSTOP", start: 20, color: "#111111" },
    { text: "+", start: 28, color: "#111111" },
    { text: "INDEED", start: 34, color: "#111111" },
    { text: "+", start: 42, color: "#111111" },
    { text: "EMAIL", start: 48, color: "#E73C3A" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#FDF6EF", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,17,0.09) 1.2px, transparent 1.2px)",
          backgroundSize: "30px 30px",
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <path
          d="M-120,960 Q860,620 2060,80"
          fill="none"
          stroke="#D7D5CF"
          strokeWidth="128"
          strokeLinecap="round"
          strokeDasharray="2500"
          strokeDashoffset={2500 * (1 - arcP)}
          opacity="0.7"
        />
      </svg>

      <Audio
        src={staticFile("audio/bgm_120bpm.wav")}
        volume={(f) => interpolate(f, [0, 2, 63, 75], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={20} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={34} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={48} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={48} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.8} />
      </Sequence>

      {/* Headline "UNSTOP + INDEED + EMAIL" at (50%, 16%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "17%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 24,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {headline.map((h, i) => {
          const p = interpolate(frame, [h.start, h.start + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span
              key={i}
              style={{
                fontFamily: interFamily,
                fontWeight: 800,
                fontSize: 94,
                letterSpacing: "-0.03em",
                color: h.color,
                opacity: interpolate(frame, [h.start, h.start + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                filter: `blur(${(8 * (1 - easeOutCubic(p))).toFixed(2)}px)`,
              }}
            >
              {h.text}
            </span>
          );
        })}
      </div>

      {/* Pinned grey card #8E8E8E with red pushpin */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          width: cardW,
          height: cardH,
          transform: `translate(-50%, -50%) scale(${cardScale.toFixed(4)})`,
          backgroundColor: "#8E8E8E",
          borderRadius: 20,
          boxShadow: "0 16px 32px rgba(0,0,0,0.25)",
          padding: "56px 48px 36px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Red pushpin at top center */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -22,
            width: 44,
            height: 44,
            borderRadius: "50%",
            transform: "translateX(-50%)",
            background: "radial-gradient(circle at 35% 30%, #FF6B69 0%, #E73C3A 58%, #9E1F1D 100%)",
            boxShadow: "0 8px 16px rgba(0,0,0,0.34)",
          }}
        />
        {rows.map((r, i) => {
          const op = interpolate(frame, [r.start, r.start + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const slideX = interpolate(easeOutCubic(op), [0, 1], [-18, 0]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 28,
                opacity: op,
                transform: `translateX(${slideX.toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: r.color,
                  boxShadow: "0 4px 10px rgba(0,0,0,0.22)",
                }}
              />
              <div
                style={{
                  flex: 1,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "#E4E2DF",
                  opacity: 0.9,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
