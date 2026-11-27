/**
 * motion_v9_kit.ts — Vibe 知识大赏 v9.0 鲜活历史叙事、古籍竹简、宋锦古画与兵棋推演套件
 * 完全向后兼容导出 motion_v8_kit（及 v7 / v6 / v5 全部接口），并新增 6 组历史博弈与文化演戏组件：
 *   1. drawBambooScrollCalligraphy — 竹简/帛书卷轴动态展开 + 古文原典高亮 + 白话锐评 + 朱砂篆印
 *   2. drawClassicalPortraitMedallion — 宋锦绫边博物馆级古画人物装裱框（支持双雄 VS 对峙）
 *   3. drawTacticalToken & drawMarchingArrow — 立体木质/青铜兵棋将印（支持翻棋归汉变色）、城池与进军箭阵
 *   4. drawPowerBalanceScale — 动态倾斜的国力/粮道杠杆天平
 *   5. drawParallelTimelineFork — 平行历史分叉时间轴（原历史悲剧暗轨 VS 推演新史赤金亮轨）
 *   6. drawTorchEmbersOverlay — 克制的战火烽燧微粒光尘层
 */

import {
  clamp01,
  drawWaxSealStamp,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  noise2D,
  seededRandV8,
  smoothstep,
} from './motion_v8_kit';

export * from './motion_v8_kit';

/**
 * 1. 竹简/帛书卷轴古文原典剧场（边卷边写 + 关键金句亮色 + 底部白话一句话锐评 + 朱砂出处印）
 */
export function drawBambooScrollCalligraphy(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    openProgress: number; // 0..1 卷轴展开并逐句书写
    sourceTitle: string;  // 如《前出师表 · 公元227年》
    quoteLines: string[]; // 1–3 行原典古文
    highlightWord?: string;
    plainGloss: string;   // 一句话秒懂大白话
    sealLabel?: string;   // 右下角朱砂小印，如「汉史」
    isLight?: boolean;
  },
): void {
  const {
    cx,
    cy,
    w,
    h,
    openProgress,
    sourceTitle,
    quoteLines,
    highlightWord,
    plainGloss,
    sealLabel = '正史',
    isLight = false,
  } = opts;
  const p = easeOutCubic(clamp01(openProgress));
  if (p <= 0.01) return;

  const curW = lerp(90, w, smoothstep(0, 0.42, p));
  const x0 = cx - curW * 0.5;
  const y0 = cy - h * 0.5;

  ctx.save();
  // 卷轴投影与宣纸/竹简主体
  ctx.shadowColor = isLight ? 'rgba(30, 22, 12, 0.22)' : 'rgba(0, 0, 0, 0.62)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;

  const bg = ctx.createLinearGradient(x0, y0, x0, y0 + h);
  bg.addColorStop(0, '#EFE4CA');
  bg.addColorStop(0.5, '#F6EED9');
  bg.addColorStop(1, '#E5D4AF');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x0, y0, curW, h, 10);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 裁切内部绘竹简竖纹与双道编绳（韦编）
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, curW, h, 10);
  ctx.clip();

  const slatW = 36;
  ctx.strokeStyle = 'rgba(130, 96, 48, 0.14)';
  ctx.lineWidth = 1.2;
  for (let sx = x0 + slatW; sx < x0 + curW; sx += slatW) {
    ctx.beginPath();
    ctx.moveTo(sx, y0);
    ctx.lineTo(sx, y0 + h);
    ctx.stroke();
  }

  // 上下两条丝麻编绳横纹
  ctx.strokeStyle = 'rgba(145, 92, 42, 0.34)';
  ctx.lineWidth = 2.6;
  for (const ry of [y0 + 28, y0 + h - 28]) {
    ctx.beginPath();
    ctx.moveTo(x0, ry);
    ctx.lineTo(x0 + curW, ry);
    ctx.stroke();
  }

  // 文字逐句优雅显现
  const textP = smoothstep(0.22, 0.85, p);
  if (textP > 0.02) {
    ctx.globalAlpha *= textP;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 顶部典籍出处胶囊
    ctx.font = '700 26px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#7C4D1E';
    ctx.fillText(sourceTitle, cx, y0 + 58, w - 70);

    // 古文原典衬线大字
    const lineCount = Math.max(1, quoteLines.length);
    const bodyTop = cy - (lineCount - 1) * 28 - 10;
    ctx.font = '800 38px "Noto Serif SC", "Songti SC", Georgia, serif';

    quoteLines.forEach((line, idx) => {
      const ly = bodyTop + idx * 54;
      const lineReveal = smoothstep(idx * 0.14, Math.min(1, idx * 0.14 + 0.55), textP);
      ctx.save();
      ctx.globalAlpha *= lineReveal;
      if (highlightWord && line.includes(highlightWord)) {
        const hiIdx = line.indexOf(highlightWord);
        const pre = line.slice(0, hiIdx);
        const post = line.slice(hiIdx + highlightWord.length);
        const fullW = ctx.measureText(line).width;
        const preW = ctx.measureText(pre).width;
        const hiW = ctx.measureText(highlightWord).width;
        let px = cx - fullW / 2;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#241B12';
        ctx.fillText(pre, px, ly);
        px += preW;
        ctx.fillStyle = '#B91C1C';
        ctx.fillText(highlightWord, px, ly);
        px += hiW;
        ctx.fillStyle = '#241B12';
        ctx.fillText(post, px, ly);
      } else {
        ctx.fillStyle = '#241B12';
        ctx.fillText(line, cx, ly, w - 68);
      }
      ctx.restore();
    });

    // 底部白话锋利注释
    const glossY = y0 + h - 62;
    ctx.strokeStyle = 'rgba(130, 96, 48, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - curW * 0.34, glossY - 30);
    ctx.lineTo(cx + curW * 0.34, glossY - 30);
    ctx.stroke();

    ctx.font = '700 26px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#0F594E';
    ctx.fillText(plainGloss, cx - 26, glossY, Math.max(120, w - 185));
  }
  ctx.restore();

  // 左右两侧木质圆柱卷轴轴柄
  for (const rodX of [x0 - 10, x0 + curW - 10]) {
    const rg = ctx.createLinearGradient(rodX, 0, rodX + 20, 0);
    rg.addColorStop(0, '#4B2E16');
    rg.addColorStop(0.45, '#9A6B3B');
    rg.addColorStop(1, '#3A210E');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.roundRect(rodX, y0 - 16, 20, h + 32, 8);
    ctx.fill();

    // 上下赤金轴头
    ctx.fillStyle = '#D9B467';
    ctx.beginPath();
    ctx.roundRect(rodX - 2, y0 - 20, 24, 14, 4);
    ctx.roundRect(rodX - 2, y0 + h + 6, 24, 14, 4);
    ctx.fill();
  }

  // 右下朱砂篆印
  if (p > 0.65 && sealLabel) {
    drawWaxSealStamp(ctx, {
      x: x0 + curW - 56,
      y: y0 + h - 54,
      label: sealLabel,
      dt: (p - 0.65) * 2.2,
      size: 62,
      angleRad: -0.1,
      color: '#B91C1C',
    });
  }
  ctx.restore();
}

/**
 * 2. 宋锦绫边博物馆古画人物装裱框（支持人物肖像 object-fit cover + 头部防裁 + 竖式官职铭牌）
 */
export function drawClassicalPortraitMedallion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    progress: number;
    nameTitle: string;   // 如「诸葛亮 · 蜀汉丞相」
    eraOrRole: string;   // 如「明人绘《南薰殿本》」
    accentColor?: string;
    isLight?: boolean;
    focusYBias?: number; // 默认 0.20 优先保护古画人物头冠不被裁剪
  },
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const {
    x,
    y,
    w,
    h,
    progress,
    nameTitle,
    eraOrRole,
    accentColor = '#C9A96A',
    isLight = false,
    focusYBias = 0.2,
  } = opts;
  const p = easeOutCubic(clamp01(progress));

  ctx.save();
  // 外层宋锦托裱框阴影
  ctx.shadowColor = isLight ? 'rgba(30, 22, 12, 0.24)' : 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = isLight ? '#E7DEC8' : '#1E1A16';
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 10, w + 20, h + 20, 14);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.clip();

  const zoom = lerp(1.01, 1.09, p);
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / h;
  let drawW = w * zoom;
  let drawH = drawW / imgAspect;
  if (imgAspect > boxAspect) {
    drawH = h * zoom;
    drawW = drawH * imgAspect;
  }
  const dx = x + (w - drawW) * 0.5;
  const dy = y + (h - drawH) * (imgAspect < boxAspect ? focusYBias : 0.45);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // 底部渐变铭牌衬底
  const botG = ctx.createLinearGradient(0, y + h * 0.62, 0, y + h);
  botG.addColorStop(0, 'rgba(12, 10, 8, 0)');
  botG.addColorStop(1, 'rgba(12, 10, 8, 0.84)');
  ctx.fillStyle = botG;
  ctx.fillRect(x, y + h * 0.62, w, h * 0.38);

  // 右上微暗衬底保古画来源清晰
  const topG = ctx.createLinearGradient(0, y, 0, y + 62);
  topG.addColorStop(0, 'rgba(12, 10, 8, 0.62)');
  topG.addColorStop(1, 'rgba(12, 10, 8, 0)');
  ctx.fillStyle = topG;
  ctx.fillRect(x, y, w, 62);
  ctx.restore();

  // 金线内框 + 宋锦铭牌文字
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.font = '600 24px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(248, 244, 232, 0.88)';
  ctx.fillText(eraOrRole, x + 18, y + 30, w - 36);

  ctx.font = '800 32px "Noto Serif SC", "Songti SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF7DF';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 10;
  ctx.fillText(nameTitle, x + w * 0.5, y + h - 34, w - 36);
  ctx.restore();
}

/**
 * 3A. 立体木质/青铜兵棋将印（支持翻棋变色：青蓝「魏」翻转为朱红烫金「汉」，带归汉冲击波环）
 */
export function drawTacticalToken(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    label: string;       // 城池或阵营字「汉」「魏」「长安」
    subTag?: string;     // 城池名称「天水」「街亭」
    faction: 'han' | 'wei' | 'wu';
    flipToHanProgress?: number; // 0 = 原阵营，1 = 完整翻转为朱红大汉将印
    radius?: number;
    scale?: number;
    isLight?: boolean;
  },
): void {
  const {
    x,
    y,
    label,
    subTag,
    faction,
    flipToHanProgress = 0,
    radius = 30,
    scale = 1,
    isLight = false,
  } = opts;
  const fp = clamp01(flipToHanProgress);
  const flipScaleX = fp > 0 && fp < 1 ? Math.max(0.14, Math.abs(Math.cos(fp * Math.PI))) : 1;
  const showHan = faction === 'han' || fp >= 0.5;

  const rimColor = showHan ? '#F5D78E' : faction === 'wei' ? '#93C5FD' : '#6EE7B7';
  const fillInner = showHan ? '#B91C1C' : faction === 'wei' ? '#1E3A8A' : '#065F46';

  ctx.save();
  // 翻棋瞬间扩散冲击波环
  if (fp > 0.48 && fp < 0.96) {
    const waveP = (fp - 0.48) / 0.48;
    ctx.strokeStyle = '#F5D78E';
    ctx.globalAlpha = (1 - waveP) * 0.72;
    ctx.lineWidth = 3 * (1 - waveP);
    ctx.beginPath();
    ctx.arc(x, y, radius * (1.1 + waveP * 1.35), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.translate(x, y);
  ctx.scale(scale * flipScaleX, scale);

  // 厚重棋身投影与底座立体边
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#2A1D12';
  ctx.beginPath();
  ctx.arc(0, 5, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = fillInner;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 235, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = `900 ${Math.round(radius * 0.92)}px "Noto Serif SC", "Songti SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFF9E8';
  ctx.fillText(showHan && label === '魏' ? '汉' : label, 0, 2);
  ctx.restore();

  if (subTag) {
    ctx.save();
    ctx.font = '800 26px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isLight ? 'rgba(246, 242, 233, 0.94)' : 'rgba(8, 12, 20, 0.92)';
    ctx.lineWidth = 5;
    ctx.fillStyle = isLight ? '#172330' : '#F8FAFC';
    ctx.strokeText(subTag, x, y + radius * scale + 24);
    ctx.fillText(subTag, x, y + radius * scale + 24);
    ctx.restore();
  }
}

/**
 * 3B. 动态行军箭头与扬尘微粒箭阵（用于进军关中、钳形合围与受阻折返）
 */
export function drawMarchingArrow(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  sec: number,
  opts: {
    progress: number;
    color: string;
    glowColor?: string;
    width?: number;
    dashed?: boolean;
  },
): void {
  if (pts.length < 2) return;
  const p = clamp01(opts.progress);
  if (p <= 0.02) return;
  const width = opts.width ?? 7;

  const totalSegs = pts.length - 1;
  const exactPos = totalSegs * p;
  const full = Math.floor(exactPos);
  const frac = exactPos - full;

  ctx.save();
  if (opts.glowColor) {
    ctx.shadowColor = opts.glowColor;
    ctx.shadowBlur = 14;
  }
  ctx.strokeStyle = opts.color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (opts.dashed) {
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -sec * 85;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= full && i < pts.length; i += 1) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  let tipX = pts[Math.min(pts.length - 1, full)][0];
  let tipY = pts[Math.min(pts.length - 1, full)][1];
  let prevX = pts[Math.max(0, full - 1)][0];
  let prevY = pts[Math.max(0, full - 1)][1];

  if (full < totalSegs && frac > 0.001) {
    const a = pts[full];
    const b = pts[full + 1];
    tipX = lerp(a[0], b[0], frac);
    tipY = lerp(a[1], b[1], frac);
    prevX = a[0];
    prevY = a[1];
    ctx.lineTo(tipX, tipY);
  }
  ctx.stroke();

  // 锋利锋镝箭头
  if (p > 0.1) {
    const ang = Math.atan2(tipY - prevY, tipX - prevX);
    ctx.setLineDash([]);
    ctx.fillStyle = opts.color;
    ctx.beginPath();
    ctx.moveTo(tipX + Math.cos(ang) * 14, tipY + Math.sin(ang) * 14);
    ctx.lineTo(tipX - Math.cos(ang - 0.5) * 24, tipY - Math.sin(ang - 0.5) * 24);
    ctx.lineTo(tipX - Math.cos(ang) * 8, tipY - Math.sin(ang) * 8);
    ctx.lineTo(tipX - Math.cos(ang + 0.5) * 24, tipY - Math.sin(ang + 0.5) * 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 4. 动态倾斜国力/兵力天平（视觉化展现 94万 VS 443万 的悬殊博弈与逆转平衡）
 */
export function drawPowerBalanceScale(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    tiltAngle: number; // 弧度：负值左升右沉（右重），0 = 均势对峙
    leftTitle: string;
    leftMetric: string;
    leftSub: string;
    leftColor?: string;
    rightTitle: string;
    rightMetric: string;
    rightSub: string;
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
    leftColor = '#E05344',
    rightTitle,
    rightMetric,
    rightSub,
    rightColor = '#60A5FA',
    isLight = false,
  } = opts;
  const armHalf = w * 0.42;
  const textPrimary = isLight ? '#172330' : '#F8FAFC';
  const beamColor = isLight ? '#5C4426' : '#E6C378';

  ctx.save();
  // 中央三角青铜支座
  ctx.fillStyle = beamColor;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 28, cy + 165);
  ctx.lineTo(cx + 28, cy + 165);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isLight ? '#3B2C1A' : '#B38232';
  ctx.beginPath();
  ctx.roundRect(cx - 120, cy + 162, 240, 16, 6);
  ctx.fill();

  // 倾斜横梁
  const lx = cx - Math.cos(tiltAngle) * armHalf;
  const ly = cy - Math.sin(tiltAngle) * armHalf;
  const rx = cx + Math.cos(tiltAngle) * armHalf;
  const ry = cy + Math.sin(tiltAngle) * armHalf;

  ctx.strokeStyle = beamColor;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.fillStyle = '#FFF6DF';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  const drawPan = (
    px: number,
    py: number,
    title: string,
    metric: string,
    sub: string,
    accent: string,
  ) => {
    const panY = py + 115;
    ctx.strokeStyle = 'rgba(230, 195, 120, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 88, panY);
    ctx.moveTo(px, py);
    ctx.lineTo(px + 88, panY);
    ctx.stroke();

    // 秤盘底座弧
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px - 105, panY);
    ctx.quadraticCurveTo(px, panY + 34, px + 105, panY);
    ctx.stroke();

    // 秤盘内数字与标牌（抬高纵距，确保大号指标完全位于弧形秤盘上方不压线）
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(title, px, panY - 84);

    ctx.font = '900 54px "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = textPrimary;
    ctx.fillText(metric, px, panY - 32);

    ctx.font = '700 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = isLight ? '#475569' : '#CBD5E1';
    ctx.fillText(sub, px, panY + 54);
  };

  drawPan(lx, ly, leftTitle, leftMetric, leftSub, leftColor);
  drawPan(rx, ry, rightTitle, rightMetric, rightSub, rightColor);
  ctx.restore();
}

/**
 * 5. 双轨平行历史分叉时间轴（下轨暗红真实悲剧链 VS 上轨赤金推演新史链）
 */
export function drawParallelTimelineFork(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    cy: number;
    w: number;
    progress: number; // 0..1 同步推进两条平行命运线
    startYearLabel: string;
    upperNodes: { year: string; title: string }[];
    lowerNodes: { year: string; title: string }[];
    upperTrackLabel?: string;
    lowerTrackLabel?: string;
    sealLabel?: string;
  },
): void {
  const {
    x,
    cy,
    w,
    progress,
    startYearLabel,
    upperNodes,
    lowerNodes,
    upperTrackLabel = '推演新史 · 大一统王道',
    lowerTrackLabel = '原历史线 · 三百年悲剧',
    sealLabel = '改写',
  } = opts;
  const p = clamp01(progress);
  const splitX = x + 135;
  const endX = x + w;
  const upperY = cy - 155;
  const lowerY = cy + 165;

  ctx.save();
  // 分叉起点锚定
  ctx.fillStyle = '#F5D78E';
  ctx.beginPath();
  ctx.arc(x + 42, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '900 28px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5D78E';
  ctx.fillText(startYearLabel, x + 42, cy + 40);

  // 绘制双轨路径
  const drawBranch = (
    targetY: number,
    lineColor: string,
    glow: string,
    nodes: { year: string; title: string }[],
    isUpper: boolean,
  ) => {
    const trackP = smoothstep(0.06, 0.86, p);
    const drawX = lerp(x + 42, endX, easeInOutCubic(trackP));

    ctx.save();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = isUpper ? 5 : 3.5;
    ctx.shadowColor = glow;
    ctx.shadowBlur = isUpper ? 14 : 6;
    if (!isUpper) ctx.setLineDash([10, 8]);

    ctx.beginPath();
    ctx.moveTo(x + 42, cy);
    if (drawX <= splitX) {
      const k = (drawX - (x + 42)) / Math.max(1, splitX - (x + 42));
      ctx.lineTo(drawX, lerp(cy, targetY, k));
    } else {
      ctx.bezierCurveTo(x + 95, cy, splitX - 35, targetY, splitX, targetY);
      ctx.lineTo(drawX, targetY);
    }
    ctx.stroke();
    ctx.restore();

    // 各历史节点灯珠与短标签
    nodes.forEach((nd, idx) => {
      const nx = lerp(splitX + 60, endX - 24, idx / Math.max(1, nodes.length - 1));
      const threshold = (nx - (x + 42)) / Math.max(1, endX - (x + 42));
      const nodeP = smoothstep(threshold * 0.72, threshold * 0.72 + 0.22, trackP);
      if (nodeP <= 0.02) return;

      ctx.save();
      ctx.globalAlpha *= nodeP;
      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(nx, targetY, isUpper ? 11 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9E8';
      ctx.beginPath();
      ctx.arc(nx, targetY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.font = '800 26px "Noto Serif SC", serif';
      ctx.fillStyle = isUpper ? '#F5D78E' : '#FCA5A5';
      ctx.fillText(nd.year, nx, targetY + (isUpper ? -38 : 38));

      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = isUpper ? '#F8FAFC' : '#CBD5E1';
      ctx.fillText(nd.title, nx, targetY + (isUpper ? -76 : 78));
      ctx.restore();
    });
  };

  drawBranch(lowerY, '#DC2626', 'rgba(220, 38, 38, 0.38)', lowerNodes, false);
  drawBranch(upperY, '#F5D78E', 'rgba(245, 215, 142, 0.65)', upperNodes, true);

  // 左右轨道属性小标题
  ctx.textAlign = 'left';
  ctx.font = '800 26px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#F5D78E';
  ctx.fillText(upperTrackLabel, splitX, upperY - 122);
  ctx.fillStyle = '#F87171';
  ctx.fillText(lowerTrackLabel, splitX, lowerY + 124);

  if (p > 0.72 && sealLabel) {
    drawWaxSealStamp(ctx, {
      x: cxPosFrom(x, w),
      y: upperY + 62,
      label: sealLabel,
      dt: (p - 0.72) * 2.5,
      size: 92,
      angleRad: -0.14,
      color: '#B91C1C',
    });
  }
  ctx.restore();
}

function cxPosFrom(x: number, w: number): number {
  return x + w * 0.84;
}

/**
 * 6. 克制的战火烽燧微粒光尘层（不超过 22 粒，绝不杂乱）
 */
export function drawTorchEmbersOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  color = '#F59E0B',
  count = 20,
): void {
  const n = Math.min(24, count);
  const rand = seededRandV8(228);
  ctx.save();
  for (let i = 0; i < n; i += 1) {
    const baseX = rand() * w;
    const speed = 0.08 + rand() * 0.14;
    const phase = (rand() + sec * speed) % 1;
    const px = baseX + (noise2D('ember_x', i * 0.4, sec * 0.35) - 0.5) * 48;
    const py = lerp(h * 0.88, h * 0.14, phase);
    const alpha = Math.sin(phase * Math.PI) * (0.28 + rand() * 0.25);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + rand() * 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
