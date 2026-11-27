/**
 * 《假如没有南北分界线的秦岭》v8.0 高频机制版：
 * - Act 3（装置 9–11：50.5s–74.5s）：物理降雨灌满 374亿m³水箱 → ISS 太空丹江口 + 金属水盘 95% 切分 → 水文实时崩盘折线 + 沙尘 + 「告急」红章
 * - Act 4（装置 12–13：74.5s–86.4s）：熊猫实拍 + 四层海拔生态切片坍缩 → 1981→2025 滚轮 + 朱鹮 7 红点裂变爆出千点星阵
 * - Act 5（装置 14–15：86.4s–105.0s）：破晓金属双盘南北对比 + 四角前文器物线稿回响 → 开场 3D 秦岭岩砖重塑归位首尾闭环 + 权威文献
 */
import { cueSec, getActWindow, QINLING_CITATIONS } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  drawEditorialPhotoPlate,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawQinlingTactileStage } from '../stageTheme';
import {
  drawAltitudeBiosphereLayers,
  drawCallbackClosingTheater,
  drawCloudJuicerTankSim,
  drawDanjiangkouSharePieTheater,
  drawHydrologyCollapseTheater,
  drawIbisPopulationExplosionTheater,
  drawTwoChinasEchoFinale,
} from '../v8Theaters';
import type { QinlingImageBank } from './act1To2';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: QinlingImageBank,
): void {
  const a3 = getActWindow(3);
  const c19 = cueSec('c19');
  const c21 = cueSec('c21');
  const c22 = cueSec('c22');

  drawQinlingTactileStage(ctx, w, h, sec, 'warm_amber', {
    ridgePresence: sec >= c21.startSec ? 0.15 : 0.95,
  });

  const shot = evaluateDirectorShot(sec, a3.startSec, a3.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.45, scale: 1.04, panX: 6, panY: -6 },
    { tNorm: 0.85, scale: 1.06, panX: -5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 9（c17–c18）：物理水汽爬坡凝雨模拟器 + 玻璃水箱飙升至 374 亿m³（干脆非重叠切景）
    if (sec < c19.startSec) {
      const enter = smoothstep(a3.startSec + 0.08, a3.startSec + 0.32, sec);
      const fadeOut = 1 - smoothstep(c19.startSec - 0.16, c19.startSec, sec);
      const fillP = clamp01((sec - a3.startSec) / Math.max(1, c19.startSec - a3.startSec - 0.2));
      ctx.save();
      ctx.globalAlpha *= enter * fadeOut;
      drawCloudJuicerTankSim(ctx, {
        cx: 515,
        cy: 805,
        sec,
        fillProgress: fillP,
      });
      ctx.restore();
    }

    // 装置 10（c19–c20）：ISS 太空丹江口全铺实拍 + 下方金属圆盘实时切分 95% 汉江供水占比
    if (sec >= c19.startSec && sec < c21.startSec) {
      const fadeIn = smoothstep(c19.startSec, c19.startSec + 0.18, sec);
      const fadeOut = 1 - smoothstep(c21.startSec - 0.16, c21.startSec, sec);
      const p10 = clamp01((sec - c19.startSec) / Math.max(1, c21.startSec - c19.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawEditorialPhotoPlate(ctx, images.hanjiang, {
        x: 94,
        y: 285,
        w: 840,
        h: 515,
        progress: p10,
        creditText: '国际空间站实拍 · 丹江口水库与南水北调中线渠首',
        captionText: '汉江每年注入 ~374 亿m³ 清泉，直供京津千万家庭',
        isLight: true,
      });

      drawDanjiangkouSharePieTheater(ctx, {
        cx: 505,
        cy: 1095,
        progress: p10,
      });
      ctx.restore();
    }

    // 装置 11（c21–a3.endSec）：实时水文衰减折线跌穿警戒线 + 西北沙尘南侵 + 「告急」红章
    if (sec >= c21.startSec) {
      const fadeIn = smoothstep(c21.startSec, c21.startSec + 0.18, sec);
      const preCut = 1 - smoothstep(a3.endSec - 0.36, a3.endSec - 0.06, sec);
      const p11 = clamp01((sec - c21.startSec) / Math.max(1, a3.endSec - c21.startSec - 0.3));

      ctx.save();
      ctx.globalAlpha *= fadeIn * preCut;
      drawHydrologyCollapseTheater(ctx, {
        cx: 515,
        cy: 810,
        sec,
        progress: p11,
        stampDt: sec - (c22.startSec + 0.35),
      });
      ctx.restore();
    }
  }, w, h);
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: QinlingImageBank,
): void {
  const a4 = getActWindow(4);
  const c24 = cueSec('c24');
  const c25 = cueSec('c25');

  drawQinlingTactileStage(ctx, w, h, sec, 'museum_parchment', {
    ridgePresence: 0.9,
  });

  const shot = evaluateDirectorShot(sec, a4.startSec, a4.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.5, scale: 1.05, panX: 0, panY: -6 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 12（c23–c24）：野生大熊猫实拍全铺窗 + 四层垂直海拔生态带剖解
    if (sec < c25.startSec) {
      const enter = smoothstep(a4.startSec + 0.08, a4.startSec + 0.32, sec);
      const fadeOut = 1 - smoothstep(c25.startSec - 0.16, c25.startSec, sec);
      const p12 = clamp01((sec - a4.startSec) / Math.max(1, c25.startSec - a4.startSec));
      const degrade = smoothstep(c24.midSec, c25.startSec, sec) * 0.35;

      ctx.save();
      ctx.globalAlpha *= enter * fadeOut;
      drawEditorialPhotoPlate(ctx, images.panda, {
        x: 94,
        y: 280,
        w: 840,
        h: 495,
        progress: p12,
        creditText: '秦岭四宝旗舰 · 野生大熊猫竹林栖息实拍',
        captionText: '大熊猫 · 川金丝猴 · 秦岭羚牛 · 朱鹮世居深谷',
        isLight: true,
        desaturate: degrade,
      });

      drawAltitudeBiosphereLayers(ctx, {
        cx: 515,
        cy: 1090,
        progress: smoothstep(0.05, 0.72, p12),
        degrade,
      });
      ctx.restore();
    }

    // 装置 13（c25–a4.endSec）：滚轮 1981→2025 + 朱鹮特写 + c25 锁定 7 红点，c26 瞬间爆发千点生命方阵！
    if (sec >= c25.startSec) {
      const c26 = cueSec('c26');
      const fadeIn = smoothstep(c25.startSec, c25.startSec + 0.18, sec);
      const p13 = clamp01((sec - c25.startSec) / Math.max(1, a4.endSec - c25.startSec - 0.2));
      const explodeP = smoothstep(c26.startSec - 0.05, c26.endSec + 0.1, sec);

      ctx.save();
      ctx.globalAlpha *= fadeIn;
      drawEditorialPhotoPlate(ctx, images.ibis, {
        x: 540,
        y: 278,
        w: 410,
        h: 350,
        progress: p13,
        creditText: '东方宝石 · 朱鹮',
        captionText: '陕西汉中洋县深谷复兴',
        isLight: true,
      });

      drawIbisPopulationExplosionTheater(ctx, {
        cx: 515,
        cy: 990,
        explodeProgress: explodeP,
      });
      ctx.restore();
    }
  }, w, h);
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
): void {
  const a5 = getActWindow(5);
  const c29 = cueSec('c29');

  drawQinlingTactileStage(ctx, w, h, sec, 'dawn_epic', {
    horizonYRatio: sec >= c29.startSec ? 0.28 : undefined,
    ridgePresence: 1.0,
  });

  const shot = evaluateDirectorShot(sec, a5.startSec, a5.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.5, scale: 1.04, panX: 0, panY: -6 },
    { tNorm: 1.0, scale: 1.0, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, a5.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 14（c27–c28）：金属双盘南北风物对比 + 四角前文器物线稿回响
    if (sec < c29.startSec) {
      const fadeOut = 1 - smoothstep(c29.startSec - 0.18, c29.startSec, sec);
      const p14 = clamp01((sec - a5.startSec) / Math.max(1, c29.startSec - a5.startSec));
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawTwoChinasEchoFinale(ctx, {
        cx: 515,
        cy: 865,
        progress: p14,
        sec,
      });
      ctx.restore();
    }

    // 装置 15（c29–a5.endSec）：首尾闭环！开头 3D 秦岭岩砖重塑旋转归位 + 权威文献与互动发问
    if (sec >= c29.startSec) {
      const fadeIn = smoothstep(c29.startSec, c29.startSec + 0.28, sec);
      drawCallbackClosingTheater(ctx, {
        w,
        h,
        sec,
        citations: QINLING_CITATIONS,
        progress: fadeIn,
      });
    }
  }, w, h);
}
