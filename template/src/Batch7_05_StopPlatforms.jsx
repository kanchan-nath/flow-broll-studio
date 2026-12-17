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

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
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

export const Batch7_05_StopPlatforms = () => {
  const frame = useCurrentFrame(); // 90 frames @ 30fps

  const arcP = easeOutCubic(interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const starRot = easeOutCubic(interpolate(frame, [12, 30], [0, 5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const words = [
    { text: "Stop", start: 18 },
    { text: "relying", start: 24 },
    { text: "on", start: 30 },
    { text: "platforms", start: 36 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#D8D8D8", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.28) 0%, rgba(216,216,216,0) 68%)",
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

      {/* Two wide 4%-stroke grey arcs */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <path
          d="M-120,260 Q820,40 2060,820"
          fill="none"
          stroke="#BABABA"
          strokeWidth="44"
          strokeLinecap="round"
          strokeDasharray="2600"
          strokeDashoffset={2600 * (1 - arcP)}
          opacity="0.65"
        />
        <path
          d="M-120,960 Q980,680 2040,180"
          fill="none"
          stroke="#C2C2C2"
          strokeWidth="44"
          strokeLinecap="round"
          strokeDasharray="2600"
          strokeDashoffset={2600 * (1 - arcP)}
          opacity="0.58"
        />
      </svg>

      {/* Dark plum #4A1E48 4-point stars */}
      <svg
        width="160"
        height="160"
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          left: "8%",
          top: "10%",
          transform: `rotate(${starRot.toFixed(2)}deg) scale(${arcP.toFixed(4)})`,
          filter: "drop-shadow(0 10px 20px rgba(74,30,72,0.28))",
        }}
      >
        <path d="M50,2 Q54,46 98,50 Q54,54 50,98 Q46,54 2,50 Q46,46 50,2 Z" fill="#4A1E48" />
      </svg>
      <svg
        width="176"
        height="176"
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          right: "8%",
          bottom: "10%",
          transform: `rotate(${(-starRot).toFixed(2)}deg) scale(${arcP.toFixed(4)})`,
          filter: "drop-shadow(0 10px 20px rgba(74,30,72,0.28))",
        }}
      >
        <path d="M50,2 Q54,46 98,50 Q54,54 50,98 Q46,54 2,50 Q46,46 50,2 Z" fill="#4A1E48" />
      </svg>

      <Audio
        src={staticFile("audio/bgm_114bpm.wav")}
        volume={(f) => interpolate(f, [0, 3, 76, 90], [0, 0.34, 0.34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Sequence from={0} durationInFrames={14}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.62} />
      </Sequence>
      <Sequence from={36} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.8} />
      </Sequence>

      {/* Bold-italic serif line "Stop relying on platforms" */}
      <div
        style={{
          position: "absolute",
          left: "12%",
          top: "46%",
          transform: "translateY(-50%)",
          display: "flex",
          flexWrap: "wrap",
          gap: "24px",
          maxWidth: "74%",
          alignItems: "baseline",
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
                fontSize: 122,
                letterSpacing: "-0.01em",
                lineHeight: 1.08,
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
    </AbsoluteFill>
  );
};
