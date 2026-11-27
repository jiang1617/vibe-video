/**
 * 《假如刘邦没有遇到韩信》Act 1 & Act 2：
 * - Act 1（装置 1–4）：0.12s 南薰殿汉高祖像与裂虎符 → 3.2s 粒子聚字《无信之汉》→ 汉中绝境实测 DEM → 梅瓶与竹简“国士无双”
 * - Act 2（装置 5–7）：陈仓故道古舆反直觉沙盘 → 彭城 56 万惨败夜战 DEM 与画像石 → 六维兵法青铜星盘对比
 */
import { cueSec, getActWindow, LB_TITLE_CARD_WINDOW, type LiubangImageBank } from '../constants';
import {
  drawChencangReverseTheater,
  drawHanzhongTrapTheater,
  drawHeroCompassTheater,
  drawLiubangHookTheater,
  drawPengchengRoutTheater,
  drawTitleCardTheater,
  drawXiaoheChaseScrollTheater,
} from '../liubangTheaters';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawLiubangTactileStage, getLiubangStageAt } from '../stageTheme';

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: LiubangImageBank,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c05 = cueSec('c05');

  const st = getLiubangStageAt(Math.min(sec, a1.endSec - 0.01));
  drawLiubangTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a1.startSec, a1.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.04, panX: 0, panY: -8 },
    { tNorm: 0.72, scale: 1.05, panX: -5, panY: -4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 1（0 .. titleCard.startSec）
    if (sec < LB_TITLE_CARD_WINDOW.startSec + 0.16) {
      const fadeOut = 1 - smoothstep(LB_TITLE_CARD_WINDOW.startSec - 0.14, LB_TITLE_CARD_WINDOW.startSec + 0.16, sec);
      const tLocal = clamp01(sec / Math.max(1, LB_TITLE_CARD_WINDOW.startSec));
      const shock = smoothstep(c02.startSec - 0.1, c02.endSec, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawLiubangHookTheater(ctx, images, { w, sec, tLocal, shockProgress: shock });
      ctx.restore();
    }

    // 装置 2（titleCard.startSec .. titleCard.endSec，3.2s）
    if (sec >= LB_TITLE_CARD_WINDOW.startSec - 0.06 && sec < c03.startSec) {
      const pTitle = clamp01(
        (sec - LB_TITLE_CARD_WINDOW.startSec) /
          Math.max(0.5, LB_TITLE_CARD_WINDOW.endSec - LB_TITLE_CARD_WINDOW.startSec),
      );
      drawTitleCardTheater(ctx, w, h, sec, pTitle);
    }

    // 装置 3（c03 .. c05.startSec）：0206 BC 汉中绝境实测 DEM
    if (sec >= c03.startSec && sec < c05.startSec) {
      const enter = smoothstep(c03.startSec, c03.startSec + 0.2, sec);
      const exit = 1 - smoothstep(c05.startSec - 0.16, c05.startSec, sec);
      const p3 = clamp01((sec - c03.startSec) / Math.max(1, c05.startSec - c03.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawHanzhongTrapTheater(ctx, images, { w, sec, p: p3 });
      ctx.restore();
    }

    // 装置 4（c05.startSec .. a1.endSec）：元青花梅瓶 + 《史记》国士无双竹简
    if (sec >= c05.startSec) {
      const enter = smoothstep(c05.startSec, c05.startSec + 0.18, sec);
      const p4 = clamp01((sec - c05.startSec) / Math.max(1, a1.endSec - c05.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawXiaoheChaseScrollTheater(ctx, images, { w, p: p4 });
      ctx.restore();
    }
  });
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: LiubangImageBank,
): void {
  const a2 = getActWindow(2);
  const c10 = cueSec('c10');
  const c13 = cueSec('c13');

  const st = getLiubangStageAt(Math.max(a2.startSec, Math.min(sec, a2.endSec - 0.01)));
  drawLiubangTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a2.startSec, a2.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.34, scale: 1.05, panX: -5, panY: -6 },
    { tNorm: 0.72, scale: 1.04, panX: 5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 5（a2.startSec .. c10.startSec）：古舆青绿 DEM 暗度陈仓与曹参周勃还定三秦
    if (sec < c10.startSec) {
      const enter = smoothstep(a2.startSec - 0.32, a2.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c10.startSec - 0.16, c10.startSec, sec);
      const p5 = clamp01((sec - a2.startSec) / Math.max(1, c10.startSec - a2.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawChencangReverseTheater(ctx, images, { w, sec, p: p5 });
      ctx.restore();
    }

    // 装置 6（c10.startSec .. c13.startSec）：彭城 56 万大溃败夜战 DEM + 汉画像石
    if (sec >= c10.startSec && sec < c13.startSec) {
      const enter = smoothstep(c10.startSec, c10.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c13.startSec - 0.16, c13.startSec, sec);
      const p6 = clamp01((sec - c10.startSec) / Math.max(1, c13.startSec - c10.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawPengchengRoutTheater(ctx, images, { w, sec, p: p6 });
      ctx.restore();
    }

    // 装置 7（c13.startSec .. a2.endSec）：六维兵法青铜星盘对比图
    if (sec >= c13.startSec) {
      const enter = smoothstep(c13.startSec, c13.startSec + 0.18, sec);
      const p7 = clamp01((sec - c13.startSec) / Math.max(1, a2.endSec - c13.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawHeroCompassTheater(ctx, { w, p: p7 });
      ctx.restore();
    }
  });
}
