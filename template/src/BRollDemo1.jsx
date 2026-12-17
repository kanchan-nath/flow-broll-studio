import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: nunitoFamily } = loadNunito("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export const BRollDemo1 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0.0s - 0.6s: #FCFCFC bg_hook field -> #D8D8D8 paper
  const bgProgress = interpolate(frame, [12, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgVal = Math.round(interpolate(bgProgress, [0, 1], [252, 216]));
  const bgColor = `rgb(${bgVal}, ${bgVal}, ${bgVal})`;

  // 0.6s (frame 18): 1px dotted ring draws on at (48%, 34%), 38% wide (~410px diameter)
  const ringDiameter = 410;
  const ringRadius = ringDiameter / 2 - 4;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDrawProgress = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringDashOffset = ringCircumference * (1 - ringDrawProgress);

  // Storefront prop rises into circular mask (starts frame 20), primary pop at 1.2s (frame 36)
  const propSpring = spring({
    frame: Math.max(0, Math.min(frame, 72) - 20),
    fps,
    config: { damping: 12, stiffness: 140, mass: 0.9 },
  });
  const propTranslateY = interpolate(propSpring, [0, 1], [185, 0]);
  const propOpacity = interpolate(frame, [20, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const popSpring = spring({
    frame: Math.max(0, Math.min(frame, 72) - 36),
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.7 },
  });
  const propScale =
    frame < 36 || frame >= 72
      ? 1
      : interpolate(popSpring, [0, 0.5, 1], [1, 1.05, 1]);

  // Numeral "20" counts up 0 -> 20 between frame 18 (0.6s) and frame 63 (2.1s)
  const countProgress = interpolate(frame, [18, 63], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const currentNum = Math.round((1 - Math.pow(1 - countProgress, 1.35)) * 20);
  const numOpacity = interpolate(frame, [18, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Words "Leaking" (1.4s = frame 42) and "Businesses" (1.6s = frame 48, 200ms stagger)
  const words = [
    { text: "Leaking", startFrame: 42 },
    { text: "Businesses", startFrame: 48 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        backgroundImage: `
          radial-gradient(circle at 12% 8%, rgba(255,255,255,0.12), transparent 65%),
          linear-gradient(to right, #CCCCCC 1px, transparent 1px),
          linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 36px 36px, 36px 36px",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/bgm_114bpm.wav")} volume={0.45} />
      <Sequence from={18} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={18} durationInFrames={46}>
        <Audio src={staticFile("audio/tick_counter.wav")} volume={0.58} />
      </Sequence>

      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "34%",
          width: ringDiameter,
          height: ringDiameter,
          transform: "translate(-50%, -50%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={ringDiameter}
          height={ringDiameter}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <circle
            cx={ringDiameter / 2}
            cy={ringDiameter / 2}
            r={ringRadius}
            fill="none"
            stroke="#111111"
            strokeWidth={1.5}
            strokeDasharray="4 6"
            strokeDashoffset={ringDashOffset}
            opacity={frame >= 18 ? 0.65 : 0}
          />
        </svg>

        <div
          style={{
            width: ringDiameter - 16,
            height: ringDiameter - 16,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img
            src={staticFile("assets/storefront_demo_prop.png")}
            style={{
              width: 344,
              height: "auto",
              opacity: propOpacity,
              transform: `translateY(${propTranslateY}px) scale(${propScale})`,
              filter: "drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.22))",
            }}
          />
        </div>
      </div>

      {/* Soft pure #F2BB6D radial glow */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "59%",
          width: 420,
          height: 220,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(242,187,109,0.58) 0%, rgba(242,187,109,0) 70%)",
          filter: "blur(36px)",
          opacity: numOpacity,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "55%",
          transform: "translate(-50%, 0)",
          fontFamily: nunitoFamily,
          fontSize: 142,
          fontWeight: 800,
          lineHeight: 1,
          color: "#E49C30",
          opacity: numOpacity,
          textShadow: "0 0 26px rgba(242, 187, 109, 0.65)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {currentNum}
      </div>

      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "72%",
          transform: "translate(-50%, 0)",
          display: "flex",
          gap: 26,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const s = spring({
            frame: Math.max(0, Math.min(frame, 72) - w.startFrame),
            fps,
            config: { damping: 14, stiffness: 170, mass: 0.8 },
          });
          const opacity = interpolate(frame, [w.startFrame, w.startFrame + 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const blur = interpolate(s, [0, 1], [8, 0]);
          const slideY = interpolate(s, [0, 1], [10, 0]);
          return (
            <span
              key={w.text}
              style={{
                fontFamily: playfairFamily,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 82,
                lineHeight: 1.1,
                color: "#111111",
                opacity,
                filter: `blur(${blur}px)`,
                transform: `translateY(${slideY}px)`,
                display: "inline-block",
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
