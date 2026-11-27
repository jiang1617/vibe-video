/**
 * 《假如诸葛亮北伐成功》v9.0 全局舞台色域与极性单一事实源（Canvas 与 HUD 100% 同步）
 */
import { cueSec, getActWindow } from './constants';
import {
  clamp01,
  drawAtmosphericStage,
  drawTactileStageFinish,
  drawTorchEmbersOverlay,
  lerp,
} from './motionEngine';

export type ZhugeStageKind =
  | 'fenghuo_obsidian' // 深墨烽火暗帐（开场、祁山沙盘兵棋、平行时间轴）
  | 'song_brocade'     // 典藏宋锦宣纸（出师表竹简、人口天平、明代木刻与接力轴、融居星阵）
  | 'guanzhong_loess'  // 暖阳黄土画卷（关中八百里沃野与屯田铁骑逆转）
  | 'wei_frost'        // 寒夜玄铁青灰（司马懿 VS 诸葛亮对峙与曹魏内爆因果树）
  | 'dawn_han';        // 破晓青黛忠魂（武侯祠升华与首尾闭环长安归汉）

export function getZhugeStageAt(sec: number): { kind: ZhugeStageKind; isLight: boolean } {
  const c03 = cueSec('c03');
  const c15 = cueSec('c15');
  const c21 = cueSec('c21');
  const c29 = cueSec('c29');
  const a2 = getActWindow(2);
  const a3 = getActWindow(3);
  const a4 = getActWindow(4);
  const a5 = getActWindow(5);

  if (sec < c03.startSec - 0.15) {
    return { kind: 'fenghuo_obsidian', isLight: false };
  }
  if (sec < a2.startSec) {
    return { kind: 'song_brocade', isLight: true };
  }
  if (sec < c15.startSec) {
    return { kind: 'fenghuo_obsidian', isLight: false };
  }
  if (sec < a3.startSec) {
    return { kind: 'guanzhong_loess', isLight: true };
  }
  if (sec < c21.startSec) {
    return { kind: 'wei_frost', isLight: false };
  }
  if (sec < a4.startSec) {
    return { kind: 'song_brocade', isLight: true };
  }
  if (sec < c29.startSec) {
    return { kind: 'fenghuo_obsidian', isLight: false };
  }
  if (sec < a5.startSec) {
    return { kind: 'song_brocade', isLight: true };
  }
  return { kind: 'dawn_han', isLight: false };
}

/**
 * 绘制史诗历史纪录片级触感舞台底板（克制纹理 + 丝绸暗角 + 战火微粒）
 */
export function drawZhugeTactileStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  kind: ZhugeStageKind,
  opts?: { emberCount?: number; ridgePresence?: number },
): void {
  const ridgePresence = opts?.ridgePresence ?? 0.65;

  if (kind === 'fenghuo_obsidian') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#130E0C');
    g.addColorStop(0.5, '#1D1510');
    g.addColorStop(1, '#090707');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.48, h * 0.42, 30, w * 0.48, h * 0.44, w * 0.78);
    spot.addColorStop(0, 'rgba(230, 195, 120, 0.16)');
    spot.addColorStop(0.52, 'rgba(185, 28, 28, 0.08)');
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

  if (kind === 'wei_frost') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0D1726');
    g.addColorStop(0.5, '#152339');
    g.addColorStop(1, '#070C15');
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

  if (kind === 'song_brocade') {
    drawAtmosphericStage(ctx, w, h, sec, 'xuan_paper', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.24,
    });
    return;
  }

  if (kind === 'guanzhong_loess') {
    drawAtmosphericStage(ctx, w, h, sec, 'amber_loess', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.24,
    });
    return;
  }

  // dawn_han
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
