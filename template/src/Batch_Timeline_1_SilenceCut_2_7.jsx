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

const { fontFamily: interFamily } = loadInter("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

// Exact cubic-bezier(0.16, 1, 0.3, 1) easing per prompt spec
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

// Solid mdi:star path fetched via template/scripts/fetch_iconify.py -> public/assets/star.svg
const STAR_PATH =
  "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2L9.19 8.62L2 9.24l5.45 4.73L5.82 21z";

// Composition geometry inside safe bounds x 8%-92% (153.6..1766.4), y 8%-92% (86.4..993.6)
const CENTER_X = 960;
const CENTER_Y = 475;
const OUTER_FAINT_RADIUS = 365;
const RING_RADIUS = 225;
const RING_STROKE = 26;
const STAR_ORBIT_RADIUS = 304;

// 5 stars arranged around upper rim of counter ring; star 3 pops at 1.6s (frame 96)
const STARS = [
  { id: "star-1", angleDeg: -160, startFrame: 60, size: 68, primaryPop: false },
  { id: "star-2", angleDeg: -125, startFrame: 78, size: 74, primaryPop: false },
  { id: "star-3", angleDeg: -90, startFrame: 96, size: 84, primaryPop: true },
  { id: "star-4", angleDeg: -55, startFrame: 114, size: 74, primaryPop: false },
  { id: "star-5", angleDeg: -20, startFrame: 132, size: 68, primaryPop: false },
];

// Counter ticks across the 20 -> 200 climb (0.7s..2.7s)
const COUNTER_TICKS = [48, 66, 84, 102, 120, 138, 156];

export const Batch_Timeline_1_SilenceCut_2_7 = () => {
  const frame = useCurrentFrame();

  // 0.0s-0.6s SNAP-IN (frames 0..36): faint #FCECEC ring
  const snapRingP = interpolate(frame, [0, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const snapRingCirc = 2 * Math.PI * OUTER_FAINT_RADIUS;

  // 0.6s-3.4s VISUAL PROOF (frames 36..204): counter ring rises & arc sweeps
  const ringRiseP = interpolate(frame, [36, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // Arc sweeps from 0.08 to 0.86 of full circle over frames 42..168
  const arcSweepP = interpolate(frame, [42, 168], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const ringCirc = 2 * Math.PI * RING_RADIUS;
  const arcFraction = 0.86 * arcSweepP;

  // Primary pop at 1.6s (frame 96) settles back to 1.0 well before 3.4s hold (frame 204)
  const popUp = interpolate(frame, [96, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const popDown = interpolate(frame, [108, 132], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const primaryPulse =
    frame < 96 ? 1 : frame <= 108 ? 1 + 0.035 * popUp : 1 + 0.035 * (1 - popDown);

  // Number inside ring counts from 20 to 200+ (frames 42..168), then locks exact "20-200+" by frame 192 (3.2s)
  const countP = interpolate(frame, [42, 168], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });
  const currentCount = Math.round(20 + 180 * countP);

  const rangePrefixP = interpolate(frame, [166, 194], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const numberRevealP = interpolate(frame, [38, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  // "Reviews" neo-grotesque weight 500 #5C5C5C below the ring (frames 56..82)
  const reviewsP = interpolate(frame, [56, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutExpo,
  });

  const counterTranslateY = (1 - ringRiseP) * 54;
  const counterScale = (0.86 + 0.14 * ringRiseP) * primaryPulse;

  const rightLabel = currentCount >= 200 ? "200+" : `${currentCount}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FCFCFC",
        overflow: "hidden",
      }}
    >
      {/* Sound Design: ~71 BPM light instrumental pulse + timed SFX */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        volume={(f) =>
          interpolate(f, [0, 8, 204, 240], [0, 0.36, 0.36, 0.16], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Airy whooshes on SNAP-IN ring, VISUAL PROOF rise, and 20-200+ lock swap */}
      <Sequence from={2} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={36} durationInFrames={30}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={166} durationInFrames={28}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.34} />
      </Sequence>

      {/* Counter ticks as number climbs from 20 to 200+ */}
      {COUNTER_TICKS.map((tickFrame) => (
        <Sequence key={tickFrame} from={tickFrame} durationInFrames={6}>
          <Audio src={staticFile("audio/tick_counter.wav")} volume={0.42} />
        </Sequence>
      ))}

      {/* Crisp ticks on "Reviews" reveal and final "20-200+" lock */}
      <Sequence from={56} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={168} durationInFrames={5}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.62} />
      </Sequence>

      {/* Soft pops on each of the 5 #22C55E stars (primary pop at 1.6s = frame 96) */}
      {STARS.map((star) => (
        <Sequence key={star.id} from={star.startFrame} durationInFrames={10}>
          <Audio
            src={staticFile("audio/soft_pop.wav")}
            volume={star.primaryPop ? 0.88 : 0.65}
          />
        </Sequence>
      ))}

      {/* 0.0s-0.6s SNAP-IN: Faint #FCECEC ring */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          transform: `scale(${primaryPulse.toFixed(5)})`,
          transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
        }}
      >
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={OUTER_FAINT_RADIUS * (0.78 + 0.22 * snapRingP)}
          fill="none"
          stroke="#FCECEC"
          strokeWidth={4}
          strokeDasharray={snapRingCirc}
          strokeDashoffset={snapRingCirc * (1 - snapRingP)}
          opacity={snapRingP}
        />
      </svg>

      {/* 0.6s-3.4s VISUAL PROOF: Counter ring (#D0D0D0 track, #FC6C4C arc) + 5 #22C55E stars */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: ringRiseP,
          transform: `translateY(${counterTranslateY.toFixed(
            2
          )}px) scale(${counterScale.toFixed(5)})`,
          transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
        }}
      >
        {/* #D0D0D0 track */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={RING_RADIUS}
          fill="none"
          stroke="#D0D0D0"
          strokeWidth={RING_STROKE}
        />

        {/* #FC6C4C arc starting from 12 o'clock (-90deg) */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={RING_RADIUS}
          fill="none"
          stroke="#FC6C4C"
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={ringCirc}
          strokeDashoffset={ringCirc * (1 - arcFraction)}
          transform={`rotate(-90 ${CENTER_X} ${CENTER_Y})`}
        />

        {/* Five #22C55E stars popping around rim */}
        {STARS.map((star) => {
          const popP = interpolate(
            frame,
            [star.startFrame, star.startFrame + 20],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOutExpo,
            }
          );

          // Crisp scale settle (overshoots slightly via extra impulse on primary star, settles to 1.0 by +24f)
          let starScale = popP;
          if (star.primaryPop && frame >= star.startFrame) {
            const overshootUp = interpolate(
              frame,
              [star.startFrame, star.startFrame + 10],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutExpo }
            );
            const overshootDown = interpolate(
              frame,
              [star.startFrame + 10, star.startFrame + 28],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutExpo }
            );
            starScale =
              frame <= star.startFrame + 10
                ? 1.18 * overshootUp
                : 1.18 - 0.18 * overshootDown;
          }

          const rad = (star.angleDeg * Math.PI) / 180;
          const sx = CENTER_X + STAR_ORBIT_RADIUS * Math.cos(rad);
          const sy = CENTER_Y + STAR_ORBIT_RADIUS * Math.sin(rad);
          const scaleFactor = (star.size / 24) * starScale;

          return (
            <g
              key={star.id}
              opacity={popP}
              transform={`translate(${sx.toFixed(2)}, ${sy.toFixed(
                2
              )}) scale(${scaleFactor.toFixed(4)}) translate(-12, -12)`}
            >
              <path fill="#22C55E" d={STAR_PATH} />
            </g>
          );
        })}
      </svg>

      {/* Locked Typography: '20-200+' bold #040404 inside the ring */}
      <div
        style={{
          position: "absolute",
          left: CENTER_X,
          top: CENTER_Y,
          transform: `translate(-50%, calc(-50% + ${counterTranslateY.toFixed(
            2
          )}px)) scale(${counterScale.toFixed(5)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          whiteSpace: "nowrap",
          opacity: numberRevealP,
          filter:
            numberRevealP >= 0.999
              ? "none"
              : `blur(${((1 - numberRevealP) * 14).toFixed(2)}px)`,
        }}
      >
        {rangePrefixP > 0.001 && (
          <span
            style={{
              fontFamily: interFamily,
              fontWeight: 700,
              fontSize: 78,
              letterSpacing: "-0.03em",
              color: "#040404",
              display: "inline-block",
              maxWidth: `${(rangePrefixP * 140).toFixed(1)}px`,
              overflow: "hidden",
              opacity: rangePrefixP,
              filter:
                rangePrefixP >= 0.999
                  ? "none"
                  : `blur(${((1 - rangePrefixP) * 14).toFixed(2)}px)`,
            }}
          >
            20-
          </span>
        )}
        <span
          style={{
            fontFamily: interFamily,
            fontWeight: 700,
            fontSize: 78,
            letterSpacing: "-0.03em",
            fontVariantNumeric: "tabular-nums",
            color: "#040404",
            display: "inline-block",
          }}
        >
          {rightLabel}
        </span>
      </div>

      {/* Locked Typography: 'Reviews' neo-grotesque weight 500 #5C5C5C below */}
      <div
        style={{
          position: "absolute",
          left: CENTER_X,
          top: 902,
          transform: `translate(-50%, calc(-50% + ${((1 - reviewsP) * 20).toFixed(2)}px))`,
          fontFamily: interFamily,
          fontWeight: 500,
          fontSize: 70,
          letterSpacing: "-0.02em",
          color: "#5C5C5C",
          whiteSpace: "nowrap",
          opacity: reviewsP,
          filter:
            reviewsP >= 0.999
              ? "none"
              : `blur(${((1 - reviewsP) * 14).toFixed(2)}px)`,
        }}
      >
        Reviews
      </div>
    </AbsoluteFill>
  );
};
