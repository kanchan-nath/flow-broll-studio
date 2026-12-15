#!/usr/bin/env python3
"""
Convert a pure-white-background studio render (.jpg/.png) from cloud image-generator
into a clean transparent RGBA PNG for Remotion/HyperFrames compositing.
Removes both outer background and enclosed white holes (e.g. reel spokes, perforations)
while preserving metallic highlights and smooth anti-aliased edges.
"""
import argparse
from collections import deque
import numpy as np
from PIL import Image


def cutout_white_studio(in_path: str, out_path: str, white_thresh: int = 244, sat_thresh: int = 10) -> None:
    img = Image.open(in_path).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    rgb = arr[:, :, :3].astype(np.int16)
    h, w = rgb.shape[:2]

    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    is_near_white = (min_c >= white_thresh) & ((max_c - min_c) <= sat_thresh)

    # 1. Flood-fill exterior background + light studio floor shadow from image borders
    # The studio floor shadow is neutral gray (200..255) with low saturation; metal rim edge is darker (<190)
    is_bg_or_shadow = (min_c >= 202) & ((max_c - min_c) <= 12)
    bg_mask = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if is_bg_or_shadow[0, x]:
            bg_mask[0, x] = True
            q.append((0, x))
        if is_bg_or_shadow[h - 1, x]:
            bg_mask[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_or_shadow[y, 0] and not bg_mask[y, 0]:
            bg_mask[y, 0] = True
            q.append((y, 0))
        if is_bg_or_shadow[y, w - 1] and not bg_mask[y, w - 1]:
            bg_mask[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg_mask[ny, nx] and is_bg_or_shadow[ny, nx]:
                bg_mask[ny, nx] = True
                q.append((ny, nx))

    # 2. Remove enclosed pure-white holes (spokes, film perforations) >= 16 px
    visited = bg_mask.copy()
    hole_mask = np.zeros((h, w), dtype=bool)
    for y in range(h):
        for x in range(w):
            if not visited[y, x] and is_near_white[y, x]:
                comp = []
                cq = deque([(y, x)])
                visited[y, x] = True
                while cq:
                    cy, cx = cq.popleft()
                    comp.append((cy, cx))
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_near_white[ny, nx]:
                            visited[ny, nx] = True
                            cq.append((ny, nx))
                if len(comp) >= 16:
                    for py, px in comp:
                        hole_mask[py, px] = True

    transparent = bg_mask | hole_mask

    # 3. Soft 1px anti-aliased edge feather + de-fringe bright edge pixels
    alpha = np.where(transparent, 0, 255).astype(np.float32)

    # Smooth transition on 1px border touching transparent pixels
    padded = np.pad(transparent, 1, mode="constant", constant_values=True)
    neighbor_trans = (
        padded[:-2, 1:-1].astype(np.int16)
        + padded[2:, 1:-1].astype(np.int16)
        + padded[1:-1, :-2].astype(np.int16)
        + padded[1:-1, 2:].astype(np.int16)
    )
    edge = (~transparent) & (neighbor_trans > 0)
    lum = rgb.mean(axis=2)
    # Border pixels that are very bright (> 200) get partial alpha to eliminate white halo
    edge_alpha = np.clip((252.0 - lum) / 55.0, 0.25, 1.0) * 255.0
    alpha = np.where(edge & (lum > 195), np.minimum(alpha, edge_alpha), alpha)

    out_arr = arr.copy()
    out_arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

    # Crop tight around non-transparent content with 24px padding
    ys, xs = np.where(out_arr[:, :, 3] > 5)
    if len(ys) > 0 and len(xs) > 0:
        pad = 24
        y0 = max(0, int(ys.min()) - pad)
        y1 = min(h, int(ys.max()) + pad + 1)
        x0 = max(0, int(xs.min()) - pad)
        x1 = min(w, int(xs.max()) + pad + 1)
        out_arr = out_arr[y0:y1, x0:x1]

    Image.fromarray(out_arr, mode="RGBA").save(out_path)
    print(f"Saved clean RGBA cutout: {out_path} ({out_arr.shape[1]}x{out_arr.shape[0]})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("input_path")
    parser.add_argument("output_path")
    parser.add_argument("--white-thresh", type=int, default=244)
    args = parser.parse_args()
    cutout_white_studio(args.input_path, args.output_path, white_thresh=args.white_thresh)
