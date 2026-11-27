/**
 * 《假如项羽在垓下成功突围，退回江东》v9.0 全局舞台色域与极性单一事实源（Canvas 与 HUD 100% 同步）
 */
import { cueSec, getActWindow } from './constants';
import {
  clamp01,
  drawAtmosphericStage,
  drawTactileStageFinish,
  drawTorchEmbersOverlay,
  lerp,
} from './motionEngine';

export type XiangyuStageKind =
  | 'gaixia_crimson' // 深墨楚焰暗帐（开场、片名、垓下突围、乌江重渡、平行时间轴）
  | 'chu_parchment'  // 典藏宋锦宣纸（史记竹简、国力天平、吴中聚兵、双诗人辩论、死穴大盘）
  | 'yangtze_mist'   // 暖青烟雨长卷（长江天堑实拍与水师对比）
  | 'han_iron'       // 寒铁青灰朝堂（刘邦 VS 韩信、异姓王树、南北夹击沙盘）
  | 'wujiang_dawn';  // 破晓青黛忠魂（李清照夏日绝句竹简升华与首尾闭环）

export function getXiangyuStageAt(sec: number): { kind: XiangyuStageKind; isLight: boolean } {
  const c06 = cueSec('c06');
  const c10 = cueSec('c10');
  const c12 = cueSec('c12');
  const c22 = cueSec('c22');
  const c27 = cueSec('c27');
  const a2 = getActWindow(2);
  const a3 = getActWindow(3);
  const a4 = getActWindow(4);
  const a5 = getActWindow(5);

  if (sec < c06.startSec - 0.12) {
    return { kind: 'gaixia_crimson', isLight: false };
  }
  if (sec < a2.startSec) {
    return { kind: 'chu_parchment', isLight: true };
  }
  if (sec < c10.startSec) {
    return { kind: 'gaixia_crimson', isLight: false };
  }
  if (sec < c12.startSec) {
    return { kind: 'yangtze_mist', isLight: true };
  }
  if (sec < a3.startSec) {
    return { kind: 'chu_parchment', isLight: true };
  }
  if (sec < c22.startSec) {
    return { kind: 'han_iron', isLight: false };
  }
  if (sec < a4.startSec) {
    return { kind: 'chu_parchment', isLight: true };
  }
  if (sec < c27.startSec) {
    return { kind: 'gaixia_crimson', isLight: false };
  }
  if (sec < a5.startSec) {
    return { kind: 'chu_parchment', isLight: true };
  }
  return { kind: 'wujiang_dawn', isLight: false };
}

export function drawXiangyuTactileStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  kind: XiangyuStageKind,
  opts?: { emberCount?: number; ridgePresence?: number },
): void {
  const ridgePresence = opts?.ridgePresence ?? 0.65;

  if (kind === 'gaixia_crimson') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#140C0B');
    g.addColorStop(0.5, '#1F1310');
    g.addColorStop(1, '#090606');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.48, h * 0.42, 30, w * 0.48, h * 0.44, w * 0.78);
    spot.addColorStop(0, 'rgba(220, 38, 38, 0.16)');
    spot.addColorStop(0.52, 'rgba(230, 195, 120, 0.10)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#F59E0B', opts?.emberCount ?? 20);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      horizonYRatio: 0.68,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'han_iron') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0C1626');
    g.addColorStop(0.5, '#142238');
    g.addColorStop(1, '#070C16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.44, w * 0.8);
    spot.addColorStop(0, 'rgba(96, 165, 250, 0.14)');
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

  if (kind === 'chu_parchment') {
    drawAtmosphericStage(ctx, w, h, sec, 'xuan_paper', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.24,
    });
    return;
  }

  if (kind === 'yangtze_mist') {
    drawAtmosphericStage(ctx, w, h, sec, 'mist_jade', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.24,
    });
    return;
  }

  // wujiang_dawn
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
