/**
 * 《假如时间真的可以倒流》Act 3, Act 4 & Act 5：
 * - Act 3（装置 7–10）：SDO 太阳致盲光学剖面 → 声波氧气热流逆流双舱 → 大脑突触记忆擦除 → 五步因果撕裂多米诺
 * - Act 4（装置 11–14）：1949 费曼反粒子时空图 → 2019 IBM 量子 85% 局域反转 → 哈勃与霍金双轨修正轴 → 六维物理罗盘
 * - Act 5（装置 15–16）：怀表机芯微距与暮光金句「此刻」→ 怀表顺时针再启闭环 + 科学文献依据
 */
import { cueSec, getActWindow, TR_DURATION_SEC, type TimeReverseImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawTimeReverseStage, getTimeReverseStageAt } from '../stageTheme';
import {
  drawBlindSunOpticsTheater,
  drawCherishScrollTheater,
  drawClosingClockTheater,
  drawFeynmanDiagramTheater,
  drawHawkingHubbleTheater,
  drawMemoryEraseBrainTheater,
  drawParadoxDominoTheater,
  drawQuantumReversalTheater,
  drawRealityCompassTheater,
  drawSoundBreathReverseTheater,
} from '../timeTheaters';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: TimeReverseImageBank,
): void {
  const a3 = getActWindow(3);
  const c14 = cueSec('c14');
  const c16 = cueSec('c16');
  const c20 = cueSec('c20');

  const st = getTimeReverseStageAt(Math.max(a3.startSec, Math.min(sec, a3.endSec - 0.01)));
  drawTimeReverseStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a3.startSec, a3.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.035, panX: 0, panY: -5 },
    { tNorm: 0.72, scale: 1.045, panX: 0, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(
    ctx,
    pose,
    shot.panX,
    shot.panY,
    0,
    0,
    () => {
      if (sec < c14.startSec) {
        const enter = smoothstep(a3.startSec - 0.32, a3.startSec + 0.04, sec);
        const exit = 1 - smoothstep(c14.startSec - 0.16, c14.startSec, sec);
        const p7 = clamp01((sec - a3.startSec) / Math.max(1, c14.startSec - a3.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawBlindSunOpticsTheater(ctx, images, { sec, p: p7 });
        ctx.restore();
      }

      if (sec >= c14.startSec && sec < c16.startSec) {
        const enter = smoothstep(c14.startSec, c14.startSec + 0.18, sec);
        const exit = 1 - smoothstep(c16.startSec - 0.16, c16.startSec, sec);
        const p8 = clamp01((sec - c14.startSec) / Math.max(1, c16.startSec - c14.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawSoundBreathReverseTheater(ctx, { sec, p: p8 });
        ctx.restore();
      }

      if (sec >= c16.startSec && sec < c20.startSec) {
        const enter = smoothstep(c16.startSec, c16.startSec + 0.18, sec);
        const exit = 1 - smoothstep(c20.startSec - 0.16, c20.startSec, sec);
        const p9 = clamp01((sec - c16.startSec) / Math.max(1, c20.startSec - c16.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawMemoryEraseBrainTheater(ctx, { sec, p: p9 });
        ctx.restore();
      }

      if (sec >= c20.startSec) {
        const enter = smoothstep(c20.startSec, c20.startSec + 0.18, sec);
        const p10 = clamp01((sec - c20.startSec) / Math.max(1, a3.endSec - c20.startSec));
        ctx.save();
        ctx.globalAlpha *= enter;
        drawParadoxDominoTheater(ctx, { p: p10 });
        ctx.restore();
      }
    },
    w,
    h,
  );
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: TimeReverseImageBank,
): void {
  const a4 = getActWindow(4);
  const c24 = cueSec('c24');
  const c27 = cueSec('c27');
  const c30 = cueSec('c30');

  const st = getTimeReverseStageAt(Math.max(a4.startSec, Math.min(sec, a4.endSec - 0.01)));
  drawTimeReverseStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a4.startSec, a4.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.035, panX: 0, panY: -5 },
    { tNorm: 0.72, scale: 1.04, panX: 0, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(
    ctx,
    pose,
    shot.panX,
    shot.panY,
    0,
    0,
    () => {
      if (sec < c24.startSec) {
        const enter = smoothstep(a4.startSec - 0.32, a4.startSec + 0.04, sec);
        const exit = 1 - smoothstep(c24.startSec - 0.16, c24.startSec, sec);
        const p11 = clamp01((sec - a4.startSec) / Math.max(1, c24.startSec - a4.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawFeynmanDiagramTheater(ctx, images, { p: p11 });
        ctx.restore();
      }

      if (sec >= c24.startSec && sec < c27.startSec) {
        const enter = smoothstep(c24.startSec, c24.startSec + 0.18, sec);
        const exit = 1 - smoothstep(c27.startSec - 0.16, c27.startSec, sec);
        const p12 = clamp01((sec - c24.startSec) / Math.max(1, c27.startSec - c24.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawQuantumReversalTheater(ctx, images, { sec, p: p12 });
        ctx.restore();
      }

      if (sec >= c27.startSec && sec < c30.startSec) {
        const enter = smoothstep(c27.startSec, c27.startSec + 0.18, sec);
        const exit = 1 - smoothstep(c30.startSec - 0.16, c30.startSec, sec);
        const p13 = clamp01((sec - c27.startSec) / Math.max(1, c30.startSec - c27.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawHawkingHubbleTheater(ctx, images, { p: p13 });
        ctx.restore();
      }

      if (sec >= c30.startSec) {
        const enter = smoothstep(c30.startSec, c30.startSec + 0.18, sec);
        const p14 = clamp01((sec - c30.startSec) / Math.max(1, a4.endSec - c30.startSec));
        ctx.save();
        ctx.globalAlpha *= enter;
        drawRealityCompassTheater(ctx, { p: p14 });
        ctx.restore();
      }
    },
    w,
    h,
  );
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: TimeReverseImageBank,
): void {
  const a5 = getActWindow(5);
  const c36 = cueSec('c36');

  const st = getTimeReverseStageAt(Math.max(a5.startSec, sec));
  drawTimeReverseStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a5.startSec, TR_DURATION_SEC, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.42, scale: 1.035, panX: 0, panY: -5 },
    { tNorm: 0.85, scale: 1.02, panX: 0, panY: 0 },
    { tNorm: 1.0, scale: 1.0, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, TR_DURATION_SEC, 'none', 'none', shot.scale, 0);

  applyPoseCamera(
    ctx,
    pose,
    shot.panX,
    shot.panY,
    0,
    0,
    () => {
      if (sec < c36.startSec) {
        const enter = smoothstep(a5.startSec - 0.32, a5.startSec + 0.04, sec);
        const exit = 1 - smoothstep(c36.startSec - 0.16, c36.startSec, sec);
        const p15 = clamp01((sec - a5.startSec) / Math.max(1, c36.startSec - a5.startSec));
        ctx.save();
        ctx.globalAlpha *= enter * exit;
        drawCherishScrollTheater(ctx, images, { p: p15 });
        ctx.restore();
      }

      if (sec >= c36.startSec) {
        const enter = smoothstep(c36.startSec, c36.startSec + 0.18, sec);
        const p16 = clamp01((sec - c36.startSec) / Math.max(1, TR_DURATION_SEC - c36.startSec));
        ctx.save();
        ctx.globalAlpha *= enter;
        drawClosingClockTheater(ctx, { sec, p: p16 });
        ctx.restore();
      }
    },
    w,
    h,
  );
}
