/**
 * 《假如刘邦没有遇到韩信》Act 3, Act 4 & Act 5：
 * - Act 3（装置 8–10）：古舆全战区 DEM 北线归零 → 青铜雕花砝码天平 → 5 块立体青铜简牌多米诺因果链
 * - Act 4（装置 11–13）：前203年鸿沟永固夜战 DEM → 双轨平行史诗轴 → 三杰神殿承重支柱倾塌演戏
 * - Act 5（装置 14–16）：项羽 VS 刘邦传世古画裂屏对峙 → 秦岭雄关+洛阳南宫竹简“吾能用之” → 首尾合壁虎符闭环
 */
import { cueSec, getActWindow, LB_DURATION_SEC, type LiubangImageBank } from '../constants';
import {
  drawClosingCitationsTheater,
  drawDominoTheater,
  drawHonggouPermanentTheater,
  drawMonarchsContrastTheater,
  drawNorthernVoidTheater,
  drawParallelHistoryTheater,
  drawSouthPalaceScrollTheater,
  drawThreeHeroesPillarTheater,
  drawXingyangScaleTheater,
} from '../liubangTheaters';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawLiubangTactileStage, getLiubangStageAt } from '../stageTheme';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: LiubangImageBank,
): void {
  const a3 = getActWindow(3);
  const c20 = cueSec('c20');
  const c23 = cueSec('c23');

  const st = getLiubangStageAt(Math.max(a3.startSec, Math.min(sec, a3.endSec - 0.01)));
  drawLiubangTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a3.startSec, a3.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.04, panX: 6, panY: -5 },
    { tNorm: 0.72, scale: 1.05, panX: -5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 8（a3.startSec .. c20.startSec）：古舆全盘 DEM 北线归零
    if (sec < c20.startSec) {
      const enter = smoothstep(a3.startSec - 0.32, a3.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c20.startSec - 0.16, c20.startSec, sec);
      const p8 = clamp01((sec - a3.startSec) / Math.max(1, c20.startSec - a3.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawNorthernVoidTheater(ctx, images, { w, sec, p: p8 });
      ctx.restore();
    }

    // 装置 9（c20.startSec .. c23.startSec）：精工青铜雕花砝码天平
    if (sec >= c20.startSec && sec < c23.startSec) {
      const enter = smoothstep(c20.startSec, c20.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c23.startSec - 0.16, c23.startSec, sec);
      const p9 = clamp01((sec - c20.startSec) / Math.max(1, c23.startSec - c20.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawXingyangScaleTheater(ctx, { w, sec, p: p9 });
      ctx.restore();
    }

    // 装置 10（c23.startSec .. a3.endSec）：立体青铜简牌多米诺因果链
    if (sec >= c23.startSec) {
      const enter = smoothstep(c23.startSec, c23.startSec + 0.18, sec);
      const p10 = clamp01((sec - c23.startSec) / Math.max(1, a3.endSec - c23.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawDominoTheater(ctx, { w, p: p10 });
      ctx.restore();
    }
  });
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: LiubangImageBank,
): void {
  const a4 = getActWindow(4);
  const c27 = cueSec('c27');
  const c29 = cueSec('c29');

  const st = getLiubangStageAt(Math.max(a4.startSec, Math.min(sec, a4.endSec - 0.01)));
  drawLiubangTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a4.startSec, a4.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.04, panX: -5, panY: -5 },
    { tNorm: 0.72, scale: 1.05, panX: 4, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 11（a4.startSec .. c27.startSec）：夜战全盘 DEM 鸿沟永固
    if (sec < c27.startSec) {
      const enter = smoothstep(a4.startSec - 0.32, a4.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c27.startSec - 0.16, c27.startSec, sec);
      const p11 = clamp01((sec - a4.startSec) / Math.max(1, c27.startSec - a4.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawHonggouPermanentTheater(ctx, images, { w, sec, p: p11 });
      ctx.restore();
    }

    // 装置 12（c27.startSec .. c29.startSec）：双轨平行史诗轴
    if (sec >= c27.startSec && sec < c29.startSec) {
      const enter = smoothstep(c27.startSec, c27.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c29.startSec - 0.16, c29.startSec, sec);
      const p12 = clamp01((sec - c27.startSec) / Math.max(1, c29.startSec - c27.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawParallelHistoryTheater(ctx, { w, p: p12 });
      ctx.restore();
    }

    // 装置 13（c29.startSec .. a4.endSec）：三杰承重支柱神殿
    if (sec >= c29.startSec) {
      const enter = smoothstep(c29.startSec, c29.startSec + 0.18, sec);
      const p13 = clamp01((sec - c29.startSec) / Math.max(1, a4.endSec - c29.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawThreeHeroesPillarTheater(ctx, images, { w, sec, p: p13 });
      ctx.restore();
    }
  });
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: LiubangImageBank,
): void {
  const a5 = getActWindow(5);
  const c34 = cueSec('c34');
  const c37 = cueSec('c37');

  const st = getLiubangStageAt(Math.max(a5.startSec, sec));
  drawLiubangTactileStage(ctx, w, h, sec, st.kind);

  const shot = evaluateDirectorShot(sec, a5.startSec, LB_DURATION_SEC, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.42, scale: 1.04, panX: 0, panY: -6 },
    { tNorm: 0.85, scale: 1.02, panX: 0, panY: 0 },
    { tNorm: 1.0, scale: 1.0, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, LB_DURATION_SEC, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 14（a5.startSec .. c34.startSec）：项羽 VS 刘邦传世古画裂屏对峙
    if (sec < c34.startSec) {
      const enter = smoothstep(a5.startSec - 0.32, a5.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c34.startSec - 0.16, c34.startSec, sec);
      const p14 = clamp01((sec - a5.startSec) / Math.max(1, c34.startSec - a5.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawMonarchsContrastTheater(ctx, images, { w, p: p14 });
      ctx.restore();
    }

    // 装置 15（c34.startSec .. c37.startSec）：秦岭雄关 + 洛阳南宫竹简“吾能用之”
    if (sec >= c34.startSec && sec < c37.startSec) {
      const enter = smoothstep(c34.startSec, c34.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c37.startSec - 0.16, c37.startSec, sec);
      const p15 = clamp01((sec - c34.startSec) / Math.max(1, c37.startSec - c34.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawSouthPalaceScrollTheater(ctx, images, { w, p: p15 });
      ctx.restore();
    }

    // 装置 16（c37.startSec .. end）：首尾合壁虎符闭环 + 互动发问 + 正史索引
    if (sec >= c37.startSec) {
      const enter = smoothstep(c37.startSec, c37.startSec + 0.18, sec);
      const p16 = clamp01((sec - c37.startSec) / Math.max(1, LB_DURATION_SEC - c37.startSec));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawClosingCitationsTheater(ctx, { w, sec, p: p16 });
      ctx.restore();
    }
  });
}
