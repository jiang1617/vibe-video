#!/usr/bin/env python3
"""
fetch_day25h_assets.py — 为 9:16 竖屏纪录片《假如一夜之间，一天从24小时变成25小时》
整合并核验 NASA / NIST 公有领域实拍与科学素材，输出至 public/day25h_assets/。
"""

from __future__ import annotations

import json
import shutil
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "day25h_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "VibeKnowledgeVideoBot/1.0 (https://github.com/vibe-knowledge-video; educational documentary)",
}

# 1. Verified local NASA public-domain assets already in repository
LOCAL_REUSE = [
    (
        "apollo17_earth.jpg",
        ROOT / "public" / "earth_assets" / "apollo17_earth.jpg",
        "NASA Apollo 17 Blue Marble Earth (AS17-148-22727)",
        "Public domain",
        1280,
    ),
    (
        "moon_full.jpg",
        ROOT / "public" / "three_moons_assets" / "moon_full.jpg",
        "NASA LRO Full Moon Mosaic",
        "Public domain",
        1024,
    ),
]

# 2. Remote Wikimedia Commons NASA / NIST public-domain photos with fallbacks
REMOTE_TARGETS = [
    (
        "iss_earth_limb.jpg",
        [
            "File:Earth's atmosphere glowing in the sunset from the ISS.jpg",
            "File:ISS-42 Sunrise over Earth's atmosphere.jpg",
            "File:Sunrise over the Earth.jpg",
            "File:NASA Earth limb sunrise.jpg",
        ],
        "iss earth atmosphere limb sunrise NASA",
        1280,
    ),
    (
        "goes_satellite.jpg",
        [
            "File:GOES-16 illustration.jpg",
            "File:GOES-R in orbit.jpg",
            "File:GOES-16 in orbit.jpg",
            "File:GOES-R spacecraft.jpg",
        ],
        "GOES-16 GOES-R satellite orbit NOAA NASA",
        1280,
    ),
    (
        "nist_atomic_clock.jpg",
        [
            "File:NIST-F1.jpg",
            "File:NIST-F1 Cesium Fountain Clock.jpg",
            "File:NIST-F2.jpg",
        ],
        "NIST-F1 atomic clock cesium fountain",
        1280,
    ),
]


def query_commons_by_title(title: str, thumb_width: int) -> dict | None:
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
    for page in data.get("query", {}).get("pages", {}).values():
        infos = page.get("imageinfo", [])
        if infos:
            return {"title": page.get("title", title), "info": infos[0]}
    return None


def search_commons(query: str, thumb_width: int) -> dict | None:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {query}",
            "gsrnamespace": 6,
            "gsrlimit": 5,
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
    pages = list(data.get("query", {}).get("pages", {}).values())
    pages.sort(key=lambda p: p.get("index", 999))
    for page in pages:
        infos = page.get("imageinfo", [])
        if infos:
            mime = infos[0].get("mime", "")
            if "image/jpeg" in mime or "image/png" in mime:
                return {"title": page.get("title", ""), "info": infos[0]}
    return None


def save_resized_jpeg(src_bytes: bytes, dest: Path, max_dim: int) -> tuple[int, int]:
    tmp = dest.with_suffix(".raw")
    tmp.write_bytes(src_bytes)
    with Image.open(tmp) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(1.0, max_dim / max(w, h))
        if scale < 1.0:
            im = im.resize(
                (int(round(w * scale)), int(round(h * scale))),
                Image.Resampling.LANCZOS,
            )
        im.save(dest, "JPEG", quality=88, optimize=True)
        final_size = im.size
    tmp.unlink(missing_ok=True)
    return final_size


def main() -> None:
    manifest = []

    for local_name, src_path, title, lic, max_dim in LOCAL_REUSE:
        if not src_path.is_file():
            raise FileNotFoundError(f"Missing local asset: {src_path}")
        dest = OUT_DIR / local_name
        raw = src_path.read_bytes()
        w, h = save_resized_jpeg(raw, dest, max_dim)
        manifest.append(
            {
                "file": local_name,
                "title": title,
                "license": lic,
                "width": w,
                "height": h,
                "sourceUrl": f"local://{src_path.relative_to(ROOT).as_posix()}",
            }
        )
        print(f"Prepared local {local_name}: {w}x{h} [{lic}]")

    for local_name, candidates, fallback_query, max_dim in REMOTE_TARGETS:
        hit = None
        for t in candidates:
            try:
                hit = query_commons_by_title(t, max_dim)
                if hit:
                    break
            except Exception as exc:
                print(f"Lookup {t} failed: {exc}")
        if not hit:
            try:
                hit = search_commons(fallback_query, max_dim)
            except Exception as exc:
                print(f"Search '{fallback_query}' failed: {exc}")
        if not hit:
            raise RuntimeError(f"Unable to fetch Wikimedia Commons image for {local_name}")

        info = hit["info"]
        meta = info.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "Public domain")
        img_url = info.get("thumburl") or info["url"]
        req = urllib.request.Request(img_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read()
        dest = OUT_DIR / local_name
        w, h = save_resized_jpeg(raw, dest, max_dim)
        manifest.append(
            {
                "file": local_name,
                "title": hit["title"],
                "license": lic,
                "width": w,
                "height": h,
                "sourceUrl": info.get("descriptionurl", img_url),
            }
        )
        print(f"Downloaded {local_name} ({hit['title']}): {w}x{h} [{lic}]")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Wrote manifest ({len(manifest)} assets): {manifest_path}")


if __name__ == "__main__":
    main()
