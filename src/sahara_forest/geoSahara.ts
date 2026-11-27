/**
 * 真 3D 跨大西洋地球几何渲染器（基于 d3-geo + world-atlas/countries-110m.json）
 * 支持：
 * - 撒哈拉精准陆地剪裁内生绿/黄沙转变与河湖网脉冲
 * - 乍得博德莱洼地 [17.5, 16.8] → 亚马孙 [-61.5, -3.5] 大圆弧磷肥粒子流
 * - 亚马孙雨林繁荣 vs 慢性饥饿变色
 * - 热带雨带（地球大洒水车）随北非升温向北偏移
 * - 大西洋飓风螺旋气旋增强可视化
 * - 11,000年前“绿色撒哈拉”超级古乍得湖与非洲 8,000 km 绿色长城南缘锁边带
 */
import { geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeoPermissibleObjects } from 'd3-geo';
import worldAtlas from 'world-atlas/countries-110m.json';

import { clamp01, noise2D } from './motionEngine';
import { SAHARA_PALETTE } from './palette';

type CountriesTopo = Parameters<typeof feature>[0];
type CountriesObj = Parameters<typeof feature>[1];

const COUNTRIES_GEO = feature(
  worldAtlas as unknown as CountriesTopo,
  (worldAtlas as unknown as { objects: { countries: CountriesObj } }).objects.countries,
) as unknown as GeoPermissibleObjects;

const GRATICULE = geoGraticule10();

/** 撒哈拉多边形近似外包经纬度（再与全球真实陆地 countries clip 交集，确保绝不把大西洋/地中海染绿） */
const SAHARA_POLY: GeoPermissibleObjects = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-17.6, 15.8],
        [-17.2, 27.6],
        [-9.8, 32.0],
        [4.0, 33.4],
        [12.0, 32.2],
        [25.5, 31.4],
        [34.6, 29.8],
        [37.2, 21.5],
        [35.2, 15.2],
        [22.5, 14.2],
        [10.0, 14.3],
        [-4.5, 15.0],
        [-17.6, 15.8],
      ],
    ],
  },
} as GeoPermissibleObjects;

/** 亚马孙热带雨林主要流域近似轮廓（clip 至南美真实陆地） */
const AMAZON_POLY: GeoPermissibleObjects = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-77.2, 2.2],
        [-70.5, 5.2],
        [-58.0, 5.4],
        [-49.2, 0.8],
        [-47.5, -5.8],
        [-54.5, -12.8],
        [-66.5, -13.5],
        [-75.5, -9.2],
        [-78.0, -3.5],
        [-77.2, 2.2],
      ],
    ],
  },
} as GeoPermissibleObjects;

/** 超级古乍得湖（约 7,000 年前，峰值面积逾 34 万 km²）轮廓 */
const MEGA_CHAD_POLY: GeoPermissibleObjects = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [12.5, 12.2],
        [13.4, 15.8],
        [16.2, 18.0],
        [19.4, 17.5],
        [19.8, 14.2],
        [17.5, 11.4],
        [14.2, 11.2],
        [12.5, 12.2],
      ],
    ],
  },
} as GeoPermissibleObjects;

/** 当今萎缩后的现代乍得湖参考轮廓 */
const MODERN_CHAD_POLY: GeoPermissibleObjects = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [13.7, 12.9],
        [13.8, 13.8],
        [14.7, 13.9],
        [14.9, 12.8],
        [13.7, 12.9],
      ],
    ],
  },
} as GeoPermissibleObjects;

export const BODELE_LONLAT: [number, number] = [17.5, 16.8];
export const AMAZON_LONLAT: [number, number] = [-61.2, -3.4];
export const SAHARA_CORE_LONLAT: [number, number] = [11.5, 22.8];
export const HURRICANE_LONLAT: [number, number] = [-50.5, 19.5];

/** 8,000 公里非洲绿色长城路线坐标 */
export const GREAT_GREEN_WALL_COORDS: [number, number][] = [
  [-17.4, 15.0],
  [-11.5, 15.4],
  [-4.2, 15.1],
  [2.5, 14.6],
  [9.2, 14.2],
  [16.5, 13.7],
  [24.0, 13.9],
  [31.8, 14.1],
  [38.5, 13.2],
  [43.1, 11.6],
];

/** 撒哈拉湿润期古河道走廊 */
const ANCIENT_RIVERS: [number, number][][] = [
  [
    [5.8, 22.8],
    [2.5, 25.4],
    [4.8, 28.6],
    [6.5, 31.8],
  ],
  [
    [-4.8, 21.0],
    [-9.2, 20.5],
    [-16.2, 19.8],
  ],
  [
    [16.5, 21.2],
    [18.8, 25.0],
    [20.2, 30.2],
  ],
  [
    [3.0, 20.2],
    [0.2, 17.6],
    [-3.2, 16.2],
  ],
];

export interface EarthSaharaOpts {
  cx: number;
  cy: number;
  radius: number;
  /** 球心指向 [lon, lat]，注意 d3 rotate 使用 [-lon, -lat, roll] */
  centerLon: number;
  centerLat: number;
  roll?: number;
  sec: number;
  /** 0 = 原生态金黄沙漠；1 = 一夜变绿森林覆盖 */
  saharaGreen: number;
  /** 0..1 沙尘跨大西洋流动强度（变为森林后锁死为 0） */
  dustFlow: number;
  /** 0..1 亚马孙健康翠绿 -> 1 饥饿泛黄 */
  amazonStarve: number;
  /** 0..1 北非吸热烤炉赤红光晕 */
  heatGlow: number;
  /** 0..1 热带雨带北移（0 = 赤道附近；1 = 大幅北移进撒哈拉） */
  rainBeltShift?: number;
  /** 0..1 雨带显影透明度 */
  rainBeltAlpha?: number;
  /** 0..1 大西洋飓风螺旋强度 */
  hurricaneStrength?: number;
  /** 0..1 古超级乍得湖与古河网显影 */
  paleoWater?: number;
  /** 0..1 非洲 8000 km 绿色长城锁边光带 */
  greenWallProgress?: number;
  /** 0..1 标注坐标脉冲点开关（Title Card 期间可置 0 保持纯净） */
  pinAlpha?: number;
}

const BODELE_TO_AMAZON_INTERP = geoInterpolate(BODELE_LONLAT, AMAZON_LONLAT);

export function createSaharaProjection(opts: {
  cx: number;
  cy: number;
  radius: number;
  centerLon: number;
  centerLat: number;
  roll?: number;
}) {
  return geoOrthographic()
    .translate([opts.cx, opts.cy])
    .scale(opts.radius)
    .clipAngle(90)
    .rotate([-opts.centerLon, -opts.centerLat, opts.roll ?? 0]);
}

export function drawEarthSahara(ctx: CanvasRenderingContext2D, opts: EarthSaharaOpts): void {
  const {
    cx,
    cy,
    radius,
    centerLon,
    centerLat,
    roll = 0,
    sec,
    saharaGreen,
    dustFlow,
    amazonStarve,
    heatGlow,
    rainBeltShift = 0,
    rainBeltAlpha = 0,
    hurricaneStrength = 0,
    paleoWater = 0,
    greenWallProgress = 0,
    pinAlpha = 1,
  } = opts;

  const baseAlpha = ctx.globalAlpha;
  const proj = createSaharaProjection({ cx, cy, radius, centerLon, centerLat, roll });
  const path = geoPath(proj, ctx);

  // 1. 外层大气散射晕光
  ctx.save();
  const atmo = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.18);
  atmo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  atmo.addColorStop(0.55, 'rgba(14, 116, 144, 0.08)');
  atmo.addColorStop(1, 'rgba(6, 10, 16, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // 2. 海洋球底
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const oceanGrad = ctx.createRadialGradient(
    cx - radius * 0.28,
    cy - radius * 0.32,
    radius * 0.12,
    cx,
    cy,
    radius * 1.05,
  );
  oceanGrad.addColorStop(0, '#133754');
  oceanGrad.addColorStop(0.65, SAHARA_PALETTE.oceanDeep);
  oceanGrad.addColorStop(1, '#040B13');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // 经纬网格
  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = 'rgba(148, 197, 232, 0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 3. 真实大陆板块底层
  ctx.beginPath();
  path(COUNTRIES_GEO);
  ctx.fillStyle = SAHARA_PALETTE.landBase;
  ctx.fill();
  ctx.strokeStyle = SAHARA_PALETTE.landBorder;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // 4. 在真实陆地范围内剪裁撒哈拉与亚马孙生态层（绝对不染蓝海）
  ctx.save();
  ctx.beginPath();
  path(COUNTRIES_GEO);
  ctx.clip();

  // 4a. 撒哈拉：黄沙 -> 翡翠森林混合色（外羽化柔光，消除人工直边）
  const g = clamp01(saharaGreen);
  ctx.save();
  ctx.beginPath();
  path(SAHARA_POLY);
  const saharaColor =
    g < 0.05
      ? 'rgba(244, 185, 86, 0.72)'
      : g > 0.95
        ? 'rgba(34, 197, 94, 0.78)'
        : `rgba(${Math.round(244 - 210 * g)}, ${Math.round(185 + 12 * g)}, ${Math.round(86 + 8 * g)}, ${0.72 + 0.08 * g})`;
  ctx.shadowColor = saharaColor;
  ctx.shadowBlur = 20;
  ctx.fillStyle = saharaColor;
  ctx.fill();
  ctx.restore();

  // 4b. 北非吸热“超级烤炉”热浪脉冲（Act 3 反照率剧降）
  if (heatGlow > 0.02) {
    const corePt = proj(SAHARA_CORE_LONLAT);
    if (corePt) {
      const hg = ctx.createRadialGradient(
        corePt[0],
        corePt[1],
        radius * 0.02,
        corePt[0],
        corePt[1],
        radius * 0.44,
      );
      hg.addColorStop(0, `rgba(249, 115, 22, ${0.65 * clamp01(heatGlow)})`);
      hg.addColorStop(0.55, `rgba(239, 68, 68, ${0.32 * clamp01(heatGlow)})`);
      hg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
  }

  // 4c. 古河道与超级古乍得湖（Act 1 绿洲河湖 / Act 4 湿润期）
  if (paleoWater > 0.02) {
    const pw = clamp01(paleoWater);
    ctx.globalAlpha = baseAlpha * pw;
    for (const rCoords of ANCIENT_RIVERS) {
      ctx.beginPath();
      path({
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: rCoords },
      } as GeoPermissibleObjects);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.beginPath();
    path(MEGA_CHAD_POLY);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.76)';
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 当今缩水乍得湖对比核点
    ctx.beginPath();
    path(MODERN_CHAD_POLY);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fill();
    ctx.globalAlpha = baseAlpha;
  }

  // 4d. 亚马孙雨林繁荣翠绿 -> 慢性饥饿枯黄（柔和羽化边界）
  const st = clamp01(amazonStarve);
  const amzColor = `rgba(${Math.round(34 + 148 * st)}, ${Math.round(197 - 66 * st)}, ${Math.round(94 - 38 * st)}, 0.80)`;
  ctx.save();
  ctx.beginPath();
  path(AMAZON_POLY);
  ctx.shadowColor = amzColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = amzColor;
  ctx.fill();
  ctx.restore();
  ctx.restore(); // 结束陆地 clip

  // 5. 热带雨带“地球大洒水车”（横贯大西洋到非洲的带状降水云雨带）
  if (rainBeltAlpha > 0.02) {
    const ra = clamp01(rainBeltAlpha);
    const latOffset = clamp01(rainBeltShift) * 14.5; // 北移最多 14.5 度！
    const bandLat = 4.5 + latOffset;
    const beltPts: [number, number][] = [];
    for (let lon = -68; lon <= 38; lon += 4) {
      const wave = Math.sin(lon * 0.08 + sec * 1.4) * 1.8;
      beltPts.push([lon, bandLat + wave]);
    }
    ctx.save();
    ctx.globalAlpha = baseAlpha * ra;
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: beltPts },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.86)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -sec * 42;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 6. 跨大西洋磷肥沙尘大圆弧粒子流（博德莱 -> 亚马孙）
  if (dustFlow > 0.01) {
    const df = clamp01(dustFlow);
    // 参考走廊虚线
    const arcCoords: [number, number][] = [];
    for (let i = 0; i <= 28; i += 1) {
      arcCoords.push(BODELE_TO_AMAZON_INTERP(i / 28) as [number, number]);
    }
    ctx.save();
    ctx.globalAlpha = baseAlpha * df * 0.45;
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: arcCoords },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = SAHARA_PALETTE.phosphorusGold;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 140 颗立体流动金沙磷肥粒子
    const count = 140;
    for (let i = 0; i < count; i += 1) {
      const phase = ((i / count) + sec * 0.17 + noise2D('dust_spd', i * 0.31, 0) * 0.08) % 1;
      const baseLL = BODELE_TO_AMAZON_INTERP(phase);
      const jitterLat = (noise2D('dust_lat', i * 0.73, sec * 0.3) - 0.5) * (3.2 + phase * 4.5);
      const pt = proj([baseLL[0], baseLL[1] + jitterLat]);
      if (!pt) continue;
      const fadeEdge = Math.sin(phase * Math.PI);
      const pr = 1.8 + (i % 3) * 1.1;
      ctx.globalAlpha = baseAlpha * df * fadeEdge * 0.92;
      ctx.fillStyle = i % 5 === 0 ? '#FEF08A' : SAHARA_PALETTE.phosphorusGold;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. 大西洋超级飓风螺旋眼（Act 3 遮阳伞撤去后激发）
  if (hurricaneStrength > 0.02) {
    const hPt = proj(HURRICANE_LONLAT);
    if (hPt) {
      const hs = clamp01(hurricaneStrength);
      ctx.save();
      ctx.globalAlpha = baseAlpha * hs;
      ctx.translate(hPt[0], hPt[1]);
      ctx.rotate(-sec * 2.4);
      const arms = 4;
      for (let a = 0; a < arms; a += 1) {
        ctx.save();
        ctx.rotate((a * Math.PI * 2) / arms);
        ctx.beginPath();
        for (let t = 0.08; t <= 1; t += 0.05) {
          const ang = t * 2.5;
          const r = 6 + t * (34 + 22 * hs);
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (t < 0.1) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
      // 红色风暴警报眼圈
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.strokeStyle = SAHARA_PALETTE.dangerRed;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  // 8. 非洲 8,000 km 绿色长城南缘锁边带（Act 5）
  if (greenWallProgress > 0.02) {
    const gw = clamp01(greenWallProgress);
    const maxIdx = Math.max(1, Math.floor((GREAT_GREEN_WALL_COORDS.length - 1) * gw));
    const subCoords = GREAT_GREEN_WALL_COORDS.slice(0, maxIdx + 1);
    ctx.save();
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: subCoords },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = SAHARA_PALETTE.emeraldBright;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }

  // 9. 关键地质坐标脉冲引脚（避开开场 Title Card）
  if (pinAlpha > 0.02) {
    const drawPin = (lonlat: [number, number], label: string, color: string) => {
      const pt = proj(lonlat);
      if (!pt) return;
      // 约束在安全区 [64..936] 避免触碰右侧抖音栏
      if (pt[0] < 68 || pt[0] > 930) return;
      const pulse = 1 + 0.35 * Math.sin(sec * 4.2);
      ctx.save();
      ctx.globalAlpha = baseAlpha * clamp01(pinAlpha);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 11 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = '700 28px "Noto Sans SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = SAHARA_PALETTE.textPrimary;
      ctx.strokeStyle = 'rgba(6, 10, 16, 0.92)';
      ctx.lineWidth = 5;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const tx = Math.min(pt[0] + 18, 760);
      ctx.strokeText(label, tx, pt[1] - 2);
      ctx.fillText(label, tx, pt[1] - 2);
      ctx.restore();
    };

    if (dustFlow > 0.1 || paleoWater > 0.2) {
      drawPin(BODELE_LONLAT, '博德莱洼地', SAHARA_PALETTE.phosphorusGold);
    }
    if (dustFlow > 0.1 || amazonStarve > 0.15) {
      drawPin(AMAZON_LONLAT, '亚马孙雨林', amazonStarve > 0.45 ? SAHARA_PALETTE.dangerRed : SAHARA_PALETTE.emeraldBright);
    }
  }

  // 10. 球体边缘高光与阴翳立体塑造
  const rimGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.55,
    cx,
    cy,
    radius,
  );
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rimGrad.addColorStop(0.84, 'rgba(4, 10, 18, 0.18)');
  rimGrad.addColorStop(1, 'rgba(2, 6, 12, 0.65)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore(); // 结束地球半径 clip

  // 细描边球廓
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
