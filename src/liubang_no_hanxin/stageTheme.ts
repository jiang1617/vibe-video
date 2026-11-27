/**
 * 《假如刘邦没有遇到韩信》v10.0 全局舞台色域与极性单一事实源（Canvas 与 HUD 100% 同步）
 */
import { cueSec, getActWindow } from './constants';
import {
  clamp01,
  drawAtmosphericStage,
  drawTactileStageFinish,
  drawTorchEmbersOverlay,
  lerp,
} from './motionEngine';

export type LiubangStageKind =
  | 'han_night'       // 深墨夜战暗帐（开场、片名、汉中绝境）
  | 'guoyu_parchment' // 古舆宋锦宣纸（梅瓶竹简、暗度陈仓、北线归零、天平、三杰支柱、裂屏对比）
  | 'battle_crimson'  // 彭城玄赤暗帐（彭城 56 万大溃败、六维兵法罗盘）
  | 'iron_court'      // 寒铁朝堂暗光（多米诺因果链、鸿沟永固夜战沙盘、双轨平行史诗轴）
  | 'dawn_empire';    // 破晓青黛忠魂（秦岭雄关竹简“吾能用之”、首尾合璧虎符闭环）

export function getLiubangStageAt(sec: number): { kind: LiubangStageKind; isLight: boolean } {
  const c05 = cueSec('c05');
  const c10 = cueSec('c10');
  const c16 = cueSec('c16');
  const c23 = cueSec('c23');
  const c29 = cueSec('c29');
  const c34 = cueSec('c34');
  const a2 = getActWindow(2);
  const a3 = getActWindow(3);

  if (sec < c05.startSec - 0.12) {
    return { kind: 'han_night', isLight: false };
  }
  if (sec < a2.startSec) {
    return { kind: 'guoyu_parchment', isLight: true };
  }
  if (sec < c10.startSec) {
    return { kind: 'guoyu_parchment', isLight: true };
  }
  if (sec < Math.max(a3.startSec, c16.startSec - 0.08)) {
    return { kind: 'battle_crimson', isLight: false };
  }
  if (sec < c23.startSec) {
    return { kind: 'guoyu_parchment', isLight: true };
  }
  if (sec < c29.startSec) {
    return { kind: 'iron_court', isLight: false };
  }
  if (sec < c34.startSec) {
    return { kind: 'guoyu_parchment', isLight: true };
  }
  return { kind: 'dawn_empire', isLight: false };
}

export function drawLiubangTactileStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  kind: LiubangStageKind,
  opts?: { emberCount?: number; ridgePresence?: number },
): void {
  const ridgePresence = opts?.ridgePresence ?? 0.65;

  if (kind === 'han_night') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0B121D');
    g.addColorStop(0.5, '#121E30');
    g.addColorStop(1, '#070B12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.48, h * 0.42, 30, w * 0.48, h * 0.44, w * 0.78);
    spot.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    spot.addColorStop(0.54, 'rgba(220, 38, 38, 0.10)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#F59E0B', opts?.emberCount ?? 18);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      horizonYRatio: 0.68,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'battle_crimson') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1D0D10');
    g.addColorStop(0.5, '#291114');
    g.addColorStop(1, '#0D0506');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.44, w * 0.8);
    spot.addColorStop(0, 'rgba(220, 38, 38, 0.18)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#FB923C', opts?.emberCount ?? 18);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'iron_court') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0C1524');
    g.addColorStop(0.5, '#142236');
    g.addColorStop(1, '#070D17');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.5, h * 0.4, 24, w * 0.5, h * 0.44, w * 0.8);
    spot.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#93C5FD', opts?.emberCount ?? 12);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'guoyu_parchment') {
    drawAtmosphericStage(ctx, w, h, sec, 'xuan_paper', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.24,
    });
    return;
  }

  // dawn_empire
  drawAtmosphericStage(ctx, w, h, sec, 'twilight_indigo', { ridgePresence });
  drawTorchEmbersOverlay(ctx, w, h, sec, '#F5D78E', opts?.emberCount ?? 16);
  drawTactileStageFinish(ctx, w, h, sec, {
    isLight: false,
    vignetteStrength: 0.32,
  });
}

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
  const fs = Math.max(24, Math.round(size));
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
