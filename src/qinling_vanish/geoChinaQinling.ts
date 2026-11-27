/**
 * 真地理中国中东部沙盘渲染器（d3-geo geoMercator + world-atlas/countries-110m.json）
 * 严格使用中国实体多边形（ISO 156）做干净地图底色与周边参考线，并结合 v7.0 渐进自绘曲线与流畅彩带：
 * - 1,600km 秦岭—淮河山脉主脊线（存在 vs 抹平虚线对比）
 * - 长江、黄河、汉江（发源于秦岭南麓）与丹江口→京津南水北调中线动态水脉
 * - 冬季寒潮南下流线（受秦岭阻挡回旋 vs 抹平直扑汉中/成都/重庆）
 * - 夏季暖湿水汽爬坡降雨 & 西北黄沙南移指示
 * - 自适应浅色山水舞台与深色破晓舞台两种对比度字体描边
 */
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeoPermissibleObjects } from 'd3-geo';
import worldAtlas from 'world-atlas/countries-110m.json';

import {
  clamp01,
  drawProgressivePolyline,
  drawStreamlineRibbon,
  lerp,
  smoothstep,
} from './motionEngine';
import { QINLING_PALETTE } from './palette';

type CountriesTopo = Parameters<typeof feature>[0];
type CountriesObj = Parameters<typeof feature>[1];

const ALL_COUNTRIES = feature(
  worldAtlas as unknown as CountriesTopo,
  (worldAtlas as unknown as { objects: { countries: CountriesObj } }).objects.countries,
) as unknown as { type: 'FeatureCollection'; features: Array<{ id?: string; properties?: { name?: string } }> };

const CHINA_FEATURE = ALL_COUNTRIES.features.find(
  (f) => f.id === '156' || (f.properties?.name ?? '').toLowerCase() === 'china',
);

const CHINA_GEO = (
  CHINA_FEATURE
    ? { type: 'FeatureCollection', features: [CHINA_FEATURE] }
    : ALL_COUNTRIES
) as unknown as GeoPermissibleObjects;

/** 秦岭主脊坐标（甘南→宝鸡太白→终南华山→伏牛）与淮河东延段 */
const QINLING_RIDGE_COORDS: [number, number][] = [
  [101.8, 34.4],
  [104.2, 34.1],
  [106.5, 34.2],
  [107.8, 33.95],
  [109.1, 33.85],
  [110.6, 33.95],
  [112.4, 33.65],
];

const HUAIHE_EAST_COORDS: [number, number][] = [
  [112.4, 33.65],
  [114.4, 32.4],
  [116.8, 32.6],
  [119.2, 33.4],
  [120.4, 34.1],
];

const YELLOW_RIVER_COORDS: [number, number][] = [
  [97.5, 34.8],
  [101.2, 36.1],
  [103.8, 36.05],
  [106.3, 38.5],
  [108.8, 40.7],
  [111.2, 40.0],
  [110.4, 35.4],
  [113.6, 34.9],
  [116.8, 36.4],
  [119.1, 37.8],
];

const YANGTZE_RIVER_COORDS: [number, number][] = [
  [99.2, 27.6],
  [102.0, 26.5],
  [104.6, 28.8],
  [106.6, 29.6],
  [109.4, 30.8],
  [111.4, 30.7],
  [114.3, 30.6],
  [117.2, 30.8],
  [119.8, 32.1],
  [121.8, 31.3],
];

const HANJIANG_RIVER_COORDS: [number, number][] = [
  [106.3, 32.9],
  [107.05, 33.05],
  [109.05, 32.7],
  [111.52, 32.55],
  [112.2, 31.9],
  [113.4, 30.9],
  [114.28, 30.58],
];

/** 南水北调中线工程线路：丹江口 -> 南阳 -> 郑州 -> 石家庄 -> 北京 */
const WATER_DIVERSION_COORDS: [number, number][] = [
  [111.52, 32.55],
  [112.5, 33.0],
  [113.6, 34.7],
  [114.5, 36.6],
  [114.9, 38.2],
  [116.3, 39.9],
];

/** 冬季西伯利亚寒潮主流线（抹平前撞山回旋，抹平后直贯天府） */
const COLD_BLAST_WESTERN: [number, number][] = [
  [103.5, 42.2],
  [104.8, 38.5],
  [106.5, 35.6],
  [106.9, 33.0],
  [104.8, 30.8],
  [106.4, 29.4],
];

const COLD_BLAST_CENTRAL: [number, number][] = [
  [111.5, 42.5],
  [111.2, 38.2],
  [110.2, 35.2],
  [110.4, 32.5],
  [111.8, 29.6],
];

/** 夏季暖湿季风涌入流线 */
const SUMMER_MONSOON_EAST: [number, number][] = [
  [120.5, 22.8],
  [116.5, 25.8],
  [113.2, 28.6],
  [110.8, 31.5],
  [108.8, 33.5],
];

const SUMMER_MONSOON_WEST: [number, number][] = [
  [106.5, 22.5],
  [106.8, 26.2],
  [107.2, 29.8],
  [107.6, 33.3],
];

export interface ChinaQinlingMapOpts {
  cx: number;
  cy: number;
  scale: number;
  centerLon?: number;
  centerLat?: number;
  sec: number;
  isLightStage: boolean;
  /** 1 = 巍峨秦岭完整存在；0 = 一夜抹平消失 */
  qinlingExist: number;
  /** 0..1 脊梁亮线生长进度 */
  spineReveal?: number;
  /** 0..1 淮河东延线与南北生活分割渲染 */
  huaiheReveal?: number;
  /** 0..1 冬季寒潮南扑流线 */
  coldSurge?: number;
  /** 0..1 四川盆地冰冻寒霜罩（无秦岭寒潮南冲时显影） */
  basinFreeze?: number;
  /** 0..1 夏季暖湿气流与汉江/南水北调水流强度 */
  monsoonWater?: number;
  /** 0..1 南水北调中线动脉高亮 */
  diversionLine?: number;
  /** 0..1 北方风沙继续南侵警报 */
  dustPushSouth?: number;
  /** 引脚语义控制 */
  pinMode?: 'overview' | 'cold' | 'water' | 'heating' | 'none';
  pinAlpha?: number;
}

export function drawChinaQinlingMap(ctx: CanvasRenderingContext2D, opts: ChinaQinlingMapOpts): void {
  const {
    cx,
    cy,
    scale,
    centerLon = 109.2,
    centerLat = 33.6,
    sec,
    isLightStage,
    qinlingExist,
    spineReveal = 1,
    huaiheReveal = 0,
    coldSurge = 0,
    basinFreeze = 0,
    monsoonWater = 0.6,
    diversionLine = 0,
    dustPushSouth = 0,
    pinMode = 'overview',
    pinAlpha = 1,
  } = opts;

  const baseAlpha = ctx.globalAlpha;
  const proj = geoMercator().center([centerLon, centerLat]).scale(scale).translate([cx, cy]);
  const path = geoPath(proj, ctx);

  const p = (ll: [number, number]): [number, number] => {
    const pt = proj(ll);
    return pt ? [pt[0], pt[1]] : [cx, cy];
  };

  // 1. 中国陆地优雅剪影底板（极克制与五域舞台和谐融合）
  ctx.save();
  ctx.beginPath();
  path(CHINA_GEO);
  if (isLightStage) {
    ctx.fillStyle = 'rgba(255, 252, 246, 0.56)';
    ctx.strokeStyle = 'rgba(20, 48, 56, 0.36)';
  } else {
    ctx.fillStyle = 'rgba(24, 46, 70, 0.72)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
  }
  ctx.lineWidth = 2.2;
  ctx.fill();
  ctx.stroke();

  // 2. 内部区域着色（严格剪裁在真实中国陆地以内，不染海洋）
  ctx.save();
  ctx.beginPath();
  path(CHINA_GEO);
  ctx.clip();

  // 2a. 四川盆地冰冻蓝色寒霜罩（当秦岭消失寒潮入侵时显影）
  if (basinFreeze > 0.03) {
    const bf = clamp01(basinFreeze);
    const basinPt = p([105.4, 30.3]);
    const rFreeze = scale * 0.14;
    const fg = ctx.createRadialGradient(basinPt[0], basinPt[1], 8, basinPt[0], basinPt[1], rFreeze);
    fg.addColorStop(0, `rgba(56, 189, 248, ${0.65 * bf})`);
    fg.addColorStop(0.65, `rgba(29, 78, 216, ${0.32 * bf})`);
    fg.addColorStop(1, 'rgba(29, 78, 216, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(basinPt[0], basinPt[1], rFreeze, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2b. 北方风沙南下晕染（Act 3 山消之后黄沙下侵长江以南）
  if (dustPushSouth > 0.03) {
    const dp = clamp01(dustPushSouth);
    const dustPt = p([111.5, 32.0]);
    const rDust = scale * 0.16;
    const dg = ctx.createRadialGradient(dustPt[0], dustPt[1], 10, dustPt[0], dustPt[1], rDust);
    dg.addColorStop(0, `rgba(217, 119, 6, ${0.42 * dp})`);
    dg.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dustPt[0], dustPt[1], rDust, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2c. 集中供暖 / 南北自然分工色带（Act 5）
  if (huaiheReveal > 0.1 && pinMode === 'heating') {
    const hr = clamp01(huaiheReveal);
    const splitPt = p([110.0, 33.4]);
    ctx.globalAlpha = baseAlpha * hr * 0.18;
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 0, cx + 1000, splitPt[1]);
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(0, splitPt[1], cx + 1000, 2000);
    ctx.globalAlpha = baseAlpha;
  }

  ctx.restore(); // 结束中国领土 clip

  // 3. 黄河与长江水脉（随河流基础形态绘出）
  const yellowPts = YELLOW_RIVER_COORDS.map(p);
  const yangtzePts = YANGTZE_RIVER_COORDS.map(p);
  const hanPts = HANJIANG_RIVER_COORDS.map(p);
  const qinPts = QINLING_RIDGE_COORDS.map(p);
  const huaiPts = HUAIHE_EAST_COORDS.map(p);
  const divPts = WATER_DIVERSION_COORDS.map(p);

  drawProgressivePolyline(ctx, yellowPts, spineReveal, {
    color: isLightStage ? 'rgba(180, 115, 42, 0.72)' : 'rgba(245, 158, 11, 0.68)',
    width: 3.4,
  });
  drawProgressivePolyline(ctx, yangtzePts, spineReveal, {
    color: isLightStage ? 'rgba(3, 105, 161, 0.78)' : 'rgba(56, 189, 248, 0.80)',
    width: 4.5,
  });

  // 汉江（若丧失秦岭水源则大幅枯细变灰暗）
  const hanWidth = lerp(2.0, 5.6, clamp01(monsoonWater));
  drawProgressivePolyline(ctx, hanPts, spineReveal, {
    color: monsoonWater < 0.25 ? '#94A3B8' : isLightStage ? QINLING_PALETTE.hanRiverBlue : QINLING_PALETTE.hanRiverBright,
    width: hanWidth,
    glowColor: monsoonWater > 0.4 ? 'rgba(14, 165, 233, 0.55)' : undefined,
    glowBlur: 8,
  });

  // 丹江口水库发光枢纽与南水北调中线动脉
  if (diversionLine > 0.04) {
    const dkPt = p([111.52, 32.55]);
    ctx.save();
    ctx.globalAlpha = baseAlpha * clamp01(diversionLine);
    ctx.fillStyle = QINLING_PALETTE.hanRiverBright;
    ctx.beginPath();
    ctx.arc(dkPt[0], dkPt[1], 9 + Math.sin(sec * 4) * 2, 0, Math.PI * 2);
    ctx.fill();
    drawStreamlineRibbon(ctx, divPts, sec, {
      baseColor: isLightStage ? '#0284C7' : '#38BDF8',
      accentColor: '#E0F2FE',
      width: 5,
      progress: diversionLine,
      speed: 0.42,
      particleCount: 14,
      spreadPx: 3,
      drawArrowHead: true,
    });
    ctx.restore();
  }

  // 4. 秦岭 1,600km 脊梁山脉带（存在时双层翡翠金脊；消失时变断续虚线缺口）
  const qe = clamp01(qinlingExist);
  if (qe > 0.05) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * qe;
    drawProgressivePolyline(ctx, qinPts, spineReveal, {
      color: isLightStage ? 'rgba(27, 94, 84, 0.35)' : 'rgba(52, 211, 153, 0.32)',
      width: 24 * qe,
    });
    drawProgressivePolyline(ctx, qinPts, spineReveal, {
      color: isLightStage ? '#14534A' : '#34D399',
      width: 7 * qe,
      glowColor: isLightStage ? 'rgba(20, 83, 74, 0.4)' : 'rgba(52, 211, 153, 0.65)',
      glowBlur: 10,
    });
    drawProgressivePolyline(ctx, qinPts, spineReveal, {
      color: isLightStage ? QINLING_PALETTE.ridgeGold : '#FBBF24',
      width: 2.8,
    });
    ctx.restore();
  }
  // 抹平时的虚线警示缺口
  if (qe < 0.85) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * clamp01((0.85 - qe) / 0.6);
    drawProgressivePolyline(ctx, qinPts, 1, {
      color: QINLING_PALETTE.cinnabarAlert,
      width: 4,
      dash: [10, 10],
      dashOffset: -sec * 20,
    });
    ctx.restore();
  }

  // 淮河东延线（形成完整的 秦岭—淮河 一线）
  if (huaiheReveal > 0.04) {
    drawProgressivePolyline(ctx, huaiPts, huaiheReveal, {
      color: isLightStage ? QINLING_PALETTE.ridgeGold : '#FBBF24',
      width: 4.5,
      dash: [12, 8],
    });
  }

  // 5. 冬季西伯利亚寒潮南扑彩带（若秦岭存在仅走前 48% 撞山；山抹平后直通 100% 席卷天府！）
  if (coldSurge > 0.04) {
    const cs = clamp01(coldSurge);
    const reach = lerp(1.0, 0.48, qe); // 山在只推到秦岭北麓 (48%)，山无直插天府盆地 (100%)
    const cWest = COLD_BLAST_WESTERN.map(p);
    const cCent = COLD_BLAST_CENTRAL.map(p);
    drawStreamlineRibbon(ctx, cWest, sec, {
      baseColor: '#1D4ED8',
      accentColor: '#93C5FD',
      width: 11,
      progress: cs * reach,
      speed: 0.46,
      particleCount: 16,
      spreadPx: 8,
      drawArrowHead: true,
    });
    drawStreamlineRibbon(ctx, cCent, sec, {
      baseColor: '#2563EB',
      accentColor: '#BFDBFE',
      width: 9,
      progress: cs * reach,
      speed: 0.40,
      particleCount: 12,
      spreadPx: 7,
      drawArrowHead: true,
    });
  }

  // 6. 夏季暖湿水汽彩带（向北吹向秦岭南坡）
  if (monsoonWater > 0.12 && dustPushSouth < 0.35) {
    const mw = clamp01(monsoonWater);
    drawStreamlineRibbon(ctx, SUMMER_MONSOON_EAST.map(p), sec, {
      baseColor: '#0D9488',
      accentColor: '#5EEAD4',
      width: 9,
      progress: mw,
      speed: 0.34,
      particleCount: 14,
      spreadPx: 6,
      drawArrowHead: true,
    });
    drawStreamlineRibbon(ctx, SUMMER_MONSOON_WEST.map(p), sec, {
      baseColor: '#0D9488',
      accentColor: '#99F6E4',
      width: 8,
      progress: mw,
      speed: 0.32,
      particleCount: 10,
      spreadPx: 6,
      drawArrowHead: true,
    });
  }

  // 7. 自适应背景极性的安全城市与地理标注（字号 >= 28px，严控在 [72..860]）
  if (pinAlpha > 0.04 && pinMode !== 'none') {
    const drawPin = (lonlat: [number, number], label: string, dotColor: string, dx = 16, dy = -2) => {
      const pt = proj(lonlat);
      if (!pt || pt[0] < 70 || pt[0] > 860 || pt[1] < 260 || pt[1] > 1490) return;
      const pulse = 1 + 0.28 * Math.sin(sec * 4.0);
      ctx.save();
      ctx.globalAlpha = baseAlpha * clamp01(pinAlpha);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 10 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = dotColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      ctx.font = '800 28px "Noto Sans SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = dx >= 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isLightStage ? 'rgba(250, 248, 243, 0.94)' : 'rgba(6, 12, 22, 0.94)';
      ctx.lineWidth = 5;
      ctx.fillStyle = isLightStage ? '#142131' : '#F8FAFC';
      const tx = Math.max(76, Math.min(pt[0] + dx, 840));
      ctx.strokeText(label, tx, pt[1] + dy);
      ctx.fillText(label, tx, pt[1] + dy);
      ctx.restore();
    };

    if (pinMode === 'overview') {
      drawPin([108.9, 34.35], '西安 (北)', QINLING_PALETTE.northLoess, -18, -32);
      drawPin([107.6, 33.9], '秦岭山脉', isLightStage ? QINLING_PALETTE.ridgeJade : QINLING_PALETTE.dawnJade, 20, 26);
      drawPin([106.8, 32.9], '汉中 (南)', QINLING_PALETTE.hanRiverBlue, -18, 22);
    } else if (pinMode === 'cold') {
      drawPin([108.9, 34.35], '西安 ~0℃', '#1D4ED8', 18, -22);
      drawPin([107.0, 33.05], qe > 0.5 ? '汉中 2.8℃' : '汉中 <0℃', qe > 0.5 ? '#0F766E' : '#B91C1C', -18, 20);
      drawPin([104.1, 30.67], qe > 0.5 ? '成都 5.6℃' : '成都 冰封', qe > 0.5 ? '#0F766E' : '#B91C1C', -18, 10);
    } else if (pinMode === 'water') {
      drawPin([111.52, 32.55], '丹江口水库', QINLING_PALETTE.hanRiverBlue, 18, 18);
      drawPin([116.3, 39.9], '京津中线受水区', QINLING_PALETTE.hanRiverBlue, -18, -14);
      drawPin([107.2, 33.1], '汉江源头', QINLING_PALETTE.warmMonsoon, -18, 16);
    } else if (pinMode === 'heating') {
      drawPin([109.5, 36.2], '集中供暖区', '#FBBF24', 0, -24);
      drawPin([109.5, 31.0], '湿润非供暖区', '#7DD3FC', 0, 24);
    }
  }

  ctx.restore();
}
