#!/usr/bin/env python3
"""Fetch crisp, zero-auth vector SVGs from Iconify API (api.iconify.design)."""

import argparse
import json
import subprocess
import sys
import urllib.parse
from pathlib import Path


def _curl_get(url: str) -> str:
    res = subprocess.run(
        ["curl", "-fsSL", url],
        check=True,
        capture_output=True,
        text=True,
    )
    return res.stdout


def search_icons(query: str, limit: int = 5) -> list[str]:
    url = f"https://api.iconify.design/search?query={urllib.parse.quote(query)}&limit={limit}"
    data = json.loads(_curl_get(url))
    return data.get("icons", [])


def download_svg(icon_id: str, out_path: Path) -> Path:
    if ":" not in icon_id:
        raise ValueError(f"Expected 'prefix:name' format, got: {icon_id}")
    prefix, name = icon_id.split(":", 1)
    url = f"https://api.iconify.design/{prefix}/{name}.svg"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    svg = _curl_get(url)
    out_path.write_text(svg, encoding="utf-8")
    return out_path


def main():
    parser = argparse.ArgumentParser(description="Search or download Iconify SVGs")
    parser.add_argument("--search", help="Search query to list matching icon IDs")
    parser.add_argument("--icon", help="Icon ID in 'prefix:name' format (e.g. fluent-emoji:rocket)")
    parser.add_argument("--out", help="Output SVG file path")
    parser.add_argument("--limit", type=int, default=8, help="Search result limit")
    args = parser.parse_args()

    if args.search:
        for item in search_icons(args.search, args.limit):
            print(item)
        return

    if args.icon and args.out:
        saved = download_svg(args.icon, Path(args.out))
        print(f"Saved SVG: {saved} ({saved.stat().st_size} bytes)")
        return

    parser.print_help()
    sys.exit(1)


if __name__ == "__main__":
    main()
