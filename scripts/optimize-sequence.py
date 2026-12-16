"""Convert raw frames in assets-src/ to web-sized WebP frames in public/.

Usage:
    python3 scripts/optimize-sequence.py              # desktop (default)
    python3 scripts/optimize-sequence.py mobile       # mobile
    python3 scripts/optimize-sequence.py desktop mobile

Output files are always named NNNN.webp (1-based), matching frameSrc() in
components/Work.tsx. Raw source frames live in assets-src/ (git-ignored, not deployed).
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

VARIANTS = {
    "desktop": {
        "src": ROOT / "assets-src" / "sequence",
        "dst": ROOT / "public" / "sequence-web",
        "size": (1280, 720),
        "quality": 70,
        "alpha_quality": 80,
    },
    # 1920x1920 square source; the phone fills ~55% of the width, so 768px is
    # sharp enough for a phone-width canvas at 2x DPR while keeping frames small.
    "mobile": {
        "src": ROOT / "assets-src" / "sequence-mobile",
        "dst": ROOT / "public" / "sequence-mobile-web",
        "size": (768, 768),
        "quality": 62,
        "alpha_quality": 70,
    },
}


def convert(name: str) -> None:
    cfg = VARIANTS[name]
    cfg["dst"].mkdir(parents=True, exist_ok=True)
    files = sorted(cfg["src"].glob("*.png"))
    if not files:
        sys.exit(f"no PNG frames found in {cfg['src']}")
    for f in files:
        num = re.search(r"(\d+)$", f.stem).group(1).zfill(4)
        im = Image.open(f).convert("RGBA").resize(cfg["size"], Image.LANCZOS)
        im.save(
            cfg["dst"] / f"{num}.webp",
            "WEBP",
            quality=cfg["quality"],
            alpha_quality=cfg["alpha_quality"],
            method=6,
        )
    print(f"{name}: {len(files)} frames -> {cfg['dst']}")


if __name__ == "__main__":
    names = sys.argv[1:] or ["desktop"]
    for n in names:
        if n not in VARIANTS:
            sys.exit(f"unknown variant {n!r}; choose from {list(VARIANTS)}")
        convert(n)
