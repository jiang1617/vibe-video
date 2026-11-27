#!/usr/bin/env python3
"""
为《假如时间真的可以倒流》抓取与整理 6 张科学史与天体物理高清素材：
- 本地复用 verified NIST 原子钟实验实拍
- 从 Wikimedia Commons 抓取维也纳玻尔兹曼墓碑(S=k log W)、精密机械怀表机芯、NASA SDO 太阳实拍、
  哈勃超深空星系图与玻尔兹曼历史肖像
- 内置 1.8s 节流 + HTTP 429 指数退避重试 (3s / 6s / 12s / 20s) + 最长边 1280px 缩放与 manifest.json
"""

from __future__ import annotations

import json
import re
import shutil
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "time_reverse_assets"
USER_AGENT = "VibeKnowledgeVideoBot/10.1 (https://github.com/antigravity; educational physics video)"
BACKOFF_SEC = [3, 6, 12, 20]

LOCAL_REUSE = [
    {
        "key": "atomic_clock",
        "filename": "atomic_clock.jpg",
        "src": ROOT / "public" / "day25h_assets" / "nist_atomic_clock.jpg",
        "source_title": "NIST Strontium Atomic Clock Experiment",
        "credit": "NIST / Wikimedia Commons · 锶光晶格原子钟精密实验实拍",
        "caption": "量子层面精准操控电子能级的实验室原型",
    }
]

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "boltzmann_tomb",
        "filename": "boltzmann_tomb.jpg",
        "min_width": 480,
        "preferred_files": [
            "File:Zentralfriedhof Vienna - Boltzmann.JPG",
            "File:Grab von Ludwig Boltzmann (Zentralfriedhof).jpg",
            "File:Boltzmann tomb.jpg",
        ],
        "queries": ["Boltzmann Zentralfriedhof", "Ludwig Boltzmann grave"],
        "credit": "Wikimedia Commons · 维也纳中央公墓玻尔兹曼墓碑（刻有 S = k·log W）",
        "caption": "刻在石碑上的时间方向密码：S = k ln W",
    },
    {
        "key": "watch_movement",
        "filename": "watch_movement.jpg",
        "min_width": 480,
        "preferred_files": [
            "File:Pocketwatch movement.png",
            "File:Pocket watch movement.jpg",
            "File:Watch movement.jpg",
        ],
        "queries": ["pocket watch movement gears", "mechanical watch movement macro"],
        "credit": "Wikimedia Commons · 古董机械怀表精密齿轮擒纵机芯",
        "caption": "物理方程允许指针倒转，热力学却钉死了单行方向",
    },
    {
        "key": "sdo_sun",
        "filename": "sdo_sun.jpg",
        "min_width": 600,
        "preferred_files": [
            "File:The Sun by the Atmospheric Imaging Assembly of NASA's Solar Dynamics Observatory - 20100819.jpg",
            "File:The Sun in extreme ultraviolet.jpg",
        ],
        "queries": ["Solar Dynamics Observatory Sun AIA", "SDO NASA Sun"],
        "credit": "NASA / SDO (Public Domain) · 太阳动力学天文台极紫外实拍",
        "caption": "太阳光子单向辐射地球，若倒流则不再落入双眼",
    },
    {
        "key": "hubble_deep_field",
        "filename": "hubble_deep_field.jpg",
        "min_width": 600,
        "preferred_files": [
            "File:The Hubble eXtreme Deep Field.jpg",
            "File:Hubble deep field.jpg",
            "File:Hubble ultra deep field.jpg",
        ],
        "queries": ["Hubble eXtreme Deep Field", "Hubble Ultra Deep Field"],
        "credit": "NASA / ESA Hubble (Public Domain) · 哈勃极深空星系宇宙实拍",
        "caption": "宇宙仍在膨胀且持续增熵，霍金也收回大坍缩倒流猜测",
    },
    {
        "key": "boltzmann_portrait",
        "filename": "boltzmann_portrait.jpg",
        "min_width": 400,
        "preferred_files": [
            "File:Boltzmann2.jpg",
            "File:Ludwig Boltzmann.jpg",
            "File:Ludwig Eduard Boltzmann.jpg",
        ],
        "queries": ["Ludwig Boltzmann portrait", "Ludwig Boltzmann"],
        "credit": "Wikimedia Commons · 路德维希·玻尔兹曼（1844–1906）历史肖像（公有领域）",
        "caption": "用统计概率揭示宏观时间不可逆的物理巨匠",
    },
]


def _api_get(params: Dict[str, str]) -> Dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    last_err: Optional[Exception] = None
    for idx, wait_s in enumerate(BACKOFF_SEC):
        try:
            time.sleep(1.8)
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_err = exc
            if exc.code == 429 or exc.code >= 500:
                print(f"  [API retry {idx+1}] HTTP {exc.code}, sleeping {wait_s}s...")
                time.sleep(wait_s)
                continue
            raise
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            print(f"  [API retry {idx+1}] {exc}, sleeping {wait_s}s...")
            time.sleep(wait_s)
    raise RuntimeError(f"Wikimedia API error after retries: {last_err}")


def _fetch_file_info(title: str, min_width: int = 400) -> Optional[Dict[str, Any]]:
    data = _api_get(
        {
            "action": "query",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
            "format": "json",
        }
    )
    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        if "missing" in page or not page.get("imageinfo"):
            continue
        ii = page["imageinfo"][0]
        if not str(ii.get("mime", "")).startswith("image/"):
            continue
        if int(ii.get("width", 0)) < min_width or int(ii.get("height", 0)) < 320:
            continue
        meta = ii.get("extmetadata", {})
        license_short = re.sub(
            r"<[^>]+>", "", meta.get("LicenseShortName", {}).get("value", "")
        ).strip()
        return {
            "title": page.get("title", title),
            "url": ii.get("thumburl") or ii.get("url"),
            "origUrl": ii.get("url"),
            "width": ii.get("width"),
            "height": ii.get("height"),
            "license": license_short or "Wikimedia Commons",
        }
    return None


def _search_titles(query: str) -> List[str]:
    data = _api_get(
        {
            "action": "query",
            "list": "search",
            "srsearch": query,
            "srnamespace": "6",
            "srlimit": "8",
            "format": "json",
        }
    )
    return [item["title"] for item in data.get("query", {}).get("search", [])]


def _download_binary(url: str) -> bytes:
    last_err: Optional[Exception] = None
    for idx, wait_s in enumerate(BACKOFF_SEC):
        try:
            time.sleep(1.8)
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=35) as resp:
                return resp.read()
        except urllib.error.HTTPError as exc:
            last_err = exc
            if exc.code == 429 or exc.code >= 500:
                print(f"  [DL retry {idx+1}] HTTP {exc.code}, sleeping {wait_s}s...")
                time.sleep(wait_s)
                continue
            raise
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            print(f"  [DL retry {idx+1}] {exc}, sleeping {wait_s}s...")
            time.sleep(wait_s)
    raise RuntimeError(f"Download error after retries: {last_err}")


def _save_resized_jpg(raw_bytes: bytes, dest: Path) -> Dict[str, int]:
    tmp = dest.with_suffix(".tmp")
    tmp.write_bytes(raw_bytes)
    with Image.open(tmp) as im:
        if im.mode in ("RGBA", "LA", "P"):
            rgba = im.convert("RGBA")
            bg = Image.new("RGBA", rgba.size, (16, 22, 34, 255))
            im = Image.alpha_composite(bg, rgba).convert("RGB")
        else:
            im = im.convert("RGB")
        w, h = im.size
        scale = min(1.0, 1280.0 / max(w, h))
        if scale < 1.0:
            im = im.resize(
                (max(1, int(round(w * scale))), max(1, int(round(h * scale)))),
                Image.Resampling.LANCZOS,
            )
        im.save(dest, format="JPEG", quality=92, optimize=True)
        fw, fh = im.size
    tmp.unlink(missing_ok=True)
    return {"width": fw, "height": fh}


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: List[Dict[str, Any]] = []

    for item in LOCAL_REUSE:
        dest = OUT_DIR / item["filename"]
        shutil.copy2(item["src"], dest)
        with Image.open(dest) as im:
            fw, fh = im.size
        manifest.append(
            {
                "key": item["key"],
                "file": item["filename"],
                "title": item["source_title"],
                "width": fw,
                "height": fh,
                "license": "Public Domain (Local Verified Reuse)",
                "credit": item["credit"],
                "caption": item["caption"],
            }
        )
        print(f"[REUSE OK] {item['filename']} -> {fw}x{fh}")

    for spec in TARGETS:
        print(f"Fetching [{spec['key']}] ...")
        info: Optional[Dict[str, Any]] = None
        for title in spec["preferred_files"]:
            info = _fetch_file_info(title, min_width=spec["min_width"])
            if info:
                break
        if not info:
            for q in spec["queries"]:
                for t in _search_titles(q):
                    info = _fetch_file_info(t, min_width=spec["min_width"])
                    if info:
                        break
                if info:
                    break
        if not info:
            raise RuntimeError(f"Failed to locate Wikimedia asset for {spec['key']}")

        raw = _download_binary(info["url"])
        dest = OUT_DIR / spec["filename"]
        dims = _save_resized_jpg(raw, dest)
        manifest.append(
            {
                "key": spec["key"],
                "file": spec["filename"],
                "title": info["title"],
                "width": dims["width"],
                "height": dims["height"],
                "license": info["license"],
                "credit": spec["credit"],
                "caption": spec["caption"],
                "sourceUrl": info["origUrl"],
            }
        )
        print(f"  [DL OK] {spec['filename']} -> {dims['width']}x{dims['height']} ({info['title']})")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote manifest ({len(manifest)} assets) -> {manifest_path}")


if __name__ == "__main__":
    main()
