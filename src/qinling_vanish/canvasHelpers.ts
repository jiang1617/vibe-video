/**
 * 《假如没有南北分界线的秦岭，中国会怎样？》v7.0 自适应对比度电影剧场绘制助手
 * 硬性遵守：
 * - 所有主文字与图注自动根据 isLightStage 调用 getStageInkPalette(isLight) 匹配深墨靛/雪白
 * - 零 Unicode Emoji，全部矢量精绘
 * - 最小 Canvas 字号 >= 28px 加粗
 * - 安全区 x ∈ [52, 956], y ∈ [290, 1480]
 */
import {
  clamp01,
  drawProgressivePolyline,
  getStageInkPalette,
  lerp,
  smoothstep,
} from './motionEngine';
import { QINLING_PALETTE } from './palette';

export function drawAdaptiveText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size: number;
    isLight: boolean;
    color?: string;
    align?: CanvasTextAlign;
    weight?: number | string;
    maxWidth?: number;
  },
): void {
  const ink = getStageInkPalette(opts.isLight);
  const fontSize = Math.max(28, Math.round(opts.size));
  const weight = opts.weight ?? 800;
  ctx.save();
  ctx.font = `${weight} ${fontSize}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (opts.isLight && fontSize >= 50) {
    ctx.shadowColor = 'rgba(250, 248, 243, 0.78)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(250, 248, 243, 0.72)';
    ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.055));
  } else {
    ctx.strokeStyle = ink.strokeHalo;
    ctx.lineWidth = Math.max(4, Math.round(fontSize * 0.11));
  }
  if (opts.maxWidth) {
    ctx.strokeText(text, x, y, opts.maxWidth);
    ctx.fillStyle = opts.color ?? ink.textPrimary;
    ctx.fillText(text, x, y, opts.maxWidth);
  } else {
    ctx.strokeText(text, x, y);
    ctx.fillStyle = opts.color ?? ink.textPrimary;
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

export function drawHeroMetricAdaptive(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    bigValue: string;
    unitLabel: string;
    accentColor: string;
    isLight: boolean;
    progress: number;
  },
): void {
  const baseAlpha = ctx.globalAlpha;
  const p = smoothstep(0, 1, clamp01(opts.progress));
  const slideY = lerp(22, 0, p);
  const ink = getStageInkPalette(opts.isLight);

  ctx.save();
  ctx.globalAlpha = baseAlpha * p;
  drawAdaptiveText(ctx, opts.bigValue, opts.x, opts.y + slideY, {
    size: 84,
    isLight: opts.isLight,
    color: opts.accentColor,
    weight: 900,
  });
  drawAdaptiveText(ctx, opts.unitLabel, opts.x, opts.y + 68 + slideY, {
    size: 32,
    isLight: opts.isLight,
    color: ink.textSecondary,
    weight: 700,
  });
  const lineW = 320 * p;
  ctx.strokeStyle = opts.accentColor;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(opts.x - lineW / 2, opts.y + 104 + slideY);
  ctx.lineTo(opts.x + lineW / 2, opts.y + 104 + slideY);
  ctx.stroke();
  ctx.restore();
}

/**
 * 科普锚点②：第 2 幕“高个子保安截停寒潮 vs 抹平冰封天府”东西纵剖面剧场
 * 浅底 frost_slate 上采用深墨靛文字 + 立体青黛山峰 + 冰蓝冷气流
 */
export function drawMountainColdWallTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    mountainCollapse: number; // 0 = 巍峨 3771m 秦岭高墙稳稳拦截 2000m 寒潮；1 = 山脊抹平，冷空气南下冰封西南
  },
): void {
  const { cx, cy, sec, mountainCollapse } = opts;
  const col = smoothstep(0, 1, clamp01(mountainCollapse));
  const isLight = true;

  ctx.save();
  drawAdaptiveText(
    ctx,
    col > 0.45 ? '高墙一平 · 寒潮南下直灌成都平原' : '科普锚点②  “高个子保安”截停两千米寒潮',
    cx,
    cy - 255,
    {
      size: 33,
      isLight,
      color: col > 0.45 ? QINLING_PALETTE.cinnabarAlert : QINLING_PALETTE.coldSurgeIce,
      weight: 900,
    },
  );

  const groundY = cy + 92;
  const leftX = cx - 350;
  const rightX = cx + 350;

  // 地表横切基线
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(leftX, groundY);
  ctx.lineTo(rightX, groundY);
  ctx.stroke();

  // 中央秦岭山体剖面（随 mountainCollapse 从 220px 高度沉降到 14px 平原）
  const peakH = lerp(225, 10, col);
  const mountainCenter = cx - 15;
  ctx.save();
  const mtGrad = ctx.createLinearGradient(0, groundY - peakH, 0, groundY);
  mtGrad.addColorStop(0, col > 0.5 ? '#94A3B8' : '#1B5E54');
  mtGrad.addColorStop(1, col > 0.5 ? '#CBD5E1' : '#3E5C54');
  ctx.fillStyle = mtGrad;
  ctx.beginPath();
  ctx.moveTo(mountainCenter - 125, groundY);
  ctx.quadraticCurveTo(mountainCenter - 45, groundY - peakH * 0.72, mountainCenter, groundY - peakH);
  ctx.quadraticCurveTo(mountainCenter + 52, groundY - peakH * 0.68, mountainCenter + 125, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = col > 0.5 ? '#64748B' : '#0F3D36';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  if (col < 0.55) {
    drawAdaptiveText(ctx, '秦岭 ~3771m', mountainCenter, groundY - peakH - 30, {
      size: 28,
      isLight,
      color: QINLING_PALETTE.ridgeJade,
      weight: 900,
    });
  } else {
    drawAdaptiveText(ctx, '山脊已抹平 (0m)', mountainCenter, groundY - 46, {
      size: 28,
      isLight,
      color: QINLING_PALETTE.cinnabarAlert,
      weight: 900,
    });
  }

  // 左侧北方 2000m 冷空气堆积气团 + 流动箭带
  const coldH = 122; // 约合 2km 高度比 3.7km 低一截！
  const reachRightX = lerp(mountainCenter - 64, rightX - 25, col);
  const coldGrad = ctx.createLinearGradient(leftX, groundY - coldH, reachRightX, groundY);
  coldGrad.addColorStop(0, 'rgba(37, 99, 235, 0.34)');
  coldGrad.addColorStop(0.7, 'rgba(59, 130, 246, 0.42)');
  coldGrad.addColorStop(1, col > 0.4 ? 'rgba(37, 99, 235, 0.52)' : 'rgba(59, 130, 246, 0.14)');
  ctx.fillStyle = coldGrad;
  ctx.beginPath();
  ctx.moveTo(leftX, groundY);
  ctx.lineTo(leftX, groundY - coldH);
  for (let x = leftX; x <= reachRightX; x += 26) {
    const wave = Math.sin(x * 0.04 - sec * 4.5) * 6;
    ctx.lineTo(x, groundY - coldH + wave);
  }
  ctx.lineTo(reachRightX, groundY);
  ctx.closePath();
  ctx.fill();

  drawAdaptiveText(ctx, '西伯利亚寒潮 (~2km厚)', leftX + 122, groundY - coldH - 36, {
    size: 28,
    isLight,
    color: QINLING_PALETTE.coldSurgeIce,
    weight: 800,
  });

  // 下方一月均温数字对照行（西安 vs 汉中 vs 成都）
  const rowY = groundY + 62;
  drawAdaptiveText(ctx, '一月平均气温 · 西安 ~0℃', leftX + 125, rowY, {
    size: 28,
    isLight,
    color: QINLING_PALETTE.coldSurgeIce,
  });
  drawAdaptiveText(
    ctx,
    col > 0.45 ? '汉中/成都 → 跌破 0℃ 冰封！' : '汉中 2.8℃   ·   成都 5.6℃',
    cx + 165,
    rowY,
    {
      size: 29,
      isLight,
      color: col > 0.45 ? QINLING_PALETTE.cinnabarAlert : QINLING_PALETTE.southLush,
      weight: 900,
    },
  );
  ctx.restore();
}

/**
 * 科普锚点③：第 3 幕“南坡云朵榨汁机”水汽抬升降雨剖面剧场
 * amber_loess 暖阳黄土浅底适配深焦糖/深靛字
 */
export function drawCloudJuicerTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    mountainGone: number; // 0 = 南坡暴雨凝水入汉江丹江口；1 = 山消失云朵飘散，汉江干瘦
  },
): void {
  const { cx, cy, sec, mountainGone } = opts;
  const gone = smoothstep(0, 1, clamp01(mountainGone));
  const isLight = true;

  ctx.save();
  drawAdaptiveText(
    ctx,
    gone > 0.5 ? '榨汁机拆掉 · 雨云四散汉江枯瘦' : '科普锚点③  秦岭南坡＝巨型“云朵榨汁机”',
    cx,
    cy - 255,
    {
      size: 33,
      isLight,
      color: gone > 0.5 ? QINLING_PALETTE.cinnabarAlert : QINLING_PALETTE.hanRiverBlue,
      weight: 900,
    },
  );

  const groundY = cy + 96;
  const peakH = lerp(210, 12, gone);

  // 山脊横切
  ctx.fillStyle = gone > 0.5 ? '#B8A084' : '#4E6B5C';
  ctx.beginPath();
  ctx.moveTo(cx - 190, groundY);
  ctx.quadraticCurveTo(cx - 40, groundY - peakH * 0.8, cx, groundY - peakH);
  ctx.quadraticCurveTo(cx + 60, groundY - peakH * 0.72, cx + 190, groundY);
  ctx.closePath();
  ctx.fill();

  // 右侧（南方）吹来的饱和暖湿海风曲线向上爬坡
  const windLift = lerp(180, 35, gone);
  ctx.strokeStyle = QINLING_PALETTE.warmMonsoon;
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -sec * 70;
  ctx.beginPath();
  ctx.moveTo(cx + 340, groundY - 32);
  ctx.quadraticCurveTo(cx + 155, groundY - 40, cx + 38, groundY - windLift);
  ctx.stroke();
  ctx.setLineDash([]);

  drawAdaptiveText(ctx, '夏季暖湿暖风', cx + 245, groundY + 46, {
    size: 28,
    isLight,
    color: QINLING_PALETTE.warmMonsoon,
  });

  // 南坡云朵与雨滴粒子（有山才大量凝聚降雨）
  const rainAmt = 1 - gone * 0.85;
  ctx.save();
  ctx.globalAlpha *= rainAmt;
  // 云团几何
  ctx.fillStyle = '#475569';
  const cloudX = cx + 65;
  const cloudY = groundY - peakH - 18;
  for (const [dx, dy, r] of [
    [-42, 6, 30],
    [0, -8, 38],
    [46, 6, 28],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cloudX + dx, cloudY + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 降雨斜线雨丝
  ctx.strokeStyle = QINLING_PALETTE.hanRiverBlue;
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 14; i += 1) {
    const rx = cloudX - 55 + i * 9;
    const dropPhase = (sec * 2.2 + i * 0.19) % 1;
    const ry0 = lerp(cloudY + 26, groundY - 10, dropPhase);
    ctx.beginPath();
    ctx.moveTo(rx, ry0);
    ctx.lineTo(rx - 5, ry0 + 18);
    ctx.stroke();
  }
  ctx.restore();

  // 左侧提示对比：北坡干爽 vs 汉江 374 亿m³ 水量
  drawAdaptiveText(
    ctx,
    gone > 0.5 ? '丹江口水库水位告急 · 风沙南下' : '丰沛地形雨 → 汉江入库 ~374亿m³/年',
    cx - 10,
    groundY + 102,
    {
      size: 30,
      isLight,
      color: gone > 0.5 ? QINLING_PALETTE.cinnabarAlert : QINLING_PALETTE.ridgeDarkInk,
      weight: 900,
    },
  );
  ctx.restore();
}

/**
 * 科普锚点④：第 4 幕 宣纸博物手卷 · “1981年洋县 7 只朱鹮 → 今日数千只”生命恢复曲线
 */
export function drawBiodiversityArkTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
  },
): void {
  const { cx, cy, progress } = opts;
  const p = smoothstep(0, 1, clamp01(progress));
  const isLight = true;

  ctx.save();
  drawAdaptiveText(ctx, '科普锚点④  冰河期避难所托举的生命奇迹', cx, cy - 180, {
    size: 32,
    isLight,
    color: QINLING_PALETTE.ridgeJade,
    weight: 900,
  });

  const gx0 = cx - 290;
  const gx1 = cx + 290;
  const gyBot = cy + 68;
  const gyTop = cy - 95;

  // 坐标轴线
  ctx.strokeStyle = 'rgba(20, 33, 49, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx0, gyTop);
  ctx.lineTo(gx0, gyBot);
  ctx.lineTo(gx1, gyBot);
  ctx.stroke();

  // 指数复苏弧线点
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const x = lerp(gx0 + 18, gx1 - 18, t);
    const y = lerp(gyBot - 14, gyTop + 12, Math.pow(t, 2.3));
    pts.push([x, y]);
  }
  drawProgressivePolyline(ctx, pts, p, {
    color: QINLING_PALETTE.cinnabarAlert,
    width: 6,
    glowColor: 'rgba(185, 28, 28, 0.3)',
    glowBlur: 8,
  });

  // 起点 7 只朱砂圆点
  ctx.fillStyle = QINLING_PALETTE.cinnabarAlert;
  ctx.beginPath();
  ctx.arc(pts[0][0], pts[0][1], 9, 0, Math.PI * 2);
  ctx.fill();
  drawAdaptiveText(ctx, '1981 洋县：仅剩 7 只', gx0 + 115, gyBot + 42, {
    size: 28,
    isLight,
    color: QINLING_PALETTE.cinnabarAlert,
    weight: 900,
  });

  if (p > 0.72) {
    const endPt = pts[pts.length - 1];
    ctx.fillStyle = QINLING_PALETTE.ridgeJade;
    ctx.beginPath();
    ctx.arc(endPt[0], endPt[1], 10, 0, Math.PI * 2);
    ctx.fill();
    drawAdaptiveText(ctx, '今日全球：重回数千只', gx1 - 115, gyBot + 42, {
      size: 28,
      isLight,
      color: QINLING_PALETTE.ridgeJade,
      weight: 900,
    });
  }
  ctx.restore();
}

/**
 * 第 5 幕：秦岭—淮河文化与集中供暖对比无框图解（在破晓深色史诗舞台上绘出暖金+天蓝对照）
 */
export function drawDietAndCultureSplitTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
  },
): void {
  const { cx, cy, progress } = opts;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  ctx.globalAlpha *= p;
  drawAdaptiveText(ctx, '秦岭—淮河 · 一线划开两个绚烂中国', cx, cy - 135, {
    size: 34,
    isLight: false,
    color: QINLING_PALETTE.dawnGold,
    weight: 900,
  });

  // 左侧/北方标签（圆角博物铭牌，四周留足呼吸空间）
  ctx.fillStyle = 'rgba(251, 191, 36, 0.11)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - 392, cy - 68, 362, 124, 20);
  ctx.fill();
  ctx.stroke();

  drawAdaptiveText(ctx, '岭北风物', cx - 211, cy - 30, { size: 28, isLight: false, color: QINLING_PALETTE.dawnGold });
  drawAdaptiveText(ctx, '棉袄 · 麦面 · 集中供暖', cx - 211, cy + 16, { size: 28, isLight: false, color: '#F8FAFC', weight: 900 });

  // 右侧/南方标签
  ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
  ctx.beginPath();
  ctx.roundRect(cx + 30, cy - 68, 362, 124, 20);
  ctx.fill();
  ctx.stroke();

  drawAdaptiveText(ctx, '岭南画卷', cx + 211, cy - 30, { size: 28, isLight: false, color: QINLING_PALETTE.dawnSky });
  drawAdaptiveText(ctx, '烟雨 · 稻米 · 四季青绿', cx + 211, cy + 16, { size: 28, isLight: false, color: '#F8FAFC', weight: 900 });
  ctx.restore();
}

/** 结尾提问与科研权威参考文献索引页（破晓暖金青黛舞台） */
export function drawClosingCitationsTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    w: number;
    h: number;
    citations: readonly string[];
    progress: number;
  },
): void {
  const { w, citations, progress } = opts;
  const baseAlpha = ctx.globalAlpha;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  ctx.globalAlpha = baseAlpha * p;
  drawAdaptiveText(ctx, '你家是在秦岭南边，还是北边呢？', w / 2, 430, {
    size: 54,
    isLight: false,
    color: QINLING_PALETTE.dawnGold,
    weight: 900,
  });
  drawAdaptiveText(ctx, '1,600 公里沉默岩石 · 几千万年撑起锦绣南北方', w / 2, 515, {
    size: 32,
    isLight: false,
    color: '#F8FAFC',
    weight: 700,
  });

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(140, 600);
  ctx.lineTo(w - 140, 600);
  ctx.stroke();

  drawAdaptiveText(ctx, '本期地理、水文与生态权威依据', w / 2, 665, {
    size: 32,
    isLight: false,
    color: QINLING_PALETTE.dawnSky,
    weight: 800,
  });

  citations.forEach((line, idx) => {
    const lineAlpha = clamp01((p - idx * 0.12) / 0.35);
    ctx.save();
    ctx.globalAlpha = baseAlpha * lineAlpha;
    drawAdaptiveText(ctx, line, 72, 755 + idx * 102, {
      size: 28,
      isLight: false,
      color: '#CBD5E1',
      align: 'left',
      weight: 600,
      maxWidth: 870,
    });
    ctx.restore();
  });

  drawAdaptiveText(ctx, 'VIBE 科普大赏 · 评论区聊聊你家乡冬天的气温', w / 2, 1250, {
    size: 32,
    isLight: false,
    color: QINLING_PALETTE.dawnJade,
    weight: 800,
  });
  ctx.restore();
}
