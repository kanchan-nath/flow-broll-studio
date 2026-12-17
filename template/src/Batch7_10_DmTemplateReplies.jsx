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

export const Batch7_10_DmTemplateReplies = () => {
  const frame = useCurrentFrame(); // 75 frames @ 25fps

  const cardP = interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardScale = interpolate(easeOutBack5(cardP), [0, 1], [0.92, 1.0]);
  const cardFloat = interpolate(easeOutCubic(cardP), [0, 1], [22, 0]);
  const cardBlur = 8 * (1 - easeOutCubic(cardP));

  // Headline words at 0.8s (20f) with 120ms (3f) stagger
  const words = [
    { text: "TEMPLATE", start: 20, color: "#FFFFFF" },
    { text: "THAT", start: 23, color: "#FFFFFF" },
    { text: "GETS", start: 26, color: "#FFFFFF" },
  ];

  // Incoming bubble + "REPLIES" at 2.1s (52.5f)
  const replyP = interpolate(frame, [52, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const replySlide = interpolate(easeOutBack5(replyP), [0, 1], [-40, 0]);
  const replyOp = interpolate(frame, [52, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#030303", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          opacity: 0.45,
        }}
      />

      <Audio
        src={staticFile("audio/bgm_120bpm.wav")}
        volume={(f) => interpolate(f, [0, 2, 63, 75], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={20} durationInFrames={10}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={35} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={52} durationInFrames={12}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.9} />
      </Sequence>

      {/* Headline "TEMPLATE THAT GETS REPLIES" at (50%, 16%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "17%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 22,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span
              key={w.text}
              style={{
                fontFamily: interFamily,
                fontWeight: 800,
                fontSize: 82,
                letterSpacing: "-0.03em",
                color: w.color,
                opacity: interpolate(frame, [w.start, w.start + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                filter: `blur(${(8 * (1 - easeOutCubic(p))).toFixed(2)}px)`,
              }}
            >
              {w.text}
            </span>
          );
        })}
        <span
          style={{
            fontFamily: interFamily,
            fontWeight: 800,
            fontSize: 86,
            letterSpacing: "-0.03em",
            color: "#FF0708",
            opacity: replyOp,
            filter: `blur(${(8 * (1 - easeOutCubic(replyP))).toFixed(2)}px)`,
            textShadow: "0 0 28px rgba(255,7,8,0.85), 0 0 58px rgba(255,7,8,0.42)",
          }}
        >
          REPLIES
        </span>
      </div>

      {/* Dark glass chat card #1C1C1E at (50%, 58%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          width: 884,
          height: 454,
          transform: `translate(-50%, -50%) translateY(${cardFloat.toFixed(1)}px) scale(${cardScale.toFixed(4)})`,
          filter: `blur(${cardBlur.toFixed(2)}px)`,
          backgroundColor: "#1C1C1E",
          borderRadius: 28,
          border: "2px solid rgba(255,255,255,0.14)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.65), 0 0 36px rgba(255,255,255,0.06)",
          padding: 36,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header bar with round avatar & grey name bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 20, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 22 }}>
          <div style={{ width: 58, height: 58, borderRadius: "50%", backgroundColor: "#3A3A3C" }} />
          <div style={{ width: 220, height: 22, borderRadius: 11, backgroundColor: "#48484A" }} />
        </div>

        {/* Outgoing right-aligned bubble */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div
            style={{
              width: "62%",
              backgroundColor: "#2C2C2E",
              borderRadius: "22px 22px 6px 22px",
              padding: "22px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ width: "92%", height: 14, borderRadius: 7, backgroundColor: "#636366" }} />
            <div style={{ width: "74%", height: 14, borderRadius: 7, backgroundColor: "#636366" }} />
          </div>
        </div>

        {/* Incoming left-aligned bubble sliding in at 2.1s with #FF0708 dot */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
            gap: 16,
            opacity: replyOp,
            transform: `translateX(${replySlide.toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              width: "58%",
              backgroundColor: "#3A3A3C",
              borderRadius: "22px 22px 22px 6px",
              padding: "22px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              border: "1px solid rgba(255,7,8,0.45)",
              boxShadow: "0 0 24px rgba(255,7,8,0.22)",
            }}
          >
            <div style={{ width: "86%", height: 14, borderRadius: 7, backgroundColor: "#EBEBF5", opacity: 0.72 }} />
            <div style={{ width: "54%", height: 14, borderRadius: 7, backgroundColor: "#EBEBF5", opacity: 0.52 }} />
          </div>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              backgroundColor: "#FF0708",
              boxShadow: "0 0 20px rgba(255,7,8,0.95)",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
