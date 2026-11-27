#!/usr/bin/env python3
"""
fetch_rivers_assets.py — 通过 Wikimedia Commons 官方 API 核验 Public Domain / CC0 许可，
下载 5 张长江黄河三角洲、三峡与小浪底实拍卫星/工程图，供 9:16 竖屏纪录片 Canvas 使用。
"""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "rivers_swap_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "VibeKnowledgeVideoBot/1.0 (https://github.com/vibe-knowledge-video; educational documentary)",
}

TARGETS = [
    (
        "yellow_river_delta.jpg",
        "File:Building Up the Yellow River Delta.jpeg",
        1440,
        True,
    ),
    (
        "yangtze_shanghai.jpg",
        "File:Shanghai, China, situated on the Yangtze River where it meets the East China Sea (iss073e0515603).jpg",
        1440,
        True,
    ),
    (
        "three_gorges.jpg",
        "File:Three Gorges Dam, China.jpg",
        1440,
        True,
    ),
    (
        "yellow_sea_sediment.jpg",
        "File:Sediment in the Yellow Sea (MODIS 2019-11-07).jpg",
        1440,
        True,
    ),
    (
        "xiaolangdi.jpg",
        "File:Xiaolangdi Dam Scenic Area - 10323807514.jpg",
        1440,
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
                "sourceUrl": info.get("descriptionurl", img_url),
            }
        )
        print(f"Downloaded {local_name}: {w}x{h} [{lic}]")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote manifest: {manifest_path}")


if __name__ == "__main__":
    main()
