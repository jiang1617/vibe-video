/**
 * 真 3D 全球冰川融化与 66 米海侵地球渲染器（d3-geo + world-atlas/countries-110m.json）
 * 严格 clip 至真实全球陆地多边形，确保海洋与高地岛屿轮廓清晰可辨。
 */
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeoPermissibleObjects } from 'd3-geo';
import worldAtlas from 'world-atlas/countries-110m.json';

import { clamp01, noise2D } from './motionEngine';
import { GLACIER_PALETTE } from './palette';

type CountriesTopo = Parameters<typeof feature>[0];
type CountriesObj = Parameters<typeof feature>[1];

const COUNTRIES_GEO = feature(
  worldAtlas as unknown as CountriesTopo,
  (worldAtlas as unknown as { objects: { countries: CountriesObj } }).objects.countries,
) as unknown as GeoPermissibleObjects;

const GRATICULE = geoGraticule10();

function makePoly(coords: [number, number][]): GeoPermissibleObjects {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  } as GeoPermissibleObjects;
}

/** 66m 淹没带近似流域区域（严格 clip 至真实陆地内部） */
const FLOOD_ZONES: GeoPermissibleObjects[] = [
  // 中国华北平原 + 长三角江淮低地
  makePoly([
    [114.6, 40.4],
    [120.0, 41.2],
    [123.5, 41.0],
    [122.8, 30.0],
    [120.2, 28.8],
    [115.6, 30.8],
    [114.2, 35.0],
    [114.6, 40.4],
  ]),
  // 珠三角 + 雷州及红河三角洲
  makePoly([
    [104.8, 21.8],
    [115.2, 23.6],
    [116.2, 21.6],
    [105.6, 18.8],
    [104.8, 21.8],
  ]),
  // 湄公河三角洲
  makePoly([
    [103.5, 12.8],
    [108.5, 11.8],
    [107.2, 8.2],
    [103.5, 9.6],
    [103.5, 12.8],
  ]),
  // 孟加拉与恒河三角洲（几乎全淹）
  makePoly([
    [85.2, 26.2],
    [92.5, 25.6],
    [93.0, 20.5],
    [85.8, 19.6],
    [85.2, 26.2],
  ]),
  // 欧洲北海低地：荷兰、丹麦、北德与英国东南部、塞纳河谷
  makePoly([
    [-2.5, 53.5],
    [12.0, 58.0],
    [19.5, 55.2],
    [14.2, 51.4],
    [5.2, 48.2],
    [-2.0, 49.0],
    [-2.5, 53.5],
  ]),
  // 意大利波河平原与威尼斯
  makePoly([
    [8.6, 45.8],
    [14.0, 45.8],
    [13.4, 43.4],
    [9.8, 44.2],
    [8.6, 45.8],
  ]),
  // 黑海—里海牵手淹没走廊（西伯利亚低地南缘及里海沿岸）
  makePoly([
    [29.5, 47.4],
    [56.5, 48.8],
    [60.2, 39.2],
    [47.0, 36.8],
    [35.2, 43.2],
    [29.5, 47.4],
  ]),
  // 北美佛罗里达、密西西比三角洲与美东大西洋岸
  makePoly([
    [-97.8, 29.2],
    [-89.5, 34.5],
    [-73.2, 41.6],
    [-79.6, 24.4],
    [-97.8, 26.0],
    [-97.8, 29.2],
  ]),
  // 南美亚马孙河口倒灌内海湾
  makePoly([
    [-64.5, 1.2],
    [-47.5, 2.2],
    [-46.2, -5.8],
    [-63.5, -5.8],
    [-64.5, 1.2],
  ]),
];

/** 山东泰山与胶东高地孤岛保留区（66m 水位时留作海上孤岛） */
const SHANDONG_ISLAND_POLY = makePoly([
  [116.7, 36.7],
  [118.4, 37.3],
  [121.6, 37.6],
  [121.8, 36.4],
  [118.6, 35.4],
  [116.8, 35.9],
  [116.7, 36.7],
]);

type FeatureColl = { type: 'FeatureCollection'; features: Array<{ id?: string }> };

/** 格陵兰冰盖实体多边形（ISO 304，严格贴合真实海岸线且缠绕方向百分百正确） */
const GREENLAND_ICE_POLY: GeoPermissibleObjects = {
  type: 'FeatureCollection',
  features: (COUNTRIES_GEO as unknown as FeatureColl).features.filter((f) => f.id === '304'),
} as unknown as GeoPermissibleObjects;

/** 南极洲冰盖实体多边形（ISO 010，严格贴合真实海岸线且绝不反向涂白其他大陆） */
const ANTARCTIC_ICE_POLY: GeoPermissibleObjects = {
  type: 'FeatureCollection',
  features: (COUNTRIES_GEO as unknown as FeatureColl).features.filter((f) => f.id === '010'),
} as unknown as GeoPermissibleObjects;

/** 西南极深海裂谷群岛区（BedMachine 揭示去冰后低于海平面沉没带） */
const WEST_ANTARCTICA_SEA_BASIN = makePoly([
  [-148, -74],
  [-108, -72],
  [-68, -72],
  [-62, -82],
  [-115, -83],
  [-152, -79],
  [-148, -74],
]);

/** 东南极古老高原岩石区 */
const EAST_ANTARCTICA_HIGHLAND = makePoly([
  [-15, -70],
  [45, -67],
  [110, -66],
  [162, -71],
  [168, -83],
  [85, -85],
  [10, -83],
  [-15, -70],
]);

/** AMOC 大西洋暖流轨道 */
const AMOC_PATH_COORDS: [number, number][] = [
  [-74, 26],
  [-56, 36],
  [-36, 46],
  [-16, 54],
  [-2, 61],
  [6, 67],
];

export interface EarthGlacierOpts {
  cx: number;
  cy: number;
  radius: number;
  centerLon: number;
  centerLat: number;
  roll?: number;
  sec: number;
  /** 0 = 极地全副冰盖；1 = 全球冰川一夜融尽 */
  iceMelt: number;
  /** 0 = 正常海岸；1 = 66m 深海全面漫入低地平原 */
  floodLevel: number;
  /** 0..1 北大西洋 AMOC 暖流显影强度 */
  amocAlpha?: number;
  /** 0 = 红色暖流奔向欧洲；1 = 被格陵兰冷水堵截卡死且西欧冻寒 */
  amocStall?: number;
  /** 0..1 欧亚黑海里海牵手高光 */
  caspianLink?: number;
  /** 0..1 无冰南极（东高原 + 西裂谷群岛 + 地震火山脉冲） */
  bedrockReveal?: number;
  /** 0..1 两极冰水向赤道迁移与自转轴提示 */
  equatorShift?: number;
  /** 0..1 标注坐标引脚透明度（Title Card 置 0） */
  pinAlpha?: number;
  /** 控制只展示当前幕对应语义引脚，避免背面/跨幕穿帮 */
  pinMode?: 'ice' | 'flood' | 'amoc' | 'antarctica' | 'none';
}

const AMOC_INTERP_0 = geoInterpolate(AMOC_PATH_COORDS[0], AMOC_PATH_COORDS[2]);
const AMOC_INTERP_1 = geoInterpolate(AMOC_PATH_COORDS[2], AMOC_PATH_COORDS[5]);

export function drawEarthGlacier(ctx: CanvasRenderingContext2D, opts: EarthGlacierOpts): void {
  const {
    cx,
    cy,
    radius,
    centerLon,
    centerLat,
    roll = 0,
    sec,
    iceMelt,
    floodLevel,
    amocAlpha = 0,
    amocStall = 0,
    caspianLink = 0,
    bedrockReveal = 0,
    equatorShift = 0,
    pinAlpha = 1,
    pinMode = 'flood',
  } = opts;

  const baseAlpha = ctx.globalAlpha;
  const proj = geoOrthographic()
    .translate([cx, cy])
    .scale(radius)
    .clipAngle(90)
    .rotate([-centerLon, -centerLat, roll]);
  const path = geoPath(proj, ctx);

  // 1. 极光大气外晕
  ctx.save();
  const atmo = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.18);
  atmo.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  atmo.addColorStop(0.55, 'rgba(14, 165, 233, 0.08)');
  atmo.addColorStop(1, 'rgba(5, 10, 18, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // 2. 地球球体海洋基底
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const oceanGrad = ctx.createRadialGradient(
    cx - radius * 0.28,
    cy - radius * 0.3,
    radius * 0.14,
    cx,
    cy,
    radius * 1.05,
  );
  oceanGrad.addColorStop(0, '#0F3758');
  oceanGrad.addColorStop(0.65, GLACIER_PALETTE.oceanDeep);
  oceanGrad.addColorStop(1, '#030811');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // 经纬线
  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 3. 真实大陆底层
  ctx.beginPath();
  path(COUNTRIES_GEO);
  ctx.fillStyle = GLACIER_PALETTE.landBase;
  ctx.fill();
  ctx.strokeStyle = GLACIER_PALETTE.landBorder;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // 4. 在真实陆地内剪裁 66m 淹没、冰盖剥离、无冰南极真貌
  ctx.save();
  ctx.beginPath();
  path(COUNTRIES_GEO);
  ctx.clip();

  // 4a. 无冰南极露底（东南极高原棕色 + 西南极海底蓝群岛）
  if (bedrockReveal > 0.02 || iceMelt > 0.35) {
    const br = Math.max(clamp01(bedrockReveal), clamp01((iceMelt - 0.35) / 0.65));
    ctx.globalAlpha = baseAlpha * br;
    ctx.beginPath();
    path(EAST_ANTARCTICA_HIGHLAND);
    ctx.fillStyle = '#6B5648';
    ctx.fill();

    ctx.beginPath();
    path(WEST_ANTARCTICA_SEA_BASIN);
    ctx.fillStyle = '#0D456D';
    ctx.fill();
    ctx.globalAlpha = baseAlpha;
  }

  // 4b. 66m 淹没平原低地层
  const fl = clamp01(floodLevel);
  if (fl > 0.02) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * fl;
    for (const z of FLOOD_ZONES) {
      ctx.beginPath();
      path(z);
      ctx.shadowColor = GLACIER_PALETTE.submergeBlue;
      ctx.shadowBlur = 14;
      ctx.fillStyle = GLACIER_PALETTE.submergeFlood;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // 保留山东泰山海上孤岛
    ctx.beginPath();
    path(SHANDONG_ISLAND_POLY);
    ctx.fillStyle = GLACIER_PALETTE.goldWarn;
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 4c. 极地冰盖（随 iceMelt 0 -> 1 褪去）
  const iceKeep = 1 - clamp01(iceMelt);
  if (iceKeep > 0.02) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * iceKeep;
    ctx.shadowColor = '#BAE6FD';
    ctx.shadowBlur = 16;
    ctx.fillStyle = GLACIER_PALETTE.icePure;
    ctx.beginPath();
    path(ANTARCTIC_ICE_POLY);
    ctx.fill();

    ctx.beginPath();
    path(GREENLAND_ICE_POLY);
    ctx.fill();
    ctx.restore();
  }

  // 4d. 欧洲寒潮冷斑（当 AMOC 停摆时覆盖西欧与北欧）
  if (amocStall > 0.25 && amocAlpha > 0.1) {
    const euCold = clamp01((amocStall - 0.25) / 0.65) * clamp01(amocAlpha);
    const euPt = proj([6, 53]);
    if (euPt) {
      const cg = ctx.createRadialGradient(euPt[0], euPt[1], 10, euPt[0], euPt[1], radius * 0.34);
      cg.addColorStop(0, `rgba(34, 211, 238, ${0.58 * euCold})`);
      cg.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
  }
  ctx.restore(); // 结束真实陆地 clip

  // 5. 黑海—里海内陆连通水脉高亮
  if (caspianLink > 0.04) {
    const cl = clamp01(caspianLink);
    ctx.save();
    ctx.globalAlpha = baseAlpha * cl;
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: [
          [32.0, 44.8],
          [40.0, 46.2],
          [48.5, 45.2],
          [51.5, 41.5],
        ],
      },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 6. 大西洋经向翻转环流（AMOC 地球暖气输送带）
  if (amocAlpha > 0.02) {
    const aa = clamp01(amocAlpha);
    const st = clamp01(amocStall);
    ctx.save();
    ctx.globalAlpha = baseAlpha * aa;

    // 暖流线
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: AMOC_PATH_COORDS },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = st > 0.55 ? 'rgba(100, 116, 139, 0.45)' : 'rgba(249, 115, 22, 0.65)';
    ctx.lineWidth = 8;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = st > 0.55 ? 0 : -sec * 44;
    ctx.stroke();
    ctx.setLineDash([]);

    // 暖流/堵截冷淡水粒子
    for (let i = 0; i < 40; i += 1) {
      const t = ((i / 40) + sec * (st > 0.55 ? 0.03 : 0.22)) % 1;
      const ll = t < 0.5 ? AMOC_INTERP_0(t * 2) : AMOC_INTERP_1((t - 0.5) * 2);
      const pt = proj([ll[0], ll[1] + (noise2D('amoc', i * 0.4, sec * 0.2) - 0.5) * 2]);
      if (!pt) continue;
      ctx.fillStyle = t > 0.6 && st > 0.45 ? GLACIER_PALETTE.amocCold : GLACIER_PALETTE.amocWarm;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 格陵兰冷水阻断脉冲圈
    if (st > 0.2) {
      const glPt = proj([-38, 60]);
      if (glPt) {
        const pulse = 1 + 0.25 * Math.sin(sec * 4.5);
        ctx.beginPath();
        ctx.arc(glPt[0], glPt[1], 38 * st * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${0.38 * st})`;
        ctx.fill();
        ctx.strokeStyle = '#A5F3FC';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 7. 无冰南极火山地震脉冲环（Act 4 冰后回弹唤醒震带）
  if (bedrockReveal > 0.35) {
    const pulsePhase = (sec * 0.85) % 1;
    const spots: [number, number][] = [
      [-115, -78],
      [68, -75],
      [-70, -73],
    ];
    ctx.save();
    for (let i = 0; i < spots.length; i += 1) {
      const pt = proj(spots[i]);
      if (!pt) continue;
      const ph = (pulsePhase + i * 0.33) % 1;
      ctx.globalAlpha = baseAlpha * (1 - ph) * clamp01((bedrockReveal - 0.35) / 0.4);
      ctx.strokeStyle = GLACIER_PALETTE.dangerRed;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 8 + ph * 34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 8. 两极流水迁往赤道指示圈（Act 4 自转微变慢）
  if (equatorShift > 0.04) {
    const eq = clamp01(equatorShift);
    ctx.save();
    ctx.globalAlpha = baseAlpha * eq;
    const eqCoords: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 10) {
      eqCoords.push([lon, 0]);
    }
    ctx.beginPath();
    path({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: eqCoords },
    } as GeoPermissibleObjects);
    ctx.strokeStyle = GLACIER_PALETTE.goldWarn;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -sec * 26;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 9. 安全区域正面坐标脉冲标注（用 geoDistance 过滤球边缘背侧点，杜绝裁字与穿帮）
  if (pinAlpha > 0.02 && pinMode !== 'none') {
    const drawPin = (lonlat: [number, number], label: string, color: string, dy = -2) => {
      if (geoDistance([centerLon, centerLat], lonlat) > 0.92) return;
      const pt = proj(lonlat);
      if (!pt || pt[0] < 72 || pt[0] > 880) return;
      const pulse = 1 + 0.3 * Math.sin(sec * 4.2);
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
      ctx.fillStyle = GLACIER_PALETTE.textPrimary;
      ctx.strokeStyle = 'rgba(5, 10, 18, 0.94)';
      ctx.lineWidth = 5;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const tx = Math.min(pt[0] + 18, 740);
      ctx.strokeText(label, tx, pt[1] + dy);
      ctx.fillText(label, tx, pt[1] + dy);
      ctx.restore();
    };

    if (pinMode === 'ice') {
      drawPin([0, -78], '南极冰盖 91%', GLACIER_PALETTE.icePure);
      drawPin([-42, 72], '格陵兰 8%', GLACIER_PALETTE.goldWarn);
    } else if (pinMode === 'flood' && fl > 0.2) {
      drawPin([119.5, 36.8], '山东孤岛', GLACIER_PALETTE.goldWarn, -12);
      drawPin([121.4, 29.8], '长三角淹没', GLACIER_PALETTE.coastLineAlert, 10);
      drawPin([90.4, 23.8], '孟加拉', GLACIER_PALETTE.coastLineAlert);
      drawPin([4.9, 52.3], '西欧低地', GLACIER_PALETTE.coastLineAlert);
      drawPin([-81.5, 27.5], '佛罗里达', GLACIER_PALETTE.coastLineAlert);
    } else if (pinMode === 'amoc' && amocAlpha > 0.2) {
      drawPin([-40, 62], '格陵兰淡水', GLACIER_PALETTE.amocCold);
      drawPin([4.9, 52.3], '西欧寒潮', GLACIER_PALETTE.iceCyan);
    } else if (pinMode === 'antarctica' && bedrockReveal > 0.35) {
      drawPin([75, -76], '东南极高原', GLACIER_PALETTE.goldWarn);
      drawPin([-102, -77], '西南极群岛', GLACIER_PALETTE.iceCyan);
    }
  }

  // 10. 球体立体阴翳塑造
  const rimGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.55,
    cx,
    cy,
    radius,
  );
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rimGrad.addColorStop(0.84, 'rgba(3, 8, 17, 0.20)');
  rimGrad.addColorStop(1, 'rgba(2, 5, 10, 0.68)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore(); // 结束地球半径 clip

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
