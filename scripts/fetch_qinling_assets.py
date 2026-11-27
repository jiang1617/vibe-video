#!/usr/bin/env python3
"""从 Wikimedia Commons 官方 API 获取《假如没有秦岭》所需实拍影像并生成 manifest.json。"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "qinling_vanish_assets"
USER_AGENT = "VibeKnowledgeVideoBot/7.0 (https://github.com/antigravity; educational science video)"

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "qinling_taibai",
        "filename": "qinling_taibai.jpg",
        "queries": [
            "Huashan Shaanxi",
            "Qinling Shaanxi",
            "Taibai Mountain",
        ],
        "preferred_files": [
            "File:Huashan West Peak.jpg",
            "File:Mount Hua West Peak.jpg",
            "File:Huashan, Shaanxi, China.jpg",
        ],
        "credit": "Wikimedia Commons (CC BY-SA)",
        "caption": "秦岭山系雄奇峰脊与云海高耸风貌实拍",
    },
    {
        "key": "chengdu_basin",
        "filename": "chengdu_basin.jpg",
        "queries": [
            "Dujiangyan Sichuan",
            "Sichuan Basin",
        ],
        "preferred_files": [
            "File:Dujiangyan Irrigation System.jpg",
        ],
        "credit": "Wikimedia Commons (CC / Public Domain)",
        "caption": "秦岭南侧暖湿天府沃野实拍风貌",
    },
    {
        "key": "hanjiang_danjiangkou",
        "filename": "hanjiang_danjiangkou.jpg",
        "queries": [
            "Danjiangkou Reservoir",
            "Wu Gorge Yangtze",
            "Ankang Han River",
        ],
        "preferred_files": [
            "File:Wu Gorge.jpg",
            "File:Three Gorges Reservoir.jpg",
            "File:Danjiangkou Dam.jpg",
        ],
        "credit": "Wikimedia Commons (CC / Public Domain)",
        "caption": "汉江水系与长江流域碧波群山实拍风貌",
    },
    {
        "key": "qinling_panda",
        "filename": "qinling_panda.jpg",
        "queries": [
            "Giant panda bamboo China wild",
            "Ailuropoda melanoleuca eating bamboo",
            "Giant Panda Shaanxi Qinling",
        ],
        "preferred_files": [
            "File:Grosser Panda.JPG",
            "File:Giant Panda in Shaanxi.jpg",
            "File:Giant Panda eating bamboo.jpg",
        ],
        "credit": "Wikimedia Commons (CC BY-SA)",
        "caption": "第四纪冰期避难所代表 · 野生大熊猫竹林栖息",
    },
    {
        "key": "crested_ibis",
        "filename": "crested_ibis.jpg",
        "queries": [
            "Nipponia nippon Crested Ibis",
            "Crested ibis bird flying water",
            "Asian crested ibis Nipponia",
        ],
        "preferred_files": [
            "File:Nipponia nippon -Sado Island-8.jpg",
            "File:Nipponia nippon.jpg",
            "File:Crested Ibis.jpg",
        ],
        "credit": "Wikimedia Commons (CC BY)",
        "caption": "东方宝石 · 朱鹮（1981年洋县仅余7只奇迹复苏）",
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
            results.append({"title": p.get("title", ""), "url": str(url), "width": w, "height": h, "mime": mime})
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
        if any(bad in low for bad in [".svg", ".tif", ".pdf", "logo", "flag", "map_of", "diagram", "chart", "stamp", "sign", "wdl", "1875", "gateway", "street"]):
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
        if w < 700 or h < 480 or (h / max(1, w)) < 0.48:
            continue
        url = info.get("thumburl") or info.get("url")
        if url:
            results.append({"title": title, "url": str(url), "width": w, "height": h, "mime": mime})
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
