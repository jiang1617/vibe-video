/**
 * motion_v10_kit.ts — Vibe 知识大赏 v10.0 精工古舆地形沙盘与立体具象示意图组件库
 * 完全向后兼容导出 motion_v9_kit（及 v8 / v7 / v6 / v5 全部接口），并新增 10 组精细绘件：
 *   1. drawIllustratedMapFrame — 古铜裱框 + 回纹角饰 + 经纬网格 + 八向罗盘仪 + 汉里比例尺 + 阵营图例
 *   2. drawSmoothRiverChannel — Catmull-Rom 样条平滑河道（外晕 + 渐进河槽 + 流速光波）
 *   3. drawTerritoryBlob — 平滑闭合疆域填色与柔和水印地名
 *   4. drawCitadelMarker — 微缩汉代城台/垛口/拱门/重檐楼/栈道剪影 + 摇曳阵营战旗（支持翻旗归汉与烧毁态）
 *   5. drawRibbonArmyArrow — 渐宽立体丝带行军箭带 + 流动光粒 + 双倒钩青铜箭镞（支持主攻/侧翼/溃退）
 *   6. drawBattleClashMarker — 动态青铜双戟碰撞 + 星芒火花 + 冲击波纹 + 战果铭牌
 *   7. drawBronzeScaleIllustrated — 雕花青铜柱 + 偏转表盘指针 + 垂直悬链 + 弧面铜盘 + 具象兵符粮袋砝码
 *   8. drawHeroAbilityCompass — 六维兵法青铜星盘多边形对比图
 *   9. drawDominoCausalChain — 5 块立体青铜简牌多米诺连锁倾倒因果链
 *  10. drawEpicParallelScrollTrack — 青铜年标尺底座 + 丝绸发光平行历史双轨时间轴
 */

import {
  clamp01,
  drawCinematicSparks,
  drawWaxSealStamp,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  seededRandV8,
  smoothstep,
} from './motion_v9_kit';

export * from './motion_v9_kit';

/**
 * v10.1 抖音全面屏（19.5:9 / 20:9）防裁切真安全区常量（1080×1920 画布基准）
 * - 背景氛围层依然全出血铺满 0..1080 × 0..1920
 * - 所有正片 UI、图表、地图、图注与印章严格锁入 left..right (116..916) 与 stageTop..stageBottom
 * - 单行大字幕收缩至 48px / <=14 汉字且抬升至 bottom=356px，彻底免疫双侧裁剪与底部/右侧 UI 遮挡
 */
export const DOUYIN_SAFE_ZONE = {
  canvasW: 1080,
  canvasH: 1920,
  left: 116,
  right: 916,
  width: 800,
  cx: 516,
  topHudY: 168,
  stageTop: 248,
  stageBottom: 1390,
  subtitleBottomPx: 356,
  subtitleFontSize: 48,
  maxSubtitleZhChars: 14,
  coverLeft: 114,
  coverRight: 966,
  coverWidth: 852,
  coverCx: 540,
} as const;

export type V10Faction = 'han' | 'chu' | 'qinsan' | 'zhao' | 'qi' | 'wei' | 'yan';

interface FactionVisualStyle {
  fill: string;
  rim: string;
  flag: string;
  tag: string;
}

const FACTION_STYLES: Record<V10Faction, FactionVisualStyle> = {
  han: { fill: '#B91C1C', rim: '#F5D78E', flag: '#EF4444', tag: '汉' },
  chu: { fill: '#92400E', rim: '#FBBF24', flag: '#F59E0B', tag: '楚' },
  qinsan: { fill: '#334155', rim: '#94A3B8', flag: '#64748B', tag: '秦' },
  zhao: { fill: '#1E3A8A', rim: '#93C5FD', flag: '#3B82F6', tag: '赵' },
  qi: { fill: '#065F46', rim: '#6EE7B7', flag: '#10B981', tag: '齐' },
  wei: { fill: '#4338CA', rim: '#A5B4FC', flag: '#6366F1', tag: '魏' },
  yan: { fill: '#4C1D95', rim: '#C4B5FD', flag: '#8B5CF6', tag: '燕' },
};

/** 确定性 Catmull-Rom 样条均匀插值（消除折线生硬感） */
export function catmullRomSample(pts: [number, number][], samplesPerSeg = 8): [number, number][] {
  if (pts.length <= 2) return pts;
  const out: [number, number][] = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const steps = i === n - 2 ? samplesPerSeg + 1 : samplesPerSeg;
    for (let s = 0; s < steps; s += 1) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  return out;
}

/** 裁切平滑折线至比例 p (0..1) 并返回尖端坐标与局部切线方向角 */
function clipPolylineToProgress(
  pts: [number, number][],
  progress: number,
): { clipped: [number, number][]; tip: [number, number]; angle: number } {
  if (pts.length < 2) {
    const p0: [number, number] = pts[0] ?? [0, 0];
    return { clipped: [p0], tip: p0, angle: 0 };
  }
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  const targetLen = Math.max(2, totalLen * clamp01(progress));
  const clipped: [number, number][] = [pts[0]];
  let acc = 0;
  let tip: [number, number] = pts[0];
  let angle = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);

  for (let i = 0; i < segLens.length; i += 1) {
    const segL = Math.max(0.001, segLens[i]);
    if (acc + segL >= targetLen) {
      const f = (targetLen - acc) / segL;
      tip = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
      angle = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
      clipped.push(tip);
      break;
    }
    acc += segL;
    clipped.push(pts[i + 1]);
    tip = pts[i + 1];
    angle = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
  }
  return { clipped, tip, angle };
}

/**
 * 1. 古舆沙盘装裱框：厚板阴影 + 汉式回纹角饰 + 经纬丝线 + 八向矢量罗盘仪 + 汉里比例尺 + 图例胶囊
 */
export function drawIllustratedMapFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    radius?: number;
    isLight: boolean;
    scaleLabel?: string;
    titleBadge?: string;
    legends?: { label: string; color: string }[];
    compassOffset?: { x: number; y: number };
    showGrid?: boolean;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    radius = 20,
    isLight,
    scaleLabel = '0 — 500 汉里',
    titleBadge,
    legends,
    compassOffset,
    showGrid = true,
  } = opts;

  ctx.save();

  // 内框裁切画微暗角与淡经纬丝网
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  if (showGrid) {
    ctx.strokeStyle = isLight ? 'rgba(90, 66, 36, 0.085)' : 'rgba(230, 195, 120, 0.075)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let gx = x + step; gx < x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y + step; gy < y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  }

  // 四边柔和内暗角渐晕
  const vig = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.5,
    Math.min(w, h) * 0.34,
    x + w * 0.5,
    y + h * 0.5,
    Math.hypot(w, h) * 0.58,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, isLight ? 'rgba(56, 40, 20, 0.14)' : 'rgba(2, 6, 14, 0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);

  // 左下角八向古铜罗盘仪 (Compass Rose)
  const rX = x + (compassOffset?.x ?? 56);
  const rY = y + h - (compassOffset?.y ?? 58);
  const compR = 26;
  ctx.save();
  ctx.translate(rX, rY);
  ctx.fillStyle = isLight ? 'rgba(248, 243, 232, 0.88)' : 'rgba(10, 18, 30, 0.82)';
  ctx.beginPath();
  ctx.arc(0, 0, compR + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.65)' : 'rgba(230, 195, 120, 0.62)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4 - Math.PI / 2;
    const isMajor = k % 2 === 0;
    const tipR = isMajor ? compR : compR * 0.62;
    const halfBase = isMajor ? 5.2 : 3.2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(tipR, 0);
    ctx.lineTo(0, -halfBase);
    ctx.lineTo(0, halfBase);
    ctx.closePath();
    ctx.fillStyle = k === 0 ? '#DC2626' : isLight ? '#7C5324' : '#F5D78E';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tipR, 0);
    ctx.lineTo(0, halfBase);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fillStyle = isLight ? 'rgba(60,40,20,0.45)' : 'rgba(180,145,85,0.45)';
    ctx.fill();
    ctx.restore();
  }
  ctx.font = '800 22px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isLight ? '#991B1B' : '#FCA5A5';
  ctx.fillText('北', 0, -compR - 14);
  ctx.restore();

  // 右下角古代比例尺
  if (scaleLabel) {
    const barW = 148;
    const bx = x + w - barW - 22;
    const by = y + h - 30;
    ctx.fillStyle = isLight ? 'rgba(248, 243, 232, 0.88)' : 'rgba(10, 18, 30, 0.82)';
    ctx.beginPath();
    ctx.roundRect(bx - 14, by - 34, barW + 28, 48, 10);
    ctx.fill();
    ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.45)' : 'rgba(230, 195, 120, 0.40)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const segs = 4;
    const sw = barW / segs;
    for (let s = 0; s < segs; s += 1) {
      ctx.fillStyle =
        s % 2 === 0
          ? isLight
            ? '#5C3D1E'
            : '#E6C378'
          : isLight
            ? '#D6C7AC'
            : '#334155';
      ctx.fillRect(bx + s * sw, by, sw, 6);
    }
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLight ? '#3B2C1A' : '#F8FAFC';
    ctx.fillText(scaleLabel, bx + barW * 0.5, by - 16);
  }

  // 左上角舆图卷名铭牌
  if (titleBadge) {
    ctx.font = '800 23px "Noto Serif SC", serif';
    const tw = ctx.measureText(titleBadge).width + 32;
    ctx.fillStyle = isLight ? 'rgba(40, 26, 14, 0.88)' : 'rgba(15, 23, 42, 0.90)';
    ctx.beginPath();
    ctx.roundRect(x + 18, y + 16, tw, 40, 10);
    ctx.fill();
    ctx.strokeStyle = isLight ? '#C8A054' : '#E6C378';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFF7DF';
    ctx.fillText(titleBadge, x + 34, y + 36);
  }

  // 右上角阵营图例
  if (legends && legends.length > 0) {
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    let totalW = 16;
    const itemWidths = legends.map((lg) => ctx.measureText(lg.label).width + 34);
    totalW += itemWidths.reduce((a, b) => a + b, 0);
    const lx0 = x + w - totalW - 18;
    const ly0 = y + 16;

    ctx.fillStyle = isLight ? 'rgba(248, 243, 232, 0.90)' : 'rgba(10, 18, 30, 0.86)';
    ctx.beginPath();
    ctx.roundRect(lx0, ly0, totalW, 40, 10);
    ctx.fill();
    ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.45)' : 'rgba(230, 195, 120, 0.40)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    let cxL = lx0 + 14;
    legends.forEach((lg, idx) => {
      ctx.fillStyle = lg.color;
      ctx.beginPath();
      ctx.arc(cxL + 7, ly0 + 20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF7DF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLight ? '#1E293B' : '#F8FAFC';
      ctx.fillText(lg.label, cxL + 20, ly0 + 20);
      cxL += itemWidths[idx];
    });
  }
  ctx.restore();

  // 双层外铜框 + 四角汉式回纹直角饰
  ctx.strokeStyle = isLight ? '#7A5428' : '#E6C378';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();

  ctx.strokeStyle = isLight ? 'rgba(172, 130, 68, 0.55)' : 'rgba(245, 215, 142, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, Math.max(8, radius - 5));
  ctx.stroke();

  // 四角 L 形回纹装饰钉
  const cs = 22;
  const corners: [number, number, number, number][] = [
    [x + 12, y + 12, 1, 1],
    [x + w - 12, y + 12, -1, 1],
    [x + 12, y + h - 12, 1, -1],
    [x + w - 12, y + h - 12, -1, -1],
  ];
  ctx.strokeStyle = isLight ? '#8E622B' : '#F5D78E';
  ctx.lineWidth = 2.6;
  for (const [cxC, cyC, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cxC, cyC + sy * cs);
    ctx.lineTo(cxC, cyC);
    ctx.lineTo(cxC + sx * cs, cyC);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 2. Catmull-Rom 平滑质感河道（外晕 + 深邃水脊 + 流速闪烁波光 + 描边古河名）
 */
export function drawSmoothRiverChannel(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  sec: number,
  opts: {
    color?: string;
    glowColor?: string;
    highlightColor?: string;
    width?: number;
    riverLabel?: string;
    labelIdx?: number;
    labelOffset?: [number, number];
    isLight?: boolean;
  } = {},
): void {
  if (pts.length < 2) return;
  const {
    isLight = false,
    color = isLight ? '#0369A1' : '#38BDF8',
    glowColor = isLight ? 'rgba(14, 116, 144, 0.25)' : 'rgba(56, 189, 248, 0.35)',
    highlightColor = isLight ? 'rgba(224, 242, 254, 0.85)' : 'rgba(186, 230, 253, 0.78)',
    width = 6,
    riverLabel,
    labelIdx,
    labelOffset = [0, -18],
  } = opts;

  const smoothPts = catmullRomSample(pts, 7);
  const tracePath = () => {
    ctx.beginPath();
    ctx.moveTo(smoothPts[0][0], smoothPts[0][1]);
    for (let i = 1; i < smoothPts.length; i += 1) {
      ctx.lineTo(smoothPts[i][0], smoothPts[i][1]);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 外层柔和河谷光晕
  tracePath();
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = width * 2.8;
  ctx.stroke();

  // 主河道水体
  tracePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();

  // 流动波光高亮丝
  tracePath();
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = Math.max(1.5, width * 0.34);
  ctx.setLineDash([16, 18]);
  ctx.lineDashOffset = -sec * 44;
  ctx.stroke();
  ctx.setLineDash([]);

  if (riverLabel) {
    const idx = labelIdx ?? Math.floor(smoothPts.length * 0.5);
    const pt = smoothPts[Math.max(0, Math.min(smoothPts.length - 1, idx))];
    const lx = pt[0] + labelOffset[0];
    const ly = pt[1] + labelOffset[1];
    ctx.font = '700 22px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isLight ? 'rgba(244, 239, 226, 0.94)' : 'rgba(8, 14, 24, 0.92)';
    ctx.lineWidth = 5;
    ctx.fillStyle = isLight ? '#0C4A6E' : '#BAE6FD';
    ctx.strokeText(riverLabel, lx, ly);
    ctx.fillText(riverLabel, lx, ly);
  }
  ctx.restore();
}

/**
 * 3. 平滑闭合势力版图与柔和水墨地名标注
 */
export function drawTerritoryBlob(
  ctx: CanvasRenderingContext2D,
  polygonPts: [number, number][],
  opts: {
    fillColor: string;
    borderColor: string;
    alpha?: number;
    regionLabel?: string;
    labelColor?: string;
    labelSize?: number;
  },
): void {
  if (polygonPts.length < 3) return;
  const {
    fillColor,
    borderColor,
    alpha = 1,
    regionLabel,
    labelColor = borderColor,
    labelSize = 34,
  } = opts;

  ctx.save();
  ctx.globalAlpha *= alpha;
  const n = polygonPts.length;
  ctx.beginPath();
  const midFirstX = (polygonPts[n - 1][0] + polygonPts[0][0]) * 0.5;
  const midFirstY = (polygonPts[n - 1][1] + polygonPts[0][1]) * 0.5;
  ctx.moveTo(midFirstX, midFirstY);
  for (let i = 0; i < n; i += 1) {
    const pCurr = polygonPts[i];
    const pNext = polygonPts[(i + 1) % n];
    const midX = (pCurr[0] + pNext[0]) * 0.5;
    const midY = (pCurr[1] + pNext[1]) * 0.5;
    ctx.quadraticCurveTo(pCurr[0], pCurr[1], midX, midY);
  }
  ctx.closePath();

  ctx.fillStyle = fillColor;
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([10, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  if (regionLabel) {
    let sx = 0;
    let sy = 0;
    for (const [px, py] of polygonPts) {
      sx += px;
      sy += py;
    }
    const cxR = sx / n;
    const cyR = sy / n;
    ctx.font = `900 ${labelSize}px "Noto Serif SC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = labelColor;
    ctx.globalAlpha *= 0.42;
    ctx.fillText(regionLabel, cxR, cyR);
  }
  ctx.restore();
}

/**
 * 4. 微缩汉代城池/关隘/栈道剪影地标 + 摇曳阵营战旗 + 智能方位铭牌
 */
export function drawCitadelMarker(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    name: string;
    faction: V10Faction;
    kind?: 'capital' | 'pass' | 'citadel' | 'plank_road';
    flipToHanProgress?: number;
    burned?: number; // 0..1 烧毁栈道火焰焦黑态
    sec: number;
    scale?: number;
    isLight?: boolean;
    statusBadge?: string;
    labelPos?: 'bottom' | 'top' | 'left' | 'right';
  },
): void {
  const {
    x,
    y,
    name,
    faction,
    kind = 'citadel',
    flipToHanProgress = 0,
    burned = 0,
    sec,
    scale = 1,
    isLight = false,
    statusBadge,
    labelPos = 'bottom',
  } = opts;

  const fp = clamp01(flipToHanProgress);
  const showHan = faction === 'han' || fp >= 0.5;
  const st = FACTION_STYLES[showHan ? 'han' : faction];
  const flipX = fp > 0 && fp < 1 ? Math.max(0.18, Math.abs(Math.cos(fp * Math.PI))) : 1;

  ctx.save();
  // 翻旗归汉冲击波环
  if (fp > 0.45 && fp < 0.96) {
    const wp = (fp - 0.45) / 0.51;
    ctx.strokeStyle = '#F5D78E';
    ctx.globalAlpha = (1 - wp) * 0.78;
    ctx.lineWidth = 3 * (1 - wp);
    ctx.beginPath();
    ctx.arc(x, y - 8, (22 + wp * 34) * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 底座接触椭圆投影
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'plank_road') {
    // 峭壁栈道剪影与木梁桩架
    ctx.fillStyle = '#4A3728';
    ctx.beginPath();
    ctx.moveTo(-24, 10);
    ctx.lineTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(24, 10);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = burned > 0.35 ? '#1E1B18' : '#D9A760';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -2);
    ctx.lineTo(20, -2);
    ctx.stroke();
    for (const sx of [-13, 0, 13]) {
      ctx.beginPath();
      ctx.moveTo(sx, -2);
      ctx.lineTo(sx, 11);
      ctx.stroke();
    }
    if (burned > 0.2) {
      // 动感火舌表示“烧绝栈道”
      const flicker = Math.sin(sec * 16 + x) * 3;
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.lineTo(-4, -22 - flicker);
      ctx.lineTo(4, -10);
      ctx.lineTo(10, -26 + flicker);
      ctx.lineTo(16, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, -10, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 1. 汉式梯形城台与垛口
    ctx.fillStyle = isLight ? '#574635' : '#2D3748';
    ctx.strokeStyle = st.rim;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-22, 10);
    ctx.lineTo(-17, -6);
    ctx.lineTo(17, -6);
    ctx.lineTo(22, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 城墙垛口
    ctx.fillStyle = isLight ? '#6E5A44' : '#475569';
    for (const mx of [-15, -5, 5, 13]) {
      ctx.fillRect(mx - 3, -10, 6, 4);
    }

    // 拱形黑门洞
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.arc(0, 10, 5.5, Math.PI, 0);
    ctx.fill();

    // 重檐箭楼或关隘双阙
    ctx.fillStyle = st.fill;
    ctx.beginPath();
    if (kind === 'capital') {
      ctx.moveTo(-18, -10);
      ctx.lineTo(-12, -19);
      ctx.lineTo(12, -19);
      ctx.lineTo(18, -10);
    } else if (kind === 'pass') {
      ctx.rect(-14, -18, 9, 8);
      ctx.rect(5, -18, 9, 8);
    } else {
      ctx.moveTo(-12, -10);
      ctx.lineTo(-8, -17);
      ctx.lineTo(8, -17);
      ctx.lineTo(12, -10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. 随风摇曳三角战旗 + 阵营徽字
    ctx.save();
    ctx.scale(flipX, 1);
    const poleH = kind === 'capital' ? 42 : 34;
    ctx.strokeStyle = '#FFF5D6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, -poleH);
    ctx.stroke();

    const wave = Math.sin(sec * 5.2 + x * 0.04) * 3.2;
    ctx.fillStyle = st.flag;
    ctx.beginPath();
    ctx.moveTo(0, -poleH);
    ctx.quadraticCurveTo(13, -poleH + 3 + wave, 26, -poleH + 8 + wave * 0.8);
    ctx.lineTo(0, -poleH + 17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = st.rim;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 旗顶金缨圆珠与小阵营章
    ctx.fillStyle = st.rim;
    ctx.beginPath();
    ctx.arc(0, -poleH, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '900 18px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFBEB';
    ctx.fillText(st.tag, 9, -poleH + 9 + wave * 0.35);
    ctx.restore();
  }
  ctx.restore();

  // 3. 高对比城名铭牌（避让方向支持）
  ctx.font = '800 24px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const nameW = ctx.measureText(name).width + 18;
  let lx = x;
  let ly = y + 29 * scale;
  if (labelPos === 'top') {
    ly = y - 56 * scale;
  } else if (labelPos === 'left') {
    lx = x - nameW * 0.5 - 24 * scale;
    ly = y - 2;
  } else if (labelPos === 'right') {
    lx = x + nameW * 0.5 + 24 * scale;
    ly = y - 2;
  }

  ctx.save();
  ctx.fillStyle = isLight ? 'rgba(250, 245, 232, 0.92)' : 'rgba(9, 15, 26, 0.88)';
  ctx.strokeStyle = st.rim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lx - nameW * 0.5, ly - 15, nameW, 30, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isLight ? '#172330' : '#FFFBEB';
  ctx.fillText(name, lx, ly + 1);

  if (statusBadge) {
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    const bw = ctx.measureText(statusBadge).width + 16;
    const by = labelPos === 'top' ? ly - 32 : ly + 31;
    ctx.fillStyle = showHan ? 'rgba(185, 28, 28, 0.94)' : 'rgba(30, 41, 59, 0.94)';
    ctx.beginPath();
    ctx.roundRect(lx - bw * 0.5, by - 13, bw, 26, 7);
    ctx.fill();
    ctx.strokeStyle = st.rim;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#FFF7DF';
    ctx.fillText(statusBadge, lx, by + 1);
  }
  ctx.restore();
  ctx.restore();
}

/**
 * 5. 渐宽立体丝带行军箭带 + 流动光粒 + 双倒钩青铜锋镝箭镞
 */
export function drawRibbonArmyArrow(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  sec: number,
  opts: {
    progress: number;
    color: string;
    borderColor?: string;
    glowColor?: string;
    width?: number;
    style?: 'main_assault' | 'flank_raid' | 'retreat_shatter';
  },
): void {
  if (pts.length < 2) return;
  const p = clamp01(opts.progress);
  if (p <= 0.03) return;

  const {
    color,
    borderColor = '#FFF3C4',
    glowColor = color,
    width = 16,
    style = 'main_assault',
  } = opts;

  const smooth = catmullRomSample(pts, 10);
  const { clipped, tip, angle } = clipPolylineToProgress(smooth, p);
  if (clipped.length < 2) return;

  ctx.save();
  if (style === 'retreat_shatter') {
    // 溃败散裂：断续焦红虚带
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 0.52;
    ctx.lineCap = 'round';
    ctx.setLineDash([14, 14]);
    ctx.lineDashOffset = -sec * 95;
    ctx.beginPath();
    ctx.moveTo(clipped[0][0], clipped[0][1]);
    for (let i = 1; i < clipped.length; i += 1) {
      ctx.lineTo(clipped[i][0], clipped[i][1]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // 计算左右边界构造尾部纤细、近锋渐宽的丝带多边形
    const leftEdge: [number, number][] = [];
    const rightEdge: [number, number][] = [];
    const len = clipped.length;
    for (let i = 0; i < len; i += 1) {
      const t = i / Math.max(1, len - 1);
      const prev = clipped[Math.max(0, i - 1)];
      const next = clipped[Math.min(len - 1, i + 1)];
      const ang = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      const halfW = width * lerp(0.24, style === 'flank_raid' ? 0.56 : 0.72, Math.pow(t, 0.7));
      leftEdge.push([clipped[i][0] + nx * halfW, clipped[i][1] + ny * halfW]);
      rightEdge.push([clipped[i][0] - nx * halfW, clipped[i][1] - ny * halfW]);
    }

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(leftEdge[0][0], leftEdge[0][1]);
    for (let i = 1; i < leftEdge.length; i += 1) {
      ctx.lineTo(leftEdge[i][0], leftEdge[i][1]);
    }
    for (let i = rightEdge.length - 1; i >= 0; i -= 1) {
      ctx.lineTo(rightEdge[i][0], rightEdge[i][1]);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      clipped[0][0],
      clipped[0][1],
      tip[0],
      tip[1],
    );
    grad.addColorStop(0, `${color}44`);
    grad.addColorStop(0.5, `${color}CC`);
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = style === 'flank_raid' ? 1.4 : 2.0;
    ctx.stroke();

    // 内部沿路径流动的高亮光脊虚线
    ctx.beginPath();
    ctx.moveTo(clipped[0][0], clipped[0][1]);
    for (let i = 1; i < clipped.length; i += 1) {
      ctx.lineTo(clipped[i][0], clipped[i][1]);
    }
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.78)';
    ctx.lineWidth = Math.max(2, width * 0.2);
    ctx.setLineDash([12, 18]);
    ctx.lineDashOffset = -sec * 110;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 锋利双倒钩青铜箭镞
  if (p > 0.08) {
    const headLen = style === 'flank_raid' ? 24 : 30;
    const wingLen = style === 'flank_raid' ? 20 : 25;
    ctx.save();
    ctx.translate(tip[0], tip[1]);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(headLen * 0.55, 0);
    ctx.lineTo(-wingLen, -wingLen * 0.62);
    ctx.lineTo(-wingLen * 0.42, 0);
    ctx.lineTo(-wingLen, wingLen * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 6. 青铜双戟激战碰撞徽章 + 冲击波纹 + 深底金边战役战果铭牌
 */
export function drawBattleClashMarker(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    progress: number; // 0..1 交锋碰撞进度
    sec: number;
    title: string; // 如「彭城大捷 / 3万破56万」
    accentColor?: string;
    isLight?: boolean;
    badgeDy?: number;
  },
): void {
  const {
    x,
    y,
    progress,
    sec,
    title,
    accentColor = '#F59E0B',
    isLight = false,
    badgeDy = 46,
  } = opts;
  const p = clamp01(progress);
  if (p <= 0.02) return;

  ctx.save();
  // 冲击波同心环
  const pulse = (sec * 1.4) % 1;
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = (1 - pulse) * 0.62 * smoothstep(0, 0.3, p);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 16 + pulse * 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 交叉劈入双长剑/戟
  const slideIn = easeOutCubic(clamp01(p * 1.4));
  const sep = (1 - slideIn) * 28;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(x + dir * sep, y - sep * 0.5);
    ctx.rotate(dir * 0.72);
    // 剑刃
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(4.2, 6);
    ctx.lineTo(-4.2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 剑格与柄
    ctx.fillStyle = '#E6C378';
    ctx.fillRect(-10, 6, 20, 4.5);
    ctx.fillRect(-2.5, 10.5, 5, 11);
    ctx.restore();
  }

  // 交锋中心星芒与少量火花
  if (p > 0.35) {
    drawCinematicSparks(ctx, x, y, (p - 0.35) * 2.2, Math.round(x + y), 14, accentColor);
    const starR = 13 + Math.sin(sec * 10) * 2;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    for (let k = 0; k < 8; k += 1) {
      const a = (k * Math.PI) / 4;
      const rr = k % 2 === 0 ? starR : 4;
      const sx = x + Math.cos(a) * rr;
      const sy = y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
  }

  // 战果浮牌
  const cardA = smoothstep(0.25, 0.72, p);
  ctx.globalAlpha = cardA;
  ctx.font = '800 22px "Noto Sans SC", sans-serif';
  const tw = ctx.measureText(title).width + 24;
  const bx = x - tw * 0.5;
  const by = y + badgeDy;
  ctx.fillStyle = isLight ? 'rgba(30, 20, 12, 0.92)' : 'rgba(15, 12, 10, 0.94)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by - 16, tw, 32, 9);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFF7DF';
  ctx.fillText(title, x, by + 1);
  ctx.restore();
}

/**
 * 7. 精工青铜雕花砝码天平（带指针表盘、垂直重力吊链、立体铜盘与堆叠砝码块）
 */
export function drawBronzeScaleIllustrated(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    tiltAngle: number; // 负值左高右低，正值左低右高
    leftTitle: string;
    leftMetric: string;
    leftSub: string;
    leftWeights: string[]; // 左侧铜盘上堆叠的具象砝码名，如 ['孤城死守', '粮运垂危']
    rightTitle: string;
    rightMetric: string;
    rightSub: string;
    rightWeights: string[];
    leftColor?: string;
    rightColor?: string;
    isLight?: boolean;
  },
): void {
  const {
    cx,
    cy,
    w,
    tiltAngle,
    leftTitle,
    leftMetric,
    leftSub,
    leftWeights,
    rightTitle,
    rightMetric,
    rightSub,
    rightWeights,
    leftColor = '#DC2626',
    rightColor = '#F59E0B',
    isLight = false,
  } = opts;

  const armHalf = w * 0.39;
  const bronzeDark = isLight ? '#4A3219' : '#8C6226';
  const bronzeMid = isLight ? '#7A5428' : '#D9B15F';
  const bronzeHi = isLight ? '#C99E4E' : '#F8DF9C';
  const textPrimary = isLight ? '#172330' : '#F8FAFC';

  ctx.save();
  // 1. 青铜重鼎三层阶梯底座与中柱
  const baseY = cy + 208;
  ctx.fillStyle = bronzeDark;
  ctx.beginPath();
  ctx.roundRect(cx - 140, baseY, 280, 18, 6);
  ctx.roundRect(cx - 104, baseY - 16, 208, 16, 5);
  ctx.fill();

  const colGrad = ctx.createLinearGradient(cx - 14, 0, cx + 14, 0);
  colGrad.addColorStop(0, bronzeDark);
  colGrad.addColorStop(0.45, bronzeHi);
  colGrad.addColorStop(1, bronzeDark);
  ctx.fillStyle = colGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 22, baseY - 16);
  ctx.lineTo(cx - 10, cy - 10);
  ctx.lineTo(cx + 10, cy - 10);
  ctx.lineTo(cx + 22, baseY - 16);
  ctx.closePath();
  ctx.fill();

  // 中柱顶部半圆度盘与实时偏转指针
  const dialY = cy - 38;
  ctx.fillStyle = isLight ? '#FAF4E6' : '#0F172A';
  ctx.strokeStyle = bronzeMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, dialY, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = bronzeMid;
  ctx.lineWidth = 2;
  for (let aDeg = -70; aDeg <= 70; aDeg += 35) {
    const a = (aDeg * Math.PI) / 180 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 24, dialY + Math.sin(a) * 24);
    ctx.lineTo(cx + Math.cos(a) * 32, dialY + Math.sin(a) * 32);
    ctx.stroke();
  }
  const needleAng = -Math.PI / 2 + tiltAngle * 2.2;
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx, dialY - 2);
  ctx.lineTo(cx + Math.cos(needleAng) * 27, dialY + Math.sin(needleAng) * 27);
  ctx.stroke();

  // 2. 雕花横梁
  const lx = cx - Math.cos(tiltAngle) * armHalf;
  const ly = cy - Math.sin(tiltAngle) * armHalf;
  const rx = cx + Math.cos(tiltAngle) * armHalf;
  const ry = cy + Math.sin(tiltAngle) * armHalf;

  ctx.strokeStyle = bronzeMid;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.strokeStyle = bronzeHi;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 2);
  ctx.lineTo(rx, ry - 2);
  ctx.stroke();

  // 中央枢纽金钉
  ctx.fillStyle = bronzeHi;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = bronzeDark;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 3. 左右垂直吊链 + 弧面立体铜盘 + 具象堆叠砝码块
  const drawSidePan = (
    px: number,
    py: number,
    title: string,
    metric: string,
    sub: string,
    weights: string[],
    accent: string,
  ) => {
    const panY = py + 124;
    const panHalf = Math.min(112, Math.max(82, w * 0.14));

    // 横梁挂环
    ctx.fillStyle = bronzeHi;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();

    // 三股垂直珠链
    ctx.strokeStyle = bronzeMid;
    ctx.lineWidth = 2.2;
    for (const dxChain of [-panHalf + 10, 0, panHalf - 10]) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dxChain, panY);
      ctx.stroke();
    }

    // 铜盘上堆叠的具象青铜兵符/粮袋砝码块
    weights.forEach((wt, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bw = Math.min(96, Math.max(76, panHalf * 0.88));
      const bh = 32;
      const bx = px + (weights.length === 1 ? -bw * 0.5 : col === 0 ? -bw - 4 : 4);
      const by = panY - bh - 4 - row * (bh + 5);

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = '#FFF5D6';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFBEB';
      ctx.fillText(wt, bx + bw * 0.5, by + bh * 0.5 + 1, bw - 8);
    });

    // 厚壁弧面立体铜盘
    const dishGrad = ctx.createLinearGradient(px - panHalf, panY, px + panHalf, panY + 26);
    dishGrad.addColorStop(0, bronzeDark);
    dishGrad.addColorStop(0.4, accent);
    dishGrad.addColorStop(1, bronzeDark);
    ctx.fillStyle = dishGrad;
    ctx.beginPath();
    ctx.moveTo(px - panHalf, panY);
    ctx.lineTo(px + panHalf, panY);
    ctx.quadraticCurveTo(px, panY + 42, px - panHalf, panY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = bronzeHi;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 上方头衔与超大核心数字（固定高于斜梁最高端安全线，绝不与斜梁交错压字）
    const safeTopY = Math.min(py, cy - Math.abs(Math.sin(tiltAngle)) * armHalf) - 32;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(title, px, safeTopY - 56);

    ctx.font = '900 46px "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = textPrimary;
    ctx.fillText(metric, px, safeTopY - 8);

    // 铜盘下方简明注脚
    ctx.font = '700 23px "Noto Sans SC", sans-serif';
    ctx.fillStyle = isLight ? '#475569' : '#CBD5E1';
    ctx.fillText(sub, px, panY + 52, panHalf * 2.15);
  };

  drawSidePan(lx, ly, leftTitle, leftMetric, leftSub, leftWeights, leftColor);
  drawSidePan(rx, ry, rightTitle, rightMetric, rightSub, rightWeights, rightColor);
  ctx.restore();
}

/**
 * 8. 六维兵法青铜星盘多边形对比图（替代抽象柱状比较，直观显影能力天堑）
 */
export function drawHeroAbilityCompass(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    radius: number;
    progress: number;
    axes: { label: string; aVal: number; bVal: number }[]; // 6 个维度, 值 0..1
    seriesA: { name: string; color: string; fillRgba: string };
    seriesB: { name: string; color: string; fillRgba: string };
    isLight?: boolean;
  },
): void {
  const { cx, cy, radius, progress, axes, seriesA, seriesB, isLight = false } = opts;
  const p = easeOutCubic(clamp01(progress));
  const n = axes.length;
  if (n < 3) return;

  ctx.save();
  // 青铜外星盘圈
  ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.45)' : 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 16, 0, Math.PI * 2);
  ctx.stroke();

  // 4 层同心六边形雷达网格
  for (let ring = 1; ring <= 4; ring += 1) {
    const rr = (radius * ring) / 4;
    ctx.strokeStyle = isLight ? 'rgba(72, 54, 34, 0.16)' : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = ring === 4 ? 2 : 1.2;
    ctx.beginPath();
    for (let i = 0; i < n; i += 1) {
      const a = (i * Math.PI * 2) / n - Math.PI / 2;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // 放射轴与高对比维度端标
  for (let i = 0; i < n; i += 1) {
    const a = (i * Math.PI * 2) / n - Math.PI / 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    ctx.strokeStyle = isLight ? 'rgba(72, 54, 34, 0.24)' : 'rgba(230, 195, 120, 0.26)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + cosA * radius, cy + sinA * radius);
    ctx.stroke();

    const lblR = radius + 48;
    const lx = cx + cosA * lblR;
    const ly = cy + sinA * lblR;
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.textAlign = Math.abs(cosA) < 0.22 ? 'center' : cosA > 0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLight ? '#172330' : '#F8FAFC';
    ctx.fillText(axes[i].label, lx, ly);
  }

  const drawPoly = (
    vals: number[],
    color: string,
    fillRgba: string,
    scaleP: number,
  ) => {
    const pts: [number, number][] = vals.map((v, i) => {
      const a = (i * Math.PI * 2) / n - Math.PI / 2;
      const rr = radius * clamp01(v) * scaleP;
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    });
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = fillRgba;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (const [px, py] of pts) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFBEB';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawPoly(axes.map((ax) => ax.bVal), seriesB.color, seriesB.fillRgba, smoothstep(0.05, 0.72, p));
  drawPoly(axes.map((ax) => ax.aVal), seriesA.color, seriesA.fillRgba, smoothstep(0.24, 0.96, p));

  // 顶部双阵营图例胶囊
  const drawPill = (px: number, py: number, s: { name: string; color: string }) => {
    ctx.font = '800 23px "Noto Sans SC", sans-serif';
    const pw = ctx.measureText(s.name).width + 46;
    ctx.fillStyle = isLight ? 'rgba(248, 243, 232, 0.92)' : 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - pw * 0.5, py - 19, pw, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(px - pw * 0.5 + 22, py, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLight ? '#172330' : '#F8FAFC';
    ctx.fillText(s.name, px - pw * 0.5 + 36, py + 1);
  };
  const pillDx = Math.min(210, Math.max(152, radius * 0.96));
  drawPill(cx - pillDx, cy - radius - 96, seriesA);
  drawPill(cx + pillDx, cy - radius - 96, seriesB);
  ctx.restore();
}

/**
 * 9. 立体青铜简牌多米诺连锁倾倒因果链（直观展现牵一发而动全身的局势崩盘）
 */
export function drawDominoCausalChain(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    progress: number;
    cards: { step: string; title: string; fallout: string }[];
    isLight?: boolean;
  },
): void {
  const { x, y, w, h, progress, cards, isLight = false } = opts;
  const n = cards.length;
  if (n === 0) return;
  const p = clamp01(progress);

  ctx.save();
  // 背景引导弧线连接各简牌底座（确保倾倒后右上角仍完全落于框内安全范围）
  const cardW = Math.min(148, Math.max(120, Math.round(w * 0.175)));
  const cardH = Math.min(192, Math.max(166, Math.round(w * 0.23)));
  const marginX = Math.max(96, Math.round(cardW * 0.56 + 34));
  const anchors: [number, number][] = cards.map((_, idx) => {
    const t = idx / Math.max(1, n - 1);
    return [lerp(x + marginX, x + w - marginX, t), lerp(y + 115, y + h - 90, t)];
  });

  for (let i = 0; i < n - 1; i += 1) {
    const segP = smoothstep(i / n, (i + 1.1) / n, p);
    const [x0, y0] = anchors[i];
    const [x1, y1] = anchors[i + 1];
    ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.22)' : 'rgba(230, 195, 120, 0.20)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 52);
    ctx.lineTo(x1, y1 + 52);
    ctx.stroke();

    if (segP > 0.05) {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + 52);
      ctx.lineTo(lerp(x0, x1, segP), lerp(y0 + 52, y1 + 52, segP));
      ctx.stroke();
    }
  }

  // 逐个绘出 2.5D 立体青铜简牌（随进度依次倾倒迸发火星）
  cards.forEach((cd, idx) => {
    const [cxC, cyC] = anchors[idx];
    const hitStart = idx * 0.16;
    const hitP = smoothstep(hitStart, hitStart + 0.18, p);
    const tiltRad = easeInOutCubic(hitP) * 0.32;
    const fallen = hitP > 0.55;

    ctx.save();
    ctx.translate(cxC, cyC + cardH * 0.5);
    ctx.rotate(tiltRad);
    ctx.translate(0, -cardH * 0.5);

    // 立体厚度侧边
    ctx.fillStyle = fallen ? '#450A0A' : '#3B2814';
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5 + 10, -cardH * 0.5 + 8, cardW, cardH, 12);
    ctx.fill();

    // 正面简牌身
    ctx.fillStyle = fallen
      ? '#7F1D1D'
      : isLight
        ? '#F6EEDB'
        : '#1E293B';
    ctx.strokeStyle = fallen ? '#F87171' : '#E6C378';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    // 顶部序号小铭牌
    ctx.fillStyle = fallen ? '#DC2626' : '#B45309';
    ctx.beginPath();
    ctx.roundRect(-42, -cardH * 0.5 + 14, 84, 30, 8);
    ctx.fill();
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFBEB';
    ctx.fillText(cd.step, 0, -cardH * 0.5 + 29);

    // 简牌主事由
    ctx.font = '900 26px "Noto Serif SC", serif';
    ctx.fillStyle = fallen ? '#FFF7ED' : isLight ? '#172330' : '#F8FAFC';
    ctx.fillText(cd.title, 0, -14, cardW - 18);

    // 后果警示牌
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = fallen ? '#FDE047' : isLight ? '#64748B' : '#94A3B8';
    ctx.fillText(cd.fallout, 0, 44, cardW - 18);
    ctx.restore();

    if (hitP > 0.3 && hitP < 0.85) {
      drawCinematicSparks(ctx, cxC + 36, cyC - 20, (hitP - 0.3) * 2.5, 400 + idx, 10, '#F59E0B');
    }
  });
  ctx.restore();
}

/**
 * 10. 青铜刻尺年标 + 双轨丝绸发光平行历史分叉时间轴
 */
export function drawEpicParallelScrollTrack(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    cy: number;
    w: number;
    progress: number;
    startYearLabel: string;
    upperTrackLabel: string;
    lowerTrackLabel: string;
    upperNodes: { year: string; title: string }[];
    lowerNodes: { year: string; title: string }[];
    sealLabel?: string;
    isLight?: boolean;
  },
): void {
  const {
    x,
    cy,
    w,
    progress,
    startYearLabel,
    upperTrackLabel,
    lowerTrackLabel,
    upperNodes,
    lowerNodes,
    sealLabel = '割据',
    isLight = false,
  } = opts;

  const p = clamp01(progress);
  const splitX = x + Math.min(150, Math.round(w * 0.17));
  const endX = x + w - 12;
  const upperY = cy - 155;
  const lowerY = cy + 165;

  ctx.save();
  // 中轴青铜刻尺年标基带
  ctx.fillStyle = isLight ? 'rgba(92, 66, 36, 0.14)' : 'rgba(230, 195, 120, 0.12)';
  ctx.fillRect(splitX, cy - 12, endX - splitX, 24);
  ctx.strokeStyle = isLight ? 'rgba(130, 88, 36, 0.42)' : 'rgba(230, 195, 120, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(splitX, cy);
  ctx.lineTo(endX, cy);
  ctx.stroke();
  for (let tick = 0; tick <= 6; tick += 1) {
    const tx = lerp(splitX + 40, endX - 20, tick / 6);
    ctx.beginPath();
    ctx.moveTo(tx, cy - 10);
    ctx.lineTo(tx, cy + 10);
    ctx.stroke();
  }

  // 分叉原点青铜锚徽
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(x + 48, cy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.font = '900 26px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = isLight ? '#7C2D12' : '#F5D78E';
  ctx.fillText(startYearLabel, x + 48, cy + 44);

  const renderTrack = (
    targetY: number,
    color: string,
    glow: string,
    nodes: { year: string; title: string }[],
    isUpper: boolean,
  ) => {
    const trackP = smoothstep(0.06, 0.88, p);
    const drawX = lerp(x + 48, endX, easeInOutCubic(trackP));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = isUpper ? 9 : 7;
    ctx.shadowColor = glow;
    ctx.shadowBlur = isUpper ? 14 : 8;
    if (!isUpper) ctx.setLineDash([12, 8]);

    ctx.beginPath();
    ctx.moveTo(x + 48, cy);
    if (drawX <= splitX) {
      const k = (drawX - (x + 48)) / Math.max(1, splitX - (x + 48));
      ctx.lineTo(drawX, lerp(cy, targetY, k));
    } else {
      ctx.bezierCurveTo(x + 105, cy, splitX - 35, targetY, splitX, targetY);
      ctx.lineTo(drawX, targetY);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const cw = Math.min(188, Math.max(134, Math.floor((endX - splitX - 88) / Math.max(1, nodes.length - 1)) - 10));
    const firstCx = splitX + cw * 0.5 + 16;
    const lastCx = endX - cw * 0.5 - 6;

    nodes.forEach((nd, idx) => {
      const nx = lerp(firstCx, lastCx, idx / Math.max(1, nodes.length - 1));
      const threshold = (nx - (x + 48)) / Math.max(1, endX - (x + 48));
      const np = smoothstep(threshold * 0.7, threshold * 0.7 + 0.22, trackP);
      if (np <= 0.02) return;

      ctx.save();
      ctx.globalAlpha *= np;
      // 立体节点底座与竖导引杆
      const cardY = targetY + (isUpper ? -68 : 68);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(nx, targetY);
      ctx.lineTo(nx, cardY);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(nx, targetY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(nx, targetY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // 立体史诗节点卡牌
      const ch = 76;
      ctx.fillStyle = isLight ? 'rgba(250, 245, 232, 0.94)' : 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(nx - cw * 0.5, cardY - ch * 0.5, cw, ch, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 22px "Noto Serif SC", serif';
      ctx.fillStyle = color;
      ctx.fillText(nd.year, nx, cardY - 17, cw - 12);

      ctx.font = '800 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = isLight ? '#172330' : '#F8FAFC';
      ctx.fillText(nd.title, nx, cardY + 15, cw - 12);
      ctx.restore();
    });
  };

  renderTrack(lowerY, '#DC2626', 'rgba(220, 38, 38, 0.4)', lowerNodes, false);
  renderTrack(upperY, '#D97706', 'rgba(245, 158, 11, 0.55)', upperNodes, true);

  ctx.textAlign = 'left';
  ctx.font = '900 25px "Noto Sans SC", sans-serif';
  ctx.fillStyle = isLight ? '#92400E' : '#F5D78E';
  ctx.fillText(upperTrackLabel, splitX, upperY - 132, w - (splitX - x) - 24);
  ctx.fillStyle = isLight ? '#991B1B' : '#FCA5A5';
  ctx.fillText(lowerTrackLabel, splitX, lowerY + 134, w - (splitX - x) - 24);

  if (p > 0.72 && sealLabel) {
    drawWaxSealStamp(ctx, {
      x: endX - 54,
      y: cy,
      label: sealLabel,
      dt: (p - 0.72) * 2.5,
      size: 86,
      angleRad: -0.1,
      color: '#B91C1C',
    });
  }
  ctx.restore();
}
