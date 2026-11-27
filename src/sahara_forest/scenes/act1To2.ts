/**
 * 第 1 幕（金色奇迹与隐忧）与 第 2 幕（跨洋磷肥快递）场景渲染器
 */
import {
  drawCrispText,
  drawFullBleedPhotoPlate,
  drawHeroCounterLine,
  drawNutrientBalanceTheater,
  drawSaharaBackdrop,
} from '../canvasHelpers';
import { cueSec, getActWindow, SF_TITLE_CARD_WINDOW } from '../constants';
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

export interface SaharaImageBank {
  dustPlume: HTMLImageElement | null;
  bodele: HTMLImageElement | null;
  amazon: HTMLImageElement | null;
  tassili: HTMLImageElement | null;
  hurricane: HTMLImageElement | null;
}

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c05 = cueSec('c05');
  const c06 = cueSec('c06');
  const c07 = cueSec('c07');

  // 镜头呼吸推拉与全景稳态（跨幕过渡由 Canvas 主舞台双层无缝完成，避免单幕透明露出黑底）
  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', 1.0, 0.04);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const panic = smoothstep(c06.startSec - 0.25, c06.startSec + 0.9, sec);
    const inTitle = sec <= SF_TITLE_CARD_WINDOW.endSec + 0.3;
    // 在封面第 0-14 帧彻底退场后才淡入正文地球，杜绝双球同框重影
    const coverHandOff = smoothstep(0.46, 0.68, sec);
    const titleDark = inTitle ? lerp(0.56, 1.0, smoothstep(SF_TITLE_CARD_WINDOW.endSec - 0.5, SF_TITLE_CARD_WINDOW.endSec + 0.35, sec)) : 1.0;

    drawSaharaBackdrop(ctx, w, h, sec, lerp(0.55, 0.1, panic));

    // 地球从正对撒哈拉逐渐转向大西洋与南美洲
    const centerLon = lerp(12, -32, smoothstep(c06.startSec, c07.endSec + 1.5, sec));
    const centerLat = lerp(22, 10, smoothstep(c06.startSec, c07.endSec + 1.5, sec));
    const saharaGreen = smoothstep(c02.startSec - 0.8, c02.endSec + 0.6, sec);
    const paleoWater = smoothstep(cueSec('c03').startSec - 0.4, cueSec('c03').endSec, sec) * (1 - panic * 0.7);
    const amazonStarve = smoothstep(cueSec('c08').startSec, cueSec('c09').endSec, sec);

    const earthCy = inTitle ? 980 : 880;
    const earthRadius = lerp(395, 428, smoothstep(c02.startSec, c05.endSec, sec));

    ctx.save();
    ctx.globalAlpha *= titleDark * coverHandOff;
    drawEarthSahara(ctx, {
      cx: 505,
      cy: earthCy,
      radius: earthRadius,
      centerLon,
      centerLat,
      sec,
      saharaGreen,
      dustFlow: (1 - saharaGreen) * 0.7,
      amazonStarve,
      heatGlow: 0,
      paleoWater,
      pinAlpha: inTitle ? 0 : 1,
    });
    ctx.restore();

    // 920 万 km² 英雄数字浮现（标题退场后展示至反转前）
    if (sec > SF_TITLE_CARD_WINDOW.endSec + 0.2 && sec < c06.startSec + 0.6) {
      const heroIn = smoothstep(SF_TITLE_CARD_WINDOW.endSec + 0.2, c02.startSec + 0.8, sec);
      const heroOut = 1 - smoothstep(c06.startSec - 0.3, c06.startSec + 0.5, sec);
      ctx.save();
      ctx.globalAlpha *= heroIn * heroOut;
      drawHeroCounterLine(ctx, {
        x: 504,
        y: 345,
        bigValue: '920万 km²',
        unitLabel: '相当于一个中国陆地面积瞬间披绿',
        accentColor: SAHARA_PALETTE.emeraldBright,
        progress: heroIn,
      });
      ctx.restore();
    }

    // 第 6 句反转：暗调聚光与光学横扫耀斑
    if (sec >= c06.startSec - 0.4) {
      const flareT = clamp01(1 - Math.abs(sec - (c06.startSec + 0.35)) / 0.85);
      if (flareT > 0.02) {
        drawAnamorphicFlare(ctx, 505, 860, flareT * 0.9, '#FFF1F2', SAHARA_PALETTE.dangerRed, 760);
      }
      drawSpotlightFocus(ctx, 455, 920, 420, 0.38 * panic, '251, 113, 133', w, h);

      const warnAlpha = smoothstep(c07.startSec, c07.startSec + 0.7, sec);
      ctx.save();
      ctx.globalAlpha *= warnAlpha;
      drawCrispText(ctx, '万里外 · 南美亚马孙雨林率先告急', 504, 348, {
        size: 38,
        color: SAHARA_PALETTE.dangerRed,
        weight: 900,
      });
      ctx.restore();
    }
  }, w, h);
}

export function renderAct2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: SaharaImageBank,
): void {
  const a2 = getActWindow(2);
  const c12 = cueSec('c12');
  const c14 = cueSec('c14');
  const c15 = cueSec('c15');
  const c16 = cueSec('c16');
  const c18 = cueSec('c18');

  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    drawSaharaBackdrop(ctx, w, h, sec, 0.75);

    // 阶段 A（c10-c12）：Copernicus 卫星实拍跨洋沙尘走廊 + 1.82 亿吨/年数字
    if (sec < c12.startSec + 0.5) {
      const pA = clamp01((sec - a2.startSec) / Math.max(1, c12.startSec - a2.startSec));
      const fadeOut = 1 - smoothstep(c12.startSec - 0.4, c12.startSec + 0.5, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawFullBleedPhotoPlate(ctx, images.dustPlume, {
        topY: 285,
        height: 540,
        w,
        progress: pA,
        creditText: '卫星实拍：Copernicus Sentinel-5P · 撒哈拉跨洋尘暴',
        captionText: '一条横跨大西洋五千公里的金色空中走廊',
        tintColor: '#92400E',
      });
      drawHeroCounterLine(ctx, {
        x: 504,
        y: 1030,
        bigValue: '1.82 亿吨/年',
        unitLabel: '每年飞离撒哈拉的高空沙尘总量',
        accentColor: SAHARA_PALETTE.phosphorusGold,
        progress: smoothstep(a2.startSec + 0.4, a2.startSec + 2.2, sec),
      });
      ctx.restore();
    }

    // 阶段 B（c12-c15）：NASA 博德莱洼地实拍 + 下半部 3D 地球跨大西洋 140 颗磷肥粒子狂飙
    if (sec >= c12.startSec - 0.3 && sec < c15.startSec + 0.6) {
      const fadeIn = smoothstep(c12.startSec - 0.3, c12.startSec + 0.45, sec);
      const fadeOut = 1 - smoothstep(c15.startSec - 0.35, c15.startSec + 0.55, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;

      const pB = clamp01((sec - c12.startSec) / Math.max(1, c15.startSec - c12.startSec));
      drawFullBleedPhotoPlate(ctx, images.bodele, {
        topY: 270,
        height: 360,
        w,
        progress: pB,
        creditText: 'NASA Earth Observatory · 乍得博德莱洼地',
        captionText: '干涸古湖床沉淀的远古鱼骨 · 富含天然磷元素',
      });

      const lonPan = lerp(8, -28, smoothstep(c14.startSec - 0.5, c15.startSec, sec));
      drawEarthSahara(ctx, {
        cx: 505,
        cy: 1035,
        radius: 365,
        centerLon: lonPan,
        centerLat: 10,
        sec,
        saharaGreen: 0,
        dustFlow: 1,
        amazonStarve: 0,
        heatGlow: 0,
        pinAlpha: 1,
      });
      ctx.restore();
    }

    // 阶段 C（c15-a2.endSec）：科普锚点① 磷肥平衡天平 + 断供倾塌 + 亚马孙枯黄实拍
    if (sec >= c15.startSec - 0.35) {
      const fadeIn = smoothstep(c15.startSec - 0.35, c15.startSec + 0.45, sec);
      const broken = smoothstep(c18.startSec - 0.1, c18.endSec + 0.3, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawHeroCounterLine(ctx, {
        x: 504,
        y: 335,
        bigValue: broken > 0.5 ? '0 吨补给' : '2.2 万吨磷肥/年',
        unitLabel: broken > 0.5 ? '森林树根锁死沙源 · 快递彻底停运' : '每年 2770 万吨撒哈拉沙尘空降雨林',
        accentColor: broken > 0.5 ? SAHARA_PALETTE.dangerRed : SAHARA_PALETTE.phosphorusGold,
        progress: smoothstep(c15.startSec, c15.startSec + 1.0, sec),
      });

      drawNutrientBalanceTheater(ctx, {
        cx: 504,
        cy: 745,
        sec,
        supplyBroken: broken,
      });

      // c16 精准配平高光金粉粒子
      if (sec >= c16.startSec && sec <= c18.startSec) {
        drawCinematicSparks(ctx, 504, 675, sec - c16.startSec, 2026, 26, SAHARA_PALETTE.phosphorusGold);
      }

      // c18 后下方渐入亚马孙雨林泛黄饥饿对照图
      if (broken > 0.1) {
        ctx.save();
        ctx.globalAlpha *= smoothstep(0.1, 0.65, broken);
        drawFullBleedPhotoPlate(ctx, images.amazon, {
          topY: 1125,
          height: 325,
          w,
          progress: broken,
          creditText: '南美亚马孙热带雨林 · 断肥百年的危机推演',
          captionText: '地球之肺失去磷肥补充 · 生产力缓慢萎缩',
          desaturate: broken,
        });
        ctx.restore();
      }
      ctx.restore();
    }
  }, w, h);
}
