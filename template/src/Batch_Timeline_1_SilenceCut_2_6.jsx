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
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

const { fontFamily: playfairFamily } = loadPlayfair("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: poppinsFamily } = loadPoppins("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

// Strict monotonic non-bouncing easing curves (zero overshoot)
const easeOutCubic = Easing.bezier(0.22, 1, 0.36, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

// Solid Iconify mdi: paths fetched via template/scripts/fetch_iconify.py -> public/assets/*.svg
const ICON_PATHS = {
  email:
    "m20 8l-8 5l-8-5V6l8 5l8-5m0-2H4c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2",
  stamper:
    "M12 3a3 3 0 0 0-3 3c0 3 5 7-3 7a2 2 0 0 0-2 2v2h16v-2a2 2 0 0 0-2-2c-8 0-3-4-3-7c0-2-1.34-3-3-3M6 19v2h12v-2z",
};

// Thin dark sweeping arc lines framing the carousel cleanly inside safe bounds (8%-92%)
const SWEEP_ARCS = [
  {
    id: "arc-top",
    d: "M 210 385 A 790 420 0 0 1 1690 340",
    length: 1580,
    stroke: "#2C2A2A",
    width: 2.0,
    opacity: 0.44,
    start: 0,
    end: 16,
  },
  {
    id: "arc-left-sweep",
    d: "M 185 690 A 560 440 0 0 1 680 185",
    length: 840,
    stroke: "#383535",
    width: 1.6,
    opacity: 0.34,
    start: 2,
    end: 17,
  },
  {
    id: "arc-right-sweep",
    d: "M 1290 805 A 620 420 0 0 0 1720 410",
    length: 760,
    stroke: "#262424",
    width: 1.75,
    opacity: 0.36,
    start: 4,
    end: 18,
  },
];

// Deterministic halftone dot field behind the carousel ring around (50%, 48%)
const HALFTONE_DOTS = (() => {
  const dots = [];
  const cols = 29;
  const rows = 15;
  const spacingX = 36;
  const spacingY = 30;
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 1 ? spacingX * 0.5 : 0;
      const dx = (c - cx) / (cols * 0.48);
      const dy = (r - cy) / (rows * 0.48);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= 1.02) {
        const radius = Math.max(1.5, 6.2 * (1 - dist * 0.74));
        const alpha = Math.max(0.10, 0.38 * (1 - dist * 0.70));
        dots.push({
          key: `${r}-${c}`,
          x: 960 + (c - cx) * spacingX + offsetX - spacingX * 0.25,
          y: 492 + (r - cy) * spacingY,
          r: radius,
          alpha,
        });
      }
    }
  }
  return dots;
})();

// Five identical grayscale envelope cut-outs on the ring around (50%, 48%)
const ENVELOPE_COUNT = 5;
const RING_CX = 960; // 50% of 1920
const RING_CY = 492; // ~45.6%-48% center so front envelope stays well above y=82% text
const RING_RX = 420; // Wide clean ring keeping all 5 envelopes separated and inside x 8%-92%
const RING_RY = 135; // Clean 3D depth separation with zero card overlap

/**
 * Tactile grayscale paper-cut envelope prop built from fetched mdi:email silhouette,
 * lit with soft front-left key light and crisp collage edge thickness.
 */
const GrayscaleEnvelopeCutout = ({
  depth,
  stamped,
  stampImpactScale,
  stampInkOpacity,
  popPulse,
}) => {
  const fillLight = Math.round(234 + depth * 16); // #EAEAEA .. #FAFAFA
  const fillMid = Math.round(196 + depth * 22); // #C4C4C4 .. #DADADA
  const shadowOpacity = (0.14 + depth * 0.14).toFixed(3);
  const shadowBlur = Math.round(14 + depth * 12);
  const shadowY = Math.round(10 + depth * 10);

  return (
    <div
      style={{
        position: "relative",
        width: 214,
        height: 156,
        borderRadius: 18,
        background: `linear-gradient(135deg, rgb(${fillLight},${fillLight},${fillLight}) 0%, rgb(${fillMid},${fillMid},${fillMid}) 100%)`,
        border: "2.5px solid rgba(255, 255, 255, 0.88)",
        boxShadow: `6px ${shadowY}px ${shadowBlur}px rgba(0, 0, 0, ${shadowOpacity}), inset 2px 2px 4px rgba(255, 255, 255, 0.92), inset -2px -3px 6px rgba(90, 86, 86, 0.18)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Subtle paper-cut inner bevel frame */}
      <div
        style={{
          position: "absolute",
          inset: 7,
          borderRadius: 12,
          border: "1px solid rgba(80, 76, 76, 0.16)",
          pointerEvents: "none",
        }}
      />

      {/* Solid Iconify mdi:email vector cut-out */}
      <svg
        width="162"
        height="120"
        viewBox="0 0 24 24"
        style={{
          filter: "drop-shadow(1px 2px 2px rgba(0, 0, 0, 0.14))",
        }}
      >
        <defs>
          <linearGradient id="envBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6E6B6B" />
            <stop offset="52%" stopColor="#4F4C4C" />
            <stop offset="100%" stopColor="#353333" />
          </linearGradient>
        </defs>
        <path fill="url(#envBodyGrad)" d={ICON_PATHS.email} />
      </svg>

      {/* Primary 2.0s pop halo pulse on the stamped envelope */}
      {stamped && popPulse > 0 && popPulse < 1 && (
        <div
          style={{
            position: "absolute",
            inset: -14,
            borderRadius: 26,
            border: "3px solid #222222",
            transform: `scale(${(1 + popPulse * 0.24).toFixed(4)})`,
            opacity: (1 - popPulse) * 0.55,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Black geometric ink stamp imprint (no extra words) */}
      {stamped && stampInkOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            right: 16,
            bottom: 14,
            width: 66,
            height: 66,
            transform: `rotate(-14deg) scale(${stampImpactScale.toFixed(4)})`,
            opacity: stampInkOpacity,
            pointerEvents: "none",
          }}
        >
          <svg width="66" height="66" viewBox="0 0 66 66">
            {/* Outer stamped ink seal */}
            <circle
              cx="33"
              cy="33"
              r="28"
              fill="rgba(22, 22, 22, 0.92)"
              stroke="#141414"
              strokeWidth="2.5"
              strokeDasharray="6 2"
            />
            <circle
              cx="33"
              cy="33"
              r="22"
              fill="none"
              stroke="#EAEAEA"
              strokeWidth="2"
            />
            {/* Bold geometric X / seal mark inside black stamp */}
            <path
              d="M 24 24 L 42 42 M 42 24 L 24 42"
              stroke="#F2F2F2"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

export const Batch_Timeline_1_SilenceCut_2_6 = () => {
  const frame = useCurrentFrame();

  // Slow orthographic 50mm push-in from 0.0s (frame 0) to 4.4s (frame 132), static hold 4.4s-5.0s
  const pushProgress = interpolate(frame, [0, 132], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOutCubic,
  });
  const cameraScale = 1.0 + 0.042 * pushProgress;

  // 0.6s-4.4s VISUAL PROOF: Halftone dots fade in cleanly around (50%, 48%)
  const halftoneOpacity = interpolate(frame, [16, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Ring guide appearance at 0.6s
  const ringOpacity = interpolate(frame, [18, 28], [0, 0.48], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Five envelopes land onto the ring at 0.6s (frames 18-30) with zero bounce
  const envelopesEnter = interpolate(frame, [18, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Carousel rotation timeline:
  // Phase A (frames 18-52): rotates +72 deg (2*PI/5) so Envelope 0 lands at front center (PI/2) before 1.8s stamp
  // Phase B (frames 70-128): rotates +72 deg (2*PI/5) so stamped Envelope 0 advances symmetrically to front-left while fresh Envelope 4 takes front-center, zero overlap
  const rotPhaseA = interpolate(frame, [18, 52], [0, (2 * Math.PI) / 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOutCubic,
  });
  const rotPhaseB = interpolate(frame, [70, 128], [0, (2 * Math.PI) / 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOutCubic,
  });
  const baseAngle = Math.PI / 2 - (2 * Math.PI) / 5 + rotPhaseA + rotPhaseB;

  // 3D Stamper prop descends onto front envelope for 1.8s (frame 54) impact, then lifts cleanly away
  const stamperPresent = frame >= 42 && frame <= 74;
  const stamperIn = interpolate(frame, [42, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const stamperOut = interpolate(frame, [58, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeInOutCubic,
  });
  const stamperLift = frame < 58 ? (1 - stamperIn) * 145 : stamperOut * 165;
  const stamperOpacity =
    frame < 42
      ? 0
      : frame < 58
      ? interpolate(frame, [42, 47], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [62, 74], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Black stamp imprint on Envelope 0 at 1.8s (frame 54)
  const stampHit = frame >= 54;
  const stampInkOpacity = interpolate(frame, [54, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampImpactRaw = interpolate(frame, [54, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });
  const stampImpactScale = 1.16 - 0.16 * stampImpactRaw;

  // Primary pop at 2.0s (frame 60)
  const popPulse = interpolate(frame, [60, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Compute sorted envelope items by depth (back-to-front painter's order)
  const envelopeItems = Array.from({ length: ENVELOPE_COUNT }, (_, idx) => {
    const angle = baseAngle + idx * ((2 * Math.PI) / ENVELOPE_COUNT);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const depth = (sinA + 1) / 2; // 0 (back) .. 1 (front)
    const x = RING_CX + RING_RX * cosA;
    const y = RING_CY + RING_RY * sinA;
    const scale = (0.72 + 0.36 * depth) * (0.86 + 0.14 * envelopesEnter);
    return { idx, x, y, depth, scale };
  }).sort((a, b) => a.depth - b.depth);

  // Locked Typography: "Rotate. Never Spam." at (50%, 82%)
  // Focus-pull word reveals with NO bounce and 150ms (4.5f) stagger starting at primary pop 2.0s (frame 60)
  const words = [
    {
      text: "Rotate.",
      start: 60,
      font: playfairFamily,
      weight: 700,
      size: 92,
      tracking: "-0.02em",
    },
    {
      text: "Never",
      start: 64.5,
      font: poppinsFamily,
      weight: 600,
      size: 62,
      tracking: "-0.015em",
    },
    {
      text: "Spam.",
      start: 69,
      font: poppinsFamily,
      weight: 700,
      size: 62,
      tracking: "-0.015em",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 48%, #EEEEEE 0%, #CFCBCB 52%, #9B9493 100%)",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: ~99 BPM light instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_5s.wav")}
        volume={(f) =>
          interpolate(f, [0, 6, 128, 150], [0, 0.32, 0.32, 0.0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Soft whooshes on arc sweeps and rotation */}
      <Sequence from={1} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={26} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={74} durationInFrames={16}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.35} />
      </Sequence>

      {/* Tactile thumps on prop landing (0.6s) and black stamp impact (1.8s) */}
      <Sequence from={18} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.72} />
      </Sequence>
      <Sequence from={54} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.86} />
      </Sequence>

      {/* Soft pop on primary keyword reveal (2.0s) */}
      <Sequence from={60} durationInFrames={8}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.78} />
      </Sequence>

      {/* Soft front-left key light studio illumination */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 24% 20%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.0) 62%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle editorial collage paper grain (locked, zero jitter) */}
      <AbsoluteFill
        style={{
          opacity: 0.045,
          backgroundImage:
            "radial-gradient(#222222 0.75px, transparent 0.75px), radial-gradient(#FFFFFF 0.6px, transparent 0.6px)",
          backgroundSize: "18px 18px",
          backgroundPosition: "0 0, 9px 9px",
          pointerEvents: "none",
        }}
      />

      {/* Orthographic 50mm Camera Container (slow push-in 0.0s-4.4s, frozen 4.4s-5.0s) */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale.toFixed(5)})`,
          transformOrigin: "50% 48%",
        }}
      >
        {/* Halftone dot field behind carousel around (50%, 48%) */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            opacity: halftoneOpacity,
            pointerEvents: "none",
          }}
        >
          {HALFTONE_DOTS.map((d) => (
            <circle
              key={d.key}
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill="#4E4A4A"
              opacity={d.alpha}
            />
          ))}
        </svg>

        {/* Thin dark sweeping arc lines + subtle ring guide */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          {SWEEP_ARCS.map((arc) => {
            const p = interpolate(frame, [arc.start, arc.end], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            });
            return (
              <path
                key={arc.id}
                d={arc.d}
                fill="none"
                stroke={arc.stroke}
                strokeWidth={arc.width}
                strokeLinecap="round"
                strokeDasharray={arc.length}
                strokeDashoffset={(arc.length * (1 - p)).toFixed(2)}
                opacity={arc.opacity}
              />
            );
          })}

          {/* Carousel orbit guide ring centered at (50%, 48%) */}
          <ellipse
            cx={RING_CX}
            cy={RING_CY}
            rx={RING_RX}
            ry={RING_RY}
            fill="none"
            stroke="#3B3838"
            strokeWidth="1.6"
            strokeDasharray="6 9"
            opacity={ringOpacity}
          />
        </svg>

        {/* Five identical grayscale envelope cut-outs on the carousel ring */}
        {envelopeItems.map((item) => (
          <div
            key={item.idx}
            style={{
              position: "absolute",
              left: item.x,
              top: item.y,
              transform: `translate(-50%, -50%) scale(${item.scale.toFixed(4)})`,
              opacity: envelopesEnter,
              pointerEvents: "none",
            }}
          >
            <GrayscaleEnvelopeCutout
              depth={item.depth}
              stamped={item.idx === 0 && stampHit}
              stampImpactScale={stampImpactScale}
              stampInkOpacity={stampInkOpacity}
              popPulse={popPulse}
            />
          </div>
        ))}

        {/* 3D Grayscale Stamper Prop descending onto front envelope stamp target at 1.8s (frame 54) */}
        {stamperPresent && (
          <div
            style={{
              position: "absolute",
              left: RING_CX + 63,
              top: RING_CY + RING_RY - 14 - stamperLift,
              transform: "translate(-50%, -50%)",
              opacity: stamperOpacity,
              pointerEvents: "none",
              filter: "drop-shadow(8px 16px 20px rgba(0, 0, 0, 0.28))",
            }}
          >
            <svg width="142" height="142" viewBox="0 0 24 24">
              <defs>
                <linearGradient
                  id="stamperGrad"
                  x1="15%"
                  y1="0%"
                  x2="85%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#6B6868" />
                  <stop offset="55%" stopColor="#2E2C2C" />
                  <stop offset="100%" stopColor="#141414" />
                </linearGradient>
              </defs>
              <path
                fill="url(#stamperGrad)"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="0.45"
                d={ICON_PATHS.stamper}
              />
            </svg>
          </div>
        )}

        {/* Locked Typography at (50%, 82%): "Rotate. Never Spam." */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "82%",
            transform: "translate(-50%, -50%)",
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: 24,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          {words.map((w) => {
            const p = interpolate(frame, [w.start, w.start + 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutCubic,
            });
            const blurPx = 11 * (1 - p);
            const scaleVal = 1.06 - 0.06 * p;
            return (
              <span
                key={w.text}
                style={{
                  fontFamily: w.font,
                  fontWeight: w.weight,
                  fontSize: w.size,
                  letterSpacing: w.tracking,
                  lineHeight: 1.0,
                  color: "#222222",
                  display: "inline-block",
                  opacity: p,
                  filter: `blur(${blurPx.toFixed(2)}px)`,
                  transform: `scale(${scaleVal.toFixed(4)})`,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
