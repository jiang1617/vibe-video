/**
 * 秦陇—关中—洛阳北伐古战区真地理沙盘（d3-geo geoMercator + world-atlas 中国实体轮廓 + v9 立体兵棋翻旗）
 * 严禁手写粗糙大陆轮廓；严格先画地形底板与河山脉络，再画行军箭阵与立体将印棋子，避免文字被覆盖。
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
import { ZHUGE_PALETTE } from './palette';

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

const QINLING_SPINE: [number, number][] = [
  [104.2, 34.1],
  [106.5, 34.15],
  [108.2, 33.9],
  [109.9, 33.9],
  [111.5, 33.7],
];

const WEI_RIVER: [number, number][] = [
  [104.2, 34.9],
  [105.8, 34.55],
  [107.2, 34.35],
  [108.9, 34.42],
  [110.25, 34.62],
];

const YELLOW_RIVER: [number, number][] = [
  [103.8, 36.05],
  [106.4, 38.5],
  [110.2, 37.0],
  [110.25, 34.62],
  [112.6, 34.9],
  [114.6, 35.1],
];

const HAN_RIVER: [number, number][] = [
  [106.5, 33.0],
  [107.2, 33.08],
  [109.1, 32.7],
  [111.5, 32.55],
  [112.9, 31.1],
];

// 路线 coordinates
const QISHAN_ROUTE: [number, number][] = [
  [107.02, 33.07],
  [105.8, 33.4],
  [104.95, 34.05],
  [105.72, 34.58],
];

const JIGU_DECOY: [number, number][] = [
  [107.02, 33.07],
  [107.36, 33.9],
  [107.7, 34.25],
];

const CHANGAN_ADVANCE: [number, number][] = [
  [105.72, 34.58],
  [107.14, 34.36],
  [108.94, 34.27],
  [110.25, 34.61],
];

const ZHANGHE_BLOCKED: [number, number][] = [
  [112.45, 34.62],
  [108.94, 34.27],
  [107.14, 34.36],
  [106.2, 34.82],
];

export interface GuanzhongMapOpts {
  cx: number;
  cy: number;
  scale: number;
  centerLon?: number;
  centerLat?: number;
  sec: number;
  isLightStage: boolean;
  mode: 'qishan_flip' | 'jieting_hold' | 'changan_push' | 'empire_overview';
  phaseProgress: number; // 0..1 阶段演进
  clipBox?: {
    x: number;
    y: number;
    w: number;
    h: number;
    radius?: number;
    drawFrame?: boolean;
  };
}

export function drawGuanzhongWargameMap(ctx: CanvasRenderingContext2D, opts: GuanzhongMapOpts): void {
  const {
    cx,
    cy,
    scale,
    centerLon = 107.9,
    centerLat = 34.3,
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
  if (clipBox) {
    const r = clipBox.radius ?? 16;
    if (clipBox.drawFrame !== false) {
      ctx.save();
      ctx.fillStyle = isLightStage ? 'rgba(248, 243, 232, 0.72)' : 'rgba(13, 20, 32, 0.76)';
      ctx.strokeStyle = isLightStage ? 'rgba(154, 99, 18, 0.42)' : 'rgba(230, 195, 120, 0.35)';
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
  }

  // 1. 中国疆域浅底纹理轮廓（克制衬底）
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

  // 2. 河流与秦岭山脊地理特征
  drawProgressivePolyline(ctx, YELLOW_RIVER.map(pt), 1, {
    color: isLightStage ? 'rgba(180, 115, 42, 0.55)' : 'rgba(245, 158, 11, 0.48)',
    width: 3.5,
  });
  drawProgressivePolyline(ctx, WEI_RIVER.map(pt), 1, {
    color: isLightStage ? 'rgba(3, 105, 161, 0.65)' : 'rgba(56, 189, 248, 0.55)',
    width: 3.2,
  });
  drawProgressivePolyline(ctx, HAN_RIVER.map(pt), 1, {
    color: isLightStage ? 'rgba(3, 105, 161, 0.65)' : 'rgba(56, 189, 248, 0.55)',
    width: 3.2,
  });

  // 秦岭天险带（长安拿下后变成赤金护盾！）
  const shieldGlow = mode === 'changan_push' || mode === 'empire_overview' ? smoothstep(0.4, 0.9, p) : 0;
  drawProgressivePolyline(ctx, QINLING_SPINE.map(pt), 1, {
    color: shieldGlow > 0.3 ? 'rgba(230, 195, 120, 0.45)' : 'rgba(30, 91, 80, 0.38)',
    width: 24,
  });
  drawProgressivePolyline(ctx, QINLING_SPINE.map(pt), 1, {
    color: shieldGlow > 0.3 ? '#F5D78E' : '#2D7D6E',
    width: 6,
    glowColor: shieldGlow > 0.3 ? '#F5D78E' : undefined,
    glowBlur: 12,
  });

  // 3. 战局行军箭头演戏
  if (mode === 'qishan_flip') {
    // 赵云箕谷疑兵虚线 + 诸葛亮祁山主攻赤金箭阵
    drawMarchingArrow(ctx, JIGU_DECOY.map(pt), sec, {
      progress: smoothstep(0.05, 0.55, p),
      color: '#38BDF8',
      width: 5.5,
      dashed: true,
    });
    drawMarchingArrow(ctx, QISHAN_ROUTE.map(pt), sec, {
      progress: smoothstep(0.15, 0.72, p),
      color: '#F59E0B',
      glowColor: 'rgba(245, 158, 11, 0.65)',
      width: 8,
    });
  } else if (mode === 'jieting_hold') {
    // 张郃西援蓝色铁骑撞向街亭止步
    drawMarchingArrow(ctx, ZHANGHE_BLOCKED.map(pt), sec, {
      progress: smoothstep(0.05, 0.65, p),
      color: '#60A5FA',
      glowColor: 'rgba(96, 165, 250, 0.48)',
      width: 8.5,
    });
  } else if (mode === 'changan_push' || mode === 'empire_overview') {
    drawMarchingArrow(ctx, CHANGAN_ADVANCE.map(pt), sec, {
      progress: mode === 'empire_overview' ? 1 : smoothstep(0.05, 0.75, p),
      color: '#EF4444',
      glowColor: 'rgba(239, 68, 68, 0.65)',
      width: 9,
    });
  }

  // 4. 立体木质/青铜兵棋城池将印（坐标预先按视觉分散错开，绝不撞字！）
  const hanzhong = pt([107.02, 33.07]);
  const tianshui = pt([105.45, 34.45]);
  const nanan = pt([104.25, 35.15]);
  const anding = pt([106.95, 35.65]);
  const jieting = pt([105.75, 34.95]);
  const changan = pt([108.82, 34.24]);
  const tongguan = pt([110.58, 34.72]);
  const luoyang = pt([112.55, 34.62]);

  drawTacticalToken(ctx, {
    x: hanzhong[0],
    y: hanzhong[1] + 22,
    label: '汉',
    subTag: '汉中大营',
    faction: 'han',
    radius: 26,
    isLight: isLightStage,
  });

  if (mode === 'qishan_flip') {
    const flipP = smoothstep(0.48, 0.85, p);
    drawTacticalToken(ctx, {
      x: nanan[0],
      y: nanan[1],
      label: '魏',
      subTag: '南安',
      faction: 'wei',
      flipToHanProgress: flipP,
      radius: 24,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: tianshui[0],
      y: tianshui[1],
      label: '魏',
      subTag: '天水',
      faction: 'wei',
      flipToHanProgress: clamp01(flipP * 1.1),
      radius: 26,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: anding[0],
      y: anding[1],
      label: '魏',
      subTag: '安定',
      faction: 'wei',
      flipToHanProgress: clamp01(flipP * 0.92),
      radius: 24,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: changan[0],
      y: changan[1],
      label: '魏',
      subTag: '长安震动',
      faction: 'wei',
      radius: 28,
      isLight: isLightStage,
    });
  } else if (mode === 'jieting_hold') {
    drawTacticalToken(ctx, {
      x: jieting[0],
      y: jieting[1],
      label: '汉',
      subTag: '街亭铁锁',
      faction: 'han',
      radius: 34,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: changan[0],
      y: changan[1],
      label: '魏',
      subTag: '长安',
      faction: 'wei',
      radius: 26,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: luoyang[0],
      y: luoyang[1],
      label: '魏',
      subTag: '张郃援军',
      faction: 'wei',
      radius: 24,
      isLight: isLightStage,
    });
  } else {
    const changanFlip = mode === 'empire_overview' ? 1 : smoothstep(0.28, 0.62, p);
    const tongguanFlip = mode === 'empire_overview' ? 1 : smoothstep(0.55, 0.88, p);
    drawTacticalToken(ctx, {
      x: tianshui[0],
      y: tianshui[1],
      label: '汉',
      subTag: '陇右',
      faction: 'han',
      radius: 24,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: changan[0],
      y: changan[1],
      label: '魏',
      subTag: '长安',
      faction: 'wei',
      flipToHanProgress: changanFlip,
      radius: 32,
      isLight: isLightStage,
    });
    drawTacticalToken(ctx, {
      x: tongguan[0],
      y: tongguan[1],
      label: '魏',
      subTag: '潼关',
      faction: 'wei',
      flipToHanProgress: tongguanFlip,
      radius: 26,
      isLight: isLightStage,
    });
    if (luoyang[0] < 960) {
      drawTacticalToken(ctx, {
        x: luoyang[0],
        y: luoyang[1] + 18,
        label: '魏',
        subTag: '洛阳危殆',
        faction: 'wei',
        radius: 24,
        isLight: isLightStage,
      });
    }
  }
  ctx.restore();
}

export { ZHUGE_PALETTE };
