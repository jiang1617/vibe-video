/**
 * 第 3 幕（淡水归零与洋流停摆）、第 4 幕（无冰南极与地球颤抖）与 第 5 幕（正在融化的现实警告）
 */
import {
  drawClosingCitationsTheater,
  drawCrispText,
  drawFreshwaterAndAlbedoTheater,
  drawFullBleedPhotoPlate,
  drawGlacierBackdrop,
  drawGraceRealityMeterTheater,
  drawHeroCounterLine,
  drawSpringReboundAndSkaterTheater,
} from '../canvasHelpers';
import { cueSec, getActWindow, GLACIER_CITATIONS } from '../constants';
import { drawEarthGlacier } from '../geoGlacier';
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
import { GLACIER_PALETTE } from '../palette';
import type { GlacierImageBank } from './act1To2';

export function renderAct3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: GlacierImageBank,
): void {
  const a3 = getActWindow(3);
  const c23 = cueSec('c23');
  const c25 = cueSec('c25');
  const c28 = cueSec('c28');

  const pose = evaluateSceneTransitionPoseV6(sec, a3.startSec, a3.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const heatEnd = smoothstep(c28.startSec - 0.2, c28.endSec, sec);
    drawGlacierBackdrop(ctx, w, h, sec, lerp(0.75, 0.22, heatEnd));

    // 阶段 A（c20-c23）：全球 68.7% 淡水全倒进咸水海洋
    if (sec < c23.startSec + 0.45) {
      const fadeOut = 1 - smoothstep(c23.startSec - 0.3, c23.startSec + 0.45, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawFreshwaterAndAlbedoTheater(ctx, {
        cx: 504,
        cy: 840,
        sec,
        albedoPhase: 0,
      });
      ctx.restore();
    }

    // 阶段 B（c23-c25）：喜马拉雅亚洲水塔全出血实拍 + 十多亿人口缺水危机
    if (sec >= c23.startSec - 0.3 && sec < c25.startSec + 0.5) {
      const fadeIn = smoothstep(c23.startSec - 0.3, c23.startSec + 0.4, sec);
      const fadeOut = 1 - smoothstep(c25.startSec - 0.3, c25.startSec + 0.5, sec);
      const pB = clamp01((sec - c23.startSec) / Math.max(1, c25.startSec - c23.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawFullBleedPhotoPlate(ctx, images.himalaya, {
        topY: 280,
        height: 490,
        w,
        progress: pB,
        creditText: '亚洲水塔实拍 · 喜马拉雅与喀喇昆仑冰河',
        captionText: '一旦雪山冰雪融尽 · 长江黄河印度河失去夏季补给',
        desaturate: clamp01(pB * 1.15),
      });

      drawHeroCounterLine(ctx, {
        x: 504,
        y: 1030,
        bigValue: '10亿+ 人口',
        unitLabel: '依赖雪水灌溉的流域瞬间面临吃水断粮',
        accentColor: GLACIER_PALETTE.goldWarn,
        progress: smoothstep(0.15, 0.65, pB),
      });
      ctx.restore();
    }

    // 阶段 C（c25-c28）：科普锚点② 格陵兰融水实拍 + 3D地球“暖气输送带 AMOC”被冷水卡死熄火
    if (sec >= c25.startSec - 0.3 && sec < c28.startSec + 0.5) {
      const fadeIn = smoothstep(c25.startSec - 0.3, c25.startSec + 0.4, sec);
      const fadeOut = 1 - smoothstep(c28.startSec - 0.3, c28.startSec + 0.5, sec);
      const pC = clamp01((sec - c25.startSec) / Math.max(1, c28.startSec - c25.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawFullBleedPhotoPlate(ctx, images.greenland, {
        topY: 270,
        height: 365,
        w,
        progress: pC,
        creditText: '实拍 · 格陵兰冰盖表面极地淡水奔涌入海',
        captionText: '科普锚点②：冷淡水把地球“暖气输送带”当场卡死',
      });

      drawEarthGlacier(ctx, {
        cx: 505,
        cy: 1055,
        radius: 365,
        centerLon: -24,
        centerLat: 54,
        sec,
        iceMelt: 0.72,
        floodLevel: 1,
        amocAlpha: 1,
        amocStall: smoothstep(0.18, 0.78, pC),
        pinAlpha: 1,
        pinMode: 'amoc',
      });
      ctx.restore();
    }

    // 阶段 D（c28-a3.endSec）：极地白色镜子消失 · 深海疯狂吸收太阳热（反照率暴跌）
    if (sec >= c28.startSec - 0.35) {
      const fadeIn = smoothstep(c28.startSec - 0.35, c28.startSec + 0.4, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn;
      drawFreshwaterAndAlbedoTheater(ctx, {
        cx: 504,
        cy: 840,
        sec,
        albedoPhase: 1,
      });
      drawAnamorphicFlare(ctx, 504, 700, 0.65, '#FFF7ED', GLACIER_PALETTE.solarHeat, 720);
      ctx.restore();
    }
  }, w, h);
}

export function renderAct4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: GlacierImageBank,
): void {
  const a4 = getActWindow(4);
  const c30 = cueSec('c30');
  const c32 = cueSec('c32');
  const c35 = cueSec('c35');

  const pose = evaluateSceneTransitionPoseV6(sec, a4.startSec, a4.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    drawGlacierBackdrop(ctx, w, h, sec, 0.55);

    // 阶段 A（c29-c32）：实拍南极冰架 -> 剥去几公里冰层后的真实南极（东高原 + 西海底群岛）
    if (sec < c32.startSec + 0.45) {
      const fadeOut = 1 - smoothstep(c32.startSec - 0.3, c32.startSec + 0.45, sec);
      const pA = clamp01((sec - a4.startSec) / Math.max(1, c32.startSec - a4.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeOut;

      // c29 实拍图轻过渡后让位给南极雷达扫描地球（上方留足间距绝不遮挡地球）
      if (sec < c30.startSec + 0.8) {
        const imgFade = 1 - smoothstep(c30.startSec - 0.2, c30.startSec + 0.8, sec);
        ctx.save();
        ctx.globalAlpha *= imgFade;
        drawFullBleedPhotoPlate(ctx, images.antarctica, {
          topY: 270,
          height: 355,
          w,
          progress: pA,
          creditText: 'NASA / Operation IceBridge · 南极罗斯冰架',
          captionText: '平均两千多米厚冰层下，藏着完全陌生的洲陆轮廓',
        });
        ctx.restore();
      }

      const iceMelt = smoothstep(0.18, 0.65, pA);
      drawEarthGlacier(ctx, {
        cx: 505,
        cy: 1055,
        radius: 375,
        centerLon: 18,
        centerLat: -83,
        sec,
        iceMelt,
        floodLevel: 1,
        bedrockReveal: iceMelt,
        pinAlpha: iceMelt > 0.45 ? 1 : 0,
        pinMode: 'antarctica',
      });

      if (sec >= c30.startSec) {
        drawCrispText(ctx, 'BedMachine 穿透雷达实测 · 无冰南极真容', 504, 345, {
          size: 36,
          color: GLACIER_PALETTE.goldWarn,
          weight: 900,
        });
        drawCrispText(ctx, '东半边古老高原  |  西半边裂谷深海群岛', 504, 405, {
          size: 30,
          color: GLACIER_PALETTE.iceCyan,
        });
      }
      ctx.restore();
    }

    // 阶段 B（c32-c35）：科普锚点③ 2700万 km³ 冰重消失 -> 巨型弹簧地壳猛弹与火山地震
    if (sec >= c32.startSec - 0.3 && sec < c35.startSec + 0.5) {
      const fadeIn = smoothstep(c32.startSec - 0.3, c32.startSec + 0.4, sec);
      const fadeOut = 1 - smoothstep(c35.startSec - 0.3, c35.startSec + 0.5, sec);
      const pB = clamp01((sec - c32.startSec) / Math.max(1, c35.startSec - c32.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeIn * fadeOut;
      drawSpringReboundAndSkaterTheater(ctx, {
        cx: 504,
        cy: 800,
        sec,
        mode: 'spring',
        progress: smoothstep(0.15, 0.72, pB),
      });
      drawSpotlightFocus(ctx, 710, 740, 260, 0.32, '251, 113, 133', w, h);
      ctx.restore();
    }

    // 阶段 C（c35-a4.endSec）：科普锚点④ 花滑选手张开双臂减速 & 地球赤道质量扩张
    if (sec >= c35.startSec - 0.35) {
      const fadeIn = smoothstep(c35.startSec - 0.35, c35.startSec + 0.4, sec);
      const pC = clamp01((sec - c35.startSec) / Math.max(1, a4.endSec - c35.startSec));
      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawSpringReboundAndSkaterTheater(ctx, {
        cx: 504,
        cy: 635,
        sec,
        mode: 'skater',
        progress: pC,
      });

      drawEarthGlacier(ctx, {
        cx: 505,
        cy: 1185,
        radius: 265,
        centerLon: sec * 18,
        centerLat: 10,
        sec,
        iceMelt: 1,
        floodLevel: 1,
        equatorShift: smoothstep(0.15, 0.7, pC),
        pinAlpha: 0,
      });
      ctx.restore();
    }
  }, w, h);
}

export function renderAct5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  images: GlacierImageBank,
): void {
  const a5 = getActWindow(5);
  const c40 = cueSec('c40');
  const c44 = cueSec('c44');

  const pose = evaluateSceneTransitionPoseV6(sec, a5.startSec, a5.endSec, 'none', 'none', 1.0, 0.035);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const endingFade = smoothstep(c44.startSec - 0.4, c44.startSec + 0.5, sec);
    drawGlacierBackdrop(ctx, w, h, sec, lerp(0.7, 0.45, endingFade));

    // 阶段 A（c38-c43 末）：莫雷诺冰川崩解实拍 + NASA GRACE 每年 4000+ 亿吨失冰清单
    if (sec < c44.startSec + 0.45) {
      const fadeOut = 1 - smoothstep(c44.startSec - 0.45, c44.startSec + 0.45, sec);
      const pA = clamp01((sec - a5.startSec) / Math.max(1, c44.startSec - a5.startSec));

      ctx.save();
      ctx.globalAlpha *= fadeOut;

      drawFullBleedPhotoPlate(ctx, images.calving, {
        topY: 270,
        height: 450,
        w,
        progress: pA,
        creditText: '实拍 · 冰川前缘巨型冰壁崩解入海',
        captionText: '全融化虽需数千年，但现实的失冰警报已经拉响',
      });

      const meterP = smoothstep(a5.startSec + 0.25, a5.startSec + 1.3, sec);
      drawGraceRealityMeterTheater(ctx, {
        cx: 504,
        cy: 1120,
        progress: meterP,
      });

      if (sec >= c40.startSec && sec <= c44.startSec) {
        drawCinematicSparks(ctx, 504, 1080, sec - c40.startSec, 4100, 18, GLACIER_PALETTE.iceCyan);
      }
      ctx.restore();
    }

    // 阶段 B（c44-a5.endSec）：终极提问与 4 条科研权威参考文献
    if (sec >= c44.startSec - 0.35) {
      const fadeIn = smoothstep(c44.startSec - 0.35, c44.startSec + 0.45, sec);
      drawClosingCitationsTheater(ctx, {
        w,
        h,
        citations: GLACIER_CITATIONS,
        progress: fadeIn,
      });
    }
  }, w, h);
}
