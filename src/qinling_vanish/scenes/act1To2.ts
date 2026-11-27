/**
 * 《假如没有南北分界线的秦岭》v8.0 高频机制版：
 * - Act 1（装置 1–4：0s–24.6s）：0.12s 3D 岩砖坠落解构坍塌 → 3.2s 粒子聚字片名 → 6 面南北展开 & 太白实拍 → 5s 精炼沙盘 + 「保温锁」红章
 * - Act 2（装置 5–8：24.6s–50.5s）：220 冰粒撞墙物理反弹 → 三城温标让位都江堰实拍 → 高墙塌平冰粒溃坝 + 双红章 → 贝塞尔 8 枝因果决策树
 */
import { cueSec, getActWindow, QL_TITLE_CARD_WINDOW } from '../constants';
import { drawChinaQinlingMap } from '../geoChinaQinling';
import {
  applyPoseCamera,
  clamp01,
  drawEditorialPhotoPlate,
  drawWaxSealStamp,
  evaluateDirectorShot,
  evaluateSceneTransitionPoseV6,
  smoothstep,
} from '../motionEngine';
import { drawEditorialText, drawQinlingTactileStage } from '../stageTheme';
import {
  drawCityTempBarsSpatialShift,
  drawColdParticleCollisionSim,
  drawHook3DMountainBlock,
  drawParticleTitleCard,
  drawQinlingFacesUnfoldTheater,
  drawWinterDominoBranchTheater,
} from '../v8Theaters';

export interface QinlingImageBank {
  taibai: HTMLImageElement | null;
  chengdu: HTMLImageElement | null;
  hanjiang: HTMLImageElement | null;
  panda: HTMLImageElement | null;
  ibis: HTMLImageElement | null;
}

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: QinlingImageBank,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c04 = cueSec('c04');
  const c05 = cueSec('c05');
  const c06 = cueSec('c06');
  const c07 = cueSec('c07');

  const inHookOrTitle = sec < c03.startSec - 0.15;
  drawQinlingTactileStage(ctx, w, h, sec, inHookOrTitle ? 'obsidian_hook' : 'museum_parchment', {
    horizonYRatio: inHookOrTitle ? 0.65 : undefined,
    ridgePresence: sec >= c06.startSec ? 1.0 : 0.75,
  });

  const shot = evaluateDirectorShot(sec, a1.startSec, a1.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.35, scale: 1.04, panX: 0, panY: -8 },
    { tNorm: 0.72, scale: 1.06, panX: -6, panY: -4 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 1（0.0s – titleCard.startSec）：3D 秦岭岩砖坠落溅火星 → 金线解构 → 碎裂塌平
    if (sec < QL_TITLE_CARD_WINDOW.startSec + 0.25) {
      const fadeOut = 1 - smoothstep(QL_TITLE_CARD_WINDOW.startSec - 0.15, QL_TITLE_CARD_WINDOW.startSec + 0.25, sec);
      const tLocal = clamp01(sec / Math.max(1, QL_TITLE_CARD_WINDOW.startSec));
      const shatter = smoothstep(c02.startSec - 0.1, c02.endSec + 0.15, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawHook3DMountainBlock(ctx, {
        cx: 540,
        cy: 900,
        sec,
        tLocal,
        shatterProgress: shatter,
      });
      ctx.restore();
    }

    // 装置 2（titleCard.startSec – titleCard.endSec，仅 3.2s）：粒子螺旋聚字《消失的秦岭》
    if (sec >= QL_TITLE_CARD_WINDOW.startSec - 0.1 && sec <= QL_TITLE_CARD_WINDOW.endSec + 0.25) {
      const pTitle = clamp01(
        (sec - QL_TITLE_CARD_WINDOW.startSec) /
          Math.max(0.5, QL_TITLE_CARD_WINDOW.endSec - QL_TITLE_CARD_WINDOW.startSec),
      );
      drawParticleTitleCard(ctx, { w, h, progress: pTitle });
    }

    // 装置 3A（c03–c04 中段）：机械滚轮 1600km/3771m + 3D 立方体展开成 6 面南北地理阵列
    const splitPhotoSec = c04.midSec + 0.3;
    if (sec >= c03.startSec - 0.18 && sec < splitPhotoSec + 0.35) {
      const fadeIn = smoothstep(c03.startSec - 0.18, c03.startSec + 0.28, sec);
      const fadeOut = 1 - smoothstep(splitPhotoSec - 0.25, splitPhotoSec + 0.35, sec);
      const p3 = clamp01((sec - c03.startSec) / Math.max(1, splitPhotoSec - c03.startSec));
      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawQinlingFacesUnfoldTheater(ctx, { cx: 520, cy: 845, progress: p3 });
      ctx.restore();
    }

    // 装置 3B（c04 中段 – c06 起点）：太白华山绝壁实拍全铺窗 + 南北风貌精炼反差条
    if (sec >= splitPhotoSec - 0.2 && sec < c06.startSec + 0.3) {
      const fadeIn = smoothstep(splitPhotoSec - 0.2, splitPhotoSec + 0.28, sec);
      const fadeOut = 1 - smoothstep(c06.startSec - 0.22, c06.startSec + 0.3, sec);
      const pImg = clamp01((sec - splitPhotoSec) / Math.max(1, c06.startSec - splitPhotoSec));
      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawEditorialPhotoPlate(ctx, images.taibai, {
        x: 94,
        y: 310,
        w: 840,
        h: 640,
        progress: pImg,
        creditText: '实拍风貌 · 秦岭群峰与太白高寒云海（主峰 3,771.2m）',
        captionText: sec >= c05.startSec ? '山北黄土干冷  ·  山南绿水葱郁' : '主体海拔 2,000–3,000 米的天然铁壁',
        isLight: true,
      });

      drawEditorialText(ctx, '一山之隔 · 截然不同的两个世界', 515, 1085, {
        size: 38,
        isLight: true,
        color: '#172330',
        serif: true,
        weight: 900,
      });
      drawEditorialText(ctx, '北坡：半干旱黄土高原    |    南坡：亚热带绿水竹林', 515, 1152, {
        size: 28,
        isLight: true,
        color: '#0F766E',
        weight: 800,
      });
      ctx.restore();
    }

    // 装置 4（c06–a1.endSec，仅 5.4 秒！）：真地理微距双线自绘 + 朱砂红印章「保温锁」重砸
    if (sec >= c06.startSec - 0.22) {
      const fadeIn = smoothstep(c06.startSec - 0.22, c06.startSec + 0.26, sec);
      const preCut = 1 - smoothstep(a1.endSec - 0.42, a1.endSec - 0.08, sec);
      const pMap = clamp01((sec - c06.startSec) / Math.max(1, a1.endSec - c06.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn;
      // 铁律：先绘地图，后绘顶字与印章，永不遮字！
      drawChinaQinlingMap(ctx, {
        cx: 505,
        cy: 965,
        scale: 1840,
        sec,
        isLightStage: true,
        qinlingExist: 1,
        spineReveal: smoothstep(0, 0.45, pMap),
        huaiheReveal: smoothstep(0.15, 0.72, pMap),
        monsoonWater: 0.78,
        pinMode: 'overview',
      });

      ctx.globalAlpha *= preCut;
      drawEditorialText(ctx, '1月0℃ 等温线  ·  800mm 等降水量线', 512, 338, {
        size: 38,
        isLight: true,
        color: '#0F766E',
        serif: true,
        weight: 900,
      });
      drawEditorialText(ctx, '横贯中国正中央的巨型挡风保温锁', 512, 398, {
        size: 29,
        isLight: true,
        color: '#2F445C',
        weight: 700,
      });

      const stampDt = sec - (c07.startSec + 0.45);
      if (stampDt >= 0) {
        drawWaxSealStamp(ctx, {
          x: 785,
          y: 660,
          label: '保温锁',
          dt: stampDt,
          size: 102,
          angleRad: -0.12,
        });
      }
      ctx.restore();
    }
  }, w, h);
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: QinlingImageBank,
): void {
  const a2 = getActWindow(2);
  const c10 = cueSec('c10');
  const c11 = cueSec('c11');
  const c12 = cueSec('c12');
  const c13 = cueSec('c13');
  const c14 = cueSec('c14');
  const c15 = cueSec('c15');

  drawQinlingTactileStage(ctx, w, h, sec, 'deep_frost', {
    horizonYRatio: sec < c15.startSec ? 0.69 : undefined,
  });

  const shot = evaluateDirectorShot(sec, a2.startSec, a2.endSec, [
    { tNorm: 0.0, scale: 1.0, panX: 0, panY: 0 },
    { tNorm: 0.35, scale: 1.05, panX: -6, panY: 4 },
    { tNorm: 0.72, scale: 1.07, panX: 6, panY: -6 },
    { tNorm: 1.0, scale: 1.01, panX: 0, panY: 0 },
  ]);
  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', shot.scale, 0);

  applyPoseCamera(ctx, pose, shot.panX, shot.panY, 0, 0, () => {
    // 装置 5（c08–c09）：220 颗冰蓝寒潮粒子真实撞击 3,771m 秦岭反弹回旋（非重叠干脆交接）
    if (sec < c10.startSec) {
      const enter = smoothstep(a2.startSec + 0.08, a2.startSec + 0.32, sec);
      const fadeOut = 1 - smoothstep(c10.startSec - 0.18, c10.startSec, sec);
      ctx.save();
      ctx.globalAlpha *= enter * fadeOut;
      drawColdParticleCollisionSim(ctx, {
        cx: 515,
        cy: 855,
        w: 840,
        h: 720,
        sec,
        wallCollapse: 0,
      });
      ctx.restore();
    }

    // 装置 6（c10–c11）：三城温标动态柱图平滑下移让位 + 上方切入都江堰全铺实拍（严禁与装置 7 重影！）
    if (sec >= c10.startSec && sec < c12.startSec) {
      const fadeIn = smoothstep(c10.startSec, c10.startSec + 0.18, sec);
      const fadeOut = 1 - smoothstep(c12.startSec - 0.18, c12.startSec, sec);
      const growP = smoothstep(c10.startSec, c10.endSec - 0.1, sec);
      const shiftP = smoothstep(c11.startSec - 0.15, c11.startSec + 0.55, sec);
      const imgP = clamp01((sec - c11.startSec) / Math.max(1, c12.startSec - c11.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawCityTempBarsSpatialShift(ctx, {
        cx: 515,
        cy: 860,
        growProgress: growP,
        shiftProgress: shiftP,
      });

      if (shiftP > 0.15) {
        ctx.save();
        ctx.globalAlpha *= smoothstep(0.15, 0.72, shiftP);
        drawEditorialPhotoPlate(ctx, images.chengdu, {
          x: 94,
          y: 295,
          w: 840,
          h: 495,
          progress: imgP,
          creditText: '天府之国实拍 · 都江堰与成都平原冬景',
          captionText: '受秦岭与大巴山双层呵护 · 成都一月均温达 5.6℃',
          isLight: false,
        });
        ctx.restore();
      }
      ctx.restore();
    }

    // 装置 7（c12–c14）：高墙瞬间压扁归零，220 冰粒溃坝淹没盆地 + 温度暴跌滚轮 + 「失守」「霜冻」双红章！
    if (sec >= c12.startSec && sec < c15.startSec) {
      const fadeIn = smoothstep(c12.startSec, c12.startSec + 0.18, sec);
      const fadeOut = 1 - smoothstep(c15.startSec - 0.18, c15.startSec, sec);
      const collapse = smoothstep(c12.startSec + 0.08, c12.endSec + 0.35, sec);

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawColdParticleCollisionSim(ctx, {
        cx: 515,
        cy: 855,
        w: 840,
        h: 720,
        sec,
        wallCollapse: collapse,
        stampDt1: sec - (c13.startSec + 0.35),
        stampDt2: sec - (c14.startSec + 0.3),
      });
      ctx.restore();
    }

    // 装置 8（c15–a2.endSec）：贝塞尔多级因果决策分叉树，呈现拆山后的冬季多米诺连锁！
    if (sec >= c15.startSec) {
      const fadeIn = smoothstep(c15.startSec, c15.startSec + 0.18, sec);
      const preCut = 1 - smoothstep(a2.endSec - 0.36, a2.endSec - 0.06, sec);
      const treeP = clamp01((sec - c15.startSec) / Math.max(1, a2.endSec - c15.startSec - 0.35));

      ctx.save();
      ctx.globalAlpha *= fadeIn * preCut;
      drawWinterDominoBranchTheater(ctx, {
        cx: 515,
        cy: 875,
        progress: treeP,
      });
      ctx.restore();
    }
  }, w, h);
}
