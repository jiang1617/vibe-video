/**
 * 垓下—东城—乌江—江东会稽古战区真地理沙盘（d3-geo geoMercator + world-atlas 中国实体轮廓 + clipBox 防溢出）
 */
import { geoMercator, geoPath } from 'd3-geo';
import type { GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';

import {
  clamp01,
  drawMarchingArrow,
  drawProgressivePolyline,
  drawTacticalToken,
  smoothstep,
} from './motionEngine';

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
  CHINA_FEATURE ? { type: 'FeatureCollection', features: [CHINA_FEATURE] } : ALL_COUNTRIES
) as unknown as GeoPermissibleObjects;

// 长江中下游、淮河与海岸参照地理折线
const YANGTZE_LINE: [number, number][] = [
  [114.3, 30.58],
  [115.9, 29.72],
  [117.1, 30.52],
  [118.42, 31.78], // 乌江附近江段
  [118.8, 32.08],
  [119.5, 32.22],
  [121.0, 31.78],
  [121.95, 31.35],
];

const HUAI_RIVER: [number, number][] = [
  [114.6, 32.2],
  [116.4, 32.55],
  [117.4, 32.92],
  [118.6, 33.1],
  [119.8, 33.8],
];

const YELLOW_RIVER_SOUTH: [number, number][] = [
  [113.8, 34.82],
  [115.8, 34.5],
  [117.6, 34.1],
  [119.6, 34.45],
];

// 行军路线
const HAN_ENCIRCLE_N: [number, number][] = [
  [116.4, 34.8],
  [117.1, 34.4],
  [117.35, 34.1],
];

const HAN_ENCIRCLE_E: [number, number][] = [
  [119.2, 34.25],
  [118.2, 34.18],
  [117.35, 34.1],
];

const BREAKOUT_PATH: [number, number][] = [
  [117.35, 34.1],
  [115.65, 32.78],
  [117.35, 32.02],
  [119.05, 31.18],
];

const GUANYING_CHASE: [number, number][] = [
  [116.85, 33.85],
  [117.3, 32.85],
  [117.6, 32.1],
];

const CROSS_TO_JIANGDONG: [number, number][] = [
  [117.65, 31.82],
  [119.05, 31.72],
  [120.55, 31.65],
  [120.55, 29.45],
];

const PINCER_HANXIN: [number, number][] = [
  [118.25, 34.25],
  [116.9, 34.45],
  [115.1, 34.65],
];

const PINCER_YINGBU: [number, number][] = [
  [116.78, 32.58],
  [115.9, 33.6],
  [115.1, 34.5],
];

const PINCER_XIANGYU: [number, number][] = [
  [120.55, 31.32],
  [118.6, 31.95],
  [117.2, 33.05],
];

export interface JiangdongMapOpts {
  cx: number;
  cy: number;
  scale: number;
  centerLon?: number;
  centerLat?: number;
  sec: number;
  isLightStage: boolean;
  mode: 'gaixia_breakout' | 'wujiang_cross' | 'pincer_threat' | 'cover_overview';
  phaseProgress: number;
  clipBox: {
    x: number;
    y: number;
    w: number;
    h: number;
    radius?: number;
    drawFrame?: boolean;
  };
}

export function drawJiangdongWargameMap(ctx: CanvasRenderingContext2D, opts: JiangdongMapOpts): void {
  const {
    cx,
    cy,
    scale,
    centerLon = 118.2,
    centerLat = 32.3,
    sec,
    isLightStage,
    mode,
    phaseProgress,
    clipBox,
  } = opts;
  const p = clamp01(phaseProgress);
  const proj = geoMercator().center([centerLon, centerLat]).scale(scale).translate([cx, cy]);
  const geoP = geoPath(proj, ctx);

  const pt = (ll: [number, number]): [number, number] => {
    const res = proj(ll);
    return res ? [res[0], res[1]] : [cx, cy];
  };

  ctx.save();
  const r = clipBox.radius ?? 18;
  if (clipBox.drawFrame !== false) {
    ctx.save();
    ctx.fillStyle = isLightStage ? 'rgba(248, 243, 232, 0.78)' : 'rgba(13, 20, 32, 0.78)';
    ctx.strokeStyle = isLightStage ? 'rgba(154, 99, 18, 0.45)' : 'rgba(230, 195, 120, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(clipBox.x, clipBox.y, clipBox.w, clipBox.h, r);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.roundRect(clipBox.x, clipBox.y, clipBox.w, clipBox.h, r);
  ctx.clip();

  // 1. 中国真地理轮廓底衬
  ctx.save();
  ctx.beginPath();
  geoP(CHINA_GEO);
  if (isLightStage) {
    ctx.fillStyle = 'rgba(255, 250, 238, 0.56)';
    ctx.strokeStyle = 'rgba(72, 56, 34, 0.34)';
  } else {
    ctx.fillStyle = 'rgba(22, 34, 52, 0.72)';
    ctx.strokeStyle = 'rgba(230, 195, 120, 0.28)';
  }
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. 水系天堑（长江重点宽幅发光）
  drawProgressivePolyline(ctx, YELLOW_RIVER_SOUTH.map(pt), 1, {
    color: isLightStage ? 'rgba(180, 115, 42, 0.50)' : 'rgba(245, 158, 11, 0.44)',
    width: 3,
  });
  drawProgressivePolyline(ctx, HUAI_RIVER.map(pt), 1, {
    color: isLightStage ? 'rgba(3, 105, 161, 0.50)' : 'rgba(96, 165, 250, 0.44)',
    width: 3,
  });
  const riverGlow = mode === 'wujiang_cross' || mode === 'cover_overview' ? 1 : 0.45;
  drawProgressivePolyline(ctx, YANGTZE_LINE.map(pt), 1, {
    color: riverGlow > 0.6 ? 'rgba(56, 189, 248, 0.32)' : 'rgba(30, 91, 80, 0.28)',
    width: 24,
  });
  drawProgressivePolyline(ctx, YANGTZE_LINE.map(pt), 1, {
    color: isLightStage ? '#0284C7' : '#38BDF8',
    width: 6.5,
    glowColor: '#38BDF8',
    glowBlur: 12,
  });

  // 3. 战局动态箭阵
  if (mode === 'gaixia_breakout') {
    drawMarchingArrow(ctx, HAN_ENCIRCLE_N.map(pt), sec, {
      progress: smoothstep(0.02, 0.48, p),
      color: '#60A5FA',
      width: 6,
    });
    drawMarchingArrow(ctx, HAN_ENCIRCLE_E.map(pt), sec, {
      progress: smoothstep(0.02, 0.48, p),
      color: '#60A5FA',
      width: 6,
    });
    drawMarchingArrow(ctx, BREAKOUT_PATH.map(pt), sec, {
      progress: smoothstep(0.18, 0.88, p),
      color: '#EF4444',
      glowColor: 'rgba(245, 158, 11, 0.72)',
      width: 8.5,
    });
  } else if (mode === 'wujiang_cross' || mode === 'cover_overview') {
    drawMarchingArrow(ctx, GUANYING_CHASE.map(pt), sec, {
      progress: mode === 'cover_overview' ? 1 : smoothstep(0.05, 0.55, p),
      color: '#60A5FA',
      width: 6.5,
      dashed: true,
    });
    drawMarchingArrow(ctx, CROSS_TO_JIANGDONG.map(pt), sec, {
      progress: mode === 'cover_overview' ? 1 : smoothstep(0.22, 0.88, p),
      color: '#EF4444',
      glowColor: 'rgba(239, 68, 68, 0.7)',
      width: 9,
    });
  } else if (mode === 'pincer_threat') {
    drawMarchingArrow(ctx, PINCER_HANXIN.map(pt), sec, {
      progress: smoothstep(0.08, 0.72, p),
      color: '#F59E0B',
      glowColor: 'rgba(245, 158, 11, 0.6)',
      width: 8,
      dashed: true,
    });
    drawMarchingArrow(ctx, PINCER_YINGBU.map(pt), sec, {
      progress: smoothstep(0.14, 0.78, p),
      color: '#F59E0B',
      width: 7,
      dashed: true,
    });
    drawMarchingArrow(ctx, PINCER_XIANGYU.map(pt), sec, {
      progress: smoothstep(0.2, 0.86, p),
      color: '#EF4444',
      glowColor: 'rgba(239, 68, 68, 0.65)',
      width: 8.5,
    });
  }

  // 4. 城池与渡口将印棋子（拉开视觉锚点确保零碰撞）
  const gaixia = pt([117.35, 34.1]);
  const yinling = pt([115.65, 32.78]);
  const dongcheng = pt([117.35, 32.02]);
  const wujiang = pt([119.05, 31.18]);
  const guanyingEnd = pt([116.85, 33.85]);
  const wujiangCross = pt([117.65, 31.82]);
  const xiapi = pt([118.42, 34.18]);
  const shouchun = pt([116.45, 32.45]);
  const gusu = pt([120.55, 31.65]);
  const kuaiji = pt([120.55, 29.45]);
  const zhongyuan = pt([115.2, 34.48]);

  if (mode === 'gaixia_breakout') {
    drawTacticalToken(ctx, { x: gaixia[0], y: gaixia[1], label: '围', subTag: '垓下合围', faction: 'wei', radius: 28, isLight: isLightStage });
    drawTacticalToken(ctx, { x: yinling[0], y: yinling[1], label: '楚', subTag: '阴陵', faction: 'han', radius: 22, isLight: isLightStage });
    drawTacticalToken(ctx, { x: dongcheng[0], y: dongcheng[1], label: '战', subTag: '东城28骑', faction: 'han', radius: 24, isLight: isLightStage });
    drawTacticalToken(ctx, { x: wujiang[0], y: wujiang[1], label: '渡', subTag: '乌江渡口', faction: 'han', radius: 26, isLight: isLightStage });
  } else if (mode === 'wujiang_cross' || mode === 'cover_overview') {
    const jdFlip = mode === 'cover_overview' ? 1 : smoothstep(0.45, 0.85, p);
    drawTacticalToken(ctx, { x: guanyingEnd[0], y: guanyingEnd[1], label: '汉', subTag: '灌婴止步', faction: 'wei', radius: 23, isLight: isLightStage });
    drawTacticalToken(ctx, { x: wujiangCross[0], y: wujiangCross[1], label: '楚', subTag: '乌江', faction: 'han', radius: 26, isLight: isLightStage });
    drawTacticalToken(ctx, { x: gusu[0], y: gusu[1], label: '汉', subTag: '吴中姑苏', faction: 'wei', flipToHanProgress: jdFlip, radius: 25, isLight: isLightStage });
    drawTacticalToken(ctx, { x: kuaiji[0], y: kuaiji[1], label: '汉', subTag: '会稽', faction: 'wei', flipToHanProgress: clamp01(jdFlip * 1.1), radius: 24, isLight: isLightStage });
  } else if (mode === 'pincer_threat') {
    drawTacticalToken(ctx, { x: zhongyuan[0], y: zhongyuan[1], label: '汉', subTag: '中原/关中', faction: 'wei', radius: 30, isLight: isLightStage });
    drawTacticalToken(ctx, { x: xiapi[0], y: xiapi[1], label: '楚', subTag: '韩信·淮阴', faction: 'han', flipToHanProgress: smoothstep(0.2, 0.6, p), radius: 28, isLight: isLightStage });
    drawTacticalToken(ctx, { x: shouchun[0], y: shouchun[1], label: '楚', subTag: '英布·九江', faction: 'han', radius: 25, isLight: isLightStage });
    drawTacticalToken(ctx, { x: gusu[0], y: gusu[1], label: '霸', subTag: '项羽·江东', faction: 'han', radius: 30, isLight: isLightStage });
  }
  ctx.restore();
}
