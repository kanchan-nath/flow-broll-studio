# Flow B-Roll Studio (`flow-broll-studio`)

A self-contained, multi-agent B-Roll production studio engineered to match **Google Flow visual depth** (photoreal 3D props, studio key lighting, cast shadows, soft radial glows) with **code precision** (1080p/30fps, exact hex codes, exact typography, zero text glitches, frame-synced audio).

## Directory Address
`/Users/kanchannath/Coding/flow-broll-studio`

Open this folder as your active workspace in Antigravity, Claude Code, Codex, or Cursor. Everything (skills, agents, Remotion template, cutout tools, audio synthesizer, and example outputs) lives inside this single directory.

---

## Multi-Agent Pipeline Architecture

```
User Prompt
   │
   ▼
[1. Director]         ──▶ runs/<slug>/BRIEF.md + STORYBOARD.md
   │
   ▼
[2. Asset Generator]  ──▶ Cloud image-generator (#FFFFFF) ──▶ cutout_white_bg.py (RGBA)
   │                  ──▶ synth_audio.py (100% free local BGM + SFX WAV stems)
   ▼
[3. Motion Builder]   ──▶ Remotion (template/src/) ──▶ npx remotion still (key frames)
   │
   ▼
[4. Visual Critic]    ──▶ read_file stills + timeline_view.py + ffprobe + ebur128
   │                      (fixes artifacts up to 3 passes before shipping)
   ▼
runs/<slug>/final.mp4
```

---

## Why This Beats Pure Code or Pure AI Video
- **Pure SVG/CSS code** looks flat because code cannot paint photoreal 3D lighting.
- **Pure AI video (Google Flow)** morphs typography, misprints hex codes/numbers, and locks at 720p/24fps.
- **This hybrid pipeline** uses cloud `image-generator` strictly for isolated 3D hero props (1–2 per B-roll card, low quota, $0 local GPU load), extracts clean alpha cutouts, composites them on studio blueprint grids in Remotion/HyperFrames, and runs an independent visual + audio critic pass before delivery.

---

## Quick Commands

```bash
# 1. Cut pure-white studio JPG into transparent RGBA PNG
python3 template/scripts/cutout_white_bg.py input.jpg template/public/assets/hero.png

# 2. Synthesize BGM + SFX WAV stems ($0 local)
python3 template/scripts/synth_audio.py

# 3. Render key stills for Critic review (fast, ~2s)
cd template && npx remotion still src/index.jsx BRoll8 out/stills/frame_140.png --frame=140

# 4. Render full 1080p/30fps MP4 with native AAC audio
cd template && npx remotion render src/index.jsx BRoll8 out/final.mp4

# 5. Generate video-use filmstrip + audio waveform verification PNG
python3 skills/video-use/helpers/timeline_view.py template/out/final.mp4 0 5 -o template/out/timeline_verify.png --n-frames 8
```

---

## Bundled Skills (`skills/`)
- `flow-broll-remotion` — Core Flow-quality cloud-prop + Remotion + critic loop specification
- `video-use` — `timeline_view.py`, `render.py`, `grade.py`, critic loop, and bundled `manim-video`
- `motion-studio` — Banned generic defaults, director brief format, sound synthesis rules
- `motion-graphics-v3` — Editorial cut-outs, blueprint worlds, optical-flow dead-frame gates
- `broll-director` — Retention hooks, eye-tracking zones, color psychology
- `sfx-bgm-architect` — Foley SFX placement & BGM ducking rules

## Example Verified Output (`runs/broll-08-long-form-videos/`)
- `broll_8_flow_remotion.mp4` — `1920x1080`, `30 fps`, `5.00s`, H.264 + AAC 48kHz stereo (`-8.0 dBFS` true peak)
- `timeline_verify_audio.png` — 8-frame filmstrip + synchronized audio waveform
