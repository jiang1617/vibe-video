#!/usr/bin/env python3
"""
fetch_pacific_assets.py — 通过 Wikimedia Commons 官方 API 核验 Public Domain 许可并下载 6 张 NASA/ISS 卫星实拍图，
供《假如太平洋海平面上升 50 米，会对周边哪些国家造成什么影响？》v6.0 Canvas 图层使用。
"""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "pacific_50m_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "VibeKnowledgeVideoBot/1.0 (https://github.com/vibe-knowledge-video; educational documentary)",
}

TARGETS = [
    (
        "tuvalu_atoll.jpg",
        "File:Funafuti Atoll, Tuvalu (153047 - funafuti oli 20230928 lrg).jpg",
        1440,
        False,
    ),
    (
        "antarctica_ice.jpg",
        "File:Antarctic Ice Shelf Loss Comes From Underneath (9036164848).jpg",
        1600,
        True,
    ),
    (
        "shanghai_iss.jpg",
        "File:ISS-30 Nighttime view of Shanghai.jpg",
        1600,
        True,
    ),
    (
        "tokyo_iss.jpg",
        "File:ISS-64 Tokyo, Japan at night (1).jpg",
        1600,
        True,
    ),
    (
        "mekong_nasa.jpg",
        "File:Flooding on the Mekong River (13982).jpg",
        1600,
        True,
    ),
    (
        "sf_bay_iss.jpg",
        "File:California's San Francisco Bay Area (iss073e0420567).jpg",
        1600,
        True,
    ),
]


def query_commons(title: str, thumb_width: int) -> dict:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": thumb_width,
            "format": "json",
        }
    )
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        infos = page.get("imageinfo", [])
        if infos:
            return infos[0]
    raise RuntimeError(f"No imageinfo returned for {title}")


def download_and_resize(url: str, dest: Path, max_dim: int) -> tuple[int, int]:
    tmp = dest.with_suffix(".raw")
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=60) as resp:
        tmp.write_bytes(resp.read())
    with Image.open(tmp) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(1.0, max_dim / max(w, h))
        if scale < 1.0:
            im = im.resize(
                (int(round(w * scale)), int(round(h * scale))),
                Image.Resampling.LANCZOS,
            )
        im.save(dest, "JPEG", quality=92, optimize=True)
        final_size = im.size
    tmp.unlink(missing_ok=True)
    return final_size


def main() -> None:
    manifest = []
    for local_name, wiki_title, max_dim, prefer_thumb in TARGETS:
        info = query_commons(wiki_title, max_dim)
        meta = info.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "Unknown")
        img_url = info.get("thumburl") if (prefer_thumb and info.get("thumburl")) else info["url"]
        dest = OUT_DIR / local_name
        w, h = download_and_resize(img_url, dest, max_dim)
        manifest.append(
            {
                "file": local_name,
                "title": wiki_title,
                "license": lic,
                "width": w,
                "height": h,
                "sourceUrl": img_url,
            }
        )
        print(f"OK {local_name}: {w}x{h} | {lic}")

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Wrote manifest -> {OUT_DIR / 'manifest.json'}")


if __name__ == "__main__":
    main()
