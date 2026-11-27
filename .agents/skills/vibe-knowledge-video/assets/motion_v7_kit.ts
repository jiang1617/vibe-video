/**
 * motion_v7_kit.ts — Vibe 知识大赏 v7.0 导演光影、五域非暗黑背景与流体动效套件
 * 完全向后兼容导出 motion_v6_kit（以及 motion_v5_kit）全部接口，
 * 并新增：
 *   1. 五域自适应大气舞台（xuan_paper / mist_jade / frost_slate / amber_loess / twilight_indigo）
 *   2. getStageInkPalette(isLight) — 浅底深墨靛 / 深底雪白 自动对比度适配
 *   3. evaluateDirectorShot — 远/中/特三档景别推拉与三分法微运镜
 *   4. drawProgressivePolyline & drawStreamlineRibbon — 等值线自绘与流体气象带
 *   5. drawEditorialPhotoPlate — 国家地理杂志风浅底无僵硬黑框照片融合
 *   6. drawInkWashWipe / drawCurtainSplitOverlay / drawCloudPartRing — 双层零黑缝内容转场
 *   7. drawEditorialSubtitleVeil — 浅彩背景底部字幕柔雾护眼衬带
 */

import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  noise2D,
  smoothstep,
} from './motion_v6_kit';

export * from './motion_v6_kit';

export type AtmospherePreset =
  | 'xuan_paper'
  | 'mist_jade'
  | 'frost_slate'
  | 'amber_loess'
  | 'twilight_indigo';

export interface AtmosphereTheme {
  preset: AtmospherePreset;
  isLight: boolean;
  topBg: string;
  midBg: string;
  bottomBg: string;
  ambientGlowRgba: string;
  contourColor: string;
  particleColor: string;
  sunbeamRgba: string;
}

export const ATMOSPHERE_THEMES: Record<AtmospherePreset, AtmosphereTheme> = {
  xuan_paper: {
    preset: 'xuan_paper',
    isLight: true,
    topBg: '#F6F2E9',
    midBg: '#EEE7D8',
    bottomBg: '#E4DAC5',
    ambientGlowRgba: 'rgba(217, 155, 67, 0.16)',
    contourColor: 'rgba(92, 74, 52, 0.06)',
    particleColor: 'rgba(139, 107, 68, 0.22)',
    sunbeamRgba: 'rgba(255, 248, 231, 0.42)',
  },
  mist_jade: {
    preset: 'mist_jade',
    isLight: true,
    topBg: '#ECF4F1',
    midBg: '#DFECE7',
    bottomBg: '#CDDFD8',
    ambientGlowRgba: 'rgba(15, 118, 110, 0.12)',
    contourColor: 'rgba(20, 62, 56, 0.065)',
    particleColor: 'rgba(15, 118, 110, 0.20)',
    sunbeamRgba: 'rgba(248, 253, 250, 0.45)',
  },
  frost_slate: {
    preset: 'frost_slate',
    isLight: true,
    topBg: '#E5EDF5',
    midBg: '#D4E1EE',
    bottomBg: '#BECEE0',
    ambientGlowRgba: 'rgba(37, 99, 235, 0.10)',
    contourColor: 'rgba(30, 58, 95, 0.065)',
    particleColor: 'rgba(59, 130, 246, 0.22)',
    sunbeamRgba: 'rgba(248, 251, 255, 0.40)',
  },
  amber_loess: {
    preset: 'amber_loess',
    isLight: true,
    topBg: '#F4EAD7',
    midBg: '#EBDCBE',
    bottomBg: '#DDC6A2',
    ambientGlowRgba: 'rgba(217, 119, 6, 0.14)',
    contourColor: 'rgba(120, 74, 28, 0.065)',
    particleColor: 'rgba(180, 103, 35, 0.24)',
    sunbeamRgba: 'rgba(255, 247, 224, 0.44)',
  },
  twilight_indigo: {
    preset: 'twilight_indigo',
    isLight: false,
    topBg: '#1C2E45',
    midBg: '#122033',
    bottomBg: '#09121F',
    ambientGlowRgba: 'rgba(245, 158, 11, 0.18)',
    contourColor: 'rgba(148, 197, 232, 0.07)',
    particleColor: 'rgba(253, 230, 138, 0.24)',
    sunbeamRgba: 'rgba(251, 191, 36, 0.14)',
  },
};

export interface StageInkPalette {
  isLight: boolean;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  strokeHalo: string;
  accentWarm: string;
  accentDanger: string;
  accentJade: string;
  accentCool: string;
  accentGold: string;
  ruleLine: string;
  hudPillBg: string;
  hudPillBorder: string;
}

export function getStageInkPalette(isLight: boolean): StageInkPalette {
  if (isLight) {
    return {
      isLight: true,
      textPrimary: '#142131',
      textSecondary: '#2F445C',
      textMuted: '#51667E',
      strokeHalo: 'rgba(250, 248, 243, 0.94)',
      accentWarm: '#B45309',
      accentDanger: '#B91C1C',
      accentJade: '#0F766E',
      accentCool: '#0369A1',
      accentGold: '#9A6312',
      ruleLine: 'rgba(20, 33, 49, 0.20)',
      hudPillBg: 'rgba(20, 33, 49, 0.08)',
      hudPillBorder: 'rgba(20, 33, 49, 0.42)',
    };
  }
  return {
    isLight: false,
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    strokeHalo: 'rgba(6, 12, 22, 0.92)',
    accentWarm: '#F59E0B',
    accentDanger: '#FB7185',
    accentJade: '#34D399',
    accentCool: '#38BDF8',
    accentGold: '#FBBF24',
    ruleLine: 'rgba(226, 232, 240, 0.24)',
    hudPillBg: 'rgba(251, 191, 36, 0.14)',
    hudPillBorder: 'rgba(251, 191, 36, 0.65)',
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpHex(a: string, b: string, t: number): string {
  const k = clamp01(t);
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, k));
  const g = Math.round(lerp(ag, bg, k));
  const bl = Math.round(lerp(ab, bb, k));
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * 绘制三层微视差、不杂乱的大气光影舞台背景（遵守 70-20-10 法则：背景纹理 <= 0.08 透明度）
 */
export function drawAtmosphericStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  preset: AtmospherePreset,
  opts?: {
    nextPreset?: AtmospherePreset;
    blendToNext?: number; // 0..1 幕末背景平滑色温衔接
    ridgePresence?: number; // 0..1 山峦剪影微视差存在度（可用于随山消退）
  },
): void {
  const baseAlpha = ctx.globalAlpha;
  const thA = ATMOSPHERE_THEMES[preset];
  const thB = opts?.nextPreset ? ATMOSPHERE_THEMES[opts.nextPreset] : thA;
  const blend = clamp01(opts?.blendToNext ?? 0);

  // Layer 1：70% 远景天光渐变
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, lerpHex(thA.topBg, thB.topBg, blend));
  g.addColorStop(0.52, lerpHex(thA.midBg, thB.midBg, blend));
  g.addColorStop(1, lerpHex(thA.bottomBg, thB.bottomBg, blend));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // 顶部柔和环境光晕
  const halo = ctx.createRadialGradient(w * 0.45, h * 0.24, 30, w * 0.48, h * 0.36, w * 0.88);
  halo.addColorStop(0, blend > 0.5 ? thB.ambientGlowRgba : thA.ambientGlowRgba);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Layer 2：中景极克制等高线/远山纸纹（严格 <= 0.075 绝不抢戏）
  const ridgeScale = clamp01(opts?.ridgePresence ?? 1);
  ctx.save();
  ctx.strokeStyle = blend > 0.5 ? thB.contourColor : thA.contourColor;
  ctx.lineWidth = 1.6;
  const bands = 5;
  for (let b = 0; b < bands; b += 1) {
    const baseY = h * (0.28 + b * 0.13);
    ctx.beginPath();
    for (let x = -40; x <= w + 40; x += 48) {
      const n = noise2D(`atmo_contour_${b}`, x * 0.0022, sec * 0.05) - 0.5;
      const mountainBump =
        ridgeScale * Math.exp(-Math.pow((x - w * 0.5) / (w * 0.34), 2)) * (b === 1 ? -46 : -24);
      const y = baseY + n * 48 + mountainBump;
      if (x <= -40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Layer 3：晨曦/破晓斜射光束微呼吸
  drawSunbeamVeil(ctx, w, h, sec, blend > 0.5 ? thB.sunbeamRgba : thA.sunbeamRgba);

  // Layer 4：极稀疏前景微粒（26粒以内，防杂乱）
  ctx.save();
  const pCol = blend > 0.5 ? thB.particleColor : thA.particleColor;
  for (let i = 0; i < 26; i += 1) {
    const px = ((i * 213.7 + sec * (8 + (i % 4) * 3)) % (w + 40)) - 20;
    const py = ((noise2D('atmo_p', i * 0.77, sec * 0.03) * 0.85 + 0.08) * h) % h;
    const rad = 1.5 + (i % 3) * 0.9;
    ctx.globalAlpha = baseAlpha * (0.38 + 0.32 * Math.sin(sec * 1.2 + i));
    ctx.fillStyle = pCol;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 斜向柔光天光纱幕 */
export function drawSunbeamVeil(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  beamRgba = 'rgba(255, 248, 231, 0.38)',
): void {
  const baseAlpha = ctx.globalAlpha;
  const sway = Math.sin(sec * 0.45) * 45;
  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.75;
  const grad = ctx.createLinearGradient(w * 0.15 + sway, 0, w * 0.72 + sway, h * 0.65);
  grad.addColorStop(0, beamRgba);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(w * 0.05 + sway, 0);
  ctx.lineTo(w * 0.46 + sway, 0);
  ctx.lineTo(w * 0.95 + sway, h * 0.72);
  ctx.lineTo(w * 0.35 + sway, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 底部字幕柔雾护眼衬带（确保浅底、实拍、暮光等复杂切换下双语字幕极高可读性且不形成生硬黑块）
 */
export function drawEditorialSubtitleVeil(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isLight: boolean,
  yStartRatio = 0.72,
): void {
  ctx.save();
  const yStart = h * yStartRatio;
  const veil = ctx.createLinearGradient(0, yStart, 0, h);
  if (isLight) {
    veil.addColorStop(0, 'rgba(246, 242, 233, 0)');
    veil.addColorStop(0.42, 'rgba(246, 242, 233, 0.58)');
    veil.addColorStop(1, 'rgba(232, 224, 208, 0.84)');
  } else {
    veil.addColorStop(0, 'rgba(5, 10, 18, 0)');
    veil.addColorStop(0.45, 'rgba(5, 10, 18, 0.55)');
    veil.addColorStop(1, 'rgba(5, 10, 18, 0.85)');
  }
  ctx.fillStyle = veil;
  ctx.fillRect(0, yStart, w, h - yStart);
  ctx.restore();
}

export interface DirectorShotKeyframe {
  tNorm: number; // 0..1 幕内归一化进度
  scale: number; // 例如 1.00 (远景) -> 1.06 (中景) -> 1.13 (特写)
  panX: number;
  panY: number;
}

/**
 * 导演三档景别微运镜插值器（全周期平滑缓动推拉，绝不静止卡顿）
 */
export function evaluateDirectorShot(
  sec: number,
  startSec: number,
  endSec: number,
  keyframes: DirectorShotKeyframe[],
): { scale: number; panX: number; panY: number } {
  if (keyframes.length === 0) return { scale: 1, panX: 0, panY: 0 };
  if (keyframes.length === 1) return { ...keyframes[0] };

  const dur = Math.max(0.01, endSec - startSec);
  const tn = clamp01((sec - startSec) / dur);

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const k0 = keyframes[i];
    const k1 = keyframes[i + 1];
    if (tn >= k0.tNorm && tn <= k1.tNorm) {
      const local = easeInOutCubic(clamp01((tn - k0.tNorm) / Math.max(0.001, k1.tNorm - k0.tNorm)));
      return {
        scale: lerp(k0.scale, k1.scale, local),
        panX: lerp(k0.panX, k1.panX, local),
        panY: lerp(k0.panY, k1.panY, local),
      };
    }
  }
  const last = keyframes[keyframes.length - 1];
  return { scale: last.scale, panX: last.panX, panY: last.panY };
}

/**
 * 渐进式矢量路径自绘（用于等温线、河流、山脉脊线、数据成长曲线）
 */
export function drawProgressivePolyline(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  progress: number,
  opts: {
    color: string;
    width: number;
    glowColor?: string;
    glowBlur?: number;
    dash?: number[];
    dashOffset?: number;
  },
): void {
  if (pts.length < 2) return;
  const p = clamp01(progress);
  if (p <= 0.005) return;

  const totalSegs = pts.length - 1;
  const exactPos = totalSegs * p;
  const maxFullIdx = Math.floor(exactPos);
  const frac = exactPos - maxFullIdx;

  ctx.save();
  if (opts.glowColor) {
    ctx.shadowColor = opts.glowColor;
    ctx.shadowBlur = opts.glowBlur ?? 10;
  }
  ctx.strokeStyle = opts.color;
  ctx.lineWidth = opts.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (opts.dash) {
    ctx.setLineDash(opts.dash);
    ctx.lineDashOffset = opts.dashOffset ?? 0;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= maxFullIdx && i < pts.length; i += 1) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  if (maxFullIdx < totalSegs && frac > 0.001) {
    const a = pts[maxFullIdx];
    const b = pts[maxFullIdx + 1];
    ctx.lineTo(lerp(a[0], b[0], frac), lerp(a[1], b[1], frac));
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 流体级气流/水脉丝带（多条偏移微粒流+脉冲头箭头，比单纯虚线高级得多）
 */
export function drawStreamlineRibbon(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  sec: number,
  opts: {
    baseColor: string;
    accentColor: string;
    width: number;
    progress?: number;
    speed?: number;
    particleCount?: number;
    spreadPx?: number;
    drawArrowHead?: boolean;
  },
): void {
  if (pts.length < 2) return;
  const baseAlpha = ctx.globalAlpha;
  const prog = clamp01(opts.progress ?? 1);
  if (prog <= 0.02) return;

  const speed = opts.speed ?? 0.35;
  const spread = opts.spreadPx ?? 10;
  const pCount = opts.particleCount ?? 18;

  // 主流半透明基底丝带
  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.45;
  drawProgressivePolyline(ctx, pts, prog, {
    color: opts.baseColor,
    width: opts.width,
  });

  // 中心流动能量虚线
  ctx.globalAlpha = baseAlpha * 0.92;
  drawProgressivePolyline(ctx, pts, prog, {
    color: opts.accentColor,
    width: Math.max(2.5, opts.width * 0.35),
    dash: [16, 12],
    dashOffset: -sec * 95 * speed,
  });

  // 顺流微粒
  for (let i = 0; i < pCount; i += 1) {
    const rawT = ((i / pCount) + sec * speed) % 1;
    if (rawT > prog) continue;
    const fIdx = rawT * (pts.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(pts.length - 1, i0 + 1);
    const fr = fIdx - i0;
    const x = lerp(pts[i0][0], pts[i1][0], fr);
    const y = lerp(pts[i0][1], pts[i1][1], fr) + (noise2D('stream_p', i * 0.5, sec) - 0.5) * spread;
    ctx.globalAlpha = baseAlpha * Math.sin(rawT * Math.PI) * 0.95;
    ctx.fillStyle = opts.accentColor;
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // 可选前端箭头（随 prog 生长到最前方）
  if (opts.drawArrowHead && prog > 0.15) {
    const tipIdx = Math.min(pts.length - 1, Math.floor((pts.length - 1) * prog));
    const prevIdx = Math.max(0, tipIdx - 1);
    const tip = pts[tipIdx];
    const prev = pts[prevIdx];
    const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
    ctx.globalAlpha = baseAlpha * 0.95;
    ctx.fillStyle = opts.accentColor;
    ctx.beginPath();
    ctx.moveTo(tip[0] + Math.cos(ang) * 8, tip[1] + Math.sin(ang) * 8);
    ctx.lineTo(tip[0] - Math.cos(ang - 0.48) * 20, tip[1] - Math.sin(ang - 0.48) * 20);
    ctx.lineTo(tip[0] - Math.cos(ang + 0.48) * 20, tip[1] - Math.sin(ang + 0.48) * 20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 《国家地理》杂志风实拍融合相框：支持浅底宣纸柔边与铜线微框，拒绝生硬纯黑渐变砸块
 */
export function drawEditorialPhotoPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    progress: number;
    creditText: string;
    captionText: string;
    isLight: boolean;
    borderColor?: string;
    desaturate?: number;
  },
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const { x, y, w, h, progress, creditText, captionText, isLight, borderColor, desaturate = 0 } = opts;
  const baseAlpha = ctx.globalAlpha;
  const p = easeOutCubic(clamp01(progress));

  ctx.save();
  // 极轻杂志纸卡阴影
  ctx.shadowColor = isLight ? 'rgba(20, 33, 49, 0.16)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = isLight ? '#FAF7F0' : '#0B131E';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.restore();

  // 裁切照片与内部 Ken Burns 缓慢推进
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.clip();

  const zoom = lerp(1.02, 1.1, p);
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / h;
  // 全铺 object-fit: cover 裁剪：宽图按高贴边水平裁剪，竖图按宽贴边竖向偏上裁剪（杜绝两边留灰条）
  let drawW = w * zoom;
  let drawH = drawW / imgAspect;
  if (imgAspect > boxAspect) {
    drawH = h * zoom;
    drawW = drawH * imgAspect;
  }
  const dx = x + (w - drawW) / 2 + lerp(-8, 8, p);
  const dy = y + (h - drawH) * (imgAspect < boxAspect ? 0.34 : 0.5);

  if (desaturate > 0.04) {
    ctx.filter = `saturate(${Math.round((1 - clamp01(desaturate) * 0.72) * 100)}%) sepia(${Math.round(clamp01(desaturate) * 28)}%)`;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.filter = 'none';

  // 上下轻柔压暗渐变保字可读
  const botGrad = ctx.createLinearGradient(0, y + h * 0.55, 0, y + h);
  botGrad.addColorStop(0, 'rgba(10, 18, 28, 0)');
  botGrad.addColorStop(1, 'rgba(10, 18, 28, 0.78)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(x, y + h * 0.55, w, h * 0.45);

  const topGrad = ctx.createLinearGradient(0, y, 0, y + 74);
  topGrad.addColorStop(0, 'rgba(10, 18, 28, 0.68)');
  topGrad.addColorStop(1, 'rgba(10, 18, 28, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(x, y, w, 74);
  ctx.restore();

  // 极细精致框线
  ctx.save();
  ctx.strokeStyle = borderColor ?? (isLight ? 'rgba(180, 132, 70, 0.55)' : 'rgba(148, 184, 212, 0.45)');
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.stroke();

  // 照片角标与图注（>= 28px 高清白字+深描边，绝不跟主体抢色）
  ctx.globalAlpha = baseAlpha;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8, 14, 24, 0.9)';
  ctx.lineWidth = 5;

  ctx.font = '700 28px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeText(creditText, x + 22, y + 32, w - 44);
  ctx.fillText(creditText, x + 22, y + 32, w - 44);

  ctx.font = '800 30px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeText(captionText, x + w / 2, y + h - 34, w - 44);
  ctx.fillText(captionText, x + w / 2, y + h - 34, w - 44);
  ctx.restore();
}

/**
 * 水墨云雾横卷转场前缘特效（配合 Canvas 双层裁切使用）
 */
export function drawInkWashWipe(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  inkColor = '#1E3A4C',
  mistColor = '#F3EFE6',
  canvasW = 1080,
  canvasH = 1920,
): void {
  const dur = 1.05;
  const t = clamp01((sec - (cutSec - dur * 0.5)) / dur);
  if (t <= 0 || t >= 1) return;

  const pad = Math.round(canvasW * 0.24);
  const frontX = canvasW + pad - easeInOutCubic(t) * (canvasW + pad * 2);

  ctx.save();
  // 三层双边柔化水墨云雾带（左右皆为有机波浪，拒绝生硬直角黑块）
  const layers = [
    { offset: 18, width: 110, color: inkColor, alpha: 0.42 },
    { offset: 4, width: 84, color: '#4B727E', alpha: 0.36 },
    { offset: -10, width: 64, color: mistColor, alpha: 0.55 },
  ];
  const bell = Math.sin(t * Math.PI);
  for (const ly of layers) {
    ctx.globalAlpha = ly.alpha * bell;
    ctx.beginPath();
    for (let i = 0; i <= 32; i += 1) {
      const y = (i / 32) * canvasH;
      const nLeft = (noise2D('ink_wipe', i * 0.26, sec * 1.9) - 0.5) * 95;
      const x = frontX + ly.offset - ly.width * 0.5 + nLeft;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = 32; i >= 0; i -= 1) {
      const y = (i / 32) * canvasH;
      const nRight = (noise2D('ink_wipe_r', i * 0.24, sec * 1.9) - 0.5) * 85;
      const x = frontX + ly.offset + ly.width * 0.5 + nRight;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = ly.color;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 沿分界线双侧拉幕能量羽化光晕（柔雾不刺眼）
 */
export function drawCurtainSplitOverlay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  leftColor = '#38BDF8',
  rightColor = '#F59E0B',
  canvasW = 1080,
  canvasH = 1920,
): void {
  const half = 0.42;
  const dist = Math.abs(sec - cutSec);
  if (dist > half) return;
  const t = clamp01((sec - (cutSec - half)) / (half * 2));
  const split = easeInOutCubic(t) * (canvasW * 0.54);
  const intensity = Math.sin(t * Math.PI);

  const drawGlowEdge = (edgeX: number, color: string) => {
    const gw = 38;
    const g = ctx.createLinearGradient(edgeX - gw, 0, edgeX + gw, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = intensity * 0.42;
    ctx.fillStyle = g;
    ctx.fillRect(edgeX - gw, 0, gw * 2, canvasH);
  };

  ctx.save();
  drawGlowEdge(canvasW / 2 - split, leftColor);
  drawGlowEdge(canvasW / 2 + split, rightColor);
  ctx.restore();
}

/**
 * 浅/深底通用拨云见日圆环亮边（配合圆环扩屏 clip 使用）
 */
export function drawCloudPartRing(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx: number,
  cy: number,
  ringColor = '#D97706',
  canvasW = 1080,
  canvasH = 1920,
): void {
  const half = 0.45;
  const t = clamp01((sec - (cutSec - half)) / (half * 2));
  if (t <= 0.01 || t >= 0.99) return;
  const r = easeInOutCubic(t) * Math.hypot(canvasW, canvasH);
  const intensity = Math.sin(t * Math.PI);

  ctx.save();
  ctx.globalAlpha = intensity * 0.9;
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 10;
  ctx.shadowColor = ringColor;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
