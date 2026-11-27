/**
 * 第 1 幕（66米海墙降临）与 第 2 幕（地图彻底改写）场景渲染器
 */
import {
  drawCity66mWaterlineTheater,
  drawCrispText,
  drawGlacierBackdrop,
  drawHeroCounterLine,
  drawIceCubeGlassTheater,
} from '../canvasHelpers';
import { cueSec, getActWindow, GM_TITLE_CARD_WINDOW } from '../constants';
import { drawEarthGlacier } from '../geoGlacier';
import {
  applyPoseCamera,
  clamp01,
  drawAnamorphicFlare,
  drawCinematicSparks,
  evaluateSceneTransitionPoseV6,
  lerp,
  smoothstep,
} from '../motionEngine';
import { GLACIER_PALETTE } from '../palette';

export interface GlacierImageBank {
  antarctica: HTMLImageElement | null;
  greenland: HTMLImageElement | null;
  himalaya: HTMLImageElement | null;
  coastalCity: HTMLImageElement | null;
  calving: HTMLImageElement | null;
}

export function renderAct1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
): void {
  const a1 = getActWindow(1);
  const c02 = cueSec('c02');
  const c03 = cueSec('c03');
  const c04 = cueSec('c04');
  const c06 = cueSec('c06');
  const c07 = cueSec('c07');
  const c08 = cueSec('c08');

  const pose = evaluateSceneTransitionPoseV6(sec, a1.startSec, a1.endSec, 'none', 'none', 1.0, 0.04);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    drawGlacierBackdrop(ctx, w, h, sec, 0.8);

    const inTitle = sec <= GM_TITLE_CARD_WINDOW.endSec + 0.3;
    // 在封面第 0-14 帧溶解后再浮出正文地球，杜绝双球重影
    const coverHandOff = smoothstep(0.46, 0.68, sec);
    const titleDark = inTitle
      ? lerp(0.54, 1.0, smoothstep(GM_TITLE_CARD_WINDOW.endSec - 0.45, GM_TITLE_CARD_WINDOW.endSec + 0.3, sec))
      : 1.0;

    // 阶段 A（0 -> c08）：地球冰盖账本（66米 -> 南极91% / 58米 -> 格陵兰7.4米 -> 山地0.5米）
    if (sec < c08.startSec + 0.45) {
      const fadeOut = 1 - smoothstep(c08.startSec - 0.35, c08.startSec + 0.45, sec);

      // 视角运镜：先看全球，c04 低俯看南极，c06 转北看格陵兰
      const toSouth = smoothstep(c04.startSec - 0.3, c04.endSec, sec);
      const toNorth = smoothstep(c06.startSec - 0.3, c06.endSec, sec);
      const centerLat = lerp(lerp(18, -72, toSouth), 62, toNorth);
      const centerLon = lerp(lerp(108, 25, toSouth), -42, toNorth);
      const iceMelt = smoothstep(c02.startSec, c07.endSec, sec) * 0.45;
      const flood = smoothstep(c02.startSec, c04.startSec, sec) * 0.5;

      const earthCy = inTitle ? 980 : 920;
      const earthR = lerp(395, 425, smoothstep(c02.startSec, c04.endSec, sec));

      ctx.save();
      ctx.globalAlpha *= titleDark * coverHandOff * fadeOut;
      drawEarthGlacier(ctx, {
        cx: 505,
        cy: earthCy,
        radius: earthR,
        centerLon,
        centerLat,
        sec,
        iceMelt,
        floodLevel: flood,
        pinAlpha: inTitle ? 0 : 0.85,
        pinMode: 'ice',
      });
      ctx.restore();

      // 英雄计数器（标题退场后切出动态指标）
      if (sec > GM_TITLE_CARD_WINDOW.endSec + 0.2) {
        const heroIn = smoothstep(GM_TITLE_CARD_WINDOW.endSec + 0.2, c02.startSec + 0.6, sec);
        let big = '+66 米';
        let unit = '相当于 22 层楼高的水墙扑向陆地';
        let color: string = GLACIER_PALETTE.iceCyan;

        if (sec >= c07.startSec) {
          big = '0.5 米 (<1%)';
          unit = '全球所有高山冰川全融的总贡献';
          color = GLACIER_PALETTE.emeraldSafe;
        } else if (sec >= c06.startSec) {
          big = '7.4 米 (8%)';
          unit = '格陵兰岛冰盖完全融化的水位贡献';
          color = GLACIER_PALETTE.goldWarn;
        } else if (sec >= c04.startSec) {
          big = '58 米 (91%)';
          unit = '地球九成以上的冰都锁在南极洲';
          color = GLACIER_PALETTE.icePure;
        }

        ctx.save();
        ctx.globalAlpha *= heroIn * fadeOut;
        drawHeroCounterLine(ctx, {
          x: 504,
          y: 345,
          bigValue: big,
          unitLabel: unit,
          accentColor: color,
          progress: heroIn,
        });
        ctx.restore();
      }

      if (sec >= c02.startSec && sec <= c03.endSec) {
        drawAnamorphicFlare(ctx, 505, 860, 0.6, '#E0F2FE', GLACIER_PALETTE.iceCyan, 740);
      }
    }

    // 阶段 B（c08 -> a1.endSec）：科普锚点① 双杯实验剧场
    if (sec >= c08.startSec - 0.35) {
      const fadeIn = smoothstep(c08.startSec - 0.35, c08.startSec + 0.4, sec);
      const meltPhase = smoothstep(c08.startSec + 0.3, a1.endSec - 0.6, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn;
      drawIceCubeGlassTheater(ctx, {
        cx: 504,
        cy: 840,
        sec,
        meltPhase,
      });
      if (meltPhase > 0.6) {
        drawCinematicSparks(ctx, 710, 820, sec - cueSec('c09').startSec, 661, 18, GLACIER_PALETTE.iceCyan);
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
  images: GlacierImageBank,
): void {
  const a2 = getActWindow(2);
  const c12 = cueSec('c12');
  const c15 = cueSec('c15');
  const c16 = cueSec('c16');
  const c18 = cueSec('c18');
  const c19 = cueSec('c19');

  const pose = evaluateSceneTransitionPoseV6(sec, a2.startSec, a2.endSec, 'none', 'none', 1.0, 0.045);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    drawGlacierBackdrop(ctx, w, h, sec, 0.72);

    // 阶段 A（c10-c12）：上海陆家嘴实拍天际线 + 66 米透明海墙上涨水尺
    if (sec < c12.startSec + 0.5) {
      const fadeOut = 1 - smoothstep(c12.startSec - 0.35, c12.startSec + 0.5, sec);
      const surgeP = smoothstep(a2.startSec + 0.35, c12.startSec - 0.25, sec);
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawCity66mWaterlineTheater(ctx, images.coastalCity, {
        topY: 300,
        height: 620,
        w,
        sec,
        surgeProgress: surgeP,
      });
      drawCrispText(ctx, '底层二十余层街区全数淹没 · 沿海天际线变水城', 504, 1140, {
        size: 34,
        color: GLACIER_PALETTE.iceCyan,
        weight: 900,
      });
      ctx.restore();
    }

    // 阶段 B（c12-a2.endSec）：3D 全球 66 米淹没巡礼（东亚中国沿海 -> 孟加拉 -> 欧洲与黑海里海 -> 佛罗里达）
    if (sec >= c12.startSec - 0.3) {
      const fadeIn = smoothstep(c12.startSec - 0.3, c12.startSec + 0.45, sec);

      // 经纬度分拍平滑扫过世界四大核心淹没带
      let targetLon = 114;
      let targetLat = 32;
      let title = '东亚海岸线 · 华北平原与长三角变汪洋';
      let sub = '山东泰山胶东高地留作“海上大孤岛”';

      if (sec >= c19.startSec) {
        const pAm = smoothstep(c19.startSec - 0.3, c19.endSec, sec);
        targetLon = lerp(35, -72, pAm);
        targetLat = lerp(46, 22, pAm);
        title = '北美与南美 · 佛罗里达沉入大西洋';
        sub = '亚马孙河口向内陆倒灌出巨型海湾';
      } else if (sec >= c16.startSec) {
        const pEu = smoothstep(c16.startSec - 0.3, c18.startSec, sec);
        targetLon = lerp(90, 26, pEu);
        targetLat = lerp(24, 49, pEu);
        title = sec >= c18.startSec ? '黑海与里海在欧亚腹地牵手' : '欧洲低地 · 荷兰丹麦与威尼斯失守';
        sub = sec >= c18.startSec ? '两片水体溢流连通成超级内海' : '北海海水长驱直入西欧平原';
      } else if (sec >= c15.startSec) {
        const pIn = smoothstep(c15.startSec - 0.3, c15.endSec, sec);
        targetLon = lerp(114, 90, pIn);
        targetLat = lerp(32, 23, pIn);
        title = '南亚三角洲 · 孟加拉几乎全境沉没';
        sub = '亿万居民赖以生存的低海拔家园消失';
      }

      const floodLevel = smoothstep(c12.startSec, c12.endSec + 0.6, sec);
      const casLink = smoothstep(c18.startSec - 0.3, c18.endSec, sec);

      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawCrispText(ctx, title, 504, 332, {
        size: 36,
        color: GLACIER_PALETTE.goldWarn,
        weight: 900,
      });
      drawCrispText(ctx, sub, 504, 392, {
        size: 30,
        color: GLACIER_PALETTE.textSecondary,
        weight: 700,
      });

      drawEarthGlacier(ctx, {
        cx: 505,
        cy: 935,
        radius: 430,
        centerLon: targetLon,
        centerLat: targetLat,
        sec,
        iceMelt: 1,
        floodLevel,
        caspianLink: casLink,
        pinAlpha: 1,
      });
      ctx.restore();
    }
  }, w, h);
}
