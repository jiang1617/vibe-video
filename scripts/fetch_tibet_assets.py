#!/usr/bin/env python3
"""
fetch_tibet_assets.py — 通过 Wikimedia Commons 官方 API 核验许可并下载 NASA / 公版卫星遥感与地形图像，
供《假如青藏高原变成平原》Remotion Canvas 实拍图层使用（全部预缩放以防渲染过载）。
"""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "tibet_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "VibeKnowledgeVideoBot/1.0 (https://github.com/vibe-knowledge-video; educational documentary)",
}

TARGETS = [
    (
        "tibet_modis.jpg",
        "File:Tibetan_Plateau,_Himalaya_Mountains,_and_Indo-Gangetic_Plain_(MODIS_2018-10-28).jpg",
        1600,
    ),
    (
        "himalayas_iss.jpg",
        "File:Himalayas.jpg",
        1600,
    ),
    (
        "china_topo.jpg",
        "File:China_topography.jpg",
        1600,
    ),
    (
        "taklamakan_nasa.jpg",
        "File:Taklimakanm.jpg",
        1440,
    ),
    (
        "yangtze_mouth.jpg",
        "File:MODIS_MOUTH_OF_THE_YANGTZE.jpg",
        1440,
    ),
    (
        "tibet_lakes.jpg",
        "File:Jewel-Toned_Lakes_of_the_Qinghai-Tibet_Plateau.jpg",
        1440,
    ),
]


def query_commons(title: str) -> dict:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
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
    with urllib.request.urlopen(req, timeout=45) as resp:
        tmp.write_bytes(resp.read())
    with Image.open(tmp) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(1.0, max_dim / max(w, h))
        if scale < 1.0:
            im = im.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
        im.save(dest, "JPEG", quality=92, optimize=True)
        final_size = im.size
    tmp.unlink(missing_ok=True)
    return final_size


def main() -> None:
    manifest = []
    for local_name, wiki_title, max_dim in TARGETS:
        info = query_commons(wiki_title)
        meta = info.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "Unknown")
        artist = meta.get("Artist", {}).get("value", "NASA / Wikimedia")
        img_url = info["url"]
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
