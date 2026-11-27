/**
 * 《假如时间真的可以倒流》v10.1 五域自适应舞台色域与极性单一事实源
 */
import { cueSec, getActWindow } from './constants';
import {
  clamp01,
  drawAtmosphericStage,
  drawTactileStageFinish,
  drawTorchEmbersOverlay,
  lerp,
} from './motionEngine';

export type TimeReverseStageKind =
  | 'brass_void'     // 星铜暗房（开场倒流怀表、片名《逆流之箭》、SDO 太阳全盲黑夜）
  | 'ivory_lab'      // 宣纸手稿浅底（台球碰撞、玻尔兹曼墓碑、天平砝码、费曼图、六维罗盘）
  | 'frost_optics'   // 霜蓝光学台（双腔气体分子扩散、声波氧气双物理剖面）
  | 'quantum_indigo' // 量子深靛（大脑失忆擦除、因果多米诺、IBM 量子反转、哈勃霍金双轨轴）
  | 'sunset_amber';  // 暮光琥珀（怀表擒纵实拍、单程之光金句与首尾顺时针重启）

export function getTimeReverseStageAt(sec: number): { kind: TimeReverseStageKind; isLight: boolean } {
  const c03 = cueSec('c03');
  const c07 = cueSec('c07');
  const c09 = cueSec('c09');
  const c11 = cueSec('c11');
  const c14 = cueSec('c14');
  const c16 = cueSec('c16');
  const c22 = cueSec('c22');
  const c24 = cueSec('c24');
  const c30 = cueSec('c30');
  const a5 = getActWindow(5);

  if (sec < c03.startSec - 0.12) return { kind: 'brass_void', isLight: false };
  if (sec < c07.startSec - 0.08) return { kind: 'ivory_lab', isLight: true };
  if (sec < c09.startSec) return { kind: 'frost_optics', isLight: true };
  if (sec < c11.startSec) return { kind: 'ivory_lab', isLight: true };
  if (sec < c14.startSec) return { kind: 'brass_void', isLight: false };
  if (sec < c16.startSec) return { kind: 'frost_optics', isLight: true };
  if (sec < c22.startSec) return { kind: 'quantum_indigo', isLight: false };
  if (sec < c24.startSec) return { kind: 'ivory_lab', isLight: true };
  if (sec < c30.startSec) return { kind: 'quantum_indigo', isLight: false };
  if (sec < a5.startSec) return { kind: 'ivory_lab', isLight: true };
  return { kind: 'sunset_amber', isLight: false };
}

export function drawTimeReverseStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  kind: TimeReverseStageKind,
  opts?: { emberCount?: number; ridgePresence?: number },
): void {
  const ridgePresence = opts?.ridgePresence ?? 0.45;

  if (kind === 'brass_void') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#090D16');
    g.addColorStop(0.5, '#141B29');
    g.addColorStop(1, '#060910');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.48, h * 0.42, 30, w * 0.48, h * 0.44, w * 0.78);
    spot.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    spot.addColorStop(0.55, 'rgba(56, 189, 248, 0.07)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#F5D78E', opts?.emberCount ?? 18);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      horizonYRatio: 0.68,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'quantum_indigo') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0B1124');
    g.addColorStop(0.5, '#151E3B');
    g.addColorStop(1, '#070B18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.48, h * 0.42, 24, w * 0.48, h * 0.44, w * 0.8);
    spot.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    drawTorchEmbersOverlay(ctx, w, h, sec, '#7DD3FC', opts?.emberCount ?? 16);
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: false,
      vignetteStrength: 0.34,
    });
    return;
  }

  if (kind === 'ivory_lab') {
    drawAtmosphericStage(ctx, w, h, sec, 'xuan_paper', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.22,
    });
    return;
  }

  if (kind === 'frost_optics') {
    drawAtmosphericStage(ctx, w, h, sec, 'frost_slate', { ridgePresence });
    drawTactileStageFinish(ctx, w, h, sec, {
      isLight: true,
      vignetteStrength: 0.22,
    });
    return;
  }

  // sunset_amber（温暖琥珀破晓）
  drawAtmosphericStage(ctx, w, h, sec, 'twilight_indigo', { ridgePresence });
  drawTorchEmbersOverlay(ctx, w, h, sec, '#FBBF24', opts?.emberCount ?? 16);
  drawTactileStageFinish(ctx, w, h, sec, {
    isLight: false,
    vignetteStrength: 0.30,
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
  const fs = Math.max(22, Math.round(size));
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
