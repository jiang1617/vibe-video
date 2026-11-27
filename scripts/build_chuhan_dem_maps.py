#!/usr/bin/env python3
"""
build_chuhan_dem_maps.py — 基于 AWS Open Data / Mapzen Terrarium 真实海拔 DEM 瓦片，
为《假如刘邦没有遇到韩信》生成两大战区的双模式精工古舆浮雕地形底图：
  1) chuhan_theatre    (105.0E–122.6E, 29.8N–40.4N) : 汉中—关中—太行—中原—齐鲁—江淮全战区
  2) guanzhong_central (106.2E–118.8E, 31.8N–37.8N) : 秦岭栈道—陈仓—关中—函谷关—荥阳—鸿沟
每战区同步产出：
  - dem_<id>_parchment.jpg : 古舆青绿宣纸版（适配浅宋锦舞台与封面）
  - dem_<id>_night.jpg     : 夜战青铜沙盘版（适配深墨夜战暗帐舞台）
并自动生成高精度 Web Mercator 投影元数据 `src/liubang_no_hanxin/demRegions.ts`。
"""

from __future__ import annotations

import concurrent.futures
import io
import json
import math
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "liubang_no_hanxin_dem"
CACHE_DIR = ROOT / "out" / "terrarium_tile_cache"
OUT_TS = ROOT / "src" / "liubang_no_hanxin" / "demRegions.ts"

OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "VibeKnowledgeVideoBot/10.0 (educational historical cartography)"}

REGIONS = [
    {
        "id": "chuhan_theatre",
        "title": "楚汉中原及江淮齐赵全战区",
        "z": 6,
        "lonMin": 105.6,
        "lonMax": 122.4,
        "latMin": 29.0,
        "latMax": 41.6,
        "outMaxDim": 1180,
    },
    {
        "id": "guanzhong_central",
        "title": "汉中秦岭陈仓至函谷关特写中枢",
        "z": 6,
        "lonMin": 105.5,
        "lonMax": 112.0,
        "latMin": 31.8,
        "latMax": 36.2,
        "outMaxDim": 1160,
    },
]


def lon_to_tile_x(lon_deg: float, z: int) -> float:
    return (lon_deg + 180.0) / 360.0 * (2**z)


def lat_to_tile_y(lat_deg: float, z: int) -> float:
    lat_rad = math.radians(lat_deg)
    return (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) * 0.5 * (2**z)


def fetch_tile(z: int, x: int, y: int) -> np.ndarray:
    cache_path = CACHE_DIR / f"{z}_{x}_{y}.png"
    if cache_path.is_file() and cache_path.stat().st_size > 128:
        im = Image.open(cache_path).convert("RGB")
    else:
        url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read()
        cache_path.write_bytes(raw)
        im = Image.open(io.BytesIO(raw)).convert("RGB")
    arr = np.asarray(im, dtype=np.float64)
    return (arr[:, :, 0] * 256.0 + arr[:, :, 1] + arr[:, :, 2] / 256.0) - 32768.0


def compute_hillshade_raw(elev: np.ndarray, cell_size: float = 115.0) -> np.ndarray:
    dy, dx = np.gradient(elev / cell_size)
    slope = np.arctan(np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    zenith = math.radians(44.0)
    azimuth = math.radians(312.0)
    hs = np.cos(zenith) * np.cos(slope) + np.sin(zenith) * np.sin(slope) * np.cos(
        azimuth - aspect
    )
    return np.clip(hs, 0.0, 1.0)


def detect_coast(land: np.ndarray) -> np.ndarray:
    from scipy import ndimage

    # 滤除内陆孤立 1~2 像素小洼地杂点，同时 border_value=1 防止图像外框被误标为海岸线
    clean_sea = ndimage.binary_opening(~land, iterations=1)
    clean_land = ~clean_sea
    return clean_land ^ ndimage.binary_erosion(clean_land, iterations=1, border_value=1)


def render_parchment_rgb(elev: np.ndarray, hs_raw: np.ndarray, land: np.ndarray, coast: np.ndarray) -> np.ndarray:
    """古舆青绿宣纸配色：温润雅致、山峦层次一目了然。"""
    oh, ow = elev.shape
    rgb = np.zeros((oh, ow, 3), dtype=np.float64)

    depth_t = np.clip(-elev / 120.0, 0.0, 1.0)
    rgb[~land, 0] = 220.0 * (1.0 - depth_t[~land]) + 186.0 * depth_t[~land]
    rgb[~land, 1] = 234.0 * (1.0 - depth_t[~land]) + 214.0 * depth_t[~land]
    rgb[~land, 2] = 240.0 * (1.0 - depth_t[~land]) + 228.0 * depth_t[~land]

    hs = np.clip(0.64 + 0.50 * hs_raw, 0.64, 1.14)
    el = np.maximum(0.0, elev)
    stops = [0, 35, 160, 480, 1100, 2200, 3600]
    r_land = np.interp(el, stops, [234, 224, 207, 194, 158, 124, 98]) * hs
    g_land = np.interp(el, stops, [229, 224, 217, 178, 130, 100, 82]) * hs
    b_land = np.interp(el, stops, [210, 202, 189, 143, 96, 76, 66]) * hs

    rgb[land, 0] = r_land[land]
    rgb[land, 1] = g_land[land]
    rgb[land, 2] = b_land[land]

    rgb[coast] = [142.0, 108.0, 66.0]
    return np.clip(rgb, 0, 255).astype(np.uint8)


def render_night_rgb(elev: np.ndarray, hs_raw: np.ndarray, land: np.ndarray, coast: np.ndarray) -> np.ndarray:
    """夜战青铜沙盘配色：深墨海天对照温暖青铜山脊。"""
    oh, ow = elev.shape
    rgb = np.zeros((oh, ow, 3), dtype=np.float64)

    depth_t = np.clip(-elev / 120.0, 0.0, 1.0)
    rgb[~land, 0] = 13.0 * (1.0 - depth_t[~land]) + 6.0 * depth_t[~land]
    rgb[~land, 1] = 26.0 * (1.0 - depth_t[~land]) + 13.0 * depth_t[~land]
    rgb[~land, 2] = 44.0 * (1.0 - depth_t[~land]) + 24.0 * depth_t[~land]

    hs = np.clip(0.44 + 0.84 * hs_raw, 0.44, 1.28)
    el = np.maximum(0.0, elev)
    stops = [0, 40, 180, 520, 1150, 2200, 3600]
    r_land = np.interp(el, stops, [24, 30, 38, 66, 108, 148, 178]) * hs
    g_land = np.interp(el, stops, [41, 51, 60, 74, 94, 124, 152]) * hs
    b_land = np.interp(el, stops, [56, 64, 68, 72, 74, 92, 116]) * hs

    rgb[land, 0] = r_land[land]
    rgb[land, 1] = g_land[land]
    rgb[land, 2] = b_land[land]

    rgb[coast] = [64.0, 158.0, 206.0]
    return np.clip(rgb, 0, 255).astype(np.uint8)


def render_region(reg: dict) -> dict:
    rid = reg["id"]
    z = int(reg["z"])
    x0_f = lon_to_tile_x(reg["lonMin"], z)
    x1_f = lon_to_tile_x(reg["lonMax"], z)
    y0_f = lat_to_tile_y(reg["latMax"], z)
    y1_f = lat_to_tile_y(reg["latMin"], z)

    tx0 = int(math.floor(x0_f))
    tx1 = int(math.floor(x1_f))
    ty0 = int(math.floor(y0_f))
    ty1 = int(math.floor(y1_f))

    cols = tx1 - tx0 + 1
    rows = ty1 - ty0 + 1
    mosaic = np.zeros((rows * 256, cols * 256), dtype=np.float64)

    jobs = [(tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        fut_map = {ex.submit(fetch_tile, z, tx, ty): (tx, ty) for tx, ty in jobs}
        for fut in concurrent.futures.as_completed(fut_map):
            tx, ty = fut_map[fut]
            tile_elev = fut.result()
            ix = tx - tx0
            iy = ty - ty0
            mosaic[iy * 256 : (iy + 1) * 256, ix * 256 : (ix + 1) * 256] = tile_elev

    px0 = int(round((x0_f - tx0) * 256))
    px1 = int(round((x1_f - tx0) * 256))
    py0 = int(round((y0_f - ty0) * 256))
    py1 = int(round((y1_f - ty0) * 256))
    crop = mosaic[py0:py1, px0:px1]

    ch, cw = crop.shape
    scale = reg["outMaxDim"] / max(cw, ch)
    ow = int(round(cw * scale))
    oh = int(round(ch * scale))
    elev_img = Image.fromarray(crop.astype(np.float32), mode="F").resize(
        (ow, oh), Image.Resampling.BILINEAR
    )
    elev = np.asarray(elev_img, dtype=np.float64)
    land = elev > 0.0
    coast = detect_coast(land)
    hs_raw = compute_hillshade_raw(elev, cell_size=125.0 if rid == "chuhan_theatre" else 95.0)

    parch_u8 = render_parchment_rgb(elev, hs_raw, land, coast)
    night_u8 = render_night_rgb(elev, hs_raw, land, coast)

    Image.fromarray(parch_u8, mode="RGB").save(
        OUT_DIR / f"dem_{rid}_parchment.jpg", "JPEG", quality=92, optimize=True
    )
    Image.fromarray(night_u8, mode="RGB").save(
        OUT_DIR / f"dem_{rid}_night.jpg", "JPEG", quality=92, optimize=True
    )

    print(f"DEM {rid}: {ow}x{oh}, tiles={cols}x{rows} (z={z}), elev=[{elev.min():.0f}m, {elev.max():.0f}m]")
    return {
        "id": rid,
        "title": reg["title"],
        "lonMin": reg["lonMin"],
        "lonMax": reg["lonMax"],
        "latMin": reg["latMin"],
        "latMax": reg["latMax"],
        "width": ow,
        "height": oh,
    }


def write_ts(region_metas: list[dict]) -> None:
    meta_dict = {r["id"]: r for r in region_metas}
    lines = [
        "// Auto-generated by scripts/build_chuhan_dem_maps.py from AWS / Mapzen Terrarium public DEM tiles",
        "",
        "export interface LbDemRegionMeta {",
        "  id: string;",
        "  title: string;",
        "  lonMin: number;",
        "  lonMax: number;",
        "  latMin: number;",
        "  latMax: number;",
        "  width: number;",
        "  height: number;",
        "}",
        "",
        "export const LB_DEM_REGIONS: Record<'chuhan_theatre' | 'guanzhong_central', LbDemRegionMeta> = "
        + json.dumps(meta_dict, ensure_ascii=False, indent=2)
        + " as Record<'chuhan_theatre' | 'guanzhong_central', LbDemRegionMeta>;",
        "",
        "function mercY(latDeg: number): number {",
        "  const rad = (latDeg * Math.PI) / 180;",
        "  return 0.5 - Math.asinh(Math.tan(rad)) / (2 * Math.PI);",
        "}",
        "",
        "/**",
        " * 将真实经纬度严格按 Web Mercator 映射为已绘制 DEM 矩形内的画布像素坐标。",
        " */",
        "export function projectLonLatToDemPx(",
        "  region: LbDemRegionMeta,",
        "  lonDeg: number,",
        "  latDeg: number,",
        "  box: { x: number; y: number; w: number; h: number },",
        "): [number, number] {",
        "  const nx = (lonDeg - region.lonMin) / (region.lonMax - region.lonMin);",
        "  const yTop = mercY(region.latMax);",
        "  const yBot = mercY(region.latMin);",
        "  const ny = (mercY(latDeg) - yTop) / (yBot - yTop);",
        "  return [box.x + nx * box.w, box.y + ny * box.h];",
        "}",
        "",
    ]
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {OUT_TS}")


def main() -> None:
    metas = [render_region(r) for r in REGIONS]
    write_ts(metas)


if __name__ == "__main__":
    main()
