#!/usr/bin/env python3
"""
Synthesize $0 local WAV stems for flow-broll-template:
- bgm_114bpm.wav: 5.0s light instrumental pulse at 114 BPM (fades smoothly into final hold)
- airy_whoosh.wav: 0.50s soft airy sweep for ring/prop reveal
- tick_counter.wav: 1.20s crisp counter ticks for rolling number animation
"""
import math
import os
import random
import struct
import wave

SR = 44100


def write_wav(path: str, samples: list[float], peak_level: float = 0.85) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = max((abs(x) for x in samples), default=1.0) or 1.0
    scale = peak_level / peak
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for x in samples:
            v = max(-32767, min(32767, int(x * scale * 32767)))
            frames += struct.pack("<h", v)
        wf.writeframes(frames)


def synth_bgm(duration: float = 5.0, bpm: float = 114.0) -> list[float]:
    n = int(SR * duration)
    buf = [0.0] * n
    beat_dur = 60.0 / bpm
    total_beats = int(duration / beat_dur) + 1
    notes = [220.0, 277.18, 329.63, 277.18]  # A3 - C#4 - E4 - C#4 warm pulse
    for b in range(total_beats):
        start = int(b * beat_dur * SR)
        freq = notes[b % len(notes)]
        length = int(0.36 * SR)
        for i in range(length):
            idx = start + i
            if idx >= n:
                break
            t = i / SR
            env = math.exp(-t * 9.0) * (1.0 - math.exp(-t * 180.0))
            sig = (math.sin(2 * math.pi * freq * t) * 0.72 +
                   math.sin(2 * math.pi * freq * 2.0 * t) * 0.18) * env
            buf[idx] += sig * 0.35

    # Soft global fade-in (0.08s) and fade-out into final hold (4.35s -> 5.0s)
    fade_in = int(0.08 * SR)
    for i in range(min(fade_in, n)):
        buf[i] *= i / fade_in
    fade_start = int(4.35 * SR)
    for i in range(fade_start, n):
        u = (i - fade_start) / max(1, (n - fade_start))
        buf[i] *= max(0.0, 1.0 - u)
    return buf


def synth_whoosh(duration: float = 0.50) -> list[float]:
    n = int(SR * duration)
    buf = [0.0] * n
    random.seed(42)
    lp = 0.0
    hp_prev_in = 0.0
    hp_prev_out = 0.0
    for i in range(n):
        u = i / n
        env = math.sin(math.pi * u) ** 1.5
        noise = random.uniform(-1.0, 1.0)
        lp = 0.86 * lp + 0.14 * noise
        hp_prev_out = 0.92 * (hp_prev_out + lp - hp_prev_in)
        hp_prev_in = lp
        buf[i] = hp_prev_out * env
    return buf


def synth_ticks(duration: float = 1.20, interval: float = 0.06) -> list[float]:
    n = int(SR * duration)
    buf = [0.0] * n
    t_tick = 0.0
    idx_count = 0
    while t_tick < duration - 0.02:
        start = int(t_tick * SR)
        tick_len = int(0.028 * SR)
        # Subtle pitch rise as counter climbs
        freq = 1350.0 + idx_count * 22.0
        for i in range(tick_len):
            idx = start + i
            if idx >= n:
                break
            t = i / SR
            env = math.exp(-t * 170.0)
            buf[idx] += math.sin(2 * math.pi * freq * t) * env
        t_tick += interval
        idx_count += 1
    return buf


if __name__ == "__main__":
    out_dir = "/Users/kanchannath/Coding/flow-broll-template/public/audio"
    write_wav(f"{out_dir}/bgm_114bpm.wav", synth_bgm(), peak_level=0.45)
    write_wav(f"{out_dir}/airy_whoosh.wav", synth_whoosh(), peak_level=0.75)
    write_wav(f"{out_dir}/tick_counter.wav", synth_ticks(), peak_level=0.65)
    print(f"Synthesized 3 WAV stems into {out_dir}")
