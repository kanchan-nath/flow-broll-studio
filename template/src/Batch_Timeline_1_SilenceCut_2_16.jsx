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
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

const { fontFamily: playfairFamily } = loadPlayfair("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: poppinsFamily } = loadPoppins("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

// ~5% spring overshoot settling cleanly at t = 1
const easeOutBack5 = (t) => {
  const c = clamp01(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const c1 = 0.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

// Target dimensions & placement: (52%, 62%) on 1920x1080
const TARGET_X = 1920 * 0.52; // 998.4px
const TARGET_Y = 1080 * 0.62; // 669.6px
const TARGET_RADIUS = 192;

// 20-degree yaw foreshortening + stacked 3D cylinder rim depth
const YAW_BASE_DEG = -20;
const DEPTH_SLICES = 9;

// 20 subtle radial tick angles around the rim (editorial nod to 20-Point)
const RIM_TICKS = Array.from({ length: 20 }, (_, i) => (i * 360) / 20);

export const Batch_Timeline_1_SilenceCut_2_16 = () => {
  const frame = useCurrentFrame(); // 0..120 at 30fps (4.00s)
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Hard static settle at 3.40s (frame 102) for final 0.6s hold (frames 102..120)
  const HOLD_START = 3.4;
  const isHold = t >= HOLD_START;

  // ---------------------------------------------------------------------------
  // 0.0s - 0.6s (frames 0..18) SNAP-IN: two grey arcs + empty #D8D8D8 grid
  // ---------------------------------------------------------------------------
  const innerArcR = 232;
  const innerArcLen = 2 * Math.PI * innerArcR;
  const innerArcDraw = easeOutCubic(t / 0.48);

  const outerArcR = 274;
  const outerArcLen = 2 * Math.PI * outerArcR;
  const outerArcDraw = easeOutCubic((t - 0.08) / 0.5);

  // Subtle fade/settle of arcs once active phase settles at 3.4s
  const arcRotateDeg = isHold
    ? 0
    : interpolate(t, [0.6, HOLD_START], [0, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  // ---------------------------------------------------------------------------
  // 0.6s - 3.4s (frames 18..102) VISUAL PROOF:
  // 1) 3D #9C2424 and white target tilts 20 deg in yaw at (52%, 62%)
  // ---------------------------------------------------------------------------
  const targetEnterP = clamp01((t - 0.6) / 0.3); // ~300ms settle (f18..f27)
  const targetEnterSpring = easeOutBack5(targetEnterP);
  const targetOpacity = clamp01((t - 0.6) / 0.1);
  const targetBlur = 8 * (1 - easeOutCubic(targetEnterP));
  const targetRiseY = 18 * (1 - targetEnterSpring);
  const targetBaseScale = 0.86 + 0.14 * targetEnterSpring;

  // ---------------------------------------------------------------------------
  // 2) Arrow flies in from the right and strikes dead center at 1.6s (frame 48)
  // ---------------------------------------------------------------------------
  const IMPACT_T = 1.6; // frame 48 (primary pop)
  const ARROW_ENTER_T = 1.33; // frame 40

  // Smooth acceleration flight from right safe bound (x ~ 89%) to bullseye center
  const flightP = clamp01((t - ARROW_ENTER_T) / (IMPACT_T - ARROW_ENTER_T));
  const flightAccel = flightP * flightP * (0.35 + 0.65 * flightP);
  const arrowVisible = t >= ARROW_ENTER_T;
  const arrowOpacity = arrowVisible ? clamp01((t - ARROW_ENTER_T) / 0.08) : 0;

  // Start offset relative to bullseye center (stays inside 8%-92% safe bounds: 998 + 680 = 1678 <= 1766)
  const startOffsetX = 680;
  const startOffsetY = -175; // ~-14.4 deg downward-left approach angle
  const arrowOffsetX = (1 - flightAccel) * startOffsetX;
  const arrowOffsetY = (1 - flightAccel) * startOffsetY;

  // Recoil wobble on impact (1.6s -> 3.25s), clamped smoothly to zero before 3.4s hold
  const impactDt = t - IMPACT_T;
  const recoilActive = t >= IMPACT_T && t < HOLD_START;
  const recoilEnv = recoilActive
    ? Math.exp(-impactDt * 5.0) *
      interpolate(t, [3.05, 3.32], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Target yaw & position recoil on strike
  const targetRecoilYaw = recoilEnv * (-9.5 * Math.sin(impactDt * 24 + 0.35));
  const targetRecoilX = recoilEnv * (-14 * Math.sin(impactDt * 20));
  const targetRecoilY = recoilEnv * (4 * Math.sin(impactDt * 20));
  const targetScaleKick =
    t >= IMPACT_T && t <= IMPACT_T + 0.32
      ? 1 + 0.045 * Math.sin(((t - IMPACT_T) / 0.32) * Math.PI)
      : 1;

  // Arrow shaft whip/wobble around embedded tip on impact
  const arrowWobbleDeg = recoilEnv * (7.2 * Math.sin(impactDt * 38));

  // Impact shockwave ring at 1.6s (f48..f66)
  const impactRingP = clamp01((t - IMPACT_T) / 0.55);
  const impactRingOpacity =
    t >= IMPACT_T && t <= IMPACT_T + 0.55
      ? interpolate(t, [IMPACT_T, IMPACT_T + 0.08, IMPACT_T + 0.55], [0, 0.72, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Current target yaw angle (settled at -20 deg)
  const currentYawDeg = YAW_BASE_DEG + targetRecoilYaw;
  const yawRad = (currentYawDeg * Math.PI) / 180;
  const foreshortenX = Math.cos(yawRad); // ~0.9397 at -20 deg
  const rimShiftPerSlice = Math.sin(-yawRad) * 3.4; // +1.16px per slice -> ~10.5px 3D rim thickness on left

  // Bullseye impact center in screen coordinates (moves slightly with target recoil)
  const bullseyeX = TARGET_X + targetRecoilX;
  const bullseyeY = TARGET_Y + targetRiseY + targetRecoilY;

  // ---------------------------------------------------------------------------
  // LOCKED TYPOGRAPHY & COLOR at (48%, 24%):
  // "The 20-Point Audit"
  // - 'The 20-Point' bold-italic serif #111111
  // - 'AUDIT' bold geometric sans caps #24546C
  // Words reveal one at a time from 8px blur to sharp with 10px upward slide,
  // springy 5% overshoot with ~300ms settle.
  // ---------------------------------------------------------------------------
  const wordMotion = (startSec, isPrimaryPop = false) => {
    const p = clamp01((t - startSec) / 0.3);
    const s = easeOutBack5(p);
    const y = 10 * (1 - s);
    const blur = 8 * (1 - easeOutCubic(p));
    const opacity = clamp01((t - startSec) / 0.12);
    let popScale = 1;
    if (isPrimaryPop && t >= IMPACT_T && t <= IMPACT_T + 0.3) {
      const popP = (t - IMPACT_T) / 0.3;
      popScale = 1 + 0.05 * Math.sin(popP * Math.PI);
    }
    return {
      display: "inline-block",
      opacity,
      filter: `blur(${blur.toFixed(2)}px)`,
      transform: `translateY(${y.toFixed(2)}px) scale(${popScale.toFixed(4)})`,
    };
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#D8D8D8", overflow: "hidden" }}>
      {/* Soft top-left key-light illumination on #D8D8D8 studio paper */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 86% at 18% 16%, rgba(255,255,255,0.34) 0%, rgba(216,216,216,0.0) 58%, rgba(168,168,168,0.20) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Faint 36px #CCCCCC square grid (locked orthographic plane, zero jitter) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, #CCCCCC 1px, transparent 1px), linear-gradient(to bottom, #CCCCCC 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          opacity: 0.95,
          pointerEvents: "none",
        }}
      />

      {/* SOUND DESIGN: ~114 BPM instrumental pulse + arrow_whoosh + wood_thunk on impact */}
      <Audio
        src={staticFile("audio/bgm_openverse_4s.wav")}
        endAt={120}
        volume={(f) =>
          interpolate(f, [0, 5, 102, 120], [0, 0.34, 0.34, 0.12], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Subtle arc snap-in air sweep */}
      <Sequence from={0} durationInFrames={15}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.26} />
      </Sequence>

      {/* Target enter pop (0.60s) */}
      <Sequence from={18} durationInFrames={6}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.5} />
      </Sequence>

      {/* Word reveal ticks */}
      <Sequence from={21} durationInFrames={4}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={29} durationInFrames={4}>
        <Audio src={staticFile("audio/crisp_tick.wav")} volume={0.32} />
      </Sequence>

      {/* arrow_whoosh as arrow flies in from right (1.33s -> 1.60s) */}
      <Sequence from={40} durationInFrames={13}>
        <Audio src={staticFile("audio/airy_whoosh.wav")} volume={0.85} />
      </Sequence>

      {/* wood_thunk on dead-center impact at 1.60s (frame 48) */}
      <Sequence from={48} durationInFrames={8}>
        <Audio src={staticFile("audio/tactile_thump.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={48} durationInFrames={6}>
        <Audio src={staticFile("audio/soft_pop.wav")} volume={0.5} />
      </Sequence>

      {/* 0.0s-0.6s SNAP-IN: Two grey arcs framing the (52%, 62%) target stage */}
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
        <g transform={`rotate(${arcRotateDeg} ${TARGET_X} ${TARGET_Y})`}>
          {/* Inner grey arc (~235 deg sweep) */}
          <circle
            cx={TARGET_X}
            cy={TARGET_Y}
            r={innerArcR}
            fill="none"
            stroke="#787878"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${innerArcLen * 0.65} ${innerArcLen}`}
            strokeDashoffset={innerArcLen * 0.65 * (1 - innerArcDraw)}
            transform={`rotate(-145 ${TARGET_X} ${TARGET_Y})`}
            opacity={0.78 * clamp01(t / 0.12 + 0.25)}
          />

          {/* Outer lighter grey counter-arc (~205 deg sweep) */}
          <circle
            cx={TARGET_X}
            cy={TARGET_Y}
            r={outerArcR}
            fill="none"
            stroke="#9E9E9E"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray={`${outerArcLen * 0.56} ${outerArcLen}`}
            strokeDashoffset={outerArcLen * 0.56 * (1 - outerArcDraw)}
            transform={`rotate(32 ${TARGET_X} ${TARGET_Y})`}
            opacity={0.72 * clamp01((t - 0.04) / 0.14 + 0.2)}
          />
        </g>
      </svg>

      {/* LOCKED TYPOGRAPHY at (48%, 24%): "The 20-Point AUDIT" */}
      <div
        style={{
          position: "absolute",
          left: "48%",
          top: "24%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 24,
          whiteSpace: "nowrap",
          textShadow: "0 10px 22px rgba(0, 0, 0, 0.09)",
        }}
      >
        <span
          style={{
            fontFamily: playfairFamily,
            fontWeight: 700,
            fontStyle: "italic",
            fontSize: 96,
            lineHeight: 1.05,
            letterSpacing: "-0.015em",
            color: "#111111",
            ...wordMotion(0.7, false),
          }}
        >
          The
        </span>
        <span
          style={{
            fontFamily: playfairFamily,
            fontWeight: 700,
            fontStyle: "italic",
            fontSize: 96,
            lineHeight: 1.05,
            letterSpacing: "-0.015em",
            color: "#111111",
            ...wordMotion(0.96, false),
          }}
        >
          20-Point
        </span>
        <span
          style={{
            fontFamily: poppinsFamily,
            fontWeight: 800,
            fontStyle: "normal",
            fontSize: 90,
            lineHeight: 1.05,
            letterSpacing: "0.03em",
            color: "#24546C",
            ...wordMotion(1.26, true),
          }}
        >
          AUDIT
        </span>
      </div>

      {/* 3D #9C2424 and White Target tilted 20 degrees in yaw at (52%, 62%) */}
      {t >= 0.6 && (
        <div
          style={{
            position: "absolute",
            left: bullseyeX,
            top: bullseyeY,
            width: 440,
            height: 440,
            transform: `translate(-50%, -50%) scale(${(targetBaseScale * targetScaleKick).toFixed(4)})`,
            opacity: targetOpacity,
            filter: `blur(${targetBlur.toFixed(2)}px) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.24))`,
            pointerEvents: "none",
          }}
        >
          <svg
            width="440"
            height="440"
            viewBox="-220 -220 440 440"
            style={{ overflow: "visible" }}
          >
            <defs>
              {/* Top-left key light gradients for #9C2424 crimson and porcelain white */}
              <linearGradient id="crimsonFace" x1="15%" y1="10%" x2="88%" y2="90%">
                <stop offset="0%" stopColor="#B83333" />
                <stop offset="45%" stopColor="#9C2424" />
                <stop offset="100%" stopColor="#721616" />
              </linearGradient>
              <linearGradient id="whiteFace" x1="15%" y1="10%" x2="88%" y2="90%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#F2F2F2" />
                <stop offset="100%" stopColor="#DCDCDC" />
              </linearGradient>
              <linearGradient id="rimSide" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6D1919" />
                <stop offset="50%" stopColor="#4F1010" />
                <stop offset="100%" stopColor="#2D0808" />
              </linearGradient>
              <linearGradient id="bevelChrome" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
              </linearGradient>
              <radialGradient id="topLeftGloss" cx="28%" cy="24%" r="68%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
                <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Extruded 3D cylinder thickness layers (visible on left edge due to -20 deg yaw) */}
            {Array.from({ length: DEPTH_SLICES }).map((_, idx) => {
              const step = DEPTH_SLICES - idx;
              const offsetX = -step * rimShiftPerSlice * 2.1;
              const offsetY = step * 0.65;
              const isOuterBack = step === DEPTH_SLICES;
              return (
                <g
                  key={idx}
                  transform={`translate(${offsetX.toFixed(2)}, ${offsetY.toFixed(2)}) scale(${foreshortenX.toFixed(4)}, 1)`}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r={TARGET_RADIUS + 4}
                    fill={isOuterBack ? "#2E0A0A" : "url(#rimSide)"}
                  />
                </g>
              );
            })}

            {/* Main foreshortened 20-deg yaw front face */}
            <g transform={`scale(${foreshortenX.toFixed(4)}, 1)`}>
              {/* Outer bevel ring */}
              <circle cx="0" cy="0" r={TARGET_RADIUS + 4} fill="#7B1919" />
              {/* Ring 1 (outermost): #9C2424 */}
              <circle cx="0" cy="0" r={TARGET_RADIUS} fill="url(#crimsonFace)" />

              {/* Subtle 20-tick precision calibration marks on outer ring */}
              {RIM_TICKS.map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1={-(TARGET_RADIUS - 6)}
                  x2="0"
                  y2={-(TARGET_RADIUS - 15)}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.5"
                  transform={`rotate(${deg})`}
                />
              ))}

              {/* Ring 2: White */}
              <circle cx="0" cy="0" r={150} fill="url(#whiteFace)" />
              {/* Ring 3: #9C2424 */}
              <circle cx="0" cy="0" r={110} fill="url(#crimsonFace)" />
              {/* Ring 4: White */}
              <circle cx="0" cy="0" r={70} fill="url(#whiteFace)" />
              {/* Ring 5 (Bullseye): #9C2424 */}
              <circle cx="0" cy="0" r={32} fill="url(#crimsonFace)" />

              {/* Crisp stepped inner ring shadows for 2.5D depth */}
              <circle
                cx="0"
                cy="0"
                r={150}
                fill="none"
                stroke="rgba(0,0,0,0.08)"
                strokeWidth="1.5"
              />
              <circle
                cx="0"
                cy="0"
                r={70}
                fill="none"
                stroke="rgba(0,0,0,0.08)"
                strokeWidth="1.5"
              />

              {/* Top-left key light specular gloss */}
              <circle cx="0" cy="0" r={TARGET_RADIUS} fill="url(#topLeftGloss)" />
              <circle
                cx="0"
                cy="0"
                r={TARGET_RADIUS - 1}
                fill="none"
                stroke="url(#bevelChrome)"
                strokeWidth="2.5"
              />

              {/* Subtle bullseye entry dimple shadow once arrow strikes */}
              {t >= IMPACT_T && (
                <circle
                  cx="0"
                  cy="0"
                  r="6.5"
                  fill="rgba(35, 5, 5, 0.55)"
                />
              )}

              {/* Primary pop expanding impact ring at 1.6s */}
              {impactRingOpacity > 0 && (
                <circle
                  cx="0"
                  cy="0"
                  r={32 + 128 * easeOutCubic(impactRingP)}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4 * (1 - impactRingP) + 1}
                  opacity={impactRingOpacity}
                />
              )}
            </g>
          </svg>
        </div>
      )}

      {/* 2.5D Arrow flying in from the right and embedding dead center at (52%, 62%) */}
      {arrowVisible && (
        <div
          style={{
            position: "absolute",
            left: bullseyeX + arrowOffsetX,
            top: bullseyeY + arrowOffsetY,
            width: 0,
            height: 0,
            opacity: arrowOpacity,
            filter: "drop-shadow(0 12px 24px rgba(0, 0, 0, 0.26))",
            pointerEvents: "none",
          }}
        >
          {/* Pivot strictly at (0, 0) = arrow tip embedded in bullseye center */}
          <div
            style={{
              transform: `rotate(${(-14.4 + arrowWobbleDeg).toFixed(3)}deg)`,
              transformOrigin: "0px 0px",
            }}
          >
            <svg
              width="340"
              height="120"
              viewBox="-16 -60 340 120"
              style={{
                position: "absolute",
                left: -16,
                top: -60,
                overflow: "visible",
              }}
            >
              <defs>
                {/* Metallic shaft with top-left key light specular highlight */}
                <linearGradient id="arrowShaft" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="28%" stopColor="#BCC4CC" />
                  <stop offset="68%" stopColor="#58616B" />
                  <stop offset="100%" stopColor="#262B30" />
                </linearGradient>
                {/* Steel tip collar */}
                <linearGradient id="steelTip" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ECEFF2" />
                  <stop offset="50%" stopColor="#8B949E" />
                  <stop offset="100%" stopColor="#3B4046" />
                </linearGradient>
                {/* #24546C fletching top vane (matches AUDIT color) */}
                <linearGradient id="fletchTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#367594" />
                  <stop offset="55%" stopColor="#24546C" />
                  <stop offset="100%" stopColor="#173849" />
                </linearGradient>
                {/* Lower shadow fletching vane */}
                <linearGradient id="fletchBot" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2A5E78" />
                  <stop offset="100%" stopColor="#143140" />
                </linearGradient>
              </defs>

              {/* Upper & lower fletching vanes at tail (right side of arrow) */}
              <polygon
                points="212,-4 252,-30 296,-26 266,-4"
                fill="url(#fletchTop)"
                stroke="#183A4B"
                strokeWidth="1"
              />
              <polygon
                points="212,4 252,30 296,26 266,4"
                fill="url(#fletchBot)"
                stroke="#122B38"
                strokeWidth="1"
              />
              {/* Crisp white accent stripe on top fletching */}
              <polygon
                points="226,-5 253,-22 269,-21 246,-5"
                fill="rgba(255,255,255,0.28)"
              />

              {/* Center tail nock */}
              <rect
                x="266"
                y="-5.5"
                width="16"
                height="11"
                rx="4"
                fill="#9C2424"
                stroke="#6E1515"
                strokeWidth="1"
              />

              {/* Cylindrical arrow shaft extending from embedded tip (x=0) to tail (x=270) */}
              <rect
                x="6"
                y="-5"
                width="264"
                height="10"
                rx="3"
                fill="url(#arrowShaft)"
              />
              {/* Specular highlight strip along top of shaft */}
              <line
                x1="12"
                y1="-2.5"
                x2="264"
                y2="-2.5"
                stroke="rgba(255,255,255,0.72)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Machined steel ferrule collar & tip embedded at (0, 0) */}
              <polygon
                points="-2,0 24,-9 24,9"
                fill="url(#steelTip)"
              />
              <rect
                x="22"
                y="-6.5"
                width="14"
                height="13"
                rx="2"
                fill="#3E444B"
              />
            </svg>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
