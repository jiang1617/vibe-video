/**
 * 《假如诸葛亮北伐成功》Act 3, Act 4 & Act 5：
 * - Act 3（装置 9–12）：《诸葛亮》VS《司马懿》对峙 → 曹魏内爆因果树 → 明万历版画+版图切分 → 蒋琬费祎姜维接力轴
 * - Act 4（装置 13–14）：228–316 双轨平行分叉时间轴（能否阻止五胡乱华）→ 民族治理散点粒子演化成中原融居矩阵
 * - Act 5（装置 15–16）：武侯祠实拍+《后出师表》千古竹简升华 → 首尾闭环 3D 帅印长安归汉 + 互动提问与正史出处
 */
import { cueSec, getActWindow, ZHUGE_CITATIONS, type ZhugeImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawZhugeTactileStage } from '../stageTheme';
import {
  drawDualHeroesVsTheater,
  drawEthnicHarmonyMatrixTheater,
  drawMingWoodblockAndShareTheater,
  drawSuccessionLineupTheater,
  drawWeiPoliticsTreeTheater,
  drawWuhouShrinePoemTheater,
  drawWuhuForkTheater,
  drawZhugeClosingTheater,
} from '../zhugeTheaters';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: ZhugeImageBank,
): void {
  const a3 = getActWindow(3);
  const c19 = cueSec('c19');
  const c21 = cueSec('c21');
  const c23 = cueSec('c23');

  const isLight = sec >= c21.startSec;
  drawZhugeTactileStage(ctx, w, h, sec, isLight ? 'song_brocade' : 'wei_frost');

  const shot = evaluateDirectorShot(sec, a3.startSec, a3.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.38, scale: 1.04, panX: 6, panY: -5 },
    { tNorm: 0.76, scale: 1.05, panX: -5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 9（a3.startSec .. c19.startSec）：诸葛亮 VS 司马懿古画裂屏对峙
    if (sec < c19.startSec) {
      const enter = smoothstep(a3.startSec - 0.32, a3.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c19.startSec - 0.16, c19.startSec, sec);
      const p9 = clamp01((sec - a3.startSec) / Math.max(1, c19.startSec - a3.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawDualHeroesVsTheater(ctx, images, { w, progress: p9 });
      ctx.restore();
    }

    // 装置 10（c19.startSec .. c21.startSec）：曹魏政局内爆贝塞尔因果树
    if (sec >= c19.startSec && sec < c21.startSec) {
      const enter = smoothstep(c19.startSec, c19.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c21.startSec - 0.16, c21.startSec, sec);
      const p10 = clamp01((sec - c19.startSec) / Math.max(1, c21.startSec - c19.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawWeiPoliticsTreeTheater(ctx, { progress: p10 });
      ctx.restore();
    }

    // 装置 11（c21.startSec .. c23.startSec）：明代木刻演义插图 + 金属版图重划压制东吴
    if (sec >= c21.startSec && sec < c23.startSec) {
      const enter = smoothstep(c21.startSec, c21.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c23.startSec - 0.16, c23.startSec, sec);
      const p11 = clamp01((sec - c21.startSec) / Math.max(1, c23.startSec - c21.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawMingWoodblockAndShareTheater(ctx, images, { progress: p11 });
      ctx.restore();
    }

    // 装置 12（c23.startSec .. a3.endSec）：《隆中对》竹简呼应 + 贤相接力轴
    if (sec >= c23.startSec) {
      const enter = smoothstep(c23.startSec, c23.startSec + 0.18, sec);
      const p12 = clamp01((sec - c23.startSec) / Math.max(1, a3.endSec - c23.startSec - 0.15));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawSuccessionLineupTheater(ctx, { cx: 515, progress: p12 });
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
  const c29 = cueSec('c29');

  const isLight = sec >= c29.startSec;
  drawZhugeTactileStage(ctx, w, h, sec, isLight ? 'song_brocade' : 'fenghuo_obsidian');

  const shot = evaluateDirectorShot(sec, a4.startSec, a4.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.48, scale: 1.04, panX: -5, panY: -5 },
    { tNorm: 0.85, scale: 1.05, panX: 4, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 13（a4.startSec .. c29.startSec）：228–316 平行历史分叉时间轴
    if (sec < c29.startSec) {
      const enter = smoothstep(a4.startSec - 0.32, a4.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c29.startSec - 0.16, c29.startSec, sec);
      const p13 = clamp01((sec - a4.startSec) / Math.max(1, c29.startSec - a4.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawWuhuForkTheater(ctx, { progress: p13 });
      ctx.restore();
    }

    // 装置 14（c29.startSec .. a4.endSec）：民族治理对比 + 140 粒融居矩阵演变
    if (sec >= c29.startSec) {
      const enter = smoothstep(c29.startSec, c29.startSec + 0.18, sec);
      const p14 = clamp01((sec - c29.startSec) / Math.max(1, a4.endSec - c29.startSec - 0.15));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawEthnicHarmonyMatrixTheater(ctx, { cx: 515, progress: p14 });
      ctx.restore();
    }
  });
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: ZhugeImageBank,
): void {
  const a5 = getActWindow(5);
  const c34 = cueSec('c34');

  drawZhugeTactileStage(ctx, w, h, sec, 'dawn_han');

  const shot = evaluateDirectorShot(sec, a5.startSec, a5.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.55, scale: 1.03, panX: 0, panY: -4 },
    { tNorm: 1.0, scale: 1.0, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, a5.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 15（a5.startSec .. c34.startSec）：武侯祠实拍 + 鞠躬尽瘁千古竹简升华
    if (sec < c34.startSec) {
      const enter = smoothstep(a5.startSec - 0.3, a5.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c34.startSec - 0.18, c34.startSec, sec);
      const p15 = clamp01((sec - a5.startSec) / Math.max(1, c34.startSec - a5.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawWuhouShrinePoemTheater(ctx, images, { cx: 515, progress: p15 });
      ctx.restore();
    }

    // 装置 16（c34.startSec .. a5.endSec）：首尾呼应 3D 大汉帅印与长安归汉 + 互动提问与出处
    if (sec >= c34.startSec) {
      const enter = smoothstep(c34.startSec, c34.startSec + 0.24, sec);
      const p16 = clamp01((sec - c34.startSec) / Math.max(1, a5.endSec - c34.startSec - 1.5));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawZhugeClosingTheater(ctx, { w, sec, citations: ZHUGE_CITATIONS, progress: p16 });
      ctx.restore();
    }
  });
}
