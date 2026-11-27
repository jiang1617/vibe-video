/**
 * 《假如时间真的可以倒流》Act 1 & Act 2：
 * - Act 1（装置 1–4）：0.12s 倒转怀表+碎瓷倒聚 → 3.2s 粒子聚字《逆流之箭》→ 台球对称 → 1877 玻尔兹曼墓碑与 S=k ln W
 * - Act 2（装置 5–6）：双腔气体分子扩散模拟 → 青铜雕花砝码天平（有序1种 VS 混乱亿万种）
 */
import { cueSec, getActWindow, TR_TITLE_CARD_WINDOW, type TimeReverseImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawTimeReverseStage, getTimeReverseStageAt } from '../stageTheme';
import {
  drawBilliardSymmetryTheater,
  drawBoltzmannTombTheater,
  drawEntropyScaleTheater,
  drawGasChamberTheater,
  drawHookClockTheater,
  drawTitleCardTheater,
} from '../timeTheaters';

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: TimeReverseImageBank,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c05 = cueSec('c05');

  const st = getTimeReverseStageAt(Math.min(sec, a1.endSec - 0.01));
  drawTimeReverseStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a1.startSec, a1.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.035, panX: 0, panY: -6 },
    { tNorm: 0.72, scale: 1.045, panX: 0, panY: -4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(
    ctx,
    pose,
    shot.panX,
    shot.panY,
    0,
    0,
    () => {
      if (sec < TR_TITLE_CARD_WINDOW.startSec + 0.16) {
        const fadeOut = 1 - smoothstep(TR_TITLE_CARD_WINDOW.startSec - 0.14, TR_TITLE_CARD_WINDOW.startSec + 0.16, sec);
        const tLocal = clamp01(sec / Math.max(1, TR_TITLE_CARD_WINDOW.startSec));
        const shock = smoothstep(c02.startSec - 0.1, c02.endSec, sec);
        ctx.save();
        ctx.globalAlpha *= fadeOut;
        drawHookClockTheater(ctx, { sec, tLocal, shockProgress: shock });
        ctx.restore();
      }

      if (sec >= TR_TITLE_CARD_WINDOW.startSec - 0.06 && sec < c03.startSec) {
        const pTitle = clamp01(
          (sec - TR_TITLE_CARD_WINDOW.startSec) /
            Math.max(0.5, TR_TITLE_CARD_WINDOW.endSec - TR_TITLE_CARD_WINDOW.startSec),
        );
        drawTitleCardTheater(ctx, w, h, sec, pTitle);
      }

      if (sec >= c03.startSec && sec < c05.startSec) {
        const enter = smoothstep(c03.startSec, c03.startSec + 0.18, sec);
        const exit = 1 - smoothstep(c05.startSec - 0.16, c05.startSec, sec);
        const p3 = clamp01((sec - c03.startSec) / Math.max(1, c05.startSec - c03.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawBilliardSymmetryTheater(ctx, { p: p3 });
        ctx.restore();
      }

      if (sec >= c05.startSec) {
        const enter = smoothstep(c05.startSec, c05.startSec + 0.18, sec);
        const p4 = clamp01((sec - c05.startSec) / Math.max(1, a1.endSec - c05.startSec));
        ctx.save();
        ctx.globalAlpha *= enter;
        drawBoltzmannTombTheater(ctx, images, { p: p4 });
        ctx.restore();
      }
    },
    w,
    h,
  );
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
): void {
  const a2 = getActWindow(2);
  const c09 = cueSec('c09');

  const st = getTimeReverseStageAt(Math.max(a2.startSec, Math.min(sec, a2.endSec - 0.01)));
  drawTimeReverseStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a2.startSec, a2.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.45, scale: 1.04, panX: 0, panY: -6 },
    { tNorm: 0.82, scale: 1.03, panX: 0, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(
    ctx,
    pose,
    shot.panX,
    shot.panY,
    0,
    0,
    () => {
      if (sec < c09.startSec) {
        const enter = smoothstep(a2.startSec - 0.32, a2.startSec + 0.04, sec);
        const exit = 1 - smoothstep(c09.startSec - 0.16, c09.startSec, sec);
        const p5 = clamp01((sec - a2.startSec) / Math.max(1, c09.startSec - a2.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawGasChamberTheater(ctx, { sec, p: p5 });
        ctx.restore();
      }

      if (sec >= c09.startSec) {
        const enter = smoothstep(c09.startSec, c09.startSec + 0.18, sec);
        const p6 = clamp01((sec - c09.startSec) / Math.max(1, a2.endSec - c09.startSec));
        ctx.save();
        ctx.globalAlpha *= enter;
        drawEntropyScaleTheater(ctx, { sec, p: p6 });
        ctx.restore();
      }
    },
    w,
    h,
  );
}
