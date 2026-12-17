#!/usr/bin/env python3
"""Fetch CC0 background music from Openverse Audio API and trim/fade to exact B-Roll duration."""

import argparse
import json
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path


def _curl_get(url: str) -> str:
    res = subprocess.run(["curl", "-fsSL", url], check=True, capture_output=True, text=True)
    return res.stdout


def search_cc0_audio(query: str, page_size: int = 15) -> list[dict]:
    url = f"https://api.openverse.org/v1/audio/?q={urllib.parse.quote(query)}&license=cc0&page_size={page_size}"
    data = json.loads(_curl_get(url))
    return data.get("results", [])


def fetch_and_sync(query: str, duration: float, out_path: Path, start_sec: float = 0.0, index: int = 0) -> dict:
    results = search_cc0_audio(query)
    # Prefer tracks long enough for the slice (duration in ms on Openverse)
    candidates = [r for r in results if (r.get("duration") or 0) >= (duration * 1000)]
    if not candidates:
        candidates = results
    if not candidates:
        raise RuntimeError(f"No CC0 audio found on Openverse for query: {query}")

    pick = candidates[min(index, len(candidates) - 1)]
    audio_url = pick["url"]
    out_path.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        raw_file = Path(tmp) / f"raw.{pick.get('filetype', 'mp3')}"
        subprocess.run(["curl", "-fsSL", audio_url, "-o", str(raw_file)], check=True)

        fade_out_start = max(0.1, duration - 0.35)
        af = (
            f"afade=t=in:st=0:d=0.10,"
            f"afade=t=out:st={fade_out_start:.2f}:d=0.35,"
            f"loudnorm=I=-16:TP=-1.5:LRA=11"
        )
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-ss", str(start_sec),
                "-t", str(duration),
                "-i", str(raw_file),
                "-af", af,
                "-ar", "44100", "-ac", "2",
                str(out_path),
            ],
            check=True,
            capture_output=True,
        )

    return {
        "title": pick.get("title"),
        "creator": pick.get("creator"),
        "license": pick.get("license"),
        "url": audio_url,
        "out": str(out_path),
    }


def main():
    parser = argparse.ArgumentParser(description="Fetch CC0 BGM from Openverse and sync to duration")
    parser.add_argument("--query", required=True, help="Search query (e.g. 'ambient beat', 'lofi piano')")
    parser.add_argument("--duration", type=float, default=4.0, help="Target duration in seconds")
    parser.add_argument("--start", type=float, default=0.0, help="Start offset in seconds")
    parser.add_argument("--index", type=int, default=0, help="Result index to pick")
    parser.add_argument("--out", required=True, help="Output WAV path")
    args = parser.parse_args()

    info = fetch_and_sync(args.query, args.duration, Path(args.out), args.start, args.index)
    print(json.dumps(info, indent=2))


if __name__ == "__main__":
    main()
