#!/usr/bin/env python3
"""
从 Wikimedia Commons API 检索并下载《假如项羽在垓下成功突围，退回江东》所需古画、汉画像石与实景遗迹图：
- 内置 1.8s 请求节流 + HTTP 429 指数退避重试 (3s / 6s / 12s / 20s)
- 统一缩放最长边至 1280px 并生成 manifest.json
"""

from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "xiangyu_jiangdong_assets"
USER_AGENT = "VibeKnowledgeVideoBot/9.0 (https://github.com/antigravity; educational history video)"
BACKOFF_SEC = [3, 6, 12, 20]

TARGETS: List[Dict[str, Any]] = [
    {
        "key": "xiangyu_portrait",
        "filename": "xiangyu_portrait.jpg",
        "min_width": 400,
        "preferred_files": [
            "File:項羽（新鐫繡像旁批詳註總斷廣百將傳）.jpg",
            "File:Xiang Yu.jpg",
            "File:Xiang Yu.png",
        ],
        "queries": ["Xiang Yu"],
        "credit": "Wikimedia Commons · 清上官周《晚笑堂竹庄画传》项羽像（公有领域）",
        "caption": "西楚霸王项羽传世线描古画像",
    },
    {
        "key": "liubang_portrait",
        "filename": "liubang_portrait.jpg",
        "min_width": 480,
        "preferred_files": [
            "File:Liu Bang (Emperor Gaozu of Han).png",
            "File:Liu-bang.jpg",
        ],
        "queries": ["Liu Bang Emperor Gaozu"],
        "credit": "Wikimedia Commons · 传世汉高祖刘邦帝王像（公有领域）",
        "caption": "大汉开国皇帝刘邦传世御容像",
    },
    {
        "key": "hanxin_portrait",
        "filename": "hanxin_portrait.jpg",
        "min_width": 480,
        "preferred_files": [
            "File:明人画韩信像轴.png",
            "File:韓信（新鐫繡像旁批詳註總斷廣百將傳）.jpg",
            "File:汉淮阴侯韩信.jpg",
        ],
        "queries": ["Han Xin"],
        "credit": "Wikimedia Commons · 明人绘《韩信像轴》（公有领域）",
        "caption": "大汉齐王·淮阴侯韩信传世立轴古画",
    },
    {
        "key": "han_battle_relief",
        "filename": "han_battle_relief.jpg",
        "min_width": 600,
        "preferred_files": [
            "File:Stone bas-relief, Eastern Han dynasty, 1st-2nd century, Tokyo National Museum.JPG",
            "File:Eastern Han Stone Tomb Brick 02a.jpg",
            "File:Eastern Han Stone Tomb Brick 9.jpg",
        ],
        "queries": ["Eastern Han Stone Tomb Brick"],
        "credit": "Wikimedia Commons · 东汉车马战阵画像石博物馆藏品",
        "caption": "汉代车骑征战画像石刻实拍",
    },
    {
        "key": "yangtze_river",
        "filename": "yangtze_river.jpg",
        "min_width": 600,
        "preferred_files": [
            "File:201908 Wu River in Qingxi.jpg",
            "File:Night Excursion to the Red Cliff, by Huang Shen.jpg",
            "File:Wu River in Xinhuang Dong Autonomous County, 30 January 2020b.jpg",
        ],
        "queries": ["Wu River mist mountain China", "Night Excursion to the Red Cliff Huang Shen"],
        "credit": "Wikimedia Commons · 万里大江烟波天堑实景（公有领域/CC）",
        "caption": "浩渺大江天堑：无水师则南北天然分隔",
    },
    {
        "key": "chu_fortress",
        "filename": "chu_fortress.jpg",
        "min_width": 600,
        "preferred_files": [
            "File:20240906 Site of the Fortresses of Liu Bang and Xiang Yu 03.jpg",
            "File:Donggang Xiang Ji Temple 20250310.jpg",
            "File:Xiao He and Han Xin design pillow.jpg",
        ],
        "queries": ["Fortresses of Liu Bang and Xiang Yu"],
        "credit": "Wikimedia Commons · 楚汉广武旧垒遗址“汉霸二王城”碑",
        "caption": "楚汉广武鸿沟故垒遗迹，千年烽烟犹在",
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


def _fetch_file_info(title: str, min_width: int = 480) -> Optional[Dict[str, Any]]:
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
        if int(ii.get("width", 0)) < min_width or int(ii.get("height", 0)) < 360:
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


def _search_best(queries: List[str], min_width: int = 480) -> Optional[Dict[str, Any]]:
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
            if w >= min_width and h >= 360 and str(ii.get("mime", "")).startswith("image/"):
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
    return None


def _download_and_convert(url: str, dst_jpg: Path) -> tuple[int, int]:
    tmp_path = dst_jpg.with_suffix(".tmp_dl")
    last_err: Optional[Exception] = None
    for idx, wait_s in enumerate(BACKOFF_SEC):
        try:
            time.sleep(1.8)
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=40) as resp:
                tmp_path.write_bytes(resp.read())
            break
        except urllib.error.HTTPError as exc:
            last_err = exc
            print(f"  [DL retry {idx+1}] HTTP {exc.code}, sleeping {wait_s}s...")
            time.sleep(wait_s)
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            print(f"  [DL retry {idx+1}] {exc}, sleeping {wait_s}s...")
            time.sleep(wait_s)
    else:
        raise RuntimeError(f"Download failed for {url}: {last_err}")

    with Image.open(tmp_path) as im:
        if im.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGBA", im.size, (243, 239, 230, 255))
            rgba = im.convert("RGBA")
            bg.paste(rgba, mask=rgba.split()[3])
            rgb = bg.convert("RGB")
        else:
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
        min_w = int(item.get("min_width", 480))
        for pf in item["preferred_files"]:
            picked = _fetch_file_info(pf, min_width=min_w)
            if picked:
                break
        if not picked:
            picked = _search_best(item["queries"], min_width=min_w)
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

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Done. Saved {len(manifest)} historical assets to {OUT_DIR}")


if __name__ == "__main__":
    main()
