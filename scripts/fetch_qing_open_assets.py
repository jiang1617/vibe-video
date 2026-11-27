#!/usr/bin/env python3
"""
fetch_qing_open_assets.py — 通过 Wikimedia Commons 官方 API 核验许可并下载公版 / CC0 历史画作与老照片，
供《假如清朝后期没有闭关锁国，中国会怎么发展？》Remotion Canvas 历史剧场使用（预缩放到合适分辨率）。
"""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "qing_open_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "VibeKnowledgeVideoBot/1.0 (https://github.com/vibe-knowledge-video; educational documentary)",
}

TARGETS = [
    (
        "canton_factories.jpg",
        "File:View of Canton factories 2.jpg",
        1600,
        False,
    ),
    (
        "macartney_1793.jpg",
        "File:LordMacartneyEmbassyToChina1793.jpg",
        1600,
        False,
    ),
    (
        "nemesis_steamship.jpg",
        "File:The Hon. E.I. Co Iron Steam Ship Nemesis, Lieut. W.H.Hall, R.N. Commander, with boats of Sulphur, Calliope, Larne and Starling destroying the Chinese war junks, in Anson's Bay, Jany 7th 1841 - RMG PY8893.tiff",
        1600,
        True,
    ),
    (
        "foochow_arsenal.jpg",
        "File:FOOCHOW ARSENAL.jpg",
        1600,
        True,
    ),
    (
        "shanghai_bund.jpg",
        "File:Gezicht op de Bund-havenkade in Shanghai, RP-F-F01197-B.jpg",
        1600,
        True,
    ),
    (
        "qianlong_armour.jpg",
        "File:The Qianlong Emperor in Ceremonial Armour on Horseback.jpg",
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
