/**
 * 第 3 幕（失衡的热力引擎）、第 4 幕（万年绿洲档案）与 第 5 幕（精妙的自然平衡）场景渲染器
 */
import {
  drawAlbedoReflectionTheater,
  drawClosingCitationsTheater,
  drawCrispText,
  drawEarthTiltCycleTheater,
  drawFullBleedPhotoPlate,
  drawGreenWallBalanceTheater,
  drawHeroCounterLine,
  drawSaharaBackdrop,
} from '../canvasHelpers';
import { cueSec, getActWindow, SAHARA_CITATIONS } from '../constants';
import { drawEarthSahara } from '../geoSahara';
import {
  applyPoseCamera,
  clamp01,
  drawAnamorphicFlare,
  drawCinematicSparks,
  drawSpotlightFocus,
  evaluateSceneTransitionPoseV6,
  lerp,
  smoothstep,
} from '../motionEngine';
import { SAHARA_PALETTE } from '../palette';
import type { SaharaImageBank } from './act1To2';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: SaharaImageBank,
): void {
  const a3 = getActWindow(3);
  const c22 = cueSec('c22');
  const c24 = cueSec('c24');
  const c26 = cueSec('c26');
  const c27 = cueSec('c27');

  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const heatProgress = smoothstep(c22.startSec, c24.startSec, sec);
    drawSaharaBackdrop(ctx, w, h, sec, lerp(0.25, 0.88, heatProgress));

    // 阶段 A（c20-c24）：科普锚点② 反照率＝穿白衬衫 38% vs 穿黑外套 12%
    if (sec < c24.startSec + 0.55) {
      const fadeOut = 1 - smoothstep(c24.startSec - 0.3, c24.startSec + 0.55, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      const forestReveal = smoothstep(c22.startSec - 0.35, c22.startSec + 0.7, sec);

      drawAlbedoReflectionTheater(ctx, {
        cx: 504,
        cy: 735,
        sec,
        forestSideReveal: forestReveal,
      });

      drawCrispText(
        ctx,
        forestReveal > 0.5 ? '地表吸热暴增 · 北非变身 920万km² 超级烤炉' : '浅色沙地反光强 · 一旦变绿吸热飙升',
        504,
        1215,
        {
          size: 34,
          color: forestReveal > 0.5 ? SAHARA_PALETTE.solarHeat : SAHARA_PALETTE.sandPale,
          weight: 900,
        },
      );
      ctx.restore();
    }

    // 阶段 B（c24-c27）：科普锚点③ 热带雨带“地球大洒水车”向北强行偏移
    if (sec >= c24.startSec - 0.3 && sec < c27.startSec + 0.5) {
      const fadeIn = smoothstep(c24.startSec - 0.3, c24.startSec + 0.45, sec);
      const fadeOut = 1 - smoothstep(c27.startSec - 0.3, c27.startSec + 0.5, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;

      const shift = smoothstep(c24.startSec + 0.2, c24.endSec + 1.2, sec);
      drawCrispText(ctx, '科普锚点③  季风与热带雨带＝地球大洒水车', 504, 325, {
        size: 32,
        color: SAHARA_PALETTE.rainCyan,
        weight: 900,
      });
      drawCrispText(ctx, shift > 0.45 ? '洒水车被热炉拽往北方 · 赤道周边被抢水变旱' : '热量把雨带整个往北拽', 504, 380, {
        size: 32,
        color: SAHARA_PALETTE.textPrimary,
      });

      drawEarthSahara(ctx, {
        cx: 505,
        cy: 910,
        radius: 420,
        centerLon: -14,
        centerLat: 12,
        sec,
        saharaGreen: 1,
        dustFlow: 0,
        amazonStarve: 0.65,
        heatGlow: 0.95,
        rainBeltShift: shift,
        rainBeltAlpha: 1,
        pinAlpha: 0.85,
      });
      ctx.restore();
    }

    // 阶段 C（c27-a3.endSec）：ISS 大西洋飓风实拍 + 地球风眼暴涨，准备炸出 shock_ripple！
    if (sec >= c27.startSec - 0.3) {
      const fadeIn = smoothstep(c27.startSec - 0.3, c27.startSec + 0.45, sec);
      const pC = clamp01((sec - c27.startSec) / Math.max(1, a3.endSec - c27.startSec));
      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawFullBleedPhotoPlate(ctx, images.hurricane, {
        topY: 270,
        height: 410,
        w,
        progress: pC,
        creditText: 'NASA / 国际空间站实拍 · 大西洋强飓风眼',
        captionText: '沙尘遮阳伞撤离 · 超级飓风更猛更频繁',
        tintColor: '#0C4A6E',
      });

      drawEarthSahara(ctx, {
        cx: 505,
        cy: 1085,
        radius: 375,
        centerLon: -42,
        centerLat: 18,
        sec,
        saharaGreen: 1,
        dustFlow: 0,
        amazonStarve: 0.72,
        heatGlow: 0.4,
        hurricaneStrength: smoothstep(0.05, 0.85, pC),
        pinAlpha: 0.6,
      });

      const warnFade = smoothstep(c26.startSec, c27.endSec, sec);
      ctx.globalAlpha *= warnFade;
      drawAnamorphicFlare(ctx, 490, 990, 0.55 * pC, '#FFFFFF', SAHARA_PALETTE.dangerRed, 620);
      ctx.restore();
    }
  }, w, h);
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: SaharaImageBank,
): void {
  const a4 = getActWindow(4);
  const c30 = cueSec('c30');
  const c31 = cueSec('c31');
  const c32 = cueSec('c32');
  const c33 = cueSec('c33');
  const c35 = cueSec('c35');

  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    drawSaharaBackdrop(ctx, w, h, sec, 0.3);

    // 阶段 A（c29-c31）：时间倒流至 11,000 年前“绿色撒哈拉” + 古湖河网
    if (sec < c31.startSec + 0.45) {
      const fadeOut = 1 - smoothstep(c31.startSec - 0.3, c31.startSec + 0.45, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;

      drawHeroCounterLine(ctx, {
        x: 504,
        y: 345,
        bigValue: '11,000 年前',
        unitLabel: '真实的“绿色撒哈拉”水草丰美湿润期',
        accentColor: SAHARA_PALETTE.ancientBlue,
        progress: smoothstep(a4.startSec, c30.endSec, sec),
      });

      drawEarthSahara(ctx, {
        cx: 505,
        cy: 935,
        radius: 420,
        centerLon: 13,
        centerLat: 19,
        sec,
        saharaGreen: smoothstep(a4.startSec + 0.3, c30.startSec + 1.0, sec),
        dustFlow: 0,
        amazonStarve: 0,
        heatGlow: 0,
        paleoWater: smoothstep(a4.startSec + 0.8, c30.endSec, sec),
        pinAlpha: 1,
      });
      ctx.restore();
    }

    // 阶段 B（c31-c33）：塔西利高原远古岩画实拍 + 超级古乍得湖大于里海对比
    if (sec >= c31.startSec - 0.3 && sec < c33.startSec + 0.5) {
      const fadeIn = smoothstep(c31.startSec - 0.3, c31.startSec + 0.4, sec);
      const fadeOut = 1 - smoothstep(c33.startSec - 0.3, c33.startSec + 0.5, sec);
      const pB = clamp01((sec - c31.startSec) / Math.max(1, c33.startSec - c31.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawFullBleedPhotoPlate(ctx, images.tassili, {
        topY: 280,
        height: 490,
        w,
        progress: pB,
        creditText: '考古实证 · 阿尔及利亚塔西利高原岩画',
        captionText: '石壁上画满长颈鹿、河马与划水猎人',
      });
      drawSpotlightFocus(ctx, 515, 510, 290, 0.35, '244, 185, 86', w, h);

      // c32 超级古乍得湖实证大字
      const lakeReveal = smoothstep(c32.startSec - 0.25, c32.startSec + 0.8, sec);
      ctx.save();
      ctx.globalAlpha *= lakeReveal;
      drawHeroCounterLine(ctx, {
        x: 504,
        y: 1020,
        bigValue: '超级古乍得湖',
        unitLabel: '7,000 年前巅峰水域面积比今日里海更大',
        accentColor: SAHARA_PALETTE.ancientBlue,
        progress: lakeReveal,
      });
      ctx.restore();
      ctx.restore();
    }

    // 阶段 C（c33-a4.endSec）：科普锚点④ 地球轨道微调＝每两万年轻轻点头 + 慢节奏 vs 一夜剧变
    if (sec >= c33.startSec - 0.35) {
      const fadeIn = smoothstep(c33.startSec - 0.35, c33.startSec + 0.45, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn;

      const cycle = 0.5 + 0.5 * Math.sin((sec - c33.startSec) * 1.15);
      drawEarthTiltCycleTheater(ctx, {
        cx: 504,
        cy: 720,
        sec,
        nodPhase: cycle,
      });

      const snapP = smoothstep(c35.startSec - 0.2, c35.endSec + 0.5, sec);
      ctx.save();
      ctx.globalAlpha *= snapP;
      drawCrispText(ctx, '几千年缓变能适应 · 一夜强改会扯断全球节奏', 504, 1185, {
        size: 34,
        color: SAHARA_PALETTE.phosphorusGold,
        weight: 900,
      });
      drawCrispText(ctx, '荒漠与雨林 · 本是地球同一对精密搭档', 504, 1245, {
        size: 32,
        color: SAHARA_PALETTE.textPrimary,
      });
      ctx.restore();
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
  const c40 = cueSec('c40');
  const c43 = cueSec('c43');
  const c44 = cueSec('c44');

  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, a5.endSec, 'none', 'none', 1.0, 0.035);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const endingFade = smoothstep(c43.startSec, c44.startSec + 0.4, sec);
    drawSaharaBackdrop(ctx, w, h, sec, lerp(0.2, 0.55, endingFade));

    // 阶段 A（c38-c43）：非洲 8,000 km 绿色长城南缘精准锁边 + 双向生态双赢
    if (sec < c44.startSec + 0.5) {
      const fadeOut = 1 - smoothstep(c43.endSec - 0.3, c44.startSec + 0.5, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;

      const gwProgress = smoothstep(a5.startSec + 0.2, c40.startSec, sec);
      drawEarthSahara(ctx, {
        cx: 505,
        cy: 730,
        radius: 385,
        centerLon: 4,
        centerLat: 13,
        sec,
        saharaGreen: 0,
        dustFlow: 1,
        amazonStarve: 0,
        heatGlow: 0,
        greenWallProgress: gwProgress,
        pinAlpha: 1,
      });

      const theaterP = smoothstep(a5.startSec + 0.15, a5.startSec + 1.1, sec);
      drawGreenWallBalanceTheater(ctx, {
        cx: 504,
        cy: 1295,
        progress: theaterP,
      });

      if (sec >= c40.startSec && sec <= c43.startSec) {
        drawCinematicSparks(ctx, 505, 760, sec - c40.startSec, 8000, 22, SAHARA_PALETTE.emeraldBright);
      }
      ctx.restore();
    }

    // 阶段 B（c43 末至全片结束）：终极发问 + 4 条高可读科学参考文献
    if (sec >= c43.startSec - 0.3) {
      const fadeIn = smoothstep(c43.startSec - 0.3, c44.startSec + 0.4, sec);
      drawClosingCitationsTheater(ctx, {
        w,
        h,
        citations: SAHARA_CITATIONS,
        progress: fadeIn,
      });
    }
  }, w, h);
}
