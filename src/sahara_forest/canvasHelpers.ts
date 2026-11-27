/**
 * 《假如撒哈拉沙漠一夜变成森林》无框电影剧场绘制助手
 * 硬性遵守：
 * - 零 Unicode Emoji，全部矢量精绘
 * - 最小 Canvas 字号 >= 28px 加粗
 * - 安全绘区严格落在 x ∈ [52, 956], y ∈ [290, 1480]，绝不碰 HUD / 字幕 / 抖音右侧图标栏
 * - 所有透明度均以 const baseAlpha = ctx.globalAlpha 乘法继承
 */
import { clamp01, lerp, noise2D, smoothstep } from './motionEngine';
import { SAHARA_PALETTE } from './palette';

/** 绘制深空星云暗场舞台背景 */
export function drawSaharaBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  warmTone = 0,
): void {
  const baseAlpha = ctx.globalAlpha;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#05080F');
  g.addColorStop(0.45, warmTone > 0.3 ? '#10141D' : '#08111C');
  g.addColorStop(1, '#04070C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // 环境色彩轻雾（暖沙橙 vs 翡翠绿）
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.44, w * 0.85);
  const r = Math.round(lerp(18, 190, clamp01(warmTone)));
  const gr = Math.round(lerp(95, 110, clamp01(warmTone)));
  const b = Math.round(lerp(130, 35, clamp01(warmTone)));
  glow.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 0.22)`);
  glow.addColorStop(1, 'rgba(6, 10, 16, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // 细微漂浮宇宙/沙尘微粒
  ctx.save();
  for (let i = 0; i < 42; i += 1) {
    const px = ((i * 197.3 + sec * (8 + (i % 5) * 4)) % (w + 40)) - 20;
    const py = (noise2D('bg_star_y', i * 0.91, sec * 0.04) * h * 0.86 + h * 0.06) % h;
    const rad = 1.2 + (i % 3) * 0.85;
    ctx.globalAlpha = baseAlpha * (0.14 + 0.18 * Math.sin(sec * 1.4 + i));
    ctx.fillStyle = warmTone > 0.5 ? SAHARA_PALETTE.sandGold : '#BAE6FD';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 绘制强对比居中大字描边（确保至少 28px） */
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
  ctx.strokeStyle = `rgba(4, 7, 12, ${opts.strokeAlpha ?? 0.9})`;
  ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.14));
  if (opts.maxWidth) {
    ctx.strokeText(text, x, y, opts.maxWidth);
    ctx.fillStyle = opts.color ?? SAHARA_PALETTE.textPrimary;
    ctx.fillText(text, x, y, opts.maxWidth);
  } else {
    ctx.strokeText(text, x, y);
    ctx.fillStyle = opts.color ?? SAHARA_PALETTE.textPrimary;
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

/**
 * 无框实拍底图融合呈现（Ken Burns 缓慢推进 + 上下边缘羽化融进夜空 + 去饱和对照支持）
 */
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

  const zoom = lerp(1.03, 1.13, clamp01(progress));
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / height;
  let drawW = w * zoom;
  let drawH = drawW / imgAspect;
  if (imgAspect < boxAspect) {
    drawH = height * zoom;
    drawW = drawH * imgAspect;
  }
  const panX = lerp(-18, 18, clamp01(progress));
  const dx = (w - drawW) / 2 + panX;
  const dy = topY + (height - drawH) / 2;

  if (desaturate > 0.05) {
    ctx.filter = `saturate(${Math.round((1 - clamp01(desaturate) * 0.72) * 100)}%) sepia(${Math.round(clamp01(desaturate) * 42)}%)`;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.filter = 'none';

  if (tintColor) {
    ctx.globalAlpha = baseAlpha * 0.24;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, topY, w, height);
  }

  // 上下左右渐变羽化，消除生硬矩形边缘
  ctx.globalAlpha = baseAlpha;
  const vMask = ctx.createLinearGradient(0, topY, 0, topY + height);
  vMask.addColorStop(0, '#060A10');
  vMask.addColorStop(0.16, 'rgba(6, 10, 16, 0.08)');
  vMask.addColorStop(0.8, 'rgba(6, 10, 16, 0.14)');
  vMask.addColorStop(1, '#060A10');
  ctx.fillStyle = vMask;
  ctx.fillRect(0, topY, w, height);
  ctx.restore();

  // 实拍来源与一句图注（约束在 x ∈ [60..930] 内）
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawCrispText(ctx, captionText, 504, topY + height - 38, {
    size: 32,
    color: SAHARA_PALETTE.textPrimary,
    maxWidth: 850,
  });
  drawCrispText(ctx, creditText, 504, topY + 26, {
    size: 28,
    weight: 600,
    color: SAHARA_PALETTE.textSecondary,
    maxWidth: 840,
  });
  ctx.restore();
}

/** 第 1/2 幕关键视觉数值浮现（无卡片极简居中，避免右栏遮挡） */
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
  const slideY = lerp(24, 0, p);
  ctx.save();
  ctx.globalAlpha = baseAlpha * p;
  drawCrispText(ctx, opts.bigValue, opts.x, opts.y + slideY, {
    size: 86,
    color: opts.accentColor,
    weight: 900,
  });
  drawCrispText(ctx, opts.unitLabel, opts.x, opts.y + 68 + slideY, {
    size: 32,
    color: SAHARA_PALETTE.textSecondary,
    weight: 700,
  });
  // 细水平分隔线
  const lineW = 320 * p;
  ctx.strokeStyle = opts.accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(opts.x - lineW / 2, opts.y + 104 + slideY);
  ctx.lineTo(opts.x + lineW / 2, opts.y + 104 + slideY);
  ctx.stroke();
  ctx.restore();
}

/**
 * 科普锚点①：第 2 幕“磷肥跨洋天平”无框剧场
 * 展示：每年雨林被暴雨冲走约 2.2万吨磷 vs 撒哈拉沙尘快递送来约 2.2万吨磷，断供后天平倾塌
 */
export function drawNutrientBalanceTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    supplyBroken: number; // 0 = 精准配平，1 = 森林锁死后断供倾塌
  },
): void {
  const { cx, cy, sec, supplyBroken } = opts;
  const baseAlpha = ctx.globalAlpha;
  const broken = clamp01(supplyBroken);
  const tiltRad = lerp(0.02 * Math.sin(sec * 2.1), -0.34, smoothstep(0, 1, broken));

  ctx.save();
  // 标题引导语
  drawCrispText(ctx, '科普锚点①  跨大西洋“免费磷肥快递”', cx, cy - 235, {
    size: 34,
    color: SAHARA_PALETTE.phosphorusGold,
    weight: 800,
  });

  // 天平底座立柱
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 70);
  ctx.lineTo(cx, cy + 160);
  ctx.moveTo(cx - 120, cy + 160);
  ctx.lineTo(cx + 120, cy + 160);
  ctx.stroke();

  // 天平支点圆
  ctx.fillStyle = SAHARA_PALETTE.phosphorusGold;
  ctx.beginPath();
  ctx.arc(cx, cy - 70, 12, 0, Math.PI * 2);
  ctx.fill();

  // 旋转横梁
  ctx.save();
  ctx.translate(cx, cy - 70);
  ctx.rotate(tiltRad);
  const armHalf = 290;
  ctx.strokeStyle = SAHARA_PALETTE.textPrimary;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-armHalf, 0);
  ctx.lineTo(armHalf, 0);
  ctx.stroke();

  // 左侧秤盘（亚马孙暴雨冲刷流失 -2.2万吨/年）
  const drawPan = (px: number, labelTop: string, labelVal: string, color: string, fillRatio: number) => {
    ctx.save();
    ctx.translate(px, 0);
    ctx.rotate(-tiltRad); // 秤盘竖直垂下
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-48, 86);
    ctx.moveTo(0, 0);
    ctx.lineTo(48, 86);
    ctx.stroke();

    // 秤盘弧形底托
    ctx.beginPath();
    ctx.arc(0, 86, 56, 0, Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.stroke();

    // 砝码柱形指示
    const hVal = 48 * clamp01(fillRatio);
    ctx.fillStyle = color;
    ctx.fillRect(-36, 84 - hVal, 72, hVal);

    drawCrispText(ctx, labelTop, 0, 165, { size: 28, color: SAHARA_PALETTE.textSecondary, weight: 700 });
    drawCrispText(ctx, labelVal, 0, 206, { size: 34, color, weight: 900 });
    ctx.restore();
  };

  drawPan(-armHalf, '暴雨冲刷流失', '-2.2万吨磷', SAHARA_PALETTE.rainCyan, 0.92);
  drawPan(
    armHalf,
    broken > 0.45 ? '树根锁死断供' : '沙尘快递补平',
    broken > 0.45 ? '0 吨补给' : '+2.2万吨磷',
    broken > 0.45 ? SAHARA_PALETTE.dangerRed : SAHARA_PALETTE.phosphorusGold,
    1 - broken * 0.92,
  );
  ctx.restore();

  // 断供警告飞叉（放在 cy + 275，彻底避开倾斜后左侧秤盘文字 cy + 206）
  if (broken > 0.4) {
    ctx.globalAlpha = baseAlpha * clamp01((broken - 0.4) / 0.35);
    drawCrispText(ctx, '养分缺口拉响警报 · 地球之肺渐渐饿瘦', cx, cy + 282, {
      size: 32,
      color: SAHARA_PALETTE.dangerRed,
      weight: 800,
    });
  }
  ctx.restore();
}

/**
 * 科普锚点②：第 3 幕“反照率”无框光学剧场
 * 黄沙（穿白衬衫 38% 反弹） vs 森林（穿黑外套 12% 反弹、88% 吸热变烤炉）
 */
export function drawAlbedoReflectionTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    forestSideReveal: number; // 0..1 右侧森林吸热显影强度
  },
): void {
  const { cx, cy, sec, forestSideReveal } = opts;
  const baseAlpha = ctx.globalAlpha;
  const rReveal = clamp01(forestSideReveal);

  ctx.save();
  drawCrispText(ctx, '科普锚点②  反照率＝穿白衬衫 vs 穿黑外套', cx, cy - 265, {
    size: 32,
    color: SAHARA_PALETTE.solarHeat,
    weight: 800,
  });

  // 顶部太阳光源几何图标
  const sunY = cy - 175;
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(cx, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10 + sec * 0.4;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 44, sunY + Math.sin(a) * 44);
    ctx.lineTo(cx + Math.cos(a) * 58, sunY + Math.sin(a) * 58);
    ctx.stroke();
  }

  // 左侧地表：浅色黄沙（反光约 38%）
  const leftX = cx - 210;
  const rightX = cx + 210;
  const groundY = cy + 68;

  // 绘制光线箭头辅助
  const drawRay = (x1: number, y1: number, x2: number, y2: number, color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * 18, y2 - Math.sin(ang - 0.45) * 18);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * 18, y2 - Math.sin(ang + 0.45) * 18);
    ctx.closePath();
    ctx.fill();
  };

  // 左侧波浪沙丘轮廓
  ctx.beginPath();
  ctx.moveTo(leftX - 150, groundY + 34);
  ctx.quadraticCurveTo(leftX - 45, groundY - 24, leftX + 45, groundY + 4);
  ctx.quadraticCurveTo(leftX + 110, groundY + 24, leftX + 150, groundY + 34);
  ctx.closePath();
  ctx.fillStyle = SAHARA_PALETTE.sandGold;
  ctx.fill();

  // 左侧入射光与大束反射光
  drawRay(cx - 28, sunY + 36, leftX + 10, groundY - 6, '#FDE047', 6);
  const pulseL = (sec * 1.4) % 1;
  drawRay(leftX + 10, groundY - 6, leftX - 95, sunY + 12 - pulseL * 18, '#FEF08A', 8);

  drawCrispText(ctx, '黄沙 · 像白衬衫', leftX, groundY + 86, {
    size: 30,
    color: SAHARA_PALETTE.sandPale,
  });
  drawCrispText(ctx, '反射 ~38% 阳光', leftX, groundY + 130, {
    size: 32,
    color: SAHARA_PALETTE.phosphorusGold,
    weight: 900,
  });

  // 右侧：深色森林（只反射 ~12%，88% 疯狂吸热）
  ctx.save();
  ctx.globalAlpha = baseAlpha * smoothstep(0, 0.35, rReveal);
  // 矢量树冠群
  for (let t = -2; t <= 2; t += 1) {
    const tx = rightX + t * 52;
    const th = 42 + (Math.abs(t) % 2) * 14;
    ctx.fillStyle = t % 2 === 0 ? '#14532D' : '#166534';
    ctx.beginPath();
    ctx.arc(tx, groundY - 12, th * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(rightX - 145, groundY + 6, 290, 28);

  // 右侧入射强光 + 极弱反射 + 红色地面蓄热烤炉光
  drawRay(cx + 28, sunY + 36, rightX - 10, groundY - 22, '#FDE047', 6);
  drawRay(rightX - 10, groundY - 22, rightX + 68, sunY + 56, 'rgba(254, 240, 138, 0.42)', 3);

  const heatPulse = 0.65 + 0.35 * Math.sin(sec * 5.0);
  const hg = ctx.createRadialGradient(rightX, groundY + 10, 10, rightX, groundY + 10, 145);
  hg.addColorStop(0, `rgba(249, 115, 22, ${0.58 * heatPulse})`);
  hg.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(rightX, groundY + 10, 145, 0, Math.PI * 2);
  ctx.fill();

  drawCrispText(ctx, '森林 · 像黑外套', rightX, groundY + 86, {
    size: 30,
    color: SAHARA_PALETTE.emeraldBright,
  });
  drawCrispText(ctx, '吸热暴增 · 仅反12%', rightX, groundY + 130, {
    size: 32,
    color: SAHARA_PALETTE.solarHeat,
    weight: 900,
  });
  ctx.restore();

  ctx.restore();
}

/**
 * 科普锚点④：第 4 幕“地球轨道微调＝每两万年轻轻点头”无框天文剧场
 */
export function drawEarthTiltCycleTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    nodPhase: number; // 0 = 今朝干燥偏向；1 = 万年前向太阳点头夏晒增强
  },
): void {
  const { cx, cy, sec, nodPhase } = opts;
  const p = clamp01(nodPhase);
  const tiltDeg = lerp(22.1, 24.5, p); // 岁差/地轴倾角微调示意（适度视觉夸张便于手机一眼看懂）
  const tiltRad = ((tiltDeg - 14) * Math.PI) / 180; // 强化角度变化让观众直观看出“点头”

  ctx.save();
  drawCrispText(ctx, '科普锚点④  地球轨道微调＝每两万年轻轻点头', cx, cy - 235, {
    size: 30,
    color: SAHARA_PALETTE.ancientBlue,
    weight: 800,
  });

  // 左侧太阳光照锥
  const sunX = cx - 280;
  const sunY = cy - 10;
  const cone = ctx.createLinearGradient(sunX, sunY, cx + 100, sunY);
  cone.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
  cone.addColorStop(0.75, 'rgba(249, 115, 22, 0.14)');
  cone.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(sunX + 20, sunY - 26);
  ctx.lineTo(cx + 85, sunY - 120);
  ctx.lineTo(cx + 85, sunY + 120);
  ctx.lineTo(sunX + 20, sunY + 26);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 36, 0, Math.PI * 2);
  ctx.fill();
  drawCrispText(ctx, '夏日阳光', sunX, sunY + 64, { size: 28, color: '#FDE047' });

  // 右侧微倾自转的地球示意
  const earthX = cx + 115;
  const earthY = cy - 10;
  const er = 112;

  ctx.save();
  ctx.translate(earthX, earthY);
  ctx.rotate(-tiltRad);

  // 地球球面
  const eg = ctx.createRadialGradient(-30, -30, 12, 0, 0, er);
  eg.addColorStop(0, '#1D4ED8');
  eg.addColorStop(1, '#0F172A');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(0, 0, er, 0, Math.PI * 2);
  ctx.fill();

  // 北非位置随点头呈绿/黄过渡
  ctx.fillStyle = p > 0.45 ? SAHARA_PALETTE.emeraldBright : SAHARA_PALETTE.sandGold;
  ctx.beginPath();
  ctx.ellipse(-18, -32, 42, 22, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // 贯穿南北极的自转轴
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -er - 36);
  ctx.lineTo(0, er + 36);
  ctx.stroke();

  // 进动点头摆动弧线箭头
  ctx.strokeStyle = SAHARA_PALETTE.ancientBlue;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -er - 24, 34, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const statusText = p > 0.5 ? '向太阳点头 · 北非多晒太阳 · 绿洲回归' : '慢慢点回去 · 雨带撤离 · 恢复沙海';
  const statusColor = p > 0.5 ? SAHARA_PALETTE.emeraldBright : SAHARA_PALETTE.sandGold;
  drawCrispText(ctx, statusText, cx, cy + 165, {
    size: 32,
    color: statusColor,
    weight: 800,
  });

  // 缓变对比提示
  const wave = Math.sin(sec * 2.2) * 0.5 + 0.5;
  drawCrispText(
    ctx,
    `自然节奏：~20,000 年周期（绝非一夜硬改）`,
    cx,
    cy + 218,
    { size: 28, color: wave > 0.5 ? SAHARA_PALETTE.textPrimary : SAHARA_PALETTE.textSecondary, weight: 700 },
  );
  ctx.restore();
}

/**
 * 第 5 幕：非洲“绿色长城”精准锁边方案（无框双区平衡剧场）
 */
export function drawGreenWallBalanceTheater(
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
  drawCrispText(ctx, '破局智慧 · 只在南缘“精准锁边”', cx, cy - 175, {
    size: 36,
    color: SAHARA_PALETTE.emeraldBright,
    weight: 900,
  });

  // 左侧：保留撒哈拉核心化肥出口库（用柔和宽外框包容文字，不穿心压字）
  const lx = cx - 220;
  ctx.save();
  ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(lx, cy - 32, 148 * p, 64 * p, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  drawCrispText(ctx, '北侧撒哈拉', lx, cy - 54, { size: 30, color: SAHARA_PALETTE.sandPale });
  drawCrispText(ctx, '留住磷肥出口', lx, cy - 10, { size: 30, color: SAHARA_PALETTE.phosphorusGold, weight: 900 });

  // 中间双向稳定连接符号
  drawCrispText(ctx, '+', cx, cy - 32, { size: 50, color: SAHARA_PALETTE.textPrimary, weight: 900 });

  // 右侧：8,000 km 绿色长城守住农田
  const rx = cx + 220;
  ctx.save();
  ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(rx, cy - 32, 162 * p, 64 * p, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  drawCrispText(ctx, '南缘 8000 km 绿墙', rx, cy - 54, { size: 28, color: '#A7F3D0' });
  drawCrispText(ctx, '挡住沙化护农田', rx, cy - 10, { size: 30, color: SAHARA_PALETTE.emeraldBright, weight: 900 });

  // 底部总纲
  drawCrispText(ctx, '不消灭荒漠，只守护生态与生计的平衡', cx, cy + 96, {
    size: 32,
    color: SAHARA_PALETTE.textPrimary,
    weight: 800,
  });
  ctx.restore();
}

/** 结尾高可读科研文献致谢剧场 */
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
  drawCrispText(ctx, '地球没有一块多余的拼图', w / 2, 430, {
    size: 56,
    color: SAHARA_PALETTE.sandGold,
    weight: 900,
  });
  drawCrispText(ctx, '如果明天把改造按钮交给你，你还会按下吗？', w / 2, 515, {
    size: 34,
    color: SAHARA_PALETTE.textPrimary,
    weight: 700,
  });

  // 细分割线
  ctx.strokeStyle = 'rgba(244, 185, 86, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(140, 600);
  ctx.lineTo(w - 140, 600);
  ctx.stroke();

  drawCrispText(ctx, '本期核心科学实证与文献索引', w / 2, 665, {
    size: 32,
    color: SAHARA_PALETTE.rainCyan,
    weight: 800,
  });

  citations.forEach((line, idx) => {
    const lineAlpha = clamp01((p - idx * 0.12) / 0.35);
    ctx.save();
    ctx.globalAlpha = baseAlpha * lineAlpha;
    drawCrispText(ctx, line, 72, 755 + idx * 102, {
      size: 28,
      color: SAHARA_PALETTE.textSecondary,
      align: 'left',
      weight: 600,
      maxWidth: 870,
    });
    ctx.restore();
  });

  drawCrispText(ctx, 'VIBE 科普大赏 · 下一期：你想推演什么“假如”？', w / 2, 1250, {
    size: 32,
    color: SAHARA_PALETTE.emeraldBright,
    weight: 800,
  });
  ctx.restore();
}
