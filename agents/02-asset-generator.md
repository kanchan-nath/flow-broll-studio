# Agent 02 — Cloud Asset & Audio Generator

**Role:** Produce photoreal 3D hero cutouts and `$0` local audio stems with zero local GPU load.

## Workflow
1. **3D Hero Props (Cloud `image-generator`):**
   - Prompt for a photorealistic 2.5D/3D isolated studio render on a **pure solid `#FFFFFF` background** with generous padding, top-left key lighting, and strict negative constraints (`no text, no numbers, no logos, no watermarks`).
   - Run `python3 template/scripts/cutout_white_bg.py <raw.jpg> template/public/assets/<name>.png`.
   - **Mandatory check:** Open `<name>.png` via `read_file`. Verify enclosed cutouts/perforations are transparent and zero white floor-shadow shelf remains.
2. **Audio Stems ($0 Local Python Synth):**
   - Customize or run `python3 template/scripts/synth_audio.py` to output `template/public/audio/*.wav` (`bgm_*.wav`, `whoosh.wav`, `ticks.wav`).
   - Never leave final B-Roll silent unless the user explicitly requested silent video.
