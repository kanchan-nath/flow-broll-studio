import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

export const BRoll4 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s (frames 0-18): dotted ring draws on
  const ringProgress = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // 0.6s (frame 18): grayscale browser-window cut-out enters (~50% wide = 920px)
  const browserP = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Magnifier glides over browser window from 0.8s (frame 24) to 3.2s (frame 96)
  const magOpacity = interpolate(frame, [24, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const magX = interpolate(frame, [24, 48, 72, 96], [-260, -80, 190, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const magY = interpolate(frame, [24, 48, 72, 96], [80, -45, 55, 20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Two #C8202A defect circles: defect 1 at 1.6s (frame 48, primary pop), defect 2 at 2.2s (frame 66)
  const defect1P = interpolate(frame, [48, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const defect2P = interpolate(frame, [66, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // 4 words at 120ms stagger (~4 frames at 30fps) starting at 1.8s (frame 54)
  const words = [
    { text: "Scans", start: 54, font: interFamily, italic: false },
    { text: "Sites.", start: 58, font: interFamily, italic: false },
    { text: "Finds", start: 62, font: playfairFamily, italic: true },
    { text: "Problems.", start: 66, font: playfairFamily, italic: true },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EEEBEF",
        backgroundImage: "radial-gradient(#C8C4CC 1.3px, transparent 1.3px)",
        backgroundSize: "28px 28px",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: 4s CC0 BGM + paper-slide whooshes + soft pops + paper tick */}
      <Audio src={staticFile("audio/bgm_openverse_4s.wav")} volume={0.36} />
      <Sequence from={18} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={24} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={48} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={66} durationInFrames={8}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.7} />
      </Sequence>

      {/* Dotted Ring on #EEEBEF paper */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <circle
          cx="845"
          cy="470"
          r={380 * ringProgress}
          fill="none"
          stroke="#B8B3BE"
          strokeWidth="2"
          strokeDasharray="5 8"
        />
      </svg>

      {/* Grayscale Browser-Window Cut-Out (~50% wide = 920px, centered at (44%, 44%)) */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          top: "44%",
          width: 920,
          height: 520,
          transform: `translate(-50%, -50%) translateY(${(1 - browserP) * 32}px) scale(${0.94 + 0.06 * browserP})`,
          opacity: browserP,
          backgroundColor: "#F6F5F7",
          borderRadius: 18,
          border: "2px solid #C8C4CC",
          boxShadow: "0 16px 36px rgba(0, 0, 0, 0.14)",
          overflow: "hidden",
        }}
      >
        {/* Browser Top Bar */}
        <div
          style={{
            height: 48,
            backgroundColor: "#DFDCE2",
            borderBottom: "1.5px solid #C8C4CC",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 10,
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#9E99A3" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#B6B1BC" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#CECAD3" }} />
          <div
            style={{
              marginLeft: 18,
              height: 26,
              width: 440,
              borderRadius: 13,
              backgroundColor: "#EEEBEF",
            }}
          />
        </div>

        {/* Grayscale Wireframe Content */}
        <div style={{ padding: "36px 44px", display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ width: "62%", height: 38, borderRadius: 8, backgroundColor: "#D4D0D8" }} />
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ flex: 1, height: 220, borderRadius: 12, backgroundColor: "#E3E0E6" }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ width: "90%", height: 24, borderRadius: 6, backgroundColor: "#D4D0D8" }} />
              <div style={{ width: "75%", height: 24, borderRadius: 6, backgroundColor: "#DFDCE2" }} />
              <div style={{ width: "84%", height: 24, borderRadius: 6, backgroundColor: "#DFDCE2" }} />
              <div style={{ width: "48%", height: 48, borderRadius: 24, backgroundColor: "#B6B1BC", marginTop: 12 }} />
            </div>
          </div>
        </div>

        {/* Two #C8202A Defect Circles on the page */}
        <div
          style={{
            position: "absolute",
            left: 340,
            top: 195,
            width: 58,
            height: 58,
            borderRadius: "50%",
            border: "5px solid #C8202A",
            backgroundColor: "rgba(200, 32, 42, 0.14)",
            transform: `translate(-50%, -50%) scale(${defect1P})`,
            opacity: defect1P,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 650,
            top: 300,
            width: 58,
            height: 58,
            borderRadius: "50%",
            border: "5px solid #C8202A",
            backgroundColor: "rgba(200, 32, 42, 0.14)",
            transform: `translate(-50%, -50%) scale(${defect2P})`,
            opacity: defect2P,
          }}
        />
      </div>

      {/* Grayscale Magnifier Gliding Over Browser */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          top: "44%",
          transform: `translate(-50%, -50%) translate(${magX}px, ${magY}px)`,
          opacity: magOpacity,
          pointerEvents: "none",
          filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.22))",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 180 180" fill="none">
          <circle cx="74" cy="74" r="54" fill="rgba(255,255,255,0.35)" stroke="#3A383E" strokeWidth="12" />
          <line x1="114" y1="114" x2="162" y2="162" stroke="#3A383E" strokeWidth="16" strokeLinecap="round" />
        </svg>
      </div>

      {/* Locked Typography at (50%, 84%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "84%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          gap: 20,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.start, w.start + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutExpo,
          });
          return (
            <span
              key={w.text}
              style={{
                fontFamily: w.font,
                fontStyle: w.italic ? "italic" : "normal",
                fontWeight: 700,
                fontSize: 78,
                letterSpacing: "-0.02em",
                color: "#0A0A0A",
                opacity: p,
                transform: `translateY(${(1 - p) * 16}px)`,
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
