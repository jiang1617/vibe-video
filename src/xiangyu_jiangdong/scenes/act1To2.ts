/**
 * 《假如项羽在垓下成功突围，退回江东》Act 1 & Act 2：
 * - Act 1（装置 1–4）：0.12s 霸王像与兵符登场 → 3.2s 粒子聚字《重渡江东》→ 垓下溃围杀至乌江沙盘 → 《史记》竹简原典
 * - Act 2（装置 5–8）：乌江登舟改写沙盘 → 长江水师盲区天堑 → 中原焦土 vs 江东完整天平 → 120 粒楚军战阵重聚
 */
import { cueSec, getActWindow, XY_TITLE_CARD_WINDOW, type XiangyuImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawXiangyuTactileStage, getXiangyuStageAt } from '../stageTheme';
import {
  drawGaixiaBreakoutTheater,
  drawJiangdongBalanceTheater,
  drawRegroupArmyTheater,
  drawShijiScrollTheater,
  drawWujiangCrossTheater,
  drawXiangyuHookTheater,
  drawXiangyuTitleCard,
  drawYangtzeBarrierTheater,
} from '../xiangyuTheaters';

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: XiangyuImageBank,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c06 = cueSec('c06');

  const st = getXiangyuStageAt(Math.min(sec, a1.endSec - 0.01));
  drawXiangyuTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a1.startSec, a1.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.04, panX: 0, panY: -8 },
    { tNorm: 0.72, scale: 1.05, panX: -5, panY: -4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 1（0 .. titleCard.startSec）
    if (sec < XY_TITLE_CARD_WINDOW.startSec + 0.16) {
      const fadeOut = 1 - smoothstep(XY_TITLE_CARD_WINDOW.startSec - 0.14, XY_TITLE_CARD_WINDOW.startSec + 0.16, sec);
      const tLocal = clamp01(sec / Math.max(1, XY_TITLE_CARD_WINDOW.startSec));
      const shock = smoothstep(c02.startSec - 0.1, c02.endSec, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawXiangyuHookTheater(ctx, images, { w, sec, tLocal, shockProgress: shock });
      ctx.restore();
    }

    // 装置 2（titleCard.startSec .. titleCard.endSec，3.2s）
    if (sec >= XY_TITLE_CARD_WINDOW.startSec - 0.06 && sec < c03.startSec) {
      const pTitle = clamp01(
        (sec - XY_TITLE_CARD_WINDOW.startSec) /
          Math.max(0.5, XY_TITLE_CARD_WINDOW.endSec - XY_TITLE_CARD_WINDOW.startSec),
      );
      drawXiangyuTitleCard(ctx, { w, h, progress: pTitle });
    }

    // 装置 3（c03 .. c06.startSec）：0202 垓下→东城→乌江突围沙盘
    if (sec >= c03.startSec && sec < c06.startSec) {
      const enter = smoothstep(c03.startSec, c03.startSec + 0.2, sec);
      const exit = 1 - smoothstep(c06.startSec - 0.16, c06.startSec, sec);
      const p3 = clamp01((sec - c03.startSec) / Math.max(1, c06.startSec - c03.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawGaixiaBreakoutTheater(ctx, { cx: 515, sec, progress: p3 });
      ctx.restore();
    }

    // 装置 4（c06.startSec .. a1.endSec）：汉画像石 + 《史记·项羽本纪》竹简原典
    if (sec >= c06.startSec) {
      const enter = smoothstep(c06.startSec, c06.startSec + 0.18, sec);
      const p4 = clamp01((sec - c06.startSec) / Math.max(1, a1.endSec - c06.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawShijiScrollTheater(ctx, images, { cx: 515, progress: p4 });
      ctx.restore();
    }
  });
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: XiangyuImageBank,
): void {
  const a2 = getActWindow(2);
  const c10 = cueSec('c10');
  const c12 = cueSec('c12');
  const c14 = cueSec('c14');

  const st = getXiangyuStageAt(Math.max(a2.startSec, Math.min(sec, a2.endSec - 0.01)));
  drawXiangyuTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a2.startSec, a2.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.34, scale: 1.05, panX: -5, panY: -6 },
    { tNorm: 0.70, scale: 1.04, panX: 5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 5（a2.startSec .. c10.startSec）：乌江登舟改写
    if (sec < c10.startSec) {
      const enter = smoothstep(a2.startSec - 0.32, a2.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c10.startSec - 0.16, c10.startSec, sec);
      const p5 = clamp01((sec - a2.startSec) / Math.max(1, c10.startSec - a2.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawWujiangCrossTheater(ctx, { cx: 515, sec, progress: p5 });
      ctx.restore();
    }

    // 装置 6（c10.startSec .. c12.startSec）：长江实拍 + 水师盲区切分
    if (sec >= c10.startSec && sec < c12.startSec) {
      const enter = smoothstep(c10.startSec, c10.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c12.startSec - 0.16, c12.startSec, sec);
      const p6 = clamp01((sec - c10.startSec) / Math.max(1, c12.startSec - c10.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawYangtzeBarrierTheater(ctx, images, { progress: p6 });
      ctx.restore();
    }

    // 装置 7（c12.startSec .. c14.startSec）：中原焦土 vs 江东会稽天平
    if (sec >= c12.startSec && sec < c14.startSec) {
      const enter = smoothstep(c12.startSec, c12.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c14.startSec - 0.16, c14.startSec, sec);
      const p7 = clamp01((sec - c12.startSec) / Math.max(1, c14.startSec - c12.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawJiangdongBalanceTheater(ctx, { cx: 515, progress: p7 });
      ctx.restore();
    }

    // 装置 8（c14.startSec .. a2.endSec）：汉霸二王城遗址 + 120 粒楚军战阵重聚
    if (sec >= c14.startSec) {
      const enter = smoothstep(c14.startSec, c14.startSec + 0.18, sec);
      const p8 = clamp01((sec - c14.startSec) / Math.max(1, a2.endSec - c14.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawRegroupArmyTheater(ctx, images, { cx: 515, progress: p8 });
      ctx.restore();
    }
  });
}
