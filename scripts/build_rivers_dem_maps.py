#!/usr/bin/env python3
"""
build_rivers_dem_maps.py — 拉取开源 AWS Open Data / Mapzen Terrarium 真实海拔 DEM 瓦片，
生成《假如长江和黄河的河床位置完全对调》所需的 3 套竖屏友好高精度地形与淹没/咸潮叠加图：
  1) china_dual    : 华中/华北/青藏东缘全景地形 + 黄土高原自然柔化琥珀高亮
  2) yangtze_flood : 长江中下游平原基准图 + 0-40m 低地洪泛层 + 东海 0-12m 咸潮倒灌层
  3) north_plain   : 华北平原与洛郑汴济水系基准图 + 0-60m 水网廊道与全水网合成对照图
并自动生成 Web Mercator 精准投影元数据 `src/rivers_swap/demRegions.ts`。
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
OUT_DIR = ROOT / "public" / "rivers_swap_dem"
CACHE_DIR = ROOT / "out" / "terrarium_tile_cache"
OUT_TS = ROOT / "src" / "rivers_swap" / "demRegions.ts"

OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "VibeKnowledgeVideoBot/1.0 (educational documentary)"}

REGIONS = [
    {
        "id": "china_dual",
        "title": "中国双河流域全景与黄土高原",
        "z": 6,
        "lonMin": 95.0,
        "lonMax": 124.5,
        "latMin": 21.5,
        "latMax": 43.5,
        "outMaxDim": 1120,
    },
    {
        "id": "yangtze_flood",
        "title": "长江中下游平原与长三角河口",
        "z": 6,
        "lonMin": 110.5,
        "lonMax": 123.0,
        "latMin": 27.2,
        "latMax": 35.0,
        "outMaxDim": 1080,
    },
    {
        "id": "north_plain",
        "title": "华北平原与黄土东缘",
        "z": 6,
        "lonMin": 108.0,
        "lonMax": 121.8,
        "latMin": 32.0,
        "latMax": 41.5,
        "outMaxDim": 1080,
    },
]


def lon_to_tile_x(lon_deg: float, z: int) -> float:
    return (lon_deg + 180.0) / 360.0 * (2**z)


def lat_to_tile_y(lat_deg: float, z: int) -> float:
    lat_rad = math.radians(lat_deg)
    return (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) * 0.5 * (2**z)


def tile_y_to_lat(ty_f: np.ndarray, z: int) -> np.ndarray:
    n = math.pi * (1.0 - 2.0 * ty_f / (2**z))
    return np.degrees(np.arctan(np.sinh(n)))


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


def compute_hillshade(elev: np.ndarray, cell_size: float = 135.0) -> np.ndarray:
    dy, dx = np.gradient(elev / cell_size)
    slope = np.arctan(np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    zenith = math.radians(46.0)
    azimuth = math.radians(315.0)
    hs = np.cos(zenith) * np.cos(slope) + np.sin(zenith) * np.sin(slope) * np.cos(
        azimuth - aspect
    )
    return np.clip(0.34 + 0.78 * np.clip(hs, 0.0, 1.0), 0.26, 1.16)


def make_base_rgb(elev: np.ndarray, hs: np.ndarray) -> np.ndarray:
    oh, ow = elev.shape
    land = elev > 0.0
    base_rgb = np.zeros((oh, ow, 3), dtype=np.float64)
    depth_t = np.clip(-elev / 2600.0, 0.0, 1.0)
    base_rgb[~land, 0] = 6.0 * (1.0 - depth_t[~land]) + 3.0 * depth_t[~land]
    base_rgb[~land, 1] = 34.0 * (1.0 - depth_t[~land]) + 10.0 * depth_t[~land]
    base_rgb[~land, 2] = 68.0 * (1.0 - depth_t[~land]) + 22.0 * depth_t[~land]

    el = np.maximum(0.0, elev)
    r_land = np.interp(el, [0, 35, 180, 750, 1800, 3600], [22, 40, 72, 118, 162, 214]) * hs
    g_land = np.interp(el, [0, 35, 180, 750, 1800, 3600], [56, 72, 78, 108, 146, 206]) * hs
    b_land = np.interp(el, [0, 35, 180, 750, 1800, 3600], [46, 54, 62, 92, 134, 202]) * hs
    base_rgb[land, 0] = r_land[land]
    base_rgb[land, 1] = g_land[land]
    base_rgb[land, 2] = b_land[land]

    coast0 = land ^ ndimage.binary_erosion(land, iterations=1)
    base_rgb[coast0] = [56.0, 189.0, 248.0]
    return base_rgb


def save_overlay_rgba(
    mask: np.ndarray,
    fill_rgb: tuple[int, int, int],
    fill_alpha: int,
    rim_mask: np.ndarray | None,
    rim_rgb: tuple[int, int, int],
    dest: Path,
) -> Image.Image:
    oh, ow = mask.shape
    rgba = np.zeros((oh, ow, 4), dtype=np.uint8)
    rgba[mask, 0] = fill_rgb[0]
    rgba[mask, 1] = fill_rgb[1]
    rgba[mask, 2] = fill_rgb[2]
    rgba[mask, 3] = fill_alpha
    if rim_mask is not None:
        rgba[rim_mask, 0] = rim_rgb[0]
        rgba[rim_mask, 1] = rim_rgb[1]
        rgba[rim_mask, 2] = rim_rgb[2]
        rgba[rim_mask, 3] = 248
    im = Image.fromarray(rgba, mode="RGBA")
    im.save(dest, "PNG", optimize=True)
    return im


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

    # Exact pixel lon / lat grids (Web Mercator)
    lon_1d = np.linspace(reg["lonMin"], reg["lonMax"], ow)
    ty_grid = np.linspace(y0_f, y1_f, oh)
    lat_1d = tile_y_to_lat(ty_grid, z)
    lon_grid = np.broadcast_to(lon_1d[None, :], (oh, ow))
    lat_grid = np.broadcast_to(lat_1d[:, None], (oh, ow))

    hs = compute_hillshade(elev, cell_size=135.0 if rid != "china_dual" else 190.0)
    base_rgb = make_base_rgb(elev, hs)
    land = elev > 0.0

    # Organic elliptical amber-ochre highlight over the Loess Plateau (zero boxy edges!)
    if rid == "china_dual":
        dx_l = (lon_grid - 109.1) / 4.6
        dy_l = (lat_grid - 36.7) / 2.9
        radial = np.exp(-(dx_l * dx_l + dy_l * dy_l) * 1.55)
        elev_band = np.clip((elev - 650.0) / 380.0, 0.0, 1.0) * np.clip(
            (2350.0 - elev) / 450.0, 0.0, 1.0
        )
        loess_w = ndimage.gaussian_filter(radial * elev_band, sigma=6.0) * 0.46
        amber_rgb = np.array([218.0, 154.0, 58.0]) * hs[..., None]
        base_rgb = base_rgb * (1.0 - loess_w[..., None]) + amber_rgb * loess_w[..., None]

    base_u8 = np.clip(base_rgb, 0, 255).astype(np.uint8)
    base_path = OUT_DIR / f"dem_{rid}_base.jpg"
    Image.fromarray(base_u8, mode="RGB").save(base_path, "JPEG", quality=92, optimize=True)

    flood40_pct = round(
        100.0 * int(((elev > 0.0) & (elev <= 40.0)).sum()) / max(1, int(land.sum())), 2
    )

    if rid == "yangtze_flood":
        # Lowland flood (0..40m)
        m_low = (elev > 0.0) & (elev <= 40.0)
        rim_low = (elev > 40.0) & ndimage.binary_dilation(m_low, iterations=2)
        low_im = save_overlay_rgba(
            m_low,
            (14, 165, 233),
            210,
            rim_low,
            (186, 230, 253),
            OUT_DIR / f"dem_{rid}_lowland.png",
        )
        # Saline intrusion wedge at Yangtze estuary / Taihu (0..12m & east of 118.0 E, organic contour)
        m_sal = (elev > 0.0) & (elev <= 12.0) & (lon_grid >= 117.9)
        m_sal = ndimage.binary_opening(m_sal, iterations=1)
        rim_sal = (~m_sal) & ndimage.binary_dilation(m_sal, iterations=2) & land
        save_overlay_rgba(
            m_sal,
            (244, 63, 94),
            215,
            rim_sal,
            (253, 164, 175),
            OUT_DIR / f"dem_{rid}_saline.png",
        )
        # Preview composite for quick inspection
        comp = Image.fromarray(base_u8, mode="RGB").convert("RGBA")
        comp = Image.alpha_composite(comp, low_im)
        comp.convert("RGB").save(
            OUT_DIR / f"dem_{rid}_comp.jpg", "JPEG", quality=92, optimize=True
        )
    elif rid == "north_plain":
        # North China Plain hydro corridor (0..60m, east of Taihang / Funiu)
        m_np = (elev > 0.0) & (elev <= 60.0) & (lon_grid >= 112.4)
        m_np = ndimage.binary_closing(m_np, iterations=1)
        rim_np = (~m_np) & land & ndimage.binary_dilation(m_np, iterations=2)
        np_im = save_overlay_rgba(
            m_np,
            (20, 184, 166),
            205,
            rim_np,
            (103, 232, 249),
            OUT_DIR / f"dem_{rid}_basin.png",
        )
        comp = Image.fromarray(base_u8, mode="RGB").convert("RGBA")
        comp = Image.alpha_composite(comp, np_im)
        comp.convert("RGB").save(
            OUT_DIR / f"dem_{rid}_full.jpg", "JPEG", quality=92, optimize=True
        )

    print(f"DEM {rid}: {ow}x{oh} | lowland<=40m: {flood40_pct}% of land")
    return {
        "id": rid,
        "title": reg["title"],
        "lonMin": reg["lonMin"],
        "lonMax": reg["lonMax"],
        "latMin": reg["latMin"],
        "latMax": reg["latMax"],
        "width": ow,
        "height": oh,
        "lowland40Pct": flood40_pct,
    }


def write_ts(region_metas: list[dict]) -> None:
    meta_dict = {r["id"]: r for r in region_metas}
    lines = [
        "// Auto-generated by scripts/build_rivers_dem_maps.py from AWS / Mapzen Terrarium public DEM tiles",
        "",
        "export interface RsDemRegionMeta {",
        "  id: string;",
        "  title: string;",
        "  lonMin: number;",
        "  lonMax: number;",
        "  latMin: number;",
        "  latMax: number;",
        "  width: number;",
        "  height: number;",
        "  lowland40Pct: number;",
        "}",
        "",
        "export const RS_DEM_REGIONS: Record<string, RsDemRegionMeta> = "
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
        "  region: RsDemRegionMeta,",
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
