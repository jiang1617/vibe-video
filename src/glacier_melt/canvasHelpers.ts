/**
 * 《假如地球上所有的冰川一夜融化》无框极地电影剧场助手
 * 硬性遵守：
 * - 零 Unicode Emoji，全部矢量精绘
 * - 最小 Canvas 字号 >= 28px 加粗
 * - 安全区 x ∈ [52, 956], y ∈ [290, 1480]
 * - 透明度严格乘法继承 baseAlpha
 */
import { clamp01, lerp, noise2D, smoothstep } from './motionEngine';
import { GLACIER_PALETTE } from './palette';

/** 绘制深邃极夜星空舞台底色 */
export function drawGlacierBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  iceTone = 0.7,
): void {
  const baseAlpha = ctx.globalAlpha;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#040810');
  g.addColorStop(0.45, iceTone > 0.4 ? '#081526' : '#12101A');
  g.addColorStop(1, '#03060C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.44, w * 0.85);
  const r = Math.round(lerp(180, 22, clamp01(iceTone)));
  const gr = Math.round(lerp(75, 130, clamp01(iceTone)));
  const b = Math.round(lerp(55, 210, clamp01(iceTone)));
  glow.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 0.22)`);
  glow.addColorStop(1, 'rgba(5, 10, 18, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  for (let i = 0; i < 42; i += 1) {
    const px = ((i * 191.7 + sec * (7 + (i % 4) * 3.5)) % (w + 40)) - 20;
    const py = (noise2D('ice_dust', i * 0.87, sec * 0.04) * h * 0.86 + h * 0.06) % h;
    const rad = 1.2 + (i % 3) * 0.9;
    ctx.globalAlpha = baseAlpha * (0.14 + 0.2 * Math.sin(sec * 1.5 + i));
    ctx.fillStyle = iceTone > 0.4 ? '#BAE6FD' : GLACIER_PALETTE.goldWarn;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCrispText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size: number;
    color?: string;
    align?: CanvasTextAlign;
    weight?: number | string;
    strokeAlpha?: number;
    maxWidth?: number;
  },
): void {
  const fontSize = Math.max(28, Math.round(opts.size));
  const weight = opts.weight ?? 800;
  ctx.save();
  ctx.font = `${weight} ${fontSize}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(4, 7, 12, ${opts.strokeAlpha ?? 0.92})`;
  ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.14));
  if (opts.maxWidth) {
    ctx.strokeText(text, x, y, opts.maxWidth);
    ctx.fillStyle = opts.color ?? GLACIER_PALETTE.textPrimary;
    ctx.fillText(text, x, y, opts.maxWidth);
  } else {
    ctx.strokeText(text, x, y);
    ctx.fillStyle = opts.color ?? GLACIER_PALETTE.textPrimary;
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

export function drawHeroCounterLine(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    bigValue: string;
    unitLabel: string;
    accentColor: string;
    progress: number;
  },
): void {
  const baseAlpha = ctx.globalAlpha;
  const p = smoothstep(0, 1, clamp01(opts.progress));
  const slideY = lerp(22, 0, p);
  ctx.save();
  ctx.globalAlpha = baseAlpha * p;
  drawCrispText(ctx, opts.bigValue, opts.x, opts.y + slideY, {
    size: 86,
    color: opts.accentColor,
    weight: 900,
  });
  drawCrispText(ctx, opts.unitLabel, opts.x, opts.y + 68 + slideY, {
    size: 32,
    color: GLACIER_PALETTE.textSecondary,
    weight: 700,
  });
  const lineW = 320 * p;
  ctx.strokeStyle = opts.accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(opts.x - lineW / 2, opts.y + 104 + slideY);
  ctx.lineTo(opts.x + lineW / 2, opts.y + 104 + slideY);
  ctx.stroke();
  ctx.restore();
}

export function drawFullBleedPhotoPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  opts: {
    topY: number;
    height: number;
    w: number;
    progress: number;
    creditText: string;
    captionText: string;
    desaturate?: number;
    tintColor?: string;
  },
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const { topY, height, w, progress, creditText, captionText, desaturate = 0, tintColor } = opts;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, w, height);
  ctx.clip();

  const zoom = lerp(1.03, 1.12, clamp01(progress));
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / height;
  let drawW = w * zoom;
  let drawH = drawW / imgAspect;
  if (imgAspect < boxAspect) {
    drawH = height * zoom;
    drawW = drawH * imgAspect;
  }
  const panX = lerp(-16, 16, clamp01(progress));
  const dx = (w - drawW) / 2 + panX;
  const dy = topY + (height - drawH) / 2;

  if (desaturate > 0.05) {
    ctx.filter = `saturate(${Math.round((1 - clamp01(desaturate) * 0.65) * 100)}%)`;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.filter = 'none';

  if (tintColor) {
    ctx.globalAlpha = baseAlpha * 0.22;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, topY, w, height);
  }

  ctx.globalAlpha = baseAlpha;
  const vMask = ctx.createLinearGradient(0, topY, 0, topY + height);
  vMask.addColorStop(0, '#050A12');
  vMask.addColorStop(0.16, 'rgba(5, 10, 18, 0.08)');
  vMask.addColorStop(0.82, 'rgba(5, 10, 18, 0.16)');
  vMask.addColorStop(1, '#050A12');
  ctx.fillStyle = vMask;
  ctx.fillRect(0, topY, w, height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawCrispText(ctx, captionText, 504, topY + height - 38, {
    size: 32,
    color: GLACIER_PALETTE.textPrimary,
    maxWidth: 850,
  });
  drawCrispText(ctx, creditText, 504, topY + 28, {
    size: 28,
    weight: 600,
    color: GLACIER_PALETTE.textSecondary,
    maxWidth: 840,
  });
  ctx.restore();
}

/**
 * 科普锚点①：第 1 幕“浮冰融化不涨水 vs 陆地冰川溢出”双玻璃杯剧场
 */
export function drawIceCubeGlassTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    meltPhase: number; // 0..1 冰块融化进度
  },
): void {
  const { cx, cy, sec, meltPhase } = opts;
  const p = smoothstep(0, 1, clamp01(meltPhase));

  ctx.save();
  drawCrispText(ctx, '科普锚点①  为什么北极浮冰化了不涨水？', cx, cy - 265, {
    size: 34,
    color: GLACIER_PALETTE.iceCyan,
    weight: 900,
  });

  const drawBeaker = (
    bx: number,
    isLandIce: boolean,
    title: string,
    sub: string,
    color: string,
  ) => {
    const bw = 186;
    const bh = 260;
    const top = cy - 120;
    const bot = top + bh;

    // 原始基准水位线
    const baseLevelY = top + 115;
    // 左杯液面纹丝不动，右杯随融水滴入直线暴涨
    const waterTopY = isLandIce ? lerp(baseLevelY, top + 28, p) : baseLevelY;

    // 水体填充
    ctx.save();
    ctx.fillStyle = isLandIce ? 'rgba(14, 165, 233, 0.52)' : 'rgba(56, 189, 248, 0.42)';
    ctx.fillRect(bx - bw / 2 + 4, waterTopY, bw - 8, bot - waterTopY - 4);

    // 原始水位虚线对比标
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(bx - bw / 2 - 14, baseLevelY);
    ctx.lineTo(bx + bw / 2 + 14, baseLevelY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!isLandIce) {
      // 漂浮冰块（随 p 缩小）
      const iceS = lerp(64, 10, p);
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2.5;
      ctx.fillRect(bx - iceS / 2, waterTopY - iceS * 0.2, iceS, iceS);
      ctx.strokeRect(bx - iceS / 2, waterTopY - iceS * 0.2, iceS, iceS);
    } else {
      // 右杯上方“陆地斜坡支架 + 冰川块 + 下滴水珠”
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.56, top - 16);
      ctx.lineTo(bx + bw * 0.18, top - 44);
      ctx.stroke();

      const iceS = lerp(68, 14, p);
      ctx.fillStyle = '#F0F9FF';
      ctx.fillRect(bx - iceS * 0.65, top - 44 - iceS * 0.85, iceS, iceS * 0.8);

      // 动态下滴水珠
      if (p > 0.05 && p < 0.96) {
        const dropY = lerp(top - 18, waterTopY, (sec * 1.9) % 1);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(bx - 12, dropY, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 玻璃杯外框
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx - bw / 2, top);
    ctx.lineTo(bx - bw / 2, bot);
    ctx.lineTo(bx + bw / 2, bot);
    ctx.lineTo(bx + bw / 2, top);
    ctx.stroke();

    drawCrispText(ctx, title, bx, bot + 48, { size: 30, color: GLACIER_PALETTE.textPrimary });
    drawCrispText(ctx, sub, bx, bot + 94, { size: 30, color, weight: 900 });
    ctx.restore();
  };

  drawBeaker(cx - 205, false, '北极浮冰 (泡在水里)', '融化水位：0 增长', GLACIER_PALETTE.emeraldSafe);
  drawBeaker(cx + 205, true, '南极/格陵兰陆冰', '额外倒水：暴涨 66 米', GLACIER_PALETTE.dangerRed);

  ctx.restore();
}

/**
 * 第 2 幕：上海陆家嘴实拍天际线 + 66m（约22层楼）动态上升海墙水尺剧场
 */
export function drawCity66mWaterlineTheater(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  opts: {
    topY: number;
    height: number;
    w: number;
    sec: number;
    surgeProgress: number; // 0 -> 1 对应 0m -> 66m
  },
): void {
  const { topY, height, w, sec, surgeProgress } = opts;
  const p = smoothstep(0, 1, clamp01(surgeProgress));
  const meters = Math.round(lerp(0, 66, p));

  // 1. 先绘制实拍滨海摩天楼底图
  drawFullBleedPhotoPlate(ctx, img, {
    topY,
    height,
    w,
    progress: p * 0.7,
    creditText: '滨海大都市实景对照 · 假如海平面骤升 66 米',
    captionText: `当前虚拟海平面：+${meters} 米（约 ${Math.round(meters / 3)} 层楼高）`,
  });

  // 2. 在底图前景叠加动态升高的蓝色波浪海水墙
  // 假设画面高楼约 400m 视觉尺度，66m 相当于从底部水岸往上淹掉约 28%（突出 22 层楼震撼感）
  const baseWaterY = topY + height - 55;
  const floodTopY = lerp(baseWaterY, topY + height * 0.56, p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, w, height);
  ctx.clip();

  ctx.beginPath();
  ctx.moveTo(0, topY + height);
  ctx.lineTo(0, floodTopY);
  for (let x = 0; x <= w; x += 28) {
    const wave = Math.sin(x * 0.025 + sec * 3.8) * 6 + Math.cos(x * 0.06 - sec * 2.4) * 3;
    ctx.lineTo(x, floodTopY + wave);
  }
  ctx.lineTo(w, topY + height);
  ctx.closePath();

  const waterGrad = ctx.createLinearGradient(0, floodTopY, 0, topY + height);
  waterGrad.addColorStop(0, 'rgba(56, 189, 248, 0.72)');
  waterGrad.addColorStop(0.3, 'rgba(14, 165, 233, 0.80)');
  waterGrad.addColorStop(1, 'rgba(7, 43, 71, 0.90)');
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // 白沫浪顶高光
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 左侧水尺刻度条（躲开右侧抖音栏）
  const rulerX = 84;
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rulerX, baseWaterY);
  ctx.lineTo(rulerX, floodTopY);
  ctx.stroke();
  drawCrispText(ctx, `+${meters}m`, rulerX + 18, Math.max(topY + 95, floodTopY - 18), {
    size: 38,
    color: '#FDE047',
    align: 'left',
    weight: 900,
  });

  // 在最前景重绘海墙下方高度字幕，不被半透明蓝水遮暗
  drawCrispText(ctx, `当前虚拟海平面：+${meters} 米（约 ${Math.round(meters / 3)} 层楼高）`, 504, topY + height - 36, {
    size: 32,
    color: GLACIER_PALETTE.textPrimary,
    maxWidth: 850,
  });

  ctx.restore();
}

/**
 * 第 3 幕：68.7% 地球淡水归零 & 白色大镜子反照率暴跌剧场
 */
export function drawFreshwaterAndAlbedoTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    albedoPhase: number; // 0 = 侧重淡水危机；1 = 侧重白冰反射 85% vs 深海吸热 90%
  },
): void {
  const { cx, cy, sec, albedoPhase } = opts;
  const ap = smoothstep(0, 1, clamp01(albedoPhase));

  ctx.save();
  if (ap < 0.5) {
    drawHeroCounterLine(ctx, {
      x: cx,
      y: cy - 175,
      bigValue: '68.7%',
      unitLabel: '地球近七成宝贵淡水全冻在冰川中',
      accentColor: GLACIER_PALETTE.freshWaterTeal,
      progress: 1,
    });

    // 横向淡水倾倒入咸海流失进度条
    const barW = 680;
    const barH = 38;
    const leftX = cx - barW / 2;
    const barY = cy + 15;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(leftX, barY, barW, barH);
    ctx.strokeStyle = GLACIER_PALETTE.iceCyan;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(leftX, barY, barW, barH);

    const fillRatio = 0.687 * (1 - clamp01((sec % 4.0) / 3.4) * 0.72);
    ctx.fillStyle = GLACIER_PALETTE.freshWaterTeal;
    ctx.fillRect(leftX + 3, barY + 3, (barW - 6) * fillRatio, barH - 6);

    drawCrispText(ctx, '一夜融化 → 洁净淡水全混入咸水大海', cx, barY + 86, {
      size: 32,
      color: GLACIER_PALETTE.dangerRed,
      weight: 800,
    });
  } else {
    drawCrispText(ctx, '极地白色镜子消失 · 深海疯狂吸收太阳热', cx, cy - 235, {
      size: 32,
      color: GLACIER_PALETTE.solarHeat,
      weight: 900,
    });

    const lx = cx - 205;
    const rx = cx + 205;
    const gy = cy + 60;

    // 左：白冰镜面（反光 85%）
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(lx - 125, gy - 8, 250, 32);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy - 140);
    ctx.lineTo(lx, gy - 10);
    ctx.lineTo(lx - 90, cy - 135);
    ctx.stroke();
    drawCrispText(ctx, '极地白冰', lx, gy + 66, { size: 30, color: GLACIER_PALETTE.icePure });
    drawCrispText(ctx, '反弹 ~85% 阳光', lx, gy + 112, { size: 32, color: GLACIER_PALETTE.iceCyan, weight: 900 });

    // 右：深色海水（只反 10%，吸热 90%）
    ctx.fillStyle = '#0B2A48';
    ctx.fillRect(rx - 125, gy - 8, 250, 32);
    const hg = ctx.createRadialGradient(rx, gy + 6, 8, rx, gy + 6, 125);
    hg.addColorStop(0, 'rgba(249, 115, 22, 0.65)');
    hg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(rx, gy + 6, 125, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + 25, cy - 140);
    ctx.lineTo(rx, gy - 10);
    ctx.stroke();
    drawCrispText(ctx, '深色海水', rx, gy + 66, { size: 30, color: GLACIER_PALETTE.textPrimary });
    drawCrispText(ctx, '吸收 ~90% 热量', rx, gy + 112, { size: 32, color: GLACIER_PALETTE.solarHeat, weight: 900 });
  }
  ctx.restore();
}

/**
 * 第 4 幕双物理锚点剧场：
 * - mode='spring' (锚点③)：压扁的巨型弹簧卸载后向上猛弹
 * - mode='skater' (锚点④)：花滑选手收臂极速 vs 张臂变慢对比地球自转
 */
export function drawSpringReboundAndSkaterTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    mode: 'spring' | 'skater';
    progress: number;
  },
): void {
  const { cx, cy, sec, mode, progress } = opts;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  if (mode === 'spring') {
    drawCrispText(ctx, '科普锚点③  冰后回弹＝松开手的巨型弹簧', cx, cy - 235, {
      size: 32,
      color: GLACIER_PALETTE.goldWarn,
      weight: 900,
    });

    // 左：2700 万 km³ 冰重压弯
    const lx = cx - 210;
    const rx = cx + 210;
    const baseLine = cy + 95;

    const drawCoil = (x: number, topY: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      const turns = 6;
      for (let i = 0; i <= turns * 2; i += 1) {
        const yy = lerp(baseLine, topY, i / (turns * 2));
        const xx = x + (i === 0 || i === turns * 2 ? 0 : i % 2 === 1 ? -34 : 34);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      // 地壳顶板
      ctx.fillStyle = '#786252';
      ctx.fillRect(x - 86, topY - 24, 172, 24);
    };

    // 左侧压扁弹簧 + 顶部冰块（文字置冰块上方保证极高可读性）
    drawCoil(lx, cy + 12, '#94A3B8');
    ctx.fillStyle = GLACIER_PALETTE.icePure;
    ctx.fillRect(lx - 78, cy - 82, 156, 56);
    drawCrispText(ctx, '2700万km³ 冰重', lx, cy - 114, { size: 30, color: GLACIER_PALETTE.iceCyan, weight: 900 });
    drawCrispText(ctx, '地壳被迫下沉', lx, baseLine + 48, { size: 28, color: GLACIER_PALETTE.textSecondary });

    // 右侧释放弹起 + 向上冲击波
    const reboundOffset = lerp(12, -98, p) - Math.abs(Math.sin(sec * 5.2)) * 10;
    drawCoil(rx, cy + reboundOffset, GLACIER_PALETTE.goldWarn);
    drawCrispText(ctx, '↑ 向上猛弹近千米', rx, cy + reboundOffset - 60, {
      size: 30,
      color: GLACIER_PALETTE.dangerRed,
      weight: 900,
    });
    drawCrispText(ctx, '触发地震与火山活动', rx, baseLine + 48, {
      size: 28,
      color: GLACIER_PALETTE.goldWarn,
      weight: 800,
    });
  } else {
    drawCrispText(ctx, '科普锚点④  地球变慢＝花滑选手张开双臂', cx, cy - 235, {
      size: 32,
      color: GLACIER_PALETTE.iceCyan,
      weight: 900,
    });

    const lx = cx - 205;
    const rx = cx + 205;
    const sy = cy - 10;

    // 旋转地球轴/选手简笔几何模型
    const drawSkater = (sx: number, armsOut: boolean, labelTop: string, labelBot: string, color: string) => {
      const spinSpeed = armsOut ? 1.8 : 6.2;
      const rotScaleX = Math.cos(sec * spinSpeed);
      ctx.save();
      // 头与躯干
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(sx, sy - 92, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(sx - 12, sy - 65, 24, 92);

      // 手臂（收拢窄 vs 张开大）
      const span = (armsOut ? 128 : 34) * (0.35 + 0.65 * Math.abs(rotScaleX));
      ctx.strokeStyle = color;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - span, sy - 44);
      ctx.lineTo(sx + span, sy - 44);
      ctx.stroke();

      // 旋转椭圆箭头圈
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 52, armsOut ? 105 : 52, 16, 0, 0, Math.PI * 1.65);
      ctx.stroke();

      drawCrispText(ctx, labelTop, sx, sy + 108, { size: 30, color: GLACIER_PALETTE.textPrimary });
      drawCrispText(ctx, labelBot, sx, sy + 154, { size: 30, color, weight: 900 });
      ctx.restore();
    };

    drawSkater(lx, false, '冰在两极(靠近轴)', '转动更快', GLACIER_PALETTE.iceCyan);
    drawSkater(rx, true, '水涌赤道(张开臂)', '自转减速 · 一天拉长', GLACIER_PALETTE.goldWarn);
  }
  ctx.restore();
}

/**
 * 第 5 幕：NASA GRACE 实测失冰仪表与 1-2m 现实冲击剧场
 */
export function drawGraceRealityMeterTheater(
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
  drawCrispText(ctx, '现实并非虚构 · 卫星实测每年失冰清单', cx, cy - 175, {
    size: 34,
    color: GLACIER_PALETTE.iceCyan,
    weight: 900,
  });

  const drawMeter = (mx: number, label: string, val: string, sub: string, color: string) => {
    ctx.save();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(mx, cy - 26, 208 * Math.max(0.95, p), 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCrispText(ctx, label, mx, cy - 66, { size: 28, color: GLACIER_PALETTE.textSecondary });
    drawCrispText(ctx, val, mx, cy - 22, { size: 36, color, weight: 900 });
    drawCrispText(ctx, sub, mx, cy + 22, { size: 28, color: GLACIER_PALETTE.textPrimary });
    ctx.restore();
  };

  drawMeter(cx - 225, '格陵兰冰盖', '2,700 亿吨/年', '持续流入北大西洋', GLACIER_PALETTE.iceCyan);
  drawMeter(cx + 225, '南极洲冰盖', '1,400 亿吨/年', '底融加速崩解', GLACIER_PALETTE.dangerRed);

  drawCrispText(ctx, '即便本世纪仅涨 1–2 米 · 沿海海塘也将迎风暴大考', cx, cy + 108, {
    size: 32,
    color: GLACIER_PALETTE.goldWarn,
    weight: 800,
  });
  ctx.restore();
}

/** 结尾提问与科研参考文献致谢页 */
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
  drawCrispText(ctx, '你所在的城市海拔超过 66 米吗？', w / 2, 430, {
    size: 54,
    color: GLACIER_PALETTE.iceCyan,
    weight: 900,
  });
  drawCrispText(ctx, '极地距我们很远，但每一滴融水都连着同一片海洋', w / 2, 515, {
    size: 32,
    color: GLACIER_PALETTE.textPrimary,
    weight: 700,
  });

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(140, 600);
  ctx.lineTo(w - 140, 600);
  ctx.stroke();

  drawCrispText(ctx, '本期核心科学实证与文献索引', w / 2, 665, {
    size: 32,
    color: GLACIER_PALETTE.goldWarn,
    weight: 800,
  });

  citations.forEach((line, idx) => {
    const lineAlpha = clamp01((p - idx * 0.12) / 0.35);
    ctx.save();
    ctx.globalAlpha = baseAlpha * lineAlpha;
    drawCrispText(ctx, line, 72, 755 + idx * 102, {
      size: 28,
      color: GLACIER_PALETTE.textSecondary,
      align: 'left',
      weight: 600,
      maxWidth: 870,
    });
    ctx.restore();
  });

  drawCrispText(ctx, 'VIBE 科普大赏 · 评论区报出你的海拔坐标', w / 2, 1250, {
    size: 32,
    color: GLACIER_PALETTE.emeraldSafe,
    weight: 800,
  });
  ctx.restore();
}
