/**
 * v8.0 秦岭全局舞台色域与极性单一事实源（Canvas 与 HUD 100% 同步，彻底杜绝转场闪烁）
 */
import { cueSec, getActWindow } from './constants';
import { clamp01, drawAtmosphericStage, drawTactileStageFinish, lerp, noise2D } from './motionEngine';

export type QinlingStageKind =
  | 'obsidian_hook'   // 开场 0-11s：深青黛暗房聚光（3D 岩砖与金沙片名）
  | 'museum_parchment' // 典藏羊皮宣纸（地理尺度/博物生态）
  | 'deep_frost'      // 深寒钢蓝暗场（240 冰粒撞墙、冰封天府与决策树）
  | 'warm_amber'      // 暖琥珀黄土画卷（云朵榨汁机、太空航拍与水文折线）
  | 'dawn_epic';      // 破晓青黛史诗终幕（南北中国与 3D 岩砖首尾闭环）

export function getQinlingStageAt(sec: number): { kind: QinlingStageKind; isLight: boolean } {
  const c03 = cueSec('c03');
  const a2 = getActWindow(2);
  const a3 = getActWindow(3);
  const a4 = getActWindow(4);
  const a5 = getActWindow(5);

  if (sec < c03.startSec - 0.15) {
    return { kind: 'obsidian_hook', isLight: false };
  }
  if (sec < a2.startSec) {
    return { kind: 'museum_parchment', isLight: true };
  }
  if (sec < a3.startSec) {
    return { kind: 'deep_frost', isLight: false };
  }
  if (sec < a4.startSec) {
    return { kind: 'warm_amber', isLight: true };
  }
  if (sec < a5.startSec) {
    return { kind: 'museum_parchment', isLight: true };
  }
  return { kind: 'dawn_epic', isLight: false };
}

/**
 * 绘制带有电影暗角、微粒纸纹与台面光晕的高级舞台底板
 */
export function drawQinlingTactileStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  kind: QinlingStageKind,
  opts?: { horizonYRatio?: number; ridgePresence?: number },
): void {
  const ridgePresence = opts?.ridgePresence ?? 0.9;

  if (kind === 'obsidian_hook') {
    // 深邃暗金黑房（对标《运气的形状》开场聚光质感）
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0B131E');
    g.addColorStop(0.55, '#121E2E');
    g.addColorStop(1, '#070B12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 中心暖金顶聚光
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.44, w * 0.72);
    spot.addColorStop(0, 'rgba(230, 195, 120, 0.16)');
    spot.addColorStop(0.55, 'rgba(42, 74, 102, 0.08)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      horizonYRatio: opts?.horizonYRatio ?? 0.66,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'deep_frost') {
    // 深寒钢蓝暗剧场：冰粒、温度柱图与红漆印章在上面有极高电影对比度
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0E1C2F');
    g.addColorStop(0.5, '#142842');
    g.addColorStop(1, '#081220');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 微弱冷月光与极稀疏飘雪尘
    const glow = ctx.createRadialGradient(w * 0.38, h * 0.34, 30, w * 0.48, h * 0.42, w * 0.85);
    glow.addColorStop(0, 'rgba(96, 165, 250, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (let i = 0; i < 24; i += 1) {
      const px = ((i * 197.3 + sec * (22 + (i % 4) * 8)) % (w + 40)) - 20;
      const py = ((noise2D('frost_p', i * 0.63, sec * 0.06) * 0.85 + 0.08) * h) % h;
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(sec * 2 + i);
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(px, py, 1.4 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      horizonYRatio: opts?.horizonYRatio,
      vignetteStrength: 0.30,
    });
    return;
  }

  if (kind === 'museum_parchment') {
    drawAtmosphericStage(ctx, w, h, sec, 'xuan_paper', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      horizonYRatio: opts?.horizonYRatio,
      vignetteStrength: 0.24,
    });
    return;
  }

  if (kind === 'warm_amber') {
    drawAtmosphericStage(ctx, w, h, sec, 'amber_loess', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      horizonYRatio: opts?.horizonYRatio,
      vignetteStrength: 0.24,
    });
    return;
  }

  // dawn_epic
  drawAtmosphericStage(ctx, w, h, sec, 'twilight_indigo', { ridgePresence });
  drawTactileStageFinish(ctx, w, h, sec, {
    isLight: false,
    horizonYRatio: opts?.horizonYRatio,
    vignetteStrength: 0.32,
  });
}

/** 轻量排版辅助：带克制衬线/无衬线自动高对比度绘制（绝无塑料厚白贴纸边） */
export function drawEditorialText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size: number;
    isLight: boolean;
    color?: string;
    serif?: boolean;
    weight?: number;
    align?: CanvasTextAlign;
    maxWidth?: number;
  },
): void {
  const {
    size,
    isLight,
    color,
    serif = false,
    weight = 800,
    align = 'center',
    maxWidth,
  } = opts;
  const fs = Math.max(26, Math.round(size));
  const fam = serif
    ? '"Noto Serif SC", "Songti SC", Georgia, serif'
    : '"Noto Sans SC", "Microsoft YaHei", sans-serif';

  ctx.save();
  ctx.font = `${weight} ${fs}px ${fam}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color ?? (isLight ? '#172330' : '#F3EFE6');
  ctx.shadowColor = isLight ? 'rgba(246, 242, 233, 0.78)' : 'rgba(4, 8, 16, 0.85)';
  ctx.shadowBlur = isLight ? 10 : 14;
  ctx.shadowOffsetY = isLight ? 1 : 3;

  if (maxWidth) {
    ctx.fillText(text, x, y, maxWidth);
  } else {
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

export function lerpNum(a: number, b: number, t: number): number {
  return lerp(a, b, clamp01(t));
}
