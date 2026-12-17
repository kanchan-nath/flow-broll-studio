import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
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
  weights: ["800"],
  subsets: ["latin"],
});

const easeOutBack5 = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 0.85; // ~5% spring overshoot
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/**
 * 2.5D isolated storefront model with a dripping tap on its awning,
 * constructed from fetched Iconify mdi:storefront, mdi:faucet, and mdi:water-drop forms
 * with top-left key light specular highlights and 0 12px 24px drop shadow.
 */
const StorefrontWithTap = ({ dripProgress, isSettled }) => {
  // Droplet falls smoothly during active window, settles cleanly at spout tip for static hold
  const dropY = isSettled ? 0 : interpolate(dripProgress, [0, 0.25, 1], [0, 4, 86]);
  const dropScale = isSettled
    ? 0.88
    : interpolate(dripProgress, [0, 0.22, 0.85, 1], [0.45, 1.0, 0.95, 0.65]);
  const dropOpacity = isSettled
    ? 0.95
    : interpolate(dripProgress, [0, 0.12, 0.88, 1], [0.2, 1, 1, 0]);

  return (
    <svg
      width="376"
      height="376"
      viewBox="0 0 280 280"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.24))",
      }}
    >
      <defs>
        {/* Top-left key light gradients */}
        <linearGradient id="wallFront" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF8F4" />
          <stop offset="65%" stopColor="#ECE7DF" />
          <stop offset="100%" stopColor="#D7D0C5" />
        </linearGradient>
        <linearGradient id="wallSide" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C9C1B4" />
          <stop offset="100%" stopColor="#ABA294" />
        </linearGradient>
        <linearGradient id="roofTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5C626B" />
          <stop offset="100%" stopColor="#3B4047" />
        </linearGradient>
        <linearGradient id="awningRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EF7E47" />
          <stop offset="100%" stopColor="#CE5426" />
        </linearGradient>
        <linearGradient id="awningAmber" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F4C26B" />
          <stop offset="100%" stopColor="#E49C30" />
        </linearGradient>
        <linearGradient id="glassPane" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#BEE0EE" />
          <stop offset="55%" stopColor="#7BB3CC" />
          <stop offset="100%" stopColor="#4F849E" />
        </linearGradient>
        <linearGradient id="doorWood" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#494E56" />
          <stop offset="100%" stopColor="#262A30" />
        </linearGradient>
        <linearGradient id="brassTap" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE0A2" />
          <stop offset="45%" stopColor="#E49C30" />
          <stop offset="100%" stopColor="#A66A15" />
        </linearGradient>
        <linearGradient id="waterDrop" x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#A9EEFF" />
          <stop offset="45%" stopColor="#29A8DF" />
          <stop offset="100%" stopColor="#0E6B9C" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow under 2.5D storefront base */}
      <ellipse cx="144" cy="236" rx="98" ry="16" fill="rgba(0,0,0,0.16)" />

      {/* 2.5D Extruded Side Wall (right perspective depth) */}
      <polygon points="212,118 232,128 232,226 212,216" fill="url(#wallSide)" />
      {/* Base Plinth */}
      <polygon points="48,216 212,216 212,228 48,228" fill="#8E867B" />
      <polygon points="212,216 232,226 232,234 212,228" fill="#6F685F" />

      {/* Main Front Storefront Body */}
      <rect x="48" y="114" width="164" height="102" rx="4" fill="url(#wallFront)" />

      {/* Upper Parapet / Signboard Header */}
      <rect x="52" y="64" width="156" height="22" rx="4" fill="url(#roofTop)" />
      <polygon points="208,64 226,74 226,92 208,86" fill="#2A2E34" />
      {/* Glossy top-left bevel highlight on parapet */}
      <line x1="56" y1="67" x2="202" y2="67" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />

      {/* Display Shop Window (left) */}
      <rect x="64" y="138" width="84" height="58" rx="4" fill="#32373E" />
      <rect x="68" y="142" width="76" height="50" rx="2" fill="url(#glassPane)" />
      {/* Glossy diagonal specular reflection */}
      <polygon points="72,142 96,142 78,192 68,192" fill="rgba(255,255,255,0.42)" />
      <polygon points="104,142 114,142 96,192 86,192" fill="rgba(255,255,255,0.22)" />
      {/* Window sill */}
      <rect x="61" y="196" width="90" height="6" rx="2" fill="#D5CEC2" />

      {/* Shop Door (right) */}
      <rect x="160" y="138" width="38" height="78" rx="3" fill="url(#doorWood)" />
      <rect x="165" y="144" width="28" height="34" rx="2" fill="url(#glassPane)" />
      <polygon points="167,144 179,144 170,178 165,178" fill="rgba(255,255,255,0.38)" />
      {/* Door handle */}
      <circle cx="192" cy="184" r="2.6" fill="#F2BB6D" />

      {/* 2.5D Striped Awning (adapted from mdi:storefront scalloped awning geometry) */}
      <polygon points="50,86 210,86 226,120 34,120" fill="#B5441C" />
      {/* Awning stripes */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const topX = 52 + i * 26;
        const botX = 36 + i * 31.3;
        const isAmber = i % 2 === 1;
        return (
          <g key={i}>
            <polygon
              points={`${topX},86 ${topX + 26},86 ${botX + 31.3},120 ${botX},120`}
              fill={isAmber ? "url(#awningAmber)" : "url(#awningRed)"}
            />
            {/* Scallop cap */}
            <path
              d={`M ${botX} 120 A 15.65 11 0 0 0 ${botX + 31.3} 120 Z`}
              fill={isAmber ? "#D88E22" : "#B8431B"}
            />
          </g>
        );
      })}
      {/* Specular highlight edge along top of awning */}
      <line x1="52" y1="88" x2="208" y2="88" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />

      {/* Dripping Tap mounted cleanly on the right edge of the awning (scaled mdi:faucet path) */}
      <g transform="translate(174, 58) scale(3.15)">
        {/* Compact brass collar mounted onto the awning */}
        <rect x="4.5" y="10.2" width="5.2" height="4.2" rx="1" fill="#8C5911" />
        {/* mdi:faucet exact solid path rendered with 2.5D brass gradient */}
        <path
          d="M19 14v2h-3v-1.72zm0-1c0-1.1-1-2-2.2-2H10v-1H5v11h5v-7.09zM5 9h5V7l5.36-1.79a.932.932 0 1 0-.61-1.76L5 7z"
          fill="url(#brassTap)"
          stroke="#7A4C0C"
          strokeWidth="0.35"
        />
        {/* Specular highlight along top of faucet neck */}
        <path
          d="M10.5 11.4 L16.5 11.4"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
      </g>

      {/* Animated Water Droplet dripping from tap spout (exact mdi:water-drop path) */}
      <g
        transform={`translate(216, ${108 + dropY}) scale(${1.35 * dropScale})`}
        opacity={dropOpacity}
      >
        <path
          d="M12 20a6 6 0 0 1-6-6c0-4 6-10.75 6-10.75S18 10 18 14a6 6 0 0 1-6 6"
          fill="url(#waterDrop)"
          stroke="#0A547C"
          strokeWidth="0.7"
        />
        {/* Glossy specular glint on droplet */}
        <ellipse
          cx="10.2"
          cy="13.8"
          rx="1.2"
          ry="2.3"
          transform="rotate(-14 10.2 13.8)"
          fill="rgba(255,255,255,0.75)"
        />
      </g>
    </svg>
  );
};

export const Batch_Timeline_1_SilenceCut_2_1 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0.0s - 0.6s (frames 0 - 18): #FCFCFC bg_hook field -> settles into #D8D8D8 paper by 0.6s
  const bgProgress = interpolate(frame, [10, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgVal = Math.round(interpolate(bgProgress, [0, 1], [252, 216]));
  const bgColor = `rgb(${bgVal}, ${bgVal}, ${bgVal})`;
  const studioLightOpacity = interpolate(bgProgress, [0, 1], [0.25, 1]);

  // 0.6s - 1.1s (frames 18 - 33): 1px dotted ring draws on at (48%, 34%), 38% wide (~410px)
  const ringDiameter = 410;
  const ringRadius = ringDiameter / 2 - 4;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDrawProgress = easeOutCubic(
    interpolate(frame, [18, 33], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const ringDashOffset = ringCircumference * (1 - ringDrawProgress);

  // Storefront model rises into circular mask from 0.6s (frame 18) with ~300ms settle + 5% overshoot
  const propEnterP = interpolate(frame, [18, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propSpring = easeOutBack5(propEnterP);
  const propTranslateY = interpolate(propSpring, [0, 1], [240, 6]);
  const propOpacity = interpolate(frame, [18, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propBlur = 6 * (1 - easeOutCubic(propEnterP));

  // Primary pop at 1.2s (frame 36) -> ~300ms settle (9 frames), 5% overshoot
  const popP = interpolate(frame, [36, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const propScale = frame < 36 ? 1 : 1 + 0.05 * Math.sin(popP * Math.PI);

  // Two clean drip cycles between frame 24 and 68, settled static at frame 72+ (2.4s-3.0s hold)
  const isSettled = frame >= 70;
  const dripProgress =
    frame < 24
      ? 0
      : frame < 46
      ? (frame - 24) / 22
      : frame < 68
      ? (frame - 46) / 22
      : 1;

  // Numeral "20" counts up 0 -> 20 between 0.6s (frame 18) and 2.1s (frame 63)
  const numEnterP = interpolate(frame, [18, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numSpring = easeOutBack5(numEnterP);
  const numSlideY = 10 * (1 - numSpring);
  const numBlur = 8 * (1 - easeOutCubic(numEnterP));
  const numOpacity = interpolate(frame, [18, 23], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const countProgress = easeOutCubic(
    interpolate(frame, [18, 63], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const currentNum = Math.round(countProgress * 20);

  // Primary pop pulse on numeral when reaching 20 / primary pop emphasis
  const numPopP = interpolate(frame, [62, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numScale = frame >= 62 && frame <= 70 ? 1 + 0.05 * Math.sin(numPopP * Math.PI) : 1;

  // Words "Leaking" (1.2s = frame 36) and "Businesses" (1.4s = frame 42, exact 200ms stagger)
  // Reveal from 8px blur to sharp with 10px upward slide, springy 5% overshoot with ~300ms (9 frames) settle
  const words = [
    { text: "Leaking", startFrame: 36 },
    { text: "Businesses", startFrame: 42 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        overflow: "hidden",
      }}
    >
      {/* Top-left key light soft studio illumination (locked, static after 0.6s) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 24% 20%, rgba(255,255,255,0.28) 0%, rgba(216,216,216,0.0) 68%)",
          opacity: studioLightOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Faint 36px #CCCCCC square grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, #CCCCCC 1px, transparent 1px),
            linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          opacity: 0.9,
          pointerEvents: "none",
        }}
      />

      {/* Sound Design: Openverse CC0 light instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 3, 76, 90], [0, 0.36, 0.36, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={18} durationInFrames={12}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={18} durationInFrames={36}>
        <Audio
          src={staticFile("audio/tick_counter.wav")}
          volume={(f) =>
            interpolate(f, [0, 30, 36], [0.55, 0.55, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      <Sequence from={36} durationInFrames={10}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.45} />
      </Sequence>

      {/* 1px Dotted Ring + Masked 2.5D Storefront Model at (48%, 34%) */}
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
            strokeWidth={1.25}
            strokeDasharray="4 6"
            strokeDashoffset={ringDashOffset}
            opacity={frame >= 18 ? 0.72 : 0}
          />
        </svg>

        {/* Circular Mask for Rising Storefront Model */}
        <div
          style={{
            width: ringDiameter - 14,
            height: ringDiameter - 14,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              opacity: propOpacity,
              filter: `blur(${propBlur.toFixed(2)}px)`,
              transform: `translateY(${propTranslateY.toFixed(2)}px) scale(${propScale.toFixed(4)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StorefrontWithTap dripProgress={dripProgress} isSettled={isSettled} />
          </div>
        </div>
      </div>

      {/* Soft radial #F2BB6D glow behind numeral "20" */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "62%",
          width: 460,
          height: 220,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(ellipse at center, rgba(242, 187, 109, 0.7) 0%, rgba(242, 187, 109, 0.28) 42%, rgba(242, 187, 109, 0) 74%)",
          filter: "blur(16px)",
          opacity: numOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Rounded geometric sans #E49C30 numeral "20" at (48%, 56%) */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "56%",
          transform: `translate(-50%, 0) translateY(${numSlideY.toFixed(2)}px) scale(${numScale.toFixed(
            4
          )})`,
          fontFamily: nunitoFamily,
          fontSize: 138,
          fontWeight: 800,
          lineHeight: 1,
          color: "#E49C30",
          opacity: numOpacity,
          filter: `blur(${numBlur.toFixed(2)}px)`,
          textShadow: "0 0 28px rgba(242, 187, 109, 0.6), 0 10px 22px rgba(0, 0, 0, 0.12)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {currentNum}
      </div>

      {/* "Leaking Businesses" bold-italic serif #111111 below numeral */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "73%",
          transform: "translate(-50%, 0)",
          display: "flex",
          gap: 24,
          alignItems: "baseline",
          whiteSpace: "nowrap",
        }}
      >
        {words.map((w) => {
          const p = interpolate(frame, [w.startFrame, w.startFrame + 9], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const s = easeOutBack5(p);
          const opacity = interpolate(frame, [w.startFrame, w.startFrame + 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const blur = 8 * (1 - easeOutCubic(p));
          const slideY = 10 * (1 - s);
          return (
            <span
              key={w.text}
              style={{
                fontFamily: playfairFamily,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 88,
                lineHeight: 1.1,
                color: "#111111",
                opacity,
                filter: `blur(${blur.toFixed(2)}px)`,
                transform: `translateY(${slideY.toFixed(2)}px)`,
                textShadow: "0 8px 18px rgba(0, 0, 0, 0.08)",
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
