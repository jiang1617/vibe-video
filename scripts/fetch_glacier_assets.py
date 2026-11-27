#!/usr/bin/env python3
"""从 Wikimedia Commons 官方 API 获取《假如地球上所有的冰川一夜融化》所需实拍影像并生成 manifest.json。"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "glacier_melt_assets"
USER_AGENT = "VibeKnowledgeVideoBot/6.5 (https://github.com/antigravity; educational science video)"

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "antarctica_ice_sheet",
        "filename": "antarctica_ice_sheet.jpg",
        "queries": [
            "Ross Ice Shelf Antarctica aerial",
            "Antarctica ice sheet NASA Operation IceBridge",
            "Antarctica glacier aerial landscape",
        ],
        "preferred_files": [
            "File:Antarctica NASA Operation IceBridge.jpg",
            "File:Ross Ice Shelf 1997.jpg",
            "File:Pine Island Glacier Antarctica.jpg",
        ],
        "credit": "NASA / Operation IceBridge / Wikimedia Commons",
        "caption": "南极巨厚大陆冰盖与冰架航拍实景",
    },
    {
        "key": "greenland_meltwater",
        "filename": "greenland_meltwater.jpg",
        "queries": [
            "Greenland ice sheet meltwater river",
            "Greenland supraglacial river lake",
            "Greenland ice melt NASA",
        ],
        "preferred_files": [
            "File:Supraglacial river in Greenland.jpg",
            "File:Meltwater stream on Greenland ice sheet.jpg",
            "File:Greenland meltwater lake.jpg",
        ],
        "credit": "Wikimedia Commons / Polar Field Science",
        "caption": "格陵兰冰盖表面极地融水河奔流实拍",
    },
    {
        "key": "himalaya_glacier",
        "filename": "himalaya_glacier.jpg",
        "queries": [
            "Himalaya glacier snow peak aerial",
            "Baltoro Glacier Karakoram Himalaya",
            "Khumbu glacier Everest Himalaya",
        ],
        "preferred_files": [
            "File:Baltoro glacier from air.jpg",
            "File:Khumbu Glacier.jpg",
            "File:Gangotri Glacier.jpg",
        ],
        "credit": "Wikimedia Commons (CC / Public Domain)",
        "caption": "亚洲水塔 · 喜马拉雅高寒雪山与山谷冰川",
    },
    {
        "key": "coastal_megacity",
        "filename": "coastal_megacity.jpg",
        "queries": [
            "Shanghai Pudong skyline waterfront",
            "Lujiazui Shanghai Pudong Huangpu river",
            "Manhattan skyline harbor waterfront",
        ],
        "preferred_files": [
            "File:Pudong Shanghai skyline.jpg",
            "File:Lujiazui Skyline Shanghai.jpg",
            "File:Shanghai Pudong 2019.jpg",
        ],
        "credit": "Wikimedia Commons (CC BY-SA)",
        "caption": "滨海大都市天际线 · 66米水位冲击对照尺",
    },
    {
        "key": "calving_glacier",
        "filename": "calving_glacier.jpg",
        "queries": [
            "Perito Moreno Glacier calving ice",
            "Glacier calving ocean Alaska",
            "Jakobshavn Glacier calving",
        ],
        "preferred_files": [
            "File:Perito Moreno Glacier calving.jpg",
            "File:Glacier calving in Svalbard.jpg",
            "File:Hubbard Glacier calving.jpg",
        ],
        "credit": "Wikimedia Commons (CC / Public Domain)",
        "caption": "巨型冰川前缘崩解坠入大海瞬间",
    },
]


def _api_get(params: Dict[str, str]) -> Dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {"format": "json", "formatversion": "2", **params}
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _get_image_info(titles: List[str]) -> List[Dict[str, Any]]:
    if not titles:
        return []
    data = _api_get(
        {
            "action": "query",
            "titles": "|".join(titles[:10]),
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "1400",
        }
    )
    pages = data.get("query", {}).get("pages", [])
    results: List[Dict[str, Any]] = []
    for p in pages:
        if p.get("missing"):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = str(info.get("mime", ""))
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = int(info.get("width", 0))
        h = int(info.get("height", 0))
        if w < 650 or h < 380:
            continue
        url = info.get("thumburl") or info.get("url")
        if url:
            results.append(
                {
                    "title": p.get("title", ""),
                    "url": str(url),
                    "width": w,
                    "height": h,
                    "mime": mime,
                }
            )
    return results


def _search_commons(query: str) -> List[Dict[str, Any]]:
    data = _api_get(
        {
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": query,
            "gsrlimit": "8",
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "1400",
        }
    )
    pages = data.get("query", {}).get("pages", [])
    results: List[Dict[str, Any]] = []
    for p in pages:
        title = str(p.get("title", ""))
        low = title.lower()
        if any(bad in low for bad in [".svg", ".tif", ".pdf", "logo", "flag", "map_of", "diagram", "chart", "stamp"]):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = str(info.get("mime", ""))
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = int(info.get("width", 0))
        h = int(info.get("height", 0))
        if w < 700 or h < 420:
            continue
        url = info.get("thumburl") or info.get("url")
        if url:
            results.append(
                {
                    "title": title,
                    "url": str(url),
                    "width": w,
                    "height": h,
                    "mime": mime,
                }
            )
    return results


def _download_and_save_jpeg(url: str, dest: Path, max_dim: int = 1280) -> Dict[str, int]:
    tmp = dest.with_suffix(".tmp")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=35) as resp:
        tmp.write_bytes(resp.read())
    with Image.open(tmp) as im:
        rgb = im.convert("RGB")
        w, h = rgb.size
        if max(w, h) > max_dim:
            scale = max_dim / float(max(w, h))
            rgb = rgb.resize((max(1, int(round(w * scale))), max(1, int(round(h * scale)))), Image.Resampling.LANCZOS)
        rgb.save(dest, format="JPEG", quality=88, optimize=True)
        final_w, final_h = rgb.size
    tmp.unlink(missing_ok=True)
    return {"width": final_w, "height": final_h}


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: Dict[str, Any] = {}

    for item in TARGETS:
        key = item["key"]
        dest = OUT_DIR / item["filename"]
        candidates: List[Dict[str, Any]] = []

        candidates.extend(_get_image_info(item.get("preferred_files", [])))
        if not candidates:
            for q in item["queries"]:
                candidates.extend(_search_commons(q))
                if candidates:
                    break
                time.sleep(0.4)

        saved_meta: Optional[Dict[str, Any]] = None
        for cand in candidates:
            try:
                dims = _download_and_save_jpeg(cand["url"], dest)
                saved_meta = {
                    "file": item["filename"],
                    "title": re.sub(r"^File:", "", cand["title"]),
                    "source_url": cand["url"],
                    "credit": item["credit"],
                    "caption": item["caption"],
                    "width": dims["width"],
                    "height": dims["height"],
                }
                print(f"[OK] {key}: {saved_meta['title']} ({dims['width']}x{dims['height']})")
                break
            except Exception as exc:  # noqa: BLE001
                print(f"[WARN] 尝试下载 {cand.get('title')} 失败: {exc}")
                time.sleep(0.5)

        if not saved_meta:
            raise RuntimeError(f"无法获取素材 {key}")
        manifest[key] = saved_meta
        time.sleep(0.4)

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"已生成素材清单: {manifest_path}")


if __name__ == "__main__":
    main()
