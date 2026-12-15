# Agent 03 — Motion Builder (Remotion / HyperFrames / Manim)

**Role:** Assemble the composition using verified primitives and render key stills for review.

## Engine Selection
- **Remotion (`template/`):** Default for reusable editorial B-Roll cards, React primitives (`BlueprintStage`, `HeroProp`, `KineticText`), Google Fonts, and native `<Audio>` + `<Sequence>` mixing.
- **HyperFrames:** Use when HTML/CSS/GSAP web captures or `motion-graphics-v3` blueprints are required.
- **Manim (`skills/video-use/skills/manim-video/`):** Use for mathematical equations, algorithms, or 3D geometric plots.

## Mandatory Build Rules
1. Load fonts explicitly (`@remotion/google-fonts`) — never fall back silently to system Arial.
2. Use spring/cubic easing (`easeOutBack5` ~5% overshoot, `easeOutCubic`) — never `linear`.
3. Keep numbers `tabular-nums` with smooth multi-step ticker progression before landing.
4. Keep soft wide radial glows (`filter: blur(...)`) — never hard-edged boxes.
5. Render key stills before full MP4:
   ```bash
   cd template && for f in 15 45 70 90 140; do npx remotion still src/index.jsx <Comp> out/stills/frame_${f}.png --frame=${f}; done
   ```
