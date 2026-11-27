#!/usr/bin/env python3
"""
为《假如刘邦没有遇到韩信》整理与抓取 8 张博物馆文物/古画/雄关视觉素材：
- 本地直接复用已目视验收入库的 5 张高清素材（零多余请求、画质有保证）
- 从 Wikimedia Commons 抓取萧何月下追韩信元青花梅瓶、萧何古像、张良古像 3 张核心新图
- 内置 1.8s 节流 + HTTP 429 指数退避重试 (3s / 6s / 12s / 20s) 与最长边 1280px 统一缩放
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
OUT_DIR = ROOT / "public" / "liubang_no_hanxin_assets"
USER_AGENT = "VibeKnowledgeVideoBot/10.0 (https://github.com/antigravity; educational history video)"
BACKOFF_SEC = [3, 6, 12, 20]

LOCAL_REUSE = [
    {
        "key": "liubang_portrait",
        "filename": "liubang_portrait.jpg",
        "src": ROOT / "public" / "xiangyu_jiangdong_assets" / "liubang_portrait.jpg",
        "source_title": "File:Liu Bang (Emperor Gaozu of Han).png",
        "credit": "Wikimedia Commons · 南薰殿传世汉高祖刘邦帝王像（公有领域）",
        "caption": "汉王刘邦传世御容古画",
    },
    {
        "key": "hanxin_portrait",
        "filename": "hanxin_portrait.jpg",
        "src": ROOT / "public" / "xiangyu_jiangdong_assets" / "hanxin_portrait.jpg",
        "source_title": "File:明人画韩信像轴.png",
        "credit": "Wikimedia Commons · 明人绘《韩信像轴》（公有领域）",
        "caption": "兵仙·淮阴侯韩信传世立轴古画",
    },
    {
        "key": "xiangyu_portrait",
        "filename": "xiangyu_portrait.jpg",
        "src": ROOT / "public" / "xiangyu_jiangdong_assets" / "xiangyu_portrait.jpg",
        "source_title": "File:Xiang Yu.jpg",
        "credit": "Wikimedia Commons · 清上官周《晚笑堂竹庄画传》项羽像（公有领域）",
        "caption": "西楚霸王项羽传世古线描画",
    },
    {
        "key": "han_battle_relief",
        "filename": "han_battle_relief.jpg",
        "src": ROOT / "public" / "xiangyu_jiangdong_assets" / "han_battle_relief.jpg",
        "source_title": "File:Stone bas-relief, Eastern Han dynasty, 1st-2nd century, Tokyo National Museum.JPG",
        "credit": "Wikimedia Commons · 东汉车骑征战画像石刻博物馆藏品",
        "caption": "两汉车骑大战古画像石浮雕",
    },
    {
        "key": "qinling_pass",
        "filename": "qinling_pass.jpg",
        "src": ROOT / "public" / "zhuge_expedition_assets" / "qinling_pass.jpg",
        "source_title": "Qinling Pass Historic Landscape",
        "credit": "Wikimedia Commons · 秦岭巴蜀雄关天险古道风貌",
        "caption": "汉中北出关中秦岭栈道天险",
    },
]

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "xiaohe_meiping",
        "filename": "xiaohe_meiping.jpg",
        "min_width": 400,
        "preferred_files": [
            "File:Xiao He meiping.jpg",
            "File:Xiao He chases Han Xin by Yosa Buson (Nomura Art Museum).jpg",
            "File:Xiao He and Han Xin design pillow.jpg",
        ],
        "queries": ["Xiao He meiping", "Xiao He Han Xin"],
        "credit": "Wikimedia Commons · 元青花《萧何月下追韩信图》梅瓶（南京市博物馆藏）",
        "caption": "国士无双：月下急追韩信的名瓷实物重宝",
    },
    {
        "key": "xiaohe_portrait",
        "filename": "xiaohe_portrait.jpg",
        "min_width": 360,
        "preferred_files": [
            "File:Xiao he.jpg",
            "File:蕭何（新鐫繡像旁批詳註總斷廣百將傳）.jpg",
            "File:Xiao He.jpg",
        ],
        "queries": ["Xiao He Sancai Tuhui", "Xiao he"],
        "credit": "Wikimedia Commons · 明《三才图会》开国名相萧何像（公有领域）",
        "caption": "镇国家、不绝粮道：相国萧何古刻像",
    },
    {
        "key": "zhangliang_portrait",
        "filename": "zhangliang_portrait.jpg",
        "min_width": 360,
        "preferred_files": [
            "File:Zhang Liang.jpg",
            "File:张良像.jpg",
            "File:Zhangliang and Huangshigong.JPG",
        ],
        "queries": ["Zhang Liang Han", "Zhang Liang portrait"],
        "credit": "Wikimedia Commons · 传世留侯张良古画像（公有领域）",
        "caption": "运筹帷幄之中、决胜千里之外：谋圣张良像",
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


def _fetch_file_info(title: str, min_width: int = 360) -> Optional[Dict[str, Any]]:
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
            bg = Image.new("RGBA", rgba.size, (244, 238, 224, 255))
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
                "license": "Verified Local Reuse (Wikimedia Commons)",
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
