#!/usr/bin/env python3
"""
从 Wikimedia Commons API 检索并下载《假如诸葛亮北伐成功》所需古画、碑刻、明代木刻版画与实景遗迹图，
支持多轮重试防 SSL 瞬断，统一缩放最长边至 1280px 并生成 manifest.json。
"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "zhuge_expedition_assets"
USER_AGENT = "VibeKnowledgeVideoBot/9.0 (https://github.com/antigravity; educational history video)"

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "zhuge_portrait",
        "filename": "zhuge_portrait.jpg",
        "preferred_files": [
            "File:明人绘 《诸葛亮像》（南薰殿本）.jpg",
            "File:Zhuge Liang Portrait.jpg",
        ],
        "queries": ["Zhuge Liang Portrait", "明人绘 诸葛亮像"],
        "credit": "Wikimedia Commons · 明人绘《诸葛亮像》（南薰殿本，公有领域）",
        "caption": "蜀汉丞相诸葛亮传世古画像（南薰殿本）",
    },
    {
        "key": "sima_yi_portrait",
        "filename": "sima_yi_portrait.jpg",
        "preferred_files": [
            "File:歷代聖賢半身像 冊 司馬懿 (Sima Yi).png",
            "File:魏·太傅 司馬懿.jpg",
            "File:Sima Yi (Jin Xuandi).jpg",
        ],
        "queries": ["Sima Yi", "司馬懿 像"],
        "credit": "Wikimedia Commons · 清宫旧藏历代名臣画像（公有领域）",
        "caption": "曹魏大将军·太傅司马懿画像",
    },
    {
        "key": "chushibiao_stele",
        "filename": "chushibiao_stele.jpg",
        "preferred_files": [
            "File:Chu Shi Biao (former) 2016 Han Zhao Lie Miao.jpg",
            "File:Chu Shi Biao (later) 2016 Han Zhao Lie Miao.jpg",
            "File:Chu Shi Biao calligraphy detail Zhu Yunming.jpg",
        ],
        "queries": ["Chu Shi Biao", "出师表 碑"],
        "credit": "Wikimedia Commons · 成都武侯祠《前出师表》石刻实拍",
        "caption": "北定中原，攘除奸凶，兴复汉室，还于旧都",
    },
    {
        "key": "ming_woodblock",
        "filename": "ming_woodblock.jpg",
        "preferred_files": [
            "File:新刊校正古本大字音释三国志通俗演义 明万历十九年书林周曰校刊本 184.jpg",
            "File:Three Kingdoms Li Zhuowu edition – two illustrations.jpg",
            "File:Romance of the Three Kingdoms with Li Zhuowu’s Critical Comments WDL11400.jpg",
        ],
        "queries": ["Romance of the Three Kingdoms illustration Ming", "三国志通俗演义 明万历"],
        "credit": "Wikimedia Commons · 明代《三国志通俗演义》刻本版画（公有领域）",
        "caption": "明代古本《三国演义》战阵插图再现",
    },
    {
        "key": "wuhou_shrine",
        "filename": "wuhou_shrine.jpg",
        "preferred_files": [
            "File:Pond pavilion - Wuhou Shrine - Chengdu, China - DSC05438.jpg",
            "File:Wuhou Temple red wall bamboo.jpg",
            "File:Wuhou Shrine red wall.jpg",
        ],
        "queries": ["Wuhou Shrine red wall", "Pond pavilion Wuhou Shrine Chengdu", "Chengdu Wuhou Ci courtyard"],
        "credit": "Wikimedia Commons · 成都武侯祠园林亭台实拍",
        "caption": "成都武侯祠红墙翠竹碧池，千年忠烈回响",
    },
    {
        "key": "qinling_pass",
        "filename": "qinling_pass.jpg",
        "preferred_files": [
            "File:Jianmenguan.jpg",
            "File:Hangu Pass.jpg",
            "File:Tongguan Gate.jpg",
        ],
        "queries": ["Jianmenguan Shaanxi Sichuan", "Hangu Pass Henan", "Shu Road Shudao mountain pass"],
        "credit": "Wikimedia Commons · 秦蜀雄关栈道地形实拍",
        "caption": "秦蜀险道与关中雄关真实地势对比",
    },
]


def _api_get(params: Dict[str, str], retries: int = 4) -> Dict[str, Any]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(1.0 * (attempt + 1))
    raise RuntimeError(f"Wikimedia API error: {last_err}")


def _fetch_file_info(title: str) -> Optional[Dict[str, Any]]:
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
        if int(ii.get("width", 0)) < 480 or int(ii.get("height", 0)) < 360:
            continue
        meta = ii.get("extmetadata", {})
        license_short = re.sub(r"<[^>]+>", "", meta.get("LicenseShortName", {}).get("value", "")).strip()
        return {
            "title": page.get("title", title),
            "url": ii.get("thumburl") or ii.get("url"),
            "origUrl": ii.get("url"),
            "width": ii.get("width"),
            "height": ii.get("height"),
            "license": license_short or "Wikimedia Commons",
        }
    return None


def _search_best(queries: List[str]) -> Optional[Dict[str, Any]]:
    for q in queries:
        data = _api_get(
            {
                "action": "query",
                "generator": "search",
                "gsrsearch": f"filetype:bitmap {q}",
                "gsrnamespace": "6",
                "gsrlimit": "6",
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": "1280",
                "format": "json",
            }
        )
        pages = sorted(
            data.get("query", {}).get("pages", {}).values(),
            key=lambda p: int(p.get("index", 99)),
        )
        for p in pages:
            ii = (p.get("imageinfo") or [{}])[0]
            w = int(ii.get("width", 0))
            h = int(ii.get("height", 0))
            if w >= 550 and h >= 400 and str(ii.get("mime", "")).startswith("image/"):
                meta = ii.get("extmetadata", {})
                lic = re.sub(r"<[^>]+>", "", meta.get("LicenseShortName", {}).get("value", "")).strip()
                return {
                    "title": p.get("title", ""),
                    "url": ii.get("thumburl") or ii.get("url"),
                    "origUrl": ii.get("url"),
                    "width": w,
                    "height": h,
                    "license": lic or "Wikimedia Commons",
                }
        time.sleep(0.35)
    return None


def _download_and_convert(url: str, dst_jpg: Path, retries: int = 4) -> tuple[int, int]:
    tmp_path = dst_jpg.with_suffix(".tmp_dl")
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=35) as resp:
                tmp_path.write_bytes(resp.read())
            break
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(1.2 * (attempt + 1))
    else:
        raise RuntimeError(f"Download failed for {url}: {last_err}")

    with Image.open(tmp_path) as im:
        rgb = im.convert("RGB")
        rgb.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
        rgb.save(dst_jpg, format="JPEG", quality=92, optimize=True)
        w, h = rgb.size
    tmp_path.unlink(missing_ok=True)
    return w, h


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: List[Dict[str, Any]] = []

    for item in TARGETS:
        print(f"Fetching {item['key']} ...")
        picked: Optional[Dict[str, Any]] = None
        for pf in item["preferred_files"]:
            picked = _fetch_file_info(pf)
            if picked:
                break
        if not picked:
            picked = _search_best(item["queries"])
        if not picked or not picked.get("url"):
            raise RuntimeError(f"No valid Wikimedia image found for {item['key']}")

        dst = OUT_DIR / item["filename"]
        w, h = _download_and_convert(str(picked["url"]), dst)
        rec = {
            "key": item["key"],
            "filename": item["filename"],
            "title": picked["title"],
            "license": picked["license"],
            "credit": item["credit"],
            "caption": item["caption"],
            "width": w,
            "height": h,
            "sourceUrl": picked["origUrl"],
        }
        manifest.append(rec)
        print(f"  OK -> {item['filename']} ({w}x{h}) [{picked['title']}]")
        time.sleep(0.35)

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Done. Saved {len(manifest)} historical assets to {OUT_DIR}")


if __name__ == "__main__":
    main()
