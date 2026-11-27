#!/usr/bin/env python3
"""从 Wikimedia Commons 官方 API 获取《假如撒哈拉沙漠一夜变成森林》所需实拍/卫星影像并生成 manifest.json。"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "sahara_forest_assets"
USER_AGENT = "VibeKnowledgeVideoBot/6.5 (https://github.com/antigravity; educational science video)"

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "sahara_dust_plume",
        "filename": "sahara_dust_plume.jpg",
        "queries": [
            "Sahara dust plume Atlantic NASA",
            "Dust storm Sahara Atlantic satellite",
            "Saharan dust plume MODIS",
        ],
        "preferred_files": [
            "File:Dust storm from Sahara over Atlantic.jpg",
            "File:Sahara dust over the Atlantic Ocean.jpg",
            "File:Saharan dust plume over the Atlantic Ocean.jpg",
        ],
        "credit": "NASA Earth Observatory / Wikimedia Commons",
        "caption": "NASA 卫星拍摄撒哈拉沙尘跨越大西洋气柱",
    },
    {
        "key": "bodele_depression",
        "filename": "bodele_depression.jpg",
        "queries": [
            "Bodele Depression Chad dust NASA",
            "Bodele Depression satellite",
            "Chad Bodele dust plume",
        ],
        "preferred_files": [
            "File:Dust Plumes from the Bodele Depression, Chad.jpg",
            "File:Bodele Depression, Chad.jpg",
            "File:Bodele dust plume.jpg",
        ],
        "credit": "NASA Earth Observatory / Wikimedia Commons",
        "caption": "乍得博德莱洼地干涸古湖床沙尘源头实拍",
    },
    {
        "key": "amazon_rainforest",
        "filename": "amazon_rainforest.jpg",
        "queries": [
            "Amazon rainforest aerial river",
            "Amazon Rainforest canopy",
            "Amazon river forest",
        ],
        "preferred_files": [
            "File:Amazonie.jpg",
            "File:Amazon rainforest.jpg",
            "File:Aerial view of the Amazon Rainforest.jpg",
        ],
        "credit": "Wikimedia Commons (CC / Public Domain)",
        "caption": "南美洲亚马孙热带雨林航拍冠层",
    },
    {
        "key": "tassili_rock_art",
        "filename": "tassili_rock_art.jpg",
        "queries": [
            "Tassili n'Ajjer rock art giraffe",
            "Tassili rock painting",
            "Tassili n'Ajjer cave painting",
        ],
        "preferred_files": [
            "File:Tassili-n-Ajjer rock art.jpg",
            "File:Tassili n'Ajjer giraffe rock art.jpg",
            "File:Algeria Tassili rock art.jpg",
        ],
        "credit": "Wikimedia Commons",
        "caption": "阿尔及利亚塔西利高原远古湿地动物岩画",
    },
    {
        "key": "atlantic_hurricane",
        "filename": "atlantic_hurricane.jpg",
        "queries": [
            "Hurricane eye ISS NASA",
            "Hurricane from International Space Station",
            "Atlantic hurricane satellite NASA",
        ],
        "preferred_files": [
            "File:Hurricane Isabel from ISS.jpg",
            "File:Hurricane Florence from ISS.jpg",
            "File:Hurricane Patricia from ISS.jpg",
        ],
        "credit": "NASA / ISS Crew / Wikimedia Commons",
        "caption": "国际空间站拍摄大西洋超级飓风眼",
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
        if not mime.startswith("image/") or "svg" in mime or "tiff" in mime:
            continue
        w = int(info.get("width", 0))
        h = int(info.get("height", 0))
        if w < 600 or h < 360:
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
        # 剔除地图矢量/徽标/明显文字海报等干扰图
        if any(bad in low for bad in [".svg", ".tif", ".pdf", "logo", "flag", "map_of", "diagram", "chart"]):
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

        # 优先试指定高质量文件名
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
