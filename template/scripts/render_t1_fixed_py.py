import json
import math
import os
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

W, H = 1920, 1080
FPS = 30

REPO_ROOT = "/Users/kanchannath/Coding/flow-broll-studio"
SPECS_PATH = os.path.join(REPO_ROOT, "template/src/remaining/timeline_1_fixed_specs.json")
AUDIO_DIR = os.path.join(REPO_ROOT, "template/public/audio")
OUT_DIR = os.path.join(REPO_ROOT, "batch_output/Timeline_1_fixed/track_a_broll")
FFMPEG = "/opt/homebrew/bin/ffmpeg"

FONT_CANDIDATES = {
    "condensed": [
        "/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf",
        "/System/Library/Fonts/Avenir Next Condensed.ttc",
        "/System/Library/Fonts/HelveticaNeue.ttc",
    ],
    "sans": [
        "/System/Library/Fonts/HelveticaNeue.ttc",
        "/System/Library/Fonts/Avenir Next.ttc",
        "/System/Library/Fonts/Helvetica.ttc",
    ],
    "serif": [
        "/System/Library/Fonts/Supplemental/Georgia Bold Italic.ttf",
        "/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
        "/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf",
        "/System/Library/Fonts/HelveticaNeue.ttc",
    ],
    "mono": [
        "/System/Library/Fonts/Menlo.ttc",
        "/System/Library/Fonts/Courier.ttc",
        "/System/Library/Fonts/HelveticaNeue.ttc",
    ],
}

_FONT_CACHE = {}

def get_font(kind, size, index=0):
    key = (kind, size, index)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    for path in FONT_CANDIDATES.get(kind, FONT_CANDIDATES["sans"]):
        if os.path.exists(path):
            try:
                f = ImageFont.truetype(path, size, index=index)
                _FONT_CACHE[key] = f
                return f
            except Exception:
                try:
                    f = ImageFont.truetype(path, size)
                    _FONT_CACHE[key] = f
                    return f
                except Exception:
                    continue
    f = ImageFont.load_default()
    _FONT_CACHE[key] = f
    return f

def clamp01(v):
    return 0.0 if v < 0.0 else (1.0 if v > 1.0 else v)

def lerp(a, b, t):
    return a + (b - a) * t

def ease_out_cubic(t):
    t = clamp01(t)
    return 1.0 - (1.0 - t) ** 3

def ease_out_back(t):
    x = clamp01(t)
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    c1 = 0.85
    c3 = c1 + 1.0
    return 1.0 + c3 * ((x - 1.0) ** 3) + c1 * ((x - 1.0) ** 2)

def prog(frame, f0, f1, fn=ease_out_cubic):
    if f1 <= f0:
        return 1.0 if frame >= f0 else 0.0
    return fn((frame - f0) / float(f1 - f0))

def parse_stat(stat_str, p):
    raw = str(stat_str or "").strip()
    if not raw:
        return ""
    import re
    m = re.match(r"^([^0-9]*)(\d+(?:\.\d+)?)(.*)$", raw)
    if not m:
        return raw
    pre, num, suf = m.groups()
    target = float(num)
    val = target * clamp01(p)
    if "." in num:
        return f"{pre}{val:.1f}{suf}"
    return f"{pre}{int(round(val))}{suf}"

def draw_rounded_shadow(img, box, radius, fill, outline=None, outline_w=0, shadow_offset=(0, 14), shadow_alpha=46):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    if x1 <= x0 or y1 <= y0:
        return
    if shadow_alpha > 0:
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sox, soy = shadow_offset
        sd.rounded_rectangle([x0 + sox, y0 + soy, x1 + sox, y1 + soy], radius=radius, fill=(0, 0, 0, shadow_alpha))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        img.alpha_composite(sh)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=fill, outline=outline, width=outline_w)

def draw_accent_text_centered(draw, center_x, center_y, text, accent_word, font, base_color, accent_color, max_width=1420):
    text = str(text or "")
    words = text.split()
    if not words:
        return
    # Wrap into up to 2 lines if wider than max_width
    lines = []
    cur = []
    for w in words:
        test = " ".join(cur + [w])
        bbox = draw.textbbox((0, 0), test, font=font)
        if cur and (bbox[2] - bbox[0]) > max_width:
            lines.append(" ".join(cur))
            cur = [w]
        else:
            cur.append(w)
    if cur:
        lines.append(" ".join(cur))

    acc_low = str(accent_word or "").strip().lower()
    line_h = int(font.size * 1.12)
    total_h = line_h * len(lines)
    y = int(center_y - total_h / 2)

    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        lw = bbox[2] - bbox[0]
        x = int(center_x - lw / 2)
        if acc_low and acc_low in line.lower():
            idx = line.lower().index(acc_low)
            p1 = line[:idx]
            p2 = line[idx:idx + len(acc_low)]
            p3 = line[idx + len(acc_low):]
            for seg, col in [(p1, base_color), (p2, accent_color), (p3, base_color)]:
                if not seg:
                    continue
                draw.text((x, y), seg, font=font, fill=col)
                sb = draw.textbbox((0, 0), seg, font=font)
                x += (sb[2] - sb[0])
        else:
            draw.text((x, y), line, font=font, fill=base_color)
        y += line_h

# Pre-baked static backgrounds for speed
_BG_CACHE = {}

def get_background(style, bg_mode="default"):
    key = (style, bg_mode)
    if key in _BG_CACHE:
        return _BG_CACHE[key].copy()

    if style == "Editorial_Kinetic_Grid":
        img = Image.new("RGBA", (W, H), (216, 216, 216, 255))
        d = ImageDraw.Draw(img)
        for x in range(0, W, 36):
            d.line([(x, 0), (x, H)], fill=(204, 204, 204, 255), width=1)
        for y in range(0, H, 36):
            d.line([(0, y), (W, y)], fill=(204, 204, 204, 255), width=1)
        # Soft top-left key light
        yy, xx = np.mgrid[0:H, 0:W]
        dist = np.sqrt(((xx - W * 0.22) / (W * 0.65)) ** 2 + ((yy - H * 0.18) / (H * 0.65)) ** 2)
        glow = np.clip(1.0 - dist, 0, 1) * 58
        ov = np.zeros((H, W, 4), dtype=np.uint8)
        ov[..., :3] = 255
        ov[..., 3] = glow.astype(np.uint8)
        img.alpha_composite(Image.fromarray(ov, "RGBA"))

    elif style == "Reel_Kinetic_Cream_Black":
        if bg_mode == "black":
            img = Image.new("RGBA", (W, H), (3, 3, 3, 255))
            d = ImageDraw.Draw(img)
            for x in range(16, W, 32):
                for y in range(16, H, 32):
                    d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(255, 255, 255, 34))
        else:
            img = Image.new("RGBA", (W, H), (253, 246, 239, 255))
            yy, xx = np.mgrid[0:H, 0:W]
            dist = np.sqrt(((xx - W * 0.5) / (W * 0.65)) ** 2 + ((yy - H * 0.45) / (H * 0.65)) ** 2)
            vig = np.clip(dist - 0.55, 0, 1) * 30
            ov = np.zeros((H, W, 4), dtype=np.uint8)
            ov[..., 0] = 210
            ov[..., 1] = 190
            ov[..., 2] = 170
            ov[..., 3] = vig.astype(np.uint8)
            img.alpha_composite(Image.fromarray(ov, "RGBA"))

    elif style == "Light_Flat_Kinetic":
        img = Image.new("RGBA", (W, H), (252, 252, 252, 255))
        d = ImageDraw.Draw(img)
        d.ellipse([W // 2 - 330, H // 2 - 330, W // 2 + 330, H // 2 + 330], outline=(238, 238, 238, 255), width=2)
        d.ellipse([W // 2 - 510, H // 2 - 510, W // 2 + 510, H // 2 + 510], outline=(243, 243, 243, 255), width=2)

    elif style == "Gray_Collage":
        yy, xx = np.mgrid[0:H, 0:W]
        dist = np.sqrt(((xx - W * 0.5) / (W * 0.62)) ** 2 + ((yy - H * 0.44) / (H * 0.68)) ** 2)
        t = np.clip(dist, 0, 1)
        r = (238 * (1 - t) + 155 * t).astype(np.uint8)
        g = (238 * (1 - t) + 148 * t).astype(np.uint8)
        b = (238 * (1 - t) + 147 * t).astype(np.uint8)
        arr = np.dstack([r, g, b, np.full((H, W), 255, dtype=np.uint8)])
        img = Image.fromarray(arr, "RGBA")
        d = ImageDraw.Draw(img)
        d.arc([-120, 260, W + 120, H + 520], 190, 350, fill=(34, 34, 34, 52), width=3)
        d.arc([-120, -480, W + 120, H - 220], 10, 170, fill=(34, 34, 34, 42), width=2)

    elif style == "Offwhite_Collage":
        img = Image.new("RGBA", (W, H), (238, 235, 239, 255))
        d = ImageDraw.Draw(img)
        for x in range(15, W, 30):
            for y in range(15, H, 30):
                d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(10, 10, 10, 34))
        d.ellipse([W // 2 - 360, H // 2 - 360, W // 2 + 360, H // 2 + 360], outline=(10, 10, 10, 52), width=2)

    else:  # Mono_Paper_Explainer
        img = Image.new("RGBA", (W, H), (253, 251, 247, 255))
        d = ImageDraw.Draw(img)
        for x in range(0, W, 44):
            d.line([(x, 0), (x, H)], fill=(118, 118, 116, 36), width=1)
        for y in range(0, H, 44):
            d.line([(0, y), (W, y)], fill=(118, 118, 116, 36), width=1)
        yy, xx = np.mgrid[0:H, 0:W]
        dist = np.sqrt(((xx - W * 0.5) / (W * 0.58)) ** 2 + ((yy - H * 0.5) / (H * 0.58)) ** 2)
        vig = np.clip(dist - 0.55, 0, 1) * 58
        ov = np.zeros((H, W, 4), dtype=np.uint8)
        ov[..., :3] = 90
        ov[..., 3] = vig.astype(np.uint8)
        img.alpha_composite(Image.fromarray(ov, "RGBA"))

    _BG_CACHE[key] = img
    return img.copy()

def draw_sphere(img, cx, cy, r, c_hi, c_mid, c_lo):
    r = max(4, int(round(r)))
    # Shadow
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([cx - r + 4, cy - r + 14, cx + r + 4, cy + r + 14], fill=(0, 0, 0, 48))
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    img.alpha_composite(sh)
    # Sphere gradient
    d = r * 2
    yy, xx = np.mgrid[0:d, 0:d]
    nx = (xx - r) / float(r)
    ny = (yy - r) / float(r)
    mask = (nx * nx + ny * ny) <= 1.0
    lx = (xx - r * 0.68) / float(r * 1.45)
    ly = (yy - r * 0.62) / float(r * 1.45)
    t = np.clip(np.sqrt(lx * lx + ly * ly), 0, 1)
    arr = np.zeros((d, d, 4), dtype=np.uint8)
    for ch in range(3):
        val = np.where(t < 0.5, lerp(c_hi[ch], c_mid[ch], t * 2), lerp(c_mid[ch], c_lo[ch], (t - 0.5) * 2))
        arr[..., ch] = np.clip(val, 0, 255).astype(np.uint8)
    arr[..., 3] = np.where(mask, 255, 0).astype(np.uint8)
    img.alpha_composite(Image.fromarray(arr, "RGBA"), dest=(int(cx - r), int(cy - r)))

def render_frame(spec, frame, total_frames):
    style = spec["style"]
    variant = spec["variant"]
    bg_mode = spec.get("bgMode", "default")
    headline = spec["headline"]
    accent = spec.get("accentWord", "")
    chips = spec.get("chips") or []
    stat = spec.get("stat") or ""
    pop_f = int(round(spec.get("popSec", 1.2) * FPS))
    hold_f = total_frames - int(round(0.6 * FPS))

    enter_p = prog(frame, 2, 18, ease_out_back)
    pop_p = prog(frame, pop_f, min(pop_f + 12, hold_f), ease_out_back)
    count_p = prog(frame, 10, max(22, hold_f - 4), ease_out_cubic)

    img = get_background(style, bg_mode)
    d = ImageDraw.Draw(img)

    f_cond_xl = get_font("condensed", 118, 0)
    f_cond_lg = get_font("condensed", 102, 0)
    f_sans_xl = get_font("sans", 92, 1)
    f_sans_lg = get_font("sans", 76, 1)
    f_sans_md = get_font("sans", 38, 1)
    f_sans_sm = get_font("sans", 28, 1)
    f_serif_lg = get_font("serif", 88, 0)
    f_mono_sm = get_font("mono", 24, 0)

    # ── 1. EDITORIAL KINETIC GRID ────────────────────────────────────────────
    if style == "Editorial_Kinetic_Grid":
        if variant == "M1":
            # Glossy amber spheres (zero green/lime) + indigo card
            draw_sphere(img, int(410), int(380), int(76 * (0.6 + 0.4 * pop_p)), (255, 232, 175), (228, 156, 48), (168, 100, 18))
            draw_sphere(img, int(1510), int(720), int(62 * (0.6 + 0.4 * enter_p)), (255, 232, 175), (242, 187, 109), (186, 118, 28))
            sc = 0.86 + 0.14 * enter_p
            bw, bh = int(1060 * sc), int(310 * sc)
            draw_rounded_shadow(img, [W // 2 - bw // 2, H // 2 - bh // 2, W // 2 + bw // 2, H // 2 + bh // 2], 36, (36, 12, 156, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, H // 2, headline, accent, f_sans_xl, (255, 255, 255, 255), (242, 187, 109, 255), max_width=940)
            # Three sleek model chips beneath
            for i, lbl in enumerate(["MODEL A", "MODEL B", "MODEL C"]):
                cp = prog(frame, pop_f - 4 + i * 4, pop_f + 8 + i * 4, ease_out_back)
                cx = W // 2 + (i - 1) * 260
                cy = int(785 + (1 - cp) * 32)
                draw_rounded_shadow(img, [cx - 108, cy - 30, cx + 108, cy + 30], 16, (255, 255, 255, int(235 * clamp01(cp))), outline=(17, 17, 17, 45), outline_w=2, shadow_alpha=24)
                d = ImageDraw.Draw(img)
                draw_accent_text_centered(d, cx, cy, lbl, "", f_mono_sm, (17, 17, 17, int(255 * clamp01(cp))), (228, 156, 48, 255))

        elif variant == "M2":
            # Big amber stat + dashed ring + italic serif headline
            r = int(138 * (0.8 + 0.2 * enter_p))
            d.ellipse([W // 2 - r, 270 - r, W // 2 + r, 270 + r], outline=(17, 17, 17, 200), width=4)
            draw_sphere(img, W // 2, 270, int(74 * (0.7 + 0.3 * pop_p)), (255, 232, 175), (228, 156, 48), (156, 92, 16))
            d = ImageDraw.Draw(img)
            big_val = parse_stat(stat or accent or "0%", count_p)
            draw_accent_text_centered(d, W // 2, 540, big_val, big_val, get_font("condensed", 168, 0), (228, 156, 48, 255), (228, 156, 48, 255))
            draw_accent_text_centered(d, W // 2, 745, headline, accent, f_serif_lg, (17, 17, 17, 255), (120, 24, 192, 255))

        elif variant == "M3":
            # Violet 2.5D card prop + ultra-condensed headline
            dy = int((1 - enter_p) * 36)
            draw_rounded_shadow(img, [W // 2 - 210, 210 + dy, W // 2 + 210, 490 + dy], 32, (120, 24, 192, 255))
            d = ImageDraw.Draw(img)
            for row in range(3):
                rp = prog(frame, 10 + row * 5, 24 + row * 5, ease_out_cubic)
                rx1 = int(W // 2 - 140 + 280 * rp)
                d.rounded_rectangle([W // 2 - 140, 275 + dy + row * 58, max(W // 2 - 120, rx1), 305 + dy + row * 58], radius=10, fill=(242, 187, 109, 255) if row == 0 else (255, 255, 255, 220))
            draw_accent_text_centered(d, W // 2, 685, headline, accent, f_cond_xl, (17, 17, 17, 255), (120, 24, 192, 255))

        elif variant == "M4":
            # Left headline + chips, right 4 rising bars
            draw_accent_text_centered(d, 560, 410, headline, accent, f_serif_lg, (17, 17, 17, 255), (36, 12, 156, 255), max_width=760)
            c_list = chips if chips else ["Step 1", "Step 2", "Step 3"]
            cx = 220
            for idx, ch in enumerate(c_list[:3]):
                cp = prog(frame, 8 + idx * 5, 22 + idx * 5, ease_out_back)
                draw_rounded_shadow(img, [cx, 575, cx + 210, 645], 14, (255, 255, 255, int(225 * clamp01(cp))), outline=(17, 17, 17, 220), outline_w=2, shadow_alpha=20)
                d = ImageDraw.Draw(img)
                draw_accent_text_centered(d, cx + 105, 610, ch, "", f_sans_sm, (17, 17, 17, 255), (17, 17, 17, 255))
                cx += 232
            bars = [(130, (79, 168, 176, 255)), (200, (120, 96, 192, 255)), (275, (216, 108, 144, 255)), (355, (228, 156, 48, 255))]
            bx = 1140
            for i, (bh, col) in enumerate(bars):
                bp = prog(frame, 6 + i * 5, 22 + i * 5, ease_out_back)
                h_cur = max(12, int(bh * clamp01(bp)))
                draw_rounded_shadow(img, [bx, 730 - h_cur, bx + 92, 730], 14, col, shadow_alpha=28)
                bx += 118

        elif variant == "M5":
            # Sweeping arcs + big editorial serif
            d.arc([220, 260, 1700, 1180], 195, 345, fill=(138, 138, 138, 160), width=4)
            d.arc([220, -100, 1700, 820], 15, 165, fill=(138, 138, 138, 160), width=4)
            draw_sphere(img, 360, 290, int(34 * pop_p), (255, 232, 175), (228, 156, 48), (156, 92, 16))
            draw_sphere(img, 1560, 770, int(34 * pop_p), (190, 130, 240), (120, 24, 192), (60, 12, 110))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, H // 2, headline, accent, f_serif_lg, (17, 17, 17, 255), (36, 12, 156, 255), max_width=1280)

        else:  # M6
            # Concentric target left + bold headline right
            cx, cy = 480, H // 2
            for rr, col in [(175, (36, 12, 156, 255)), (125, (255, 255, 255, 255)), (76, (228, 156, 48, 255)), (32, (17, 17, 17, 255))]:
                r_s = int(rr * (0.82 + 0.18 * enter_p))
                d.ellipse([cx - r_s, cy - r_s, cx + r_s, cy + r_s], fill=col)
            draw_accent_text_centered(d, 1220, H // 2, headline, accent, f_cond_xl, (17, 17, 17, 255), (228, 156, 48, 255), max_width=860)

    # ── 2. REEL KINETIC CREAM BLACK ──────────────────────────────────────────
    elif style == "Reel_Kinetic_Cream_Black":
        is_dark = bg_mode == "black"
        fg = (255, 255, 255, 255) if is_dark else (17, 17, 17, 255)
        red = (255, 7, 8, 255) if is_dark else (231, 60, 58, 255)

        if variant == "M6":
            # Pink -> Cream iris reveal
            iris_p = prog(frame, pop_f - 3, min(pop_f + 12, hold_f), ease_out_cubic)
            img = Image.new("RGBA", (W, H), (247, 180, 170, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, H // 2, spec.get("wordmark") or headline, "", f_sans_xl, (17, 17, 17, 255), red)
            if iris_p > 0.01:
                cream = Image.new("RGBA", (W, H), (253, 246, 239, 255))
                cd = ImageDraw.Draw(cream)
                draw_accent_text_centered(cd, W // 2, H // 2, headline.upper(), accent, f_cond_xl, (17, 17, 17, 255), (231, 60, 58, 255))
                mask = Image.new("L", (W, H), 0)
                rr = int(1250 * iris_p)
                ImageDraw.Draw(mask).ellipse([W // 2 - rr, H // 2 - rr, W // 2 + rr, H // 2 + rr], fill=255)
                img.paste(cream, (0, 0), mask)

        elif variant == "M5":
            # Pinned card left with red pushpin + bold headline right
            draw_rounded_shadow(img, [240, 270, 740, 810], 28, (142, 142, 142, 255))
            draw_sphere(img, 490, 270, 24, (255, 140, 140), (231, 60, 58), (140, 20, 20))
            d = ImageDraw.Draw(img)
            items = chips if chips else (spec.get("icons") or ["Step 1", "Step 2", "Step 3"])
            for idx, it in enumerate(items[:3]):
                rp = prog(frame, pop_f - 6 + idx * 4, pop_f + 4 + idx * 4, ease_out_back)
                y0 = 345 + idx * 130
                x_off = int((1 - rp) * -28)
                draw_rounded_shadow(img, [285 + x_off, y0, 695 + x_off, y0 + 96], 16, (255, 255, 255, 242), shadow_alpha=24)
                d = ImageDraw.Draw(img)
                d.rounded_rectangle([305 + x_off, y0 + 20, 361 + x_off, y0 + 76], radius=12, fill=(231, 60, 58, 255))
                d.text((384 + x_off, y0 + 28), str(it).replace("-", " ").title(), font=f_sans_md, fill=(17, 17, 17, 255))
            draw_accent_text_centered(d, 1260, H // 2, headline.upper(), accent, f_cond_xl, fg, red, max_width=820)

        elif variant == "M3":
            # Warm cream arc + central red badge + bold headline
            d.arc([420, 160, 1500, 760], 190, 350, fill=(215, 213, 207, 255), width=16)
            sc = 0.72 + 0.28 * pop_p
            rr = int(112 * sc)
            draw_rounded_shadow(img, [W // 2 - rr, 260, W // 2 + rr, 260 + rr * 2], 32, (231, 60, 58, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, 260 + rr, "!", "", get_font("condensed", 148, 0), (255, 255, 255, 255), (255, 255, 255, 255))
            draw_accent_text_centered(d, W // 2, 680, headline.upper(), accent, f_cond_xl, fg, red, max_width=1300)

        else:  # M2 / M7 dark editorial wireframe + glow
            dy = int((1 - enter_p) * 36)
            draw_rounded_shadow(img, [W // 2 - 280, 195 + dy, W // 2 + 280, 505 + dy], 26, (22, 22, 26, 255), outline=(255, 255, 255, 65), outline_w=3, shadow_alpha=70)
            d = ImageDraw.Draw(img)
            # Top window dots
            for i, col in enumerate([(255, 7, 8, 255), (255, 255, 255, 110), (255, 255, 255, 110)]):
                d.ellipse([W // 2 - 246 + i * 28, 225 + dy, W // 2 - 230 + i * 28, 241 + dy], fill=col)
            # Wireframe bars inside
            for row in range(3):
                rp = prog(frame, 8 + row * 5, 22 + row * 5, ease_out_cubic)
                bw = int((380 - row * 70) * rp)
                d.rounded_rectangle([W // 2 - 220, 285 + dy + row * 62, W // 2 - 220 + max(24, bw), 315 + dy + row * 62], radius=8, fill=(255, 7, 8, 230) if row == 0 else (255, 255, 255, 70))
            draw_accent_text_centered(d, W // 2, 695, headline.upper(), accent, f_cond_xl, fg, red, max_width=1320)

    # ── 3. LIGHT FLAT KINETIC ────────────────────────────────────────────────
    elif style == "Light_Flat_Kinetic":
        if variant == "M1":
            # Flat vector clock/arc sweep
            cx, cy, r = W // 2, 355, 142
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(234, 234, 234, 255), width=16)
            d.arc([cx - r, cy - r, cx + r, cy + r], -90, int(-90 + 260 * count_p), fill=(252, 84, 92, 255), width=16)
            ang = math.radians(-90 + 240 * count_p)
            d.line([(cx, cy), (cx + int(math.cos(ang) * 96), cy + int(math.sin(ang) * 96))], fill=(4, 4, 4, 255), width=10)
            d.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=(60, 188, 228, 255))
            draw_accent_text_centered(d, W // 2, 690, headline, accent, f_sans_xl, (4, 4, 4, 255), (252, 84, 92, 255))

        elif variant == "M4":
            # Radial ring + animated stat count-up
            cx, cy, r = W // 2, 355, 152
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(218, 218, 218, 255), width=18)
            d.arc([cx - r, cy - r, cx + r, cy + r], -90, int(-90 + 360 * count_p), fill=(252, 108, 76, 255), width=18)
            val = parse_stat(stat or accent or "5", count_p)
            draw_accent_text_centered(d, cx, cy, val, val, f_sans_xl, (4, 4, 4, 255), (252, 84, 92, 255))
            draw_accent_text_centered(d, W // 2, 695, headline, accent, f_sans_lg, (4, 4, 4, 255), (252, 84, 92, 255))

        elif variant == "M5":
            # 3 connected cyan hexagons
            for i in range(3):
                hx = W // 2 + (i - 1) * 250
                hy = 355
                if i > 0:
                    d.line([(hx - 175, hy), (hx - 75, hy)], fill=(4, 4, 4, 255), width=5)
                hr = int(72 * (0.75 + 0.25 * pop_p))
                pts = [(hx + int(hr * math.cos(math.radians(60 * k - 30))), hy + int(hr * math.sin(math.radians(60 * k - 30)))) for k in range(6)]
                d.polygon(pts, fill=(60, 188, 228, 255))
                draw_accent_text_centered(d, hx, hy, f"0{i+1}", "", f_sans_md, (255, 255, 255, 255), (255, 255, 255, 255))
            draw_accent_text_centered(d, W // 2, 685, headline, accent, f_sans_xl, (4, 4, 4, 255), (30, 136, 229, 255))

        elif variant == "M6":
            # Coral pill chips + bold headline
            c_list = chips if chips else ["Step One", "Step Two"]
            total_w = len(c_list[:3]) * 310 + (len(c_list[:3]) - 1) * 28
            sx = W // 2 - total_w // 2
            for idx, ch in enumerate(c_list[:3]):
                cp = prog(frame, 6 + idx * 5, 20 + idx * 5, ease_out_back)
                fill = (252, 84, 92, 255) if idx % 2 == 0 else (255, 255, 255, 255)
                tcol = (255, 255, 255, 255) if idx % 2 == 0 else (252, 84, 92, 255)
                y_off = int((1 - cp) * 22)
                d.rounded_rectangle([sx, 310 + y_off, sx + 310, 396 + y_off], radius=43, fill=fill, outline=(252, 84, 92, 255), width=5)
                draw_accent_text_centered(d, sx + 155, 353 + y_off, ch, "", f_sans_md, tcol, tcol)
                sx += 338
            draw_accent_text_centered(d, W // 2, 640, headline, accent, f_sans_xl, (4, 4, 4, 255), (252, 84, 92, 255))

        elif variant == "M8":
            # Headline with hand-drawn coral highlight pill
            draw_accent_text_centered(d, W // 2, H // 2, headline, accent, f_sans_xl, (4, 4, 4, 255), (252, 84, 92, 255))
            rr_w = int(520 * pop_p)
            d.rounded_rectangle([W // 2 - rr_w, H // 2 + 86, W // 2 + rr_w, H // 2 + 96], radius=5, fill=(60, 188, 228, 255))

        else:  # M7 kinetic word pop
            draw_accent_text_centered(d, W // 2, H // 2 + int((1 - enter_p) * 28), headline, accent, get_font("sans", 112, 1), (30, 136, 229, 255), (252, 84, 92, 255))

    # ── 4. GRAY COLLAGE ──────────────────────────────────────────────────────
    elif style == "Gray_Collage":
        if variant == "M6":
            # Split comparison panel
            parts = str(spec.get("propKey") or "Option A|Option B").split("|")
            draw_rounded_shadow(img, [320, 215, 1600, 745], 28, (220, 217, 215, 255))
            d = ImageDraw.Draw(img)
            d.rounded_rectangle([960, 215, 1600, 745], radius=28, fill=(183, 178, 176, 255))
            d.line([(960, 215), (960, 745)], fill=(34, 34, 34, 255), width=5)
            draw_accent_text_centered(d, 640, 440, parts[0], "", f_sans_lg, (34, 34, 34, 255), (34, 34, 34, 255))
            draw_accent_text_centered(d, 1280, 440, parts[1] if len(parts) > 1 else "Option B", "", f_sans_lg, (34, 34, 34, 255), (34, 34, 34, 255))
            draw_rounded_shadow(img, [W // 2 - 420, 685, W // 2 + 420, 795], 18, (34, 34, 34, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, 740, headline, accent, f_serif_lg, (255, 255, 255, 255), (238, 238, 238, 255), max_width=800)

        elif variant == "M2":
            # 2x2 architectural blueprint tiles left + serif headline right
            tiles = ["Chat", "Skills", "Files", "Agent"]
            for i, t_lbl in enumerate(tiles):
                tx = 240 + (i % 2) * 240
                ty = 315 + (i // 2) * 185
                dark = i % 2 == 1
                draw_rounded_shadow(img, [tx, ty, tx + 216, ty + 160], 18, (34, 34, 34, 255) if dark else (228, 225, 224, 255))
                d = ImageDraw.Draw(img)
                draw_accent_text_centered(d, tx + 108, ty + 80, t_lbl, "", f_sans_md, (240, 240, 240, 255) if dark else (34, 34, 34, 255), (240, 240, 240, 255))
            draw_accent_text_centered(d, 1260, H // 2, headline, accent, f_serif_lg, (34, 34, 34, 255), (17, 17, 17, 255), max_width=760)

        else:  # M1 focus_pull
            dy = int((1 - enter_p) * 28)
            draw_rounded_shadow(img, [W // 2 - 260, 210 + dy, W // 2 + 260, 510 + dy], 26, (238, 238, 238, 255), outline=(34, 34, 34, 220), outline_w=3)
            d = ImageDraw.Draw(img)
            d.rounded_rectangle([W // 2 - 210, 260 + dy, W // 2 + 210, 322 + dy], radius=31, fill=(255, 255, 255, 255), outline=(34, 34, 34, 180), width=3)
            d.ellipse([W // 2 - 190, 276 + dy, W // 2 - 160, 306 + dy], outline=(34, 34, 34, 220), width=4)
            for row in range(2):
                d.rounded_rectangle([W // 2 - 210, 360 + dy + row * 56, W // 2 + (160 - row * 90), 392 + dy + row * 56], radius=10, fill=(180, 176, 175, 255))
            draw_accent_text_centered(d, W // 2, 695, headline, accent, f_serif_lg, (34, 34, 34, 255), (17, 17, 17, 255))

    # ── 5. OFFWHITE COLLAGE ──────────────────────────────────────────────────
    elif style == "Offwhite_Collage":
        red = (200, 32, 42, 255)
        if variant == "M1":
            # Oversized red #1 / marker left + bold headline right
            draw_accent_text_centered(d, 440, H // 2, stat or "#1", stat or "#1", get_font("condensed", 260, 0), red, red)
            draw_accent_text_centered(d, 1180, H // 2, headline, accent, f_sans_xl, (10, 10, 10, 255), red, max_width=920)

        elif variant == "M5":
            # Strikethrough mistake card vs bold fix card
            c0 = chips[0] if len(chips) > 0 else "Old Way"
            c1 = chips[1] if len(chips) > 1 else "New Way"
            draw_rounded_shadow(img, [310, 285, 860, 495], 22, (255, 255, 255, 255), outline=(10, 10, 10, 230), outline_w=4)
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, 585, 390, c0, "", f_sans_md, (102, 102, 102, 255), (102, 102, 102, 255))
            # Red animated strikethrough
            sx1 = int(lerp(340, 830, pop_p))
            d.line([(340, 408), (sx1, 372)], fill=red, width=10)
            # Right fix card
            ox = int((1 - pop_p) * 44)
            draw_rounded_shadow(img, [1020 + ox, 275, 1610 + ox, 505], 22, (10, 10, 10, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, 1315 + ox, 390, c1, "", f_sans_md, (255, 255, 255, 255), (255, 255, 255, 255))
            draw_accent_text_centered(d, W // 2, 710, headline, accent, f_sans_xl, (10, 10, 10, 255), red)

        else:  # M3 compare
            draw_rounded_shadow(img, [330, 245, 830, 525], 24, (255, 255, 255, 255), outline=(10, 10, 10, 200), outline_w=3)
            draw_rounded_shadow(img, [1090, 245, 1590, 525], 24, (10, 10, 10, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, 580, 385, "BEFORE", "", f_sans_md, (10, 10, 10, 255), red)
            draw_accent_text_centered(d, 960, 385, "VS", "VS", f_cond_lg, red, red)
            draw_accent_text_centered(d, 1340, 385, "AFTER", "", f_sans_md, (255, 255, 255, 255), red)
            draw_accent_text_centered(d, W // 2, 710, headline, accent, f_sans_xl, (10, 10, 10, 255), red)

    # ── 6. MONO PAPER EXPLAINER ──────────────────────────────────────────────
    else:
        ink = (30, 30, 30, 255)
        if variant == "M2":
            # 3-node connected pipeline flow
            c_list = chips if chips else ["Step 1", "Step 2", "Step 3"]
            lx1 = int(lerp(540, 1380, pop_p))
            d.line([(540, 360), (lx1, 360)], fill=ink, width=5)
            for i, ch in enumerate(c_list[:3]):
                cx = 540 + i * 420
                draw_sphere(img, cx, 360, 74, (255, 255, 255), (218, 215, 209), (145, 142, 136))
                d = ImageDraw.Draw(img)
                d.ellipse([cx - 74, 360 - 74, cx + 74, 360 + 74], outline=ink, width=4)
                draw_accent_text_centered(d, cx, 360, f"0{i+1}", "", f_sans_md, ink, ink)
                draw_accent_text_centered(d, cx, 480, ch, "", f_sans_sm, ink, ink)
            draw_accent_text_centered(d, W // 2, 710, headline, accent, f_sans_xl, ink, (104, 104, 102, 255))

        elif variant == "M3":
            # BEFORE -> AFTER whip
            parts = str(spec.get("propKey") or "Before|After").split("|")
            draw_rounded_shadow(img, [320, 260, 820, 530], 26, (239, 236, 230, 255), outline=ink, outline_w=4)
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, 570, 395, parts[0], "", f_sans_md, ink, ink)
            # Crisp vector right arrow (avoids missing Unicode glyph box)
            d.line([(875, 395), (1030, 395)], fill=ink, width=10)
            d.polygon([(1052, 395), (1012, 368), (1012, 422)], fill=ink)
            ox = int((1 - pop_p) * 48)
            draw_rounded_shadow(img, [1100 + ox, 260, 1600 + ox, 530], 26, ink)
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, 1350 + ox, 395, parts[1] if len(parts) > 1 else "Done", "", f_sans_md, (253, 251, 247, 255), (253, 251, 247, 255))
            draw_accent_text_centered(d, W // 2, 715, headline, accent, f_sans_xl, ink, (104, 104, 102, 255))

        elif variant == "M5":
            # Fanned stacked cards
            c_list = chips if chips else ["Tool 1", "Tool 2", "Tool 3"]
            n = min(3, len(c_list))
            for i, ch in enumerate(c_list[:n]):
                cp = prog(frame, 6 + i * 6, 20 + i * 6, ease_out_back)
                cx = W // 2 + int((i - (n - 1) / 2.0) * 340 * cp)
                is_top = (i == n - 1)
                draw_rounded_shadow(img, [cx - 150, 265, cx + 150, 495], 22, ink if is_top else (239, 236, 230, 255), outline=ink, outline_w=3)
                d = ImageDraw.Draw(img)
                draw_accent_text_centered(d, cx, 380, ch, "", f_sans_md, (253, 251, 247, 255) if is_top else ink, ink)
            draw_accent_text_centered(d, W // 2, 710, headline, accent, f_sans_xl, ink, (104, 104, 102, 255))

        elif variant == "M4":
            # Dark monolith stat / zoom card
            draw_rounded_shadow(img, [W // 2 - 280, 235, W // 2 + 280, 505], 32, (34, 34, 34, 255))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, 370, stat or "360°", "", get_font("condensed", 148, 0), (255, 255, 255, 255), (255, 255, 255, 255))
            draw_accent_text_centered(d, W // 2, 700, headline, accent, f_sans_xl, ink, (104, 104, 102, 255))

        else:  # M1 hero prop card
            draw_rounded_shadow(img, [W // 2 - 190, 225, W // 2 + 190, 505], 28, (34, 34, 34, 255))
            draw_sphere(img, W // 2, 365, int(68 * (0.75 + 0.25 * pop_p)), (255, 255, 255), (210, 208, 202), (120, 118, 114))
            d = ImageDraw.Draw(img)
            draw_accent_text_centered(d, W // 2, 695, headline, accent, f_sans_xl, ink, (104, 104, 102, 255))

    return img.convert("RGB")

def pick_bgm(style, duration):
    if style == "Reel_Kinetic_Cream_Black":
        return os.path.join(AUDIO_DIR, "bgm_120bpm.wav")
    if style == "Editorial_Kinetic_Grid":
        return os.path.join(AUDIO_DIR, "bgm_114bpm.wav")
    if style == "Light_Flat_Kinetic":
        return os.path.join(AUDIO_DIR, "bgm_71bpm.wav")
    return os.path.join(AUDIO_DIR, "bgm_openverse_5s.wav" if duration >= 5 else "bgm_openverse_4s.wav")

def render_one_clip(spec):
    os.makedirs(OUT_DIR, exist_ok=True)
    out_mp4 = os.path.join(OUT_DIR, spec["filename"])
    if os.path.exists(out_mp4) and os.path.getsize(out_mp4) > 15000:
        return (spec["id"], spec["filename"], 0.0, "skipped")

    t0 = time.time()
    dur = int(spec["duration"])
    total_frames = dur * FPS
    style = spec["style"]
    pop_ms = int(round(spec.get("popSec", dur * 0.45) * 1000))
    tick_ms = min(pop_ms + 250, max(300, dur * 1000 - 350))

    bgm_wav = pick_bgm(style, dur)
    whoosh_wav = os.path.join(AUDIO_DIR, "airy_whoosh.wav")
    pop_wav = os.path.join(
        AUDIO_DIR,
        "tactile_thump.wav" if style in ("Offwhite_Collage", "Reel_Kinetic_Cream_Black") else "soft_pop.wav",
    )
    tick_wav = os.path.join(AUDIO_DIR, "crisp_tick.wav")

    fade_out_st = max(0.5, dur - 0.5)
    filter_complex = (
        f"[1:a]atrim=0:{dur},asetpts=PTS-STARTPTS,volume=0.26,afade=t=in:st=0:d=0.18,afade=t=out:st={fade_out_st}:d=0.5[bgm];"
        f"[2:a]adelay=80|80,volume=0.52[wsh];"
        f"[3:a]adelay={pop_ms}|{pop_ms},volume=0.78[pop];"
        f"[4:a]adelay={tick_ms}|{tick_ms},volume=0.40[tck];"
        f"[bgm][wsh][pop][tck]amix=inputs=4:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.92[aout]"
    )

    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-stream_loop", "-1", "-i", bgm_wav,
        "-i", whoosh_wav,
        "-i", pop_wav,
        "-i", tick_wav,
        "-filter_complex", filter_complex,
        "-map", "0:v:0", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-t", str(dur), "-movflags", "+faststart",
        out_mp4,
    ]

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    for f in range(total_frames):
        frame_img = render_frame(spec, f, total_frames)
        proc.stdin.write(frame_img.tobytes())
    proc.stdin.close()
    stderr = proc.stderr.read().decode("utf-8", errors="ignore")
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg failed on {spec['filename']}: {stderr}")
    return (spec["id"], spec["filename"], time.time() - t0, "rendered")

def main():
    with open(SPECS_PATH) as f:
        specs = json.load(f)
    t_start = time.time()
    print(f"Rendering {len(specs)} Track A MP4 clips (1920x1080, 30fps, H.264 + synced BGM+SFX)...")
    done = 0
    # Pre-warm background cache before launching threads
    for st, bm in [
        ("Editorial_Kinetic_Grid", "default"),
        ("Reel_Kinetic_Cream_Black", "black"),
        ("Reel_Kinetic_Cream_Black", "default"),
        ("Light_Flat_Kinetic", "default"),
        ("Gray_Collage", "default"),
        ("Offwhite_Collage", "default"),
        ("Mono_Paper_Explainer", "default"),
    ]:
        get_background(st, bm)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(render_one_clip, s) for s in specs]
        for fut in as_completed(futs):
            cid, fname, dt, status = fut.result()
            done += 1
            if done % 10 == 0 or done == len(specs) or done == 1:
                print(f"[{done}/{len(specs)}] {fname} ({status}, {dt:.1f}s, total {time.time() - t_start:.1f}s)", flush=True)
    print(f"ALL {len(specs)} TRACK A MP4s COMPLETE in {time.time() - t_start:.1f}s -> {OUT_DIR}")

if __name__ == "__main__":
    main()
