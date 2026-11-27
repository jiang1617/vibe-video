/**
 * 《假如项羽在垓下成功突围，退回江东》Act 3, Act 4 & Act 5：
 * - Act 3（装置 9–12）：刘邦 VS 韩信古画对峙 → 异姓王 16 枝因果树 → 三路南北夹击沙盘 → 杜牧 VS 王安石双竹简辩论
 * - Act 4（装置 13–14）：前202–前180年双轨平行历史分叉轴 → 人口 20% 与制度民心死穴切分盘
 * - Act 5（装置 15–16）：霸王像+长江暮色+李清照《夏日绝句》竹简 → 3D 西楚兵符归位首尾呼应 + 互动与史据落版
 */
import { cueSec, getActWindow, XIANGYU_CITATIONS, type XiangyuImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawXiangyuTactileStage, getXiangyuStageAt } from '../stageTheme';
import {
  drawChuHanForkTheater,
  drawFatalFlawsTheater,
  drawLiQingzhaoPoemTheater,
  drawLiuBangVsHanXinTheater,
  drawPincerStrategyTheater,
  drawPoetsDebateTheater,
  drawVassalKingsTreeTheater,
  drawXiangyuClosingTheater,
} from '../xiangyuTheaters';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: XiangyuImageBank,
): void {
  const a3 = getActWindow(3);
  const c18 = cueSec('c18');
  const c20 = cueSec('c20');
  const c22 = cueSec('c22');

  const st = getXiangyuStageAt(Math.max(a3.startSec, Math.min(sec, a3.endSec - 0.01)));
  drawXiangyuTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a3.startSec, a3.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.38, scale: 1.04, panX: 6, panY: -5 },
    { tNorm: 0.76, scale: 1.05, panX: -5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 9（a3.startSec .. c18.startSec）：刘邦 VS 韩信古画对峙
    if (sec < c18.startSec) {
      const enter = smoothstep(a3.startSec - 0.32, a3.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c18.startSec - 0.16, c18.startSec, sec);
      const p9 = clamp01((sec - a3.startSec) / Math.max(1, c18.startSec - a3.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawLiuBangVsHanXinTheater(ctx, images, { w, progress: p9 });
      ctx.restore();
    }

    // 装置 10（c18.startSec .. c20.startSec）：汉初异姓王因果树
    if (sec >= c18.startSec && sec < c20.startSec) {
      const enter = smoothstep(c18.startSec, c18.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c20.startSec - 0.16, c20.startSec, sec);
      const p10 = clamp01((sec - c18.startSec) / Math.max(1, c20.startSec - c18.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawVassalKingsTreeTheater(ctx, { progress: p10 });
      ctx.restore();
    }

    // 装置 11（c20.startSec .. c22.startSec）：淮阴下邳+九江+江东三路夹击沙盘
    if (sec >= c20.startSec && sec < c22.startSec) {
      const enter = smoothstep(c20.startSec, c20.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c22.startSec - 0.16, c22.startSec, sec);
      const p11 = clamp01((sec - c20.startSec) / Math.max(1, c22.startSec - c20.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawPincerStrategyTheater(ctx, { cx: 515, sec, progress: p11 });
      ctx.restore();
    }

    // 装置 12（c22.startSec .. a3.endSec）：杜牧 VS 王安石双竹简锋芒对辩
    if (sec >= c22.startSec) {
      const enter = smoothstep(c22.startSec, c22.startSec + 0.18, sec);
      const p12 = clamp01((sec - c22.startSec) / Math.max(1, a3.endSec - c22.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawPoetsDebateTheater(ctx, { cx: 515, progress: p12 });
      ctx.restore();
    }
  });
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
): void {
  const a4 = getActWindow(4);
  const c27 = cueSec('c27');

  const st = getXiangyuStageAt(Math.max(a4.startSec, Math.min(sec, a4.endSec - 0.01)));
  drawXiangyuTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a4.startSec, a4.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.48, scale: 1.04, panX: -5, panY: -5 },
    { tNorm: 0.85, scale: 1.05, panX: 4, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 13（a4.startSec .. c27.startSec）：202BC–180BC 双轨平行历史分叉时间轴
    if (sec < c27.startSec) {
      const enter = smoothstep(a4.startSec - 0.32, a4.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c27.startSec - 0.16, c27.startSec, sec);
      const p13 = clamp01((sec - a4.startSec) / Math.max(1, c27.startSec - a4.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawChuHanForkTheater(ctx, { progress: p13 });
      ctx.restore();
    }

    // 装置 14（c27.startSec .. a4.endSec）：双死穴对比 + 80% vs 20% 切分盘
    if (sec >= c27.startSec) {
      const enter = smoothstep(c27.startSec, c27.startSec + 0.18, sec);
      const p14 = clamp01((sec - c27.startSec) / Math.max(1, a4.endSec - c27.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawFatalFlawsTheater(ctx, { cx: 515, progress: p14 });
      ctx.restore();
    }
  });
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: XiangyuImageBank,
): void {
  const a5 = getActWindow(5);
  const c35 = cueSec('c35');

  drawXiangyuTactileStage(ctx, w, h, sec, 'wujiang_dawn');

  const shot = evaluateDirectorShot(sec, a5.startSec, a5.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.55, scale: 1.03, panX: 0, panY: -4 },
    { tNorm: 1.0, scale: 1.0, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, a5.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 15（a5.startSec .. c35.startSec）：李清照《夏日绝句》竹简千古升华
    if (sec < c35.startSec) {
      const enter = smoothstep(a5.startSec - 0.3, a5.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c35.startSec - 0.18, c35.startSec, sec);
      const p15 = clamp01((sec - a5.startSec) / Math.max(1, c35.startSec - a5.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawLiQingzhaoPoemTheater(ctx, images, { cx: 515, progress: p15 });
      ctx.restore();
    }

    // 装置 16（c35.startSec .. a5.endSec）：3D 兵符归位闭环 + 互动提问与史籍依据
    if (sec >= c35.startSec) {
      const enter = smoothstep(c35.startSec, c35.startSec + 0.24, sec);
      const p16 = clamp01((sec - c35.startSec) / Math.max(1, a5.endSec - c35.startSec - 1.5));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawXiangyuClosingTheater(ctx, { w, sec, citations: XIANGYU_CITATIONS, progress: p16 });
      ctx.restore();
    }
  });
}
