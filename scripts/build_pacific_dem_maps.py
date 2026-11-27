#!/usr/bin/env python3
"""
build_pacific_dem_maps.py — 拉取开源 AWS Open Data / Mapzen Terrarium 真实海拔 DEM 瓦片，
计算太平洋沿岸四大关键区域（中国东部 / 日本列岛 / 东南亚三角洲 / 美国加州中央谷地）的：
  1) 0m 基准立体山地晕渲图 (dem_<id>_base.jpg)
  2) 分级透明淹没图层 + 新岸线高光 (dem_<id>_f10.png, _f30.png, _f50.png)
  3) +50m 合成全景图 (dem_<id>_50m.jpg)
并自动输出精确 Web Mercator 经纬度投影常量 `src/pacific_50m/demRegions.ts`。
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
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "pacific_50m_dem"
CACHE_DIR = ROOT / "out" / "terrarium_tile_cache"
OUT_TS = ROOT / "src" / "pacific_50m" / "demRegions.ts"

OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "VibeKnowledgeVideoBot/1.0 (educational documentary)"}


REGIONS = [
    {
        "id": "china",
        "title": "中国东部与华北长三角",
        "z": 6,
        "lonMin": 107.2,
        "lonMax": 125.8,
        "latMin": 19.6,
        "latMax": 40.8,
        "outMaxDim": 1180,
    },
    {
        "id": "japan",
        "title": "日本列岛与关东大阪平原",
        "z": 6,
        "lonMin": 129.6,
        "lonMax": 145.8,
        "latMin": 30.2,
        "latMax": 44.2,
        "outMaxDim": 1120,
    },
    {
        "id": "sea",
        "title": "东南亚湄公河与暹罗湾爪哇海",
        "z": 5,
        "lonMin": 96.5,
        "lonMax": 126.5,
        "latMin": -8.8,
        "latMax": 22.0,
        "outMaxDim": 1140,
    },
    {
        "id": "cali",
        "title": "美国加州金门海峡与中央谷地",
        "z": 7,
        "lonMin": -124.2,
        "lonMax": -116.0,
        "latMin": 33.2,
        "latMax": 40.6,
        "outMaxDim": 1140,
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


def compute_hillshade(elev: np.ndarray, cell_size: float = 280.0) -> np.ndarray:
    """Northwest azimuth (315 deg), 42 deg altitude crisp relief shading in [0.32, 1.15]."""
    dy, dx = np.gradient(elev / cell_size)
    slope = np.arctan(np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    zenith = math.radians(48.0)
    azimuth = math.radians(315.0)
    hs = np.cos(zenith) * np.cos(slope) + np.sin(zenith) * np.sin(slope) * np.cos(azimuth - aspect)
    return np.clip(0.36 + 0.74 * np.clip(hs, 0.0, 1.0), 0.28, 1.15)


def render_region(reg: dict) -> dict:
    rid = reg["id"]
    z = int(reg["z"])
    x0_f = lon_to_tile_x(reg["lonMin"], z)
    x1_f = lon_to_tile_x(reg["lonMax"], z)
    y0_f = lat_to_tile_y(reg["latMax"], z)  # north -> smaller y
    y1_f = lat_to_tile_y(reg["latMin"], z)  # south -> larger y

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

    # Resample to crisp balanced resolution
    ch, cw = crop.shape
    scale = reg["outMaxDim"] / max(cw, ch)
    ow = int(round(cw * scale))
    oh = int(round(ch * scale))
    elev_img = Image.fromarray(crop.astype(np.float32), mode="F").resize(
        (ow, oh), Image.Resampling.BILINEAR
    )
    elev = np.asarray(elev_img, dtype=np.float64)

    land = elev > 0.0
    m10 = (elev > 0.0) & (elev <= 10.0)
    m30 = (elev > 10.0) & (elev <= 30.0)
    m50 = (elev > 30.0) & (elev <= 50.0)
    total_land = int(land.sum())
    flood_total = int(((elev > 0.0) & (elev <= 50.0)).sum())
    flood_pct = round(100.0 * flood_total / max(1, total_land), 2)

    hs = compute_hillshade(elev, cell_size=140.0)

    # 1. Base RGB image (dark bathymetric ocean + sunlit sculptural topography + bright 0m shoreline)
    base_rgb = np.zeros((oh, ow, 3), dtype=np.float64)
    # Ocean gradient by depth (-6000..0m)
    depth_t = np.clip(-elev / 3800.0, 0.0, 1.0)
    base_rgb[~land, 0] = 6.0 * (1 - depth_t[~land]) + 3.0 * depth_t[~land]
    base_rgb[~land, 1] = 36.0 * (1 - depth_t[~land]) + 11.0 * depth_t[~land]
    base_rgb[~land, 2] = 68.0 * (1 - depth_t[~land]) + 24.0 * depth_t[~land]

    # Land color stops: 0..20m lowland dark emerald, 20..120m olive sage, 120..800m rock warm stone, 800m+ crisp peak
    el = np.maximum(0.0, elev)
    r_land = np.interp(el, [0, 20, 120, 700, 2500], [28, 48, 86, 134, 214]) * hs
    g_land = np.interp(el, [0, 20, 120, 700, 2500], [58, 76, 84, 124, 210]) * hs
    b_land = np.interp(el, [0, 20, 120, 700, 2500], [44, 52, 66, 108, 206]) * hs
    base_rgb[land, 0] = r_land[land]
    base_rgb[land, 1] = g_land[land]
    base_rgb[land, 2] = b_land[land]

    # Crisp 0m natural coastline outline
    coast0 = land ^ ndimage.binary_erosion(land, iterations=1)
    base_rgb[coast0] = [56.0, 189.0, 248.0]

    base_u8 = np.clip(base_rgb, 0, 255).astype(np.uint8)
    Image.fromarray(base_u8, mode="RGB").save(
        OUT_DIR / f"dem_{rid}_base.jpg", "JPEG", quality=92, optimize=True
    )

    # 2. Flood Tier RGBA Overlays (f10, f30, f50) + bright cumulative contour line
    def make_flood_rgba(mask: np.ndarray, fill_rgb: tuple[int, int, int], rim_mask: np.ndarray | None = None, rim_rgb: tuple[int, int, int] = (186, 230, 253)) -> Image.Image:
        rgba = np.zeros((oh, ow, 4), dtype=np.uint8)
        rgba[mask, 0] = fill_rgb[0]
        rgba[mask, 1] = fill_rgb[1]
        rgba[mask, 2] = fill_rgb[2]
        rgba[mask, 3] = 214
        if rim_mask is not None:
            rgba[rim_mask, 0] = rim_rgb[0]
            rgba[rim_mask, 1] = rim_rgb[1]
            rgba[rim_mask, 2] = rim_rgb[2]
            rgba[rim_mask, 3] = 250
        return Image.fromarray(rgba, mode="RGBA")

    rim50 = (elev > 50.0) & ndimage.binary_dilation((elev <= 50.0), iterations=2)
    f10_img = make_flood_rgba(m10, (14, 165, 233))
    f30_img = make_flood_rgba(m30, (2, 132, 199))
    f50_img = make_flood_rgba(m50, (3, 105, 161), rim50, (251, 113, 133))

    f10_img.save(OUT_DIR / f"dem_{rid}_f10.png", "PNG", optimize=True)
    f30_img.save(OUT_DIR / f"dem_{rid}_f30.png", "PNG", optimize=True)
    f50_img.save(OUT_DIR / f"dem_{rid}_f50.png", "PNG", optimize=True)

    # 3. Pre-composited +50m Panorama (used directly on Cover & SplitCompareSlider!)
    comp = Image.fromarray(base_u8, mode="RGB").convert("RGBA")
    comp = Image.alpha_composite(comp, f10_img)
    comp = Image.alpha_composite(comp, f30_img)
    comp = Image.alpha_composite(comp, f50_img)
    comp.convert("RGB").save(
        OUT_DIR / f"dem_{rid}_50m.jpg", "JPEG", quality=92, optimize=True
    )

    print(f"DEM {rid}: {ow}x{oh} | flood<=50m: {flood_pct}% of land in frame")
    return {
        "id": rid,
        "title": reg["title"],
        "lonMin": reg["lonMin"],
        "lonMax": reg["lonMax"],
        "latMin": reg["latMin"],
        "latMax": reg["latMax"],
        "width": ow,
        "height": oh,
        "flood50Pct": flood_pct,
    }


def write_ts(region_metas: list[dict]) -> None:
    meta_dict = {r["id"]: r for r in region_metas}
    lines = [
        "// Auto-generated by scripts/build_pacific_dem_maps.py from AWS / Mapzen Terrarium public DEM tiles",
        "",
        "export interface DemRegionMeta {",
        "  id: string;",
        "  title: string;",
        "  lonMin: number;",
        "  lonMax: number;",
        "  latMin: number;",
        "  latMax: number;",
        "  width: number;",
        "  height: number;",
        "  flood50Pct: number;",
        "}",
        "",
        "export const PF_DEM_REGIONS: Record<string, DemRegionMeta> = "
        + json.dumps(meta_dict, ensure_ascii=False, indent=2)
        + ";",
        "",
        "function mercY(latDeg: number): number {",
        "  const rad = (latDeg * Math.PI) / 180;",
        "  return 0.5 - Math.asinh(Math.tan(rad)) / (2 * Math.PI);",
        "}",
        "",
        "/**",
        " * Projects true (lonDeg, latDeg) onto exact Web Mercator pixel inside a rendered DEM draw box.",
        " */",
        "export function projectLonLatToDemPx(",
        "  region: DemRegionMeta,",
        "  lonDeg: number,",
        "  latDeg: number,",
        "  box: { x: number; y: number; w: number; h: number }",
        "): { x: number; y: number } {",
        "  const nx = (lonDeg - region.lonMin) / (region.lonMax - region.lonMin);",
        "  const yTop = mercY(region.latMax);",
        "  const yBot = mercY(region.latMin);",
        "  const ny = (mercY(latDeg) - yTop) / (yBot - yTop);",
        "  return {",
        "    x: box.x + nx * box.w,",
        "    y: box.y + ny * box.h,",
        "  };",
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
