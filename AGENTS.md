# Flow B-Roll Studio — Multi-Agent Instructions

This workspace (`/Users/kanchannath/Coding/flow-broll-studio`) is the self-contained, multi-agent B-Roll production pipeline combining **Google Flow visual richness** with **deterministic code precision** (Remotion, HyperFrames, Manim, and `video-use`).

## Folder Map
- `AGENTS.md` / `CLAUDE.md` — Multi-agent orchestration contract (this file)
- `README.md` — Human & quickstart guide
- `agents/` — Role definitions for the 4-stage multi-agent pipeline:
  1. `agents/01-director.md` — Prompt -> `BRIEF.md` + `STORYBOARD.md` + Asset Manifest
  2. `agents/02-asset-generator.md` — Cloud `image-generator` 3D props -> `cutout_white_bg.py` + `synth_audio.py`
  3. `agents/03-motion-builder.md` — Remotion / HyperFrames / Manim composition + key still renders
  4. `agents/04-visual-critic.md` — Independent visual + audio audit (`read_file` stills, `timeline_view.py`, `ffprobe`, `ebur128`)
- `skills/` — Bundled domain skills (self-contained inside this repo):
  - `skills/flow-broll-remotion/SKILL.md` — Core Flow-quality Remotion pipeline
  - `skills/video-use/SKILL.md` — EDL cutter, critic loop, `helpers/timeline_view.py`, `skills/manim-video/`
  - `skills/motion-studio/SKILL.md` — Art direction, banned defaults, numpy SFX synthesis
  - `skills/motion-graphics-v3/SKILL.md` — Editorial cut-outs, blueprint worlds, optical-flow dead-frame gates
  - `skills/broll-director/SKILL.md` — Ali Abdaal / Iman Gadzhi storytelling & retention rules
  - `skills/sfx-bgm-architect/SKILL.md` — Foley SFX & BGM ducking architecture
- `template/` — Reusable Remotion project (`src/primitives/`, `scripts/cutout_white_bg.py`, `scripts/synth_audio.py`)
- `runs/` — Per-project outputs (example: `runs/broll-08-long-form-videos/`)

## Execution Order for Any New B-Roll Prompt
1. **Director (`agents/01-director.md`)** writes `runs/<slug>/BRIEF.md` and `runs/<slug>/STORYBOARD.md`.
2. **Asset Generator (`agents/02-asset-generator.md`)** generates 1–2 isolated hero props via cloud `image-generator` (on `#FFFFFF`, zero local GPU load), strips white background via `template/scripts/cutout_white_bg.py`, visually inspects the RGBA PNG, and synthesizes `$0` WAV stems via `template/scripts/synth_audio.py`.
3. **Motion Builder (`agents/03-motion-builder.md`)** builds the composition in `template/src/` using `BlueprintStage`, `HeroProp`, and `KineticText`, attaches `<Audio>` + `<Sequence>` tracks, and renders key stills (`frames 15, 45, 70, 90, 140`).
4. **Visual Critic (`agents/04-visual-critic.md`)** inspects the stills + `skills/video-use/helpers/timeline_view.py` + `ffprobe` + `ffmpeg -af ebur128`. Loops up to 3 fixes before delivering the final `.mp4` to `runs/<slug>/`.

## Fast-Path: Chapter / Beat Transition Cards (No Nano Banana)
When the prompt asks for **Chapter Transition** or **Beat Transition** cards (e.g., from `Chapter_Transition_Broll_Compiler.md`):
1. **Skip `image-generator` (Nano Banana) and `cutout_white_bg.py`** — chapter cards use pure kinetic typography + `BlueprintStage`.
2. **Use the pre-built `ChapterTransition` composition** in `template/src/ChapterTransition.jsx` (`1920x1080`, `30fps`, `75` frames / `2.5s`) via:
   ```bash
   cd template && npx remotion render src/index.jsx ChapterTransition ../runs/<slug>/chapters/<file>.mp4 --props='<JSON>'
   ```
3. **Audio (BGM + SFX Default):** Always include synchronized background music (BGM) alongside SFX on Chapter Transition clips unless the user explicitly asks for no BGM. Pass `"includeBgm": true` (mounts `public/audio/bgm_114bpm.wav` ducked under the SFX stems `airy_whoosh.wav`, `tactile_thump.wav`, `crisp_tick.wav`, `soft_pop.wav`), or attach a freshly fetched/generated beat-synced BGM track matched to the clip duration. If `public/audio/` stems are ever missing, regenerate them with `python3 template/scripts/synth_audio.py`.
4. **Verify:** Run `npx remotion still src/index.jsx ChapterTransition --frame=35` + `ffprobe` on rendered MP4s to confirm both H.264 video and AAC audio streams are present.
