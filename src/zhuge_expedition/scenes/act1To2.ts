/**
 * 《假如诸葛亮北伐成功》Act 1 & Act 2：
 * - Act 1（装置 1–4）：0.12s 孔明像与 3D 帅印登场 → 3.2s 粒子聚字《北伐若成》→ 《前出师表》竹简 → 94万 VS 443万动态国力天平
 * - Act 2（装置 5–8）：建兴六年出祁山三郡翻红 → 街亭“当道铁锁”挡张郃 → 东卷长安+雄关实拍变铁盾 → 关中屯田粮马逆转天平
 */
import { cueSec, getActWindow, ZG_TITLE_CARD_WINDOW, type ZhugeImageBank } from '../constants';
import {
  applyPoseCamera,
  clamp01,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawZhugeTactileStage } from '../stageTheme';
import {
  drawChanganShieldTheater,
  drawChushibiaoSteleTheater,
  drawJietingHoldTheater,
  drawJianxingSixWarTheater,
  drawLogisticsFlipTheater,
  drawThreeKingdomsBalanceTheater,
  drawZhugeHookTheater,
  drawZhugeTitleCard,
} from '../zhugeTheaters';

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: ZhugeImageBank,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c05 = cueSec('c05');

  const inDarkOpening = sec < c03.startSec - 0.15;
  drawZhugeTactileStage(ctx, w, h, sec, inDarkOpening ? 'fenghuo_obsidian' : 'song_brocade');

  const shot = evaluateDirectorShot(sec, a1.startSec, a1.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.36, scale: 1.04, panX: 0, panY: -8 },
    { tNorm: 0.72, scale: 1.05, panX: -5, panY: -4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 1（0.0s .. titleCard.startSec）
    if (sec < ZG_TITLE_CARD_WINDOW.startSec + 0.16) {
      const fadeOut = 1 - smoothstep(ZG_TITLE_CARD_WINDOW.startSec - 0.14, ZG_TITLE_CARD_WINDOW.startSec + 0.16, sec);
      const tLocal = clamp01(sec / Math.max(1, ZG_TITLE_CARD_WINDOW.startSec));
      const shock = smoothstep(c02.startSec - 0.1, c02.endSec, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawZhugeHookTheater(ctx, images, { w, sec, tLocal, shockProgress: shock });
      ctx.restore();
    }

    // 装置 2（titleCard.startSec .. titleCard.endSec，3.2s）
    if (sec >= ZG_TITLE_CARD_WINDOW.startSec - 0.06 && sec < c03.startSec) {
      const pTitle = clamp01(
        (sec - ZG_TITLE_CARD_WINDOW.startSec) /
          Math.max(0.5, ZG_TITLE_CARD_WINDOW.endSec - ZG_TITLE_CARD_WINDOW.startSec),
      );
      drawZhugeTitleCard(ctx, { w, h, progress: pTitle });
    }

    // 装置 3（c03 .. c05.startSec）：出师表石刻 + 竹简古文动态卷轴（严格非重叠）
    if (sec >= c03.startSec && sec < c05.startSec) {
      const enter = smoothstep(c03.startSec, c03.startSec + 0.22, sec);
      const exit = 1 - smoothstep(c05.startSec - 0.16, c05.startSec, sec);
      const p3 = clamp01((sec - c03.startSec) / Math.max(1, c05.startSec - c03.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawChushibiaoSteleTheater(ctx, images, { cx: 515, progress: p3 });
      ctx.restore();
    }

    // 装置 4（c05.startSec .. a1.endSec）：94 万 VS 443 万动态倾斜天平
    if (sec >= c05.startSec) {
      const enter = smoothstep(c05.startSec, c05.startSec + 0.18, sec);
      const p4 = clamp01((sec - c05.startSec) / Math.max(1, a1.endSec - c05.startSec - 0.15));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawThreeKingdomsBalanceTheater(ctx, { cx: 515, progress: p4 });
      ctx.restore();
    }
  });
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: ZhugeImageBank,
): void {
  const a2 = getActWindow(2);
  const c11 = cueSec('c11');
  const c13 = cueSec('c13');
  const c15 = cueSec('c15');

  const inWarmLoess = sec >= c15.startSec;
  drawZhugeTactileStage(ctx, w, h, sec, inWarmLoess ? 'guanzhong_loess' : 'fenghuo_obsidian');

  const shot = evaluateDirectorShot(sec, a2.startSec, a2.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.32, scale: 1.05, panX: -5, panY: -6 },
    { tNorm: 0.68, scale: 1.04, panX: 5, panY: 4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 5（a2.startSec .. c11.startSec）：建兴六年出祁山翻棋归汉 + 竹简《三国志》
    if (sec < c11.startSec) {
      const enter = smoothstep(a2.startSec - 0.32, a2.startSec + 0.04, sec);
      const exit = 1 - smoothstep(c11.startSec - 0.16, c11.startSec, sec);
      const p5 = clamp01((sec - a2.startSec) / Math.max(1, c11.startSec - a2.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawJianxingSixWarTheater(ctx, { cx: 515, sec, progress: p5 });
      ctx.restore();
    }

    // 装置 6（c11.startSec .. c13.startSec）：街亭守道改写兵棋
    if (sec >= c11.startSec && sec < c13.startSec) {
      const enter = smoothstep(c11.startSec, c11.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c13.startSec - 0.16, c13.startSec, sec);
      const p6 = clamp01((sec - c11.startSec) / Math.max(1, c13.startSec - c11.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawJietingHoldTheater(ctx, { cx: 515, sec, progress: p6 });
      ctx.restore();
    }

    // 装置 7（c13.startSec .. c15.startSec）：克复长安 + 雄关实拍变铁盾
    if (sec >= c13.startSec && sec < c15.startSec) {
      const enter = smoothstep(c13.startSec, c13.startSec + 0.18, sec);
      const exit = 1 - smoothstep(c15.startSec - 0.16, c15.startSec, sec);
      const p7 = clamp01((sec - c13.startSec) / Math.max(1, c15.startSec - c13.startSec));
      ctx.save();
      ctx.globalAlpha *= enter * exit;
      drawChanganShieldTheater(ctx, images, { cx: 515, sec, progress: p7 });
      ctx.restore();
    }

    // 装置 8（c15.startSec .. a2.endSec）：后勤逆转天平（蜀道十石耗八 -> 关中沃野屯田）
    if (sec >= c15.startSec) {
      const enter = smoothstep(c15.startSec, c15.startSec + 0.18, sec);
      const p8 = clamp01((sec - c15.startSec) / Math.max(1, a2.endSec - c15.startSec - 0.15));
      ctx.save();
      ctx.globalAlpha *= enter;
      drawLogisticsFlipTheater(ctx, { cx: 515, progress: p8 });
      ctx.restore();
    }
  });
}
