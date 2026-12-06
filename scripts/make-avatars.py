"""Generate placeholder character badges and app icons.

Run from the repo root:  python3 scripts/make-avatars.py

Requires Pillow. The app ships the generated PNGs, so this only needs to
run again if the roster or the badge style changes.
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "characters"
ICON_DIR = ROOT / "public" / "icons"
APP_ICON = ROOT / "src" / "app" / "icon.png"
FONT = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")

# id, mark, background top, background bottom, ink
ROSTER: list[tuple[str, str, str, str, str]] = [
    ("victoria", "Vi", "#FF4FA3", "#C2185B", "#FFFFFF"),
    ("tulia", "Tu", "#7AF6FF", "#00B8D4", "#08343A"),
    ("ale", "Al", "#B388FF", "#6A1B9A", "#FFFFFF"),
    ("peggy", "Pe", "#FFE082", "#FFB300", "#3E2723"),
    ("julio", "Ju", "#FFAB91", "#F4511E", "#FFFFFF"),
    ("danna", "Da", "#82B1FF", "#1565C0", "#FFFFFF"),
    ("lauren", "La", "#90A4AE", "#37474F", "#FFFFFF"),
    ("sam", "Sa", "#69F0AE", "#1B8A3E", "#FFFFFF"),
    ("mickey", "Mi", "#FF8A80", "#D32F2F", "#FFFFFF"),
    ("cookie", "Co", "#D7CCC8", "#8D6E63", "#FFFFFF"),
    ("bella", "Be", "#F8BBD0", "#EC407A", "#4A1030"),
    ("violet", "Vt", "#E1BEE7", "#7E57C2", "#FFFFFF"),
    ("delilah", "De", "#80CBC4", "#00796B", "#FFFFFF"),
]


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def parse(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def gradient(size: int, top: str, bottom: str) -> Image.Image:
    c1, c2 = parse(top), parse(bottom)
    im = Image.new("RGB", (size, size))
    px = im.load()
    for y in range(size):
        t = y / (size - 1)
        # slight center lift so the middle stays bright
        col = tuple(lerp(c1[i], c2[i], t) for i in range(3))
        for x in range(size):
            px[x, y] = col
    return im


def star_points(cx: float, cy: float, r: float, n: int = 5) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for i in range(n * 2):
        ang = -math.pi / 2 + i * math.pi / n
        rad = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    return pts


def heart_points(cx: float, cy: float, s: float) -> list[tuple[float, float]]:
    pts = []
    for deg in range(0, 360, 4):
        a = math.radians(deg)
        x = 16 * math.sin(a) ** 3
        y = -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))
        pts.append((cx + x * s, cy + y * s))
    return pts


def flower(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, fill: str, center: str) -> None:
    for i in range(6):
        ang = i * math.pi / 3
        x = cx + math.cos(ang) * r * 0.72
        y = cy + math.sin(ang) * r * 0.72
        d.ellipse([x - r * 0.52, y - r * 0.52, x + r * 0.52, y + r * 0.52], fill=fill)
    d.ellipse([cx - r * 0.38, cy - r * 0.38, cx + r * 0.38, cy + r * 0.38], fill=center)


def draw_symbol(d: ImageDraw.ImageDraw, kind: str, ink: str, cx: int, cy: int) -> None:
    if kind == "crown":
        d.polygon(
            [
                (cx - 70, cy + 28),
                (cx - 70, cy - 6),
                (cx - 40, cy + 10),
                (cx, cy - 42),
                (cx + 40, cy + 10),
                (cx + 70, cy - 6),
                (cx + 70, cy + 28),
            ],
            fill=ink,
        )
        d.rectangle([cx - 74, cy + 24, cx + 74, cy + 44], fill=ink)
        for x in (cx - 70, cx, cx + 70):
            d.ellipse([x - 10, cy - 52 if x == cx else cy - 18, x + 10, cy - 32 if x == cx else cy + 2], fill=ink)
    elif kind == "tulip":
        d.line([(cx, cy + 8), (cx, cy + 74)], fill=ink, width=12)
        d.ellipse([cx - 54, cy - 8, cx - 2, cy + 48], fill=ink)
        d.ellipse([cx + 2, cy - 8, cx + 54, cy + 48], fill=ink)
        d.ellipse([cx - 30, cy - 62, cx + 30, cy + 18], fill=ink)
        d.polygon([(cx - 8, cy + 36), (cx - 78, cy + 8), (cx - 16, cy + 8)], fill=ink)
        d.polygon([(cx + 8, cy + 36), (cx + 78, cy + 8), (cx + 16, cy + 8)], fill=ink)
    elif kind == "star":
        d.polygon(star_points(cx, cy, 68), fill=ink)
    elif kind == "bow":
        d.polygon([(cx, cy), (cx - 78, cy - 36), (cx - 78, cy + 36)], fill=ink)
        d.polygon([(cx, cy), (cx + 78, cy - 36), (cx + 78, cy + 36)], fill=ink)
        d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=ink)
        d.polygon([(cx - 10, cy + 8), (cx - 36, cy + 48), (cx - 4, cy + 22)], fill=ink)
        d.polygon([(cx + 10, cy + 8), (cx + 36, cy + 48), (cx + 4, cy + 22)], fill=ink)
    elif kind == "sun":
        d.ellipse([cx - 34, cy - 34, cx + 34, cy + 34], fill=ink)
        for i in range(12):
            ang = i * math.pi / 6
            x1, y1 = cx + math.cos(ang) * 46, cy + math.sin(ang) * 46
            x2, y2 = cx + math.cos(ang) * 74, cy + math.sin(ang) * 74
            d.line([(x1, y1), (x2, y2)], fill=ink, width=10)
    elif kind == "moon":
        # Drawn later with a punched circle. Placeholder so the dispatcher stays total.
        d.ellipse([cx - 62, cy - 66, cx + 62, cy + 66], outline=ink, width=22)
    elif kind == "leaf":
        d.polygon(
            [(cx, cy - 74), (cx + 58, cy - 6), (cx + 16, cy + 18), (cx, cy + 70), (cx - 16, cy + 18), (cx - 58, cy - 6)],
            fill=ink,
        )
        d.line([(cx, cy - 52), (cx, cy + 50)], fill=(0, 0, 0, 70), width=8)
    elif kind == "smile":
        d.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], outline=ink, width=12)
        d.ellipse([cx - 28, cy - 22, cx - 8, cy + 2], fill=ink)
        d.ellipse([cx + 8, cy - 22, cx + 28, cy + 2], fill=ink)
        d.arc([cx - 36, cy - 16, cx + 36, cy + 40], 20, 160, fill=ink, width=10)
    elif kind == "spark":
        d.polygon(star_points(cx - 16, cy, 56, 4), fill=ink)
        d.polygon(star_points(cx + 40, cy + 36, 24, 4), fill=ink)
    elif kind == "cookie":
        d.ellipse([cx - 64, cy - 64, cx + 64, cy + 64], fill=ink)
        chip = "#3E2723" if ink.upper() in ("#FFFFFF", "#FFF") else "#FFFFFF"
        for dx, dy in ((-22, -16), (18, -20), (-8, 18), (26, 16), (-30, 22)):
            d.ellipse([cx + dx - 9, cy + dy - 9, cx + dx + 9, cy + dy + 9], fill=chip)
    elif kind == "heart":
        d.polygon(heart_points(cx, cy + 8, 3.6), fill=ink)
    elif kind == "blossom":
        flower(d, cx, cy, 62, ink, "#FFE082" if ink != "#FFE082" else "#FFFFFF")
    elif kind == "diamond":
        d.polygon([(cx, cy - 70), (cx + 58, cy), (cx, cy + 70), (cx - 58, cy)], fill=ink)
        d.polygon([(cx, cy - 70), (cx + 58, cy), (cx, cy - 8)], fill="#FFFFFF55")


SYMBOL = {
    "victoria": "crown",
    "tulia": "tulip",
    "ale": "star",
    "peggy": "bow",
    "julio": "sun",
    "danna": "moon",
    "lauren": "leaf",
    "sam": "smile",
    "mickey": "spark",
    "cookie": "cookie",
    "bella": "heart",
    "violet": "blossom",
    "delilah": "diamond",
}


def make_badge(mark: str, top: str, bottom: str, ink: str, symbol: str) -> Image.Image:
    size = 512
    im = gradient(size, top, bottom).convert("RGBA")
    # soft highlight
    shine = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shine)
    sd.ellipse([40, -40, 360, 280], fill=(255, 255, 255, 55))
    im = Image.alpha_composite(im, shine)
    d = ImageDraw.Draw(im)
    draw_symbol(d, symbol, ink, 256, 168)
    font = ImageFont.truetype(str(FONT), 200)
    light_ink = ink.upper() in ("#FFFFFF", "#FFF")
    stroke = (32, 10, 48, 170) if light_ink else (255, 255, 255, 210)
    d.text(
        (256, 386),
        mark,
        font=font,
        fill=ink,
        anchor="mm",
        stroke_width=8,
        stroke_fill=stroke,
    )
    return im


def rounded_mask(size: int, radius: int) -> Image.Image:
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return m


def make_icon(size: int) -> Image.Image:
    im = gradient(size, "#B06CFF", "#4B0082").convert("RGBA")
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(str(FONT), int(size * 0.62))
    d.text((size / 2, size * 0.46), "?", font=font, fill="white", anchor="mm")
    # pink + cyan dots, echoing the two players
    r = size * 0.055
    d.ellipse([size * 0.30 - r, size * 0.78 - r, size * 0.30 + r, size * 0.78 + r], fill="#FF1493")
    d.ellipse([size * 0.70 - r, size * 0.78 - r, size * 0.70 + r, size * 0.78 + r], fill="#00FFFF")
    im.putalpha(rounded_mask(size, int(size * 0.22)))
    return im


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    ICON_DIR.mkdir(parents=True, exist_ok=True)
    APP_ICON.parent.mkdir(parents=True, exist_ok=True)
    for cid, mark, top, bottom, ink in ROSTER:
        badge = make_badge(mark, top, bottom, ink, SYMBOL[cid])
        badge.convert("RGB").save(OUT / f"{cid}.png", "PNG", optimize=True)
    icon512 = make_icon(512)
    icon512.save(ICON_DIR / "icon-512.png", "PNG", optimize=True)
    icon512.resize((192, 192), Image.Resampling.LANCZOS).save(ICON_DIR / "icon-192.png", "PNG")
    icon512.resize((180, 180), Image.Resampling.LANCZOS).save(ROOT / "public" / "apple-touch-icon.png", "PNG")
    # Next.js app icon wants an opaque-enough square; keep the rounded alpha.
    icon512.save(APP_ICON, "PNG", optimize=True)
    print(f"wrote {len(ROSTER)} characters and icons")


if __name__ == "__main__":
    main()
