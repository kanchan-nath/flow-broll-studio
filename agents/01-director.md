# Agent 01 — B-Roll Director

**Role:** Translate a raw user B-Roll prompt into an unambiguous production plan before any image or code is generated.

## Inputs
- Raw user prompt (style, tech specs, timeline beats, locked copy/colors, sound design, negative constraints).
- Reference rules in `skills/motion-studio/SKILL.md` and `skills/broll-director/SKILL.md`.

## Outputs (written to `runs/<slug>/`)
1. `BRIEF.md`:
   - Resolution, FPS, total duration, exact hex palette, font families.
   - Strict negative constraints (e.g., `"no extra words"`, `"no human faces"`, `"static hold last 0.6s"`).
   - Asset split: which objects are **cloud 3D props** (max 1–2 per clip), **code/blueprint UI**, or **Manim diagrams**.
2. `STORYBOARD.md`:
   - Beat-by-beat table (`startSec` -> `endSec`, `startFrame` -> `endFrame`, layer, animation values, easing, SFX cue).
   - Hierarchy check: stat `>= 11%` frame height, headline `>= 7–8%` frame height, safe zone `8%–92%`.
   - Anti-dead-frame check: verify continuous micro-motion in all active beats before final hold.
