/**
 * 楚汉争霸全战区与秦岭关中实测 DEM 精工兵棋沙盘引擎
 * - 底层采用 AWS/Mapzen Terrarium 真实高程山脉浮雕（浅古舆青绿版 / 深夜战青铜版）
 * - 水系使用 Catmull-Rom 平滑河道，城池使用汉式城郭+摇曳战旗，行军使用渐宽立体丝带箭阵
 */
import { LB_DEM_REGIONS, projectLonLatToDemPx } from './demRegions';
import {
  clamp01,
  drawBattleClashMarker,
  drawCitadelMarker,
  drawIllustratedMapFrame,
  drawRibbonArmyArrow,
  drawSmoothRiverChannel,
  drawTerritoryBlob,
  lerp,
  smoothstep,
} from './motionEngine';

export interface ChuhanDemImages {
  demChuhanParchment: HTMLImageElement | null;
  demChuhanNight: HTMLImageElement | null;
  demGuanzhongParchment: HTMLImageElement | null;
  demGuanzhongNight: HTMLImageElement | null;
}

export type ChuhanMapMode =
  | 'hanzhong_trap'
  | 'chencang_breakout'
  | 'pengcheng_rout'
  | 'northern_arc_erased'
  | 'honggou_permanent'
  | 'cover_overview';

// 精确采样的楚汉水系坐标（经纬度延伸贯通战区边沿，绝无半截断线）
const ANCIENT_YELLOW_RIVER: [number, number][] = [
  [110.25, 39.2],
  [110.35, 37.4],
  [110.28, 35.6],
  [110.32, 34.62], // 潼关折弯
  [111.2, 34.78],
  [112.45, 34.82],
  [113.55, 34.92], // 荥阳北
  [114.62, 35.12],
  [115.48, 35.65],
  [116.45, 36.25],
  [117.42, 36.98],
  [118.22, 37.65],
  [119.25, 38.25],
];

const WEI_RIVER: [number, number][] = [
  [105.6, 34.65],
  [107.18, 34.36], // 陈仓/宝鸡
  [108.15, 34.28],
  [108.94, 34.34], // 咸阳/长安
  [109.75, 34.48],
  [110.3, 34.62],
];

const HAN_RIVER: [number, number][] = [
  [105.7, 33.15],
  [107.03, 33.07], // 汉中
  [108.35, 32.85],
  [109.02, 32.68],
  [110.82, 32.55],
  [112.14, 32.02], // 襄阳段
  [113.85, 30.85],
];

const HUAI_RIVER: [number, number][] = [
  [113.1, 32.42],
  [114.5, 32.42],
  [116.1, 32.52],
  [116.78, 32.62], // 寿春
  [117.85, 32.98],
  [118.95, 33.55],
  [120.3, 34.25],
];

const HONGGOU_CANAL: [number, number][] = [
  [113.55, 34.9], // 荥阳口
  [113.92, 34.52],
  [114.48, 34.08],
  [115.2, 33.58],
  [116.15, 33.05],
  [116.78, 32.62],
];

const YANGTZE_EAST: [number, number][] = [
  [105.6, 29.35],
  [109.2, 30.65],
  [112.5, 30.45],
  [114.3, 30.58],
  [115.9, 29.75],
  [117.1, 30.55],
  [118.4, 31.76],
  [119.4, 32.2],
  [121.0, 31.78],
  [122.15, 31.32],
];

export interface ChuhanMapOpts {
  box: { x: number; y: number; w: number; h: number };
  sec: number;
  isLightStage: boolean;
  mode: ChuhanMapMode;
  phaseProgress: number;
  zoom?: number;
  titleBadge?: string;
}

export function drawChuhanDemMap(
  ctx: CanvasRenderingContext2D,
  demImgs: ChuhanDemImages,
  opts: ChuhanMapOpts,
): void {
  const { box, sec, isLightStage, mode, phaseProgress, zoom = 1.02, titleBadge } = opts;
  const p = clamp01(phaseProgress);

  const isCloseGuanzhong = mode === 'hanzhong_trap' || mode === 'chencang_breakout';
  const regionKey: 'guanzhong_central' | 'chuhan_theatre' = isCloseGuanzhong
    ? 'guanzhong_central'
    : 'chuhan_theatre';
  const region = LB_DEM_REGIONS[regionKey];
  const demImg = isCloseGuanzhong
    ? isLightStage
      ? demImgs.demGuanzhongParchment
      : demImgs.demGuanzhongNight
    : isLightStage
      ? demImgs.demChuhanParchment
      : demImgs.demChuhanNight;

  // 计算 cover 拟合绘制矩形，确保 DEM 山体浮雕全铺满画框且无变形，并同步精确投影坐标
  const boxAspect = box.w / box.h;
  const imgAspect = region.width / region.height;
  let drawW = box.w * zoom;
  let drawH = drawW / imgAspect;
  if (imgAspect > boxAspect) {
    drawH = box.h * zoom;
    drawW = drawH * imgAspect;
  }
  const drawBox = {
    x: box.x + (box.w - drawW) * 0.5,
    y: box.y + (box.h - drawH) * 0.5,
    w: drawW,
    h: drawH,
  };

  const pt = (lon: number, lat: number): [number, number] =>
    projectLonLatToDemPx(region, lon, lat, drawBox);

  ctx.save();
  // 外层木石托盘投影
  ctx.save();
  ctx.shadowColor = isLightStage ? 'rgba(32, 22, 10, 0.24)' : 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = isLightStage ? '#E7DEC8' : '#0B121D';
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 20);
  ctx.fill();
  ctx.restore();

  // 裁切进入古舆沙盘视口
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 20);
  ctx.clip();

  if (demImg && demImg.complete && demImg.naturalWidth > 0) {
    ctx.drawImage(demImg, drawBox.x, drawBox.y, drawBox.w, drawBox.h);
  } else {
    ctx.fillStyle = isLightStage ? '#EAE4D3' : '#111C2D';
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }

  // 根据阶段铺陈有机疆域半透明涂装
  if (mode === 'hanzhong_trap') {
    const hanzhongPoly: [number, number][] = [
      pt(106.3, 33.75),
      pt(109.1, 33.4),
      pt(109.2, 32.1),
      pt(106.4, 32.2),
    ];
    const sanqinPoly: [number, number][] = [
      pt(106.8, 35.5),
      pt(110.4, 35.6),
      pt(110.2, 33.9),
      pt(106.9, 34.05),
    ];
    drawTerritoryBlob(ctx, hanzhongPoly, {
      fillColor: 'rgba(220, 38, 38, 0.26)',
      borderColor: '#EF4444',
      regionLabel: '汉中孤地',
      labelSize: 30,
    });
    drawTerritoryBlob(ctx, sanqinPoly, {
      fillColor: 'rgba(71, 85, 105, 0.34)',
      borderColor: '#94A3B8',
      regionLabel: '三秦封锁',
      labelSize: 32,
    });
  } else if (mode === 'chencang_breakout') {
    const takeP = smoothstep(0.32, 0.9, p);
    const guanzhongPoly: [number, number][] = [
      pt(106.8, 35.4),
      pt(110.5, 35.6),
      pt(110.3, 33.85),
      pt(106.9, 34.0),
    ];
    drawTerritoryBlob(ctx, guanzhongPoly, {
      fillColor: takeP > 0.5 ? 'rgba(220, 38, 38, 0.24)' : 'rgba(71, 85, 105, 0.24)',
      borderColor: takeP > 0.5 ? '#DC2626' : '#64748B',
      regionLabel: '八百里秦川',
      labelColor: takeP > 0.5 ? '#991B1B' : '#334155',
      labelSize: 32,
    });
  } else if (mode === 'honggou_permanent' || mode === 'cover_overview') {
    const hanWestPoly: [number, number][] = [
      pt(105.6, 35.8),
      pt(113.5, 35.4),
      pt(113.9, 33.4),
      pt(111.5, 31.4),
      pt(105.7, 31.2),
    ];
    const chuEastPoly: [number, number][] = [
      pt(114.4, 34.9),
      pt(120.2, 34.6),
      pt(121.0, 31.1),
      pt(115.6, 30.8),
    ];
    const qiNorthPoly: [number, number][] = [
      pt(115.6, 37.8),
      pt(121.4, 37.6),
      pt(119.5, 35.3),
      pt(115.2, 35.4),
    ];
    drawTerritoryBlob(ctx, hanWestPoly, {
      fillColor: isLightStage ? 'rgba(220, 38, 38, 0.16)' : 'rgba(220, 38, 38, 0.24)',
      borderColor: '#EF4444',
      regionLabel: '西汉领地',
      labelColor: isLightStage ? '#991B1B' : '#FCA5A5',
      labelSize: 30,
    });
    drawTerritoryBlob(ctx, chuEastPoly, {
      fillColor: isLightStage ? 'rgba(217, 119, 6, 0.18)' : 'rgba(245, 158, 11, 0.22)',
      borderColor: '#F59E0B',
      regionLabel: '西楚王国',
      labelColor: isLightStage ? '#92400E' : '#FDE68A',
      labelSize: 30,
    });
    drawTerritoryBlob(ctx, qiNorthPoly, {
      fillColor: isLightStage ? 'rgba(5, 150, 105, 0.14)' : 'rgba(16, 185, 129, 0.18)',
      borderColor: '#10B981',
      regionLabel: '田齐',
      labelColor: isLightStage ? '#065F46' : '#6EE7B7',
      labelSize: 28,
    });
  }

  // Catmull-Rom 实测山川水系
  drawSmoothRiverChannel(ctx, ANCIENT_YELLOW_RIVER.map(([lo, la]) => pt(lo, la)), sec, {
    isLight: isLightStage,
    color: isLightStage ? '#B45309' : '#D97706',
    glowColor: isLightStage ? 'rgba(217, 119, 6, 0.20)' : 'rgba(245, 158, 11, 0.26)',
    highlightColor: isLightStage ? 'rgba(254, 243, 199, 0.85)' : 'rgba(253, 230, 138, 0.72)',
    width: isCloseGuanzhong ? 7.5 : 6,
    riverLabel: '黄河',
    labelIdx: isCloseGuanzhong ? 16 : 36,
    labelOffset: [0, -18],
  });

  drawSmoothRiverChannel(ctx, WEI_RIVER.map(([lo, la]) => pt(lo, la)), sec, {
    isLight: isLightStage,
    width: isCloseGuanzhong ? 6 : 4,
    riverLabel: isCloseGuanzhong ? '渭水' : undefined,
    labelOffset: [0, -16],
  });

  drawSmoothRiverChannel(ctx, HAN_RIVER.map(([lo, la]) => pt(lo, la)), sec, {
    isLight: isLightStage,
    width: isCloseGuanzhong ? 5.5 : 4,
    riverLabel: isCloseGuanzhong ? '汉水' : undefined,
    labelOffset: [0, 18],
  });

  if (!isCloseGuanzhong) {
    drawSmoothRiverChannel(ctx, HUAI_RIVER.map(([lo, la]) => pt(lo, la)), sec, {
      isLight: isLightStage,
      width: 5,
      riverLabel: '淮水',
      labelIdx: 24,
      labelOffset: [0, 18],
    });
    drawSmoothRiverChannel(ctx, YANGTZE_EAST.map(([lo, la]) => pt(lo, la)), sec, {
      isLight: isLightStage,
      width: 6.5,
      riverLabel: '长江',
      labelIdx: 26,
      labelOffset: [0, 18],
    });
  }

  // 山脉古注记（封面紧凑模式略去防窄框拥挤；正片大盘远离城郭红牌空隙摆放）
  if (mode !== 'cover_overview') {
    ctx.save();
    ctx.font = '800 22px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isLightStage ? 'rgba(246, 242, 232, 0.92)' : 'rgba(9, 15, 26, 0.90)';
    ctx.lineWidth = 4.5;
    ctx.fillStyle = isLightStage ? '#7C4D1E' : '#E6C378';
    const [qlX, qlY] = isCloseGuanzhong ? pt(108.6, 33.52) : pt(108.55, 32.85);
    ctx.strokeText('▲ 秦岭天险 ▲', qlX, qlY);
    ctx.fillText('▲ 秦岭天险 ▲', qlX, qlY);
    if (!isCloseGuanzhong) {
      const [thX, thY] = pt(111.55, 37.38);
      ctx.strokeText('▲ 太行山脊', thX, thY);
      ctx.fillText('▲ 太行山脊', thX, thY);
    }
    ctx.restore();
  }

  // 按战局 mode 精细绘制兵锋、激战徽章与微缩汉城战旗
  if (mode === 'hanzhong_trap') {
    const [hzX, hzY] = pt(107.05, 33.05);
    const [zdX, zdY] = pt(107.68, 33.76);
    const [ccX, ccY] = pt(107.18, 34.36);
    const [fqX, fqY] = pt(108.48, 34.3);
    const [xyX, xyY] = pt(109.18, 34.48);
    const [hgX, hgY] = pt(110.9, 34.62);

    // 封锁推压暗箭
    drawRibbonArmyArrow(ctx, [pt(108.55, 34.25), pt(108.15, 33.75)], sec, {
      progress: smoothstep(0.2, 0.75, p),
      color: '#64748B',
      borderColor: '#CBD5E1',
      width: 12,
      style: 'flank_raid',
    });

    drawCitadelMarker(ctx, {
      x: zdX,
      y: zdY,
      name: '褒斜栈道',
      faction: 'han',
      kind: 'plank_road',
      burned: smoothstep(0.1, 0.65, p),
      sec,
      isLight: isLightStage,
      statusBadge: '烧绝自保',
      labelPos: 'right',
    });
    drawCitadelMarker(ctx, {
      x: hzX,
      y: hzY,
      name: '汉中·南郑',
      faction: 'han',
      kind: 'capital',
      sec,
      scale: 1.05,
      isLight: isLightStage,
      statusBadge: '十万汉军受困',
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: ccX,
      y: ccY,
      name: '陈仓道',
      faction: 'qinsan',
      kind: 'pass',
      sec,
      isLight: isLightStage,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: fqX,
      y: fqY,
      name: '章邯·废丘',
      faction: 'qinsan',
      kind: 'citadel',
      sec,
      isLight: isLightStage,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: xyX,
      y: xyY,
      name: '司马欣·栎阳',
      faction: 'qinsan',
      kind: 'citadel',
      sec,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: hgX,
      y: hgY,
      name: '函谷关',
      faction: 'chu',
      kind: 'pass',
      sec,
      isLight: isLightStage,
      statusBadge: '东出死门',
      labelPos: 'bottom',
    });
  } else if (mode === 'chencang_breakout') {
    const [hzX, hzY] = pt(107.05, 33.05);
    const [ccX, ccY] = pt(107.18, 34.36);
    const [fqX, fqY] = pt(108.48, 34.3);
    const [caX, caY] = pt(109.05, 34.35);

    // 暗度陈仓故道主力奇袭丝带（曹参/周勃/樊哙）
    drawRibbonArmyArrow(
      ctx,
      [
        pt(107.05, 33.05),
        pt(106.38, 33.65),
        pt(106.62, 34.25),
        pt(107.18, 34.36),
        pt(108.48, 34.3),
        pt(109.05, 34.35),
      ],
      sec,
      {
        progress: smoothstep(0.06, 0.85, p),
        color: '#DC2626',
        borderColor: '#FEF08A',
        width: 17,
        style: 'main_assault',
      },
    );

    drawCitadelMarker(ctx, {
      x: hzX,
      y: hzY,
      name: '汉中发兵',
      faction: 'han',
      kind: 'capital',
      sec,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: ccX,
      y: ccY,
      name: '陈仓',
      faction: 'qinsan',
      flipToHanProgress: smoothstep(0.28, 0.52, p),
      kind: 'pass',
      sec,
      isLight: isLightStage,
      statusBadge: p > 0.45 ? '曹参樊哙破关' : undefined,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: fqX,
      y: fqY,
      name: '废丘',
      faction: 'qinsan',
      flipToHanProgress: smoothstep(0.55, 0.78, p),
      kind: 'citadel',
      sec,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: caX,
      y: caY,
      name: '咸阳·关中',
      faction: 'qinsan',
      flipToHanProgress: smoothstep(0.68, 0.92, p),
      kind: 'capital',
      sec,
      scale: 1.08,
      isLight: isLightStage,
      statusBadge: p > 0.82 ? '传檄亦定三秦' : undefined,
      labelPos: 'right',
    });
  } else if (mode === 'pengcheng_rout') {
    const [caX, caY] = pt(109.0, 34.32);
    const [xyX, xyY] = pt(113.42, 34.82);
    const [pcX, pcY] = pt(117.18, 34.26);
    const [qiX, qiY] = pt(118.2, 36.75);

    // 汉军 56 万大军东进彭城
    drawRibbonArmyArrow(ctx, [pt(109.2, 34.32), pt(111.3, 34.65), pt(113.42, 34.82), pt(115.6, 34.55), pt(117.18, 34.26)], sec, {
      progress: smoothstep(0.02, 0.45, p),
      color: '#DC2626',
      borderColor: '#FCA5A5',
      width: 18,
      style: 'main_assault',
    });

    // 项羽三万精骑自鲁南闪电劈入彭城
    drawRibbonArmyArrow(ctx, [pt(118.2, 36.75), pt(116.8, 35.3), pt(116.3, 34.4), pt(117.15, 34.26)], sec, {
      progress: smoothstep(0.38, 0.72, p),
      color: '#F59E0B',
      borderColor: '#FFFBEB',
      width: 15,
      style: 'flank_raid',
    });

    // 彭城溃败西退荥阳虚箭带
    if (p > 0.62) {
      drawRibbonArmyArrow(ctx, [pt(117.18, 34.26), pt(115.2, 34.15), pt(113.48, 34.78)], sec, {
        progress: smoothstep(0.62, 0.96, p),
        color: '#EF4444',
        borderColor: '#FECACA',
        width: 13,
        style: 'retreat_shatter',
      });
    }

    drawCitadelMarker(ctx, {
      x: caX,
      y: caY,
      name: '长安',
      faction: 'han',
      kind: 'capital',
      sec,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: xyX,
      y: xyY,
      name: '荥阳防线',
      faction: 'han',
      kind: 'pass',
      sec,
      isLight: isLightStage,
      statusBadge: p > 0.78 ? '退守孤城' : undefined,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: qiX,
      y: qiY,
      name: '项羽北袭',
      faction: 'chu',
      kind: 'citadel',
      sec,
      isLight: isLightStage,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: pcX,
      y: pcY,
      name: '彭城',
      faction: 'chu',
      kind: 'capital',
      sec,
      scale: 1.05,
      isLight: isLightStage,
      labelPos: 'right',
    });

    if (p > 0.48) {
      drawBattleClashMarker(ctx, {
        x: pcX,
        y: pcY + 6,
        progress: smoothstep(0.48, 0.82, p),
        sec,
        title: '彭城 · 三万破五十六万',
        accentColor: '#F59E0B',
        isLight: isLightStage,
        badgeDy: 56,
      });
    }
  } else if (mode === 'northern_arc_erased') {
    const eraseP = smoothstep(0.48, 0.92, p);
    const arcAlpha = lerp(1, 0.34, eraseP);

    // 原史韩信北方大扫荡弧线（安邑->井陉->燕->潍水），随后被归零抹除
    ctx.save();
    ctx.globalAlpha *= arcAlpha;
    drawRibbonArmyArrow(
      ctx,
      [pt(110.35, 34.62), pt(111.08, 35.15), pt(113.8, 37.9), pt(116.2, 39.2), pt(118.9, 36.9)],
      sec,
      {
        progress: smoothstep(0.04, 0.56, p),
        color: '#D97706',
        borderColor: '#FDE68A',
        width: 16,
        style: 'main_assault',
      },
    );
    ctx.restore();

    const cities: {
      lon: number;
      lat: number;
      name: string;
      f: 'wei' | 'zhao' | 'yan' | 'qi' | 'chu';
      pos: 'top' | 'bottom' | 'left' | 'right';
      badge?: string;
    }[] = [
      { lon: 111.08, lat: 35.15, name: '安邑·魏', f: 'wei', pos: 'left' },
      { lon: 114.2, lat: 37.95, name: '井陉·赵', f: 'zhao', pos: 'top', badge: eraseP > 0.35 ? '20万赵军仍在' : '背水一战' },
      { lon: 116.4, lat: 39.55, name: '蓟城·燕', f: 'yan', pos: 'bottom' },
      { lon: 118.4, lat: 36.82, name: '潍水·齐楚', f: 'qi', pos: 'bottom', badge: eraseP > 0.35 ? '龙且20万未损' : undefined },
      { lon: 117.18, lat: 34.26, name: '彭城·项羽', f: 'chu', pos: 'bottom' },
    ];
    for (const c of cities) {
      const [cxC, cyC] = pt(c.lon, c.lat);
      drawCitadelMarker(ctx, {
        x: cxC,
        y: cyC,
        name: c.name,
        faction: c.f,
        kind: c.f === 'chu' ? 'capital' : 'citadel',
        sec,
        isLight: isLightStage,
        statusBadge: c.badge,
        labelPos: c.pos,
      });
    }

    // 龙且齐楚南下反压红箭
    if (eraseP > 0.25) {
      drawRibbonArmyArrow(ctx, [pt(118.4, 36.82), pt(116.5, 35.6), pt(114.4, 34.95)], sec, {
        progress: smoothstep(0.25, 0.9, eraseP),
        color: '#B45309',
        borderColor: '#FDE68A',
        width: 14,
        style: 'flank_raid',
      });
    }

    // 朱红横扫抹除线与「北线归零」封条
    if (eraseP > 0.08) {
      const [sX, sY] = pt(110.2, 36.2);
      const [eX, eY] = pt(119.8, 38.6);
      const xEnd = lerp(sX, eX, easeClamped(eraseP));
      const yEnd = lerp(sY, eY, easeClamped(eraseP));
      ctx.save();
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sX, sY);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();

      if (eraseP > 0.45) {
        const mx = (sX + eX) * 0.5;
        const my = (sY + eY) * 0.5;
        ctx.fillStyle = '#991B1B';
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(mx - 124, my - 22, 248, 44, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = '900 24px "Noto Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFBEB';
        ctx.fillText('无韩信 · 北线归零', mx, my + 1);
      }
      ctx.restore();
    }
  } else {
    // honggou_permanent 或 cover_overview：鸿沟永固楚河汉界南北对峙
    const borderProg = mode === 'cover_overview' ? 1 : smoothstep(0.06, 0.72, p);
    const canalPts = HONGGOU_CANAL.map(([lo, la]) => pt(lo, la));
    if (borderProg > 0.04) {
      drawSmoothRiverChannel(ctx, canalPts, sec, {
        isLight: isLightStage,
        color: '#F59E0B',
        glowColor: 'rgba(245, 158, 11, 0.45)',
        highlightColor: '#FFFBEB',
        width: mode === 'cover_overview' ? 7 : 9,
      });
      const midPt = mode === 'cover_overview' ? pt(114.05, 33.78) : pt(114.6, 33.95);
      ctx.save();
      ctx.font = mode === 'cover_overview' ? '900 20px "Noto Serif SC", serif' : '900 22px "Noto Serif SC", serif';
      const labelTxt = mode === 'cover_overview' ? '鸿沟汉界' : '鸿沟 · 楚河汉界';
      const lw = ctx.measureText(labelTxt).width + 20;
      ctx.fillStyle = 'rgba(146, 64, 14, 0.94)';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(midPt[0] - lw * 0.5, midPt[1] - 16, lw, 32, 8);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFBEB';
      ctx.fillText(labelTxt, midPt[0], midPt[1] + 1);
      ctx.restore();
    }

    const [caX, caY] = pt(108.95, 34.3);
    const [xyX, xyY] = pt(113.45, 34.86);
    const [pcX, pcY] = pt(117.2, 34.26);
    const [zdX, zdY] = pt(114.55, 36.6);
    const [lzX, lzY] = pt(118.35, 36.82);

    const compact = mode === 'cover_overview';
    drawCitadelMarker(ctx, {
      x: caX,
      y: caY,
      name: '长安',
      faction: 'han',
      kind: 'capital',
      sec,
      scale: compact ? 0.85 : 1,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: xyX,
      y: xyY,
      name: '荥阳',
      faction: 'han',
      kind: 'pass',
      sec,
      scale: compact ? 0.85 : 1,
      isLight: isLightStage,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: pcX,
      y: pcY,
      name: '彭城',
      faction: 'chu',
      kind: 'capital',
      sec,
      scale: compact ? 0.85 : 1,
      isLight: isLightStage,
      labelPos: 'bottom',
    });
    drawCitadelMarker(ctx, {
      x: lzX,
      y: lzY,
      name: '临淄·齐',
      faction: 'qi',
      kind: 'citadel',
      sec,
      scale: compact ? 0.85 : 1,
      isLight: isLightStage,
      labelPos: 'top',
    });
    drawCitadelMarker(ctx, {
      x: zdX,
      y: zdY,
      name: '邯郸·赵',
      faction: 'zhao',
      kind: 'citadel',
      sec,
      scale: compact ? 0.85 : 1,
      isLight: isLightStage,
      labelPos: 'top',
    });
  }

  ctx.restore(); // end clip

  // 古铜装裱框、回纹角饰、八向罗盘仪、比例尺与阵营图例
  drawIllustratedMapFrame(ctx, {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    radius: 20,
    isLight: isLightStage,
    scaleLabel: isCloseGuanzhong ? '0 — 200 汉里' : '0 — 500 汉里',
    titleBadge,
    legends:
      mode === 'cover_overview'
        ? undefined
        : [
            { label: '汉', color: '#DC2626' },
            { label: '楚', color: '#F59E0B' },
            { label: '齐/赵/秦', color: '#059669' },
          ],
    compassOffset: mode === 'cover_overview' ? { x: 46, y: 48 } : { x: 60, y: 60 },
  });

  ctx.restore();
}

function easeClamped(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}
