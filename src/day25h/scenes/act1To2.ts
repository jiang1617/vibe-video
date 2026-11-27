import {
  D25ImageMap,
  drawConcentricEarthClock,
  drawFluidOceanHorizonCutaway,
  drawMobilePin,
  drawVerticalPhotoFrame,
} from '../canvasHelpers';
import {
  D25_COLORS,
  D25_CUE_TIMES,
  D25_TITLE_CARD_WINDOW,
  D25_WIDTH,
} from '../constants';
import { drawDay25Globe } from '../geoEarth25';
import {
  applyVerticalPose,
  clamp01,
  dampedWave,
  drawAnamorphicFlare,
  drawChromaticImpact,
  drawVerticalSpotlight,
  easeInOutCubic,
  lerp,
  SceneCameraPose,
  smoothstep,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';

export function drawAct1OvernightBrake(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: D25ImageMap,
  actEndSec: number
): void {
  if (sec > actEndSec + 0.55) return;

  const tcStart = D25_TITLE_CARD_WINDOW.startSec;
  const tcEnd = D25_TITLE_CARD_WINDOW.endSec;

  // Sub-beat camera micro-zoom in 1B from speedometer to ISS Earth limb
  const zoom1B =
    sec >= tcEnd
      ? smoothstep(D25_CUE_TIMES.c07_v3.startSec, D25_CUE_TIMES.c09_v5.endSec, sec)
      : 0;
  const camPose: SceneCameraPose = {
    ...pose,
    scale: pose.scale * lerp(1.0, 1.07, zoom1B),
    y: pose.y + lerp(0, -34, zoom1B),
  };

  applyVerticalPose(ctx, camPose, 0, 0, 0, 0, () => {
    const cx = 524;

    // 1A Hero: Unified Concentric 3D Earth + Fractured 25h Astrolabe Ring!
    if (sec < tcEnd + 0.4) {
      const dimBehindTitle =
        sec > tcStart - 0.25
          ? 1 - 0.88 * smoothstep(tcStart - 0.25, tcStart + 0.32, sec)
          : 1;
      const postTitleFade =
        sec > tcEnd - 0.2 ? 1 - smoothstep(tcEnd - 0.2, tcEnd + 0.32, sec) : 1;
      const alpha1A = dimBehindTitle * postTitleFade;

      if (alpha1A > 0.01) {
        ctx.save();
        ctx.globalAlpha *= alpha1A;

        const splitP = smoothstep(
          D25_CUE_TIMES.c02_h2.startSec - 0.15,
          D25_CUE_TIMES.c02_h2.endSec - 0.2,
          sec
        );
        const dialCy = 780;
        const hideTitleLabels = sec >= tcStart - 0.15;

        drawConcentricEarthClock(ctx, {
          cx,
          cy: dialCy,
          ringRadius: 370,
          earthRadius: 238,
          splitProgress: splitP,
          sec,
          sparkElapsedSec: sec - D25_CUE_TIMES.c02_h2.startSec,
          hideText: hideTitleLabels,
        });

        // Mobile Callout Pins (fade cleanly out before Title Card!)
        const pinFade = 1 - smoothstep(tcStart - 0.6, tcStart - 0.12, sec);
        if (pinFade > 0.02) {
          ctx.save();
          ctx.globalAlpha *= pinFade;
          drawMobilePin(ctx, {
            x: cx + 190,
            y: dialCy - 295,
            label: splitP > 0.45 ? '强行踩刹车 +1 小时' : '地球 24h 齿轮',
            color: splitP > 0.45 ? D25_COLORS.solarAmber : D25_COLORS.chronoCyan,
            elapsedSec: sec - 0.65,
            dx: 70,
            dy: -108,
          });
          drawMobilePin(ctx, {
            x: cx - 35,
            y: dialCy + 20,
            label:
              sec >= D25_CUE_TIMES.c04_h4.startSec
                ? '自转被迫减速 4%!'
                : '赤道时速 1,674 km/h',
            color:
              sec >= D25_CUE_TIMES.c04_h4.startSec
                ? D25_COLORS.alertCoral
                : D25_COLORS.chronoCyan,
            elapsedSec: sec - 1.3,
            dx: -10,
            dy: 270,
          });

          if (sec >= D25_CUE_TIMES.c04_h4.startSec && sec < tcStart) {
            drawChromaticImpact(
              ctx,
              cx,
              dialCy,
              sec - D25_CUE_TIMES.c04_h4.startSec,
              395
            );
          }
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // Dedicated Vertical 9:16 Title Card (c05_v1 pre-gap)
    if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
      const fin = smoothstep(tcStart - 0.15, tcStart + 0.42, sec);
      const fout = 1 - smoothstep(tcEnd - 0.42, tcEnd + 0.18, sec);
      const ta = clamp01(fin * fout);

      ctx.save();
      ctx.globalAlpha *= ta;

      drawVerticalSpotlight(ctx, D25_WIDTH * 0.5, 780, 580, 0.45, '56, 189, 248');
      drawAnamorphicFlare(ctx, D25_WIDTH * 0.5, 680, 0.52, '#FFFFFF', D25_COLORS.solarAmber, 840);

      const pillW = 500;
      const pillH = 52;
      const px = D25_WIDTH * 0.5 - pillW * 0.5;
      const py = 545;
      ctx.fillStyle = 'rgba(7, 22, 46, 0.94)';
      ctx.strokeStyle = D25_COLORS.chronoCyan;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 999);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = D25_COLORS.chronoCyan;
      ctx.fillText('VIBE 知识大赏 · 天文科普推演', D25_WIDTH * 0.5, py + pillH * 0.5 + 1);

      const titlePop = springCurve(sec - tcStart, SPRING_POP.k, SPRING_POP.d);
      const tScale = lerp(0.92, 1.0, titlePop);
      ctx.save();
      ctx.translate(D25_WIDTH * 0.5, 750);
      ctx.scale(tScale, tScale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
      ctx.shadowBlur = 24;
      ctx.font = '900 94px "Noto Serif SC", "Noto Sans SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('假如一天变成', 0, -56);

      const tGrad = ctx.createLinearGradient(-340, 20, 340, 100);
      tGrad.addColorStop(0, D25_COLORS.chronoCyan);
      tGrad.addColorStop(0.5, D25_COLORS.solarAmber);
      tGrad.addColorStop(1, D25_COLORS.alertCoral);
      ctx.fillStyle = tGrad;
      ctx.fillText('二十五小时?', 0, 62);
      ctx.restore();

      const subPop = springCurve(sec - tcStart - 0.32, SPRING_UI.k, SPRING_UI.d);
      ctx.save();
      ctx.globalAlpha *= subPop;
      ctx.font = '700 32px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = D25_COLORS.textMain;
      ctx.fillText('两极涨海、卫星跑偏与你睡不够的终极真相', D25_WIDTH * 0.5, 912);

      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillStyle = D25_COLORS.textSub;
      ctx.fillText(
        'What If an Earth Day Stretched from 24 to 25 Hours?',
        D25_WIDTH * 0.5,
        966
      );
      ctx.restore();

      ctx.restore();
    }

    // 1B: Full-Bleed Speedometer Drop + Spilling Cup Inertia Metaphor + NASA ISS Limb Photo
    if (sec >= tcEnd - 0.25) {
      const a1B = smoothstep(tcEnd - 0.2, tcEnd + 0.35, sec);
      if (a1B > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a1B;

        const vDropP = smoothstep(
          D25_CUE_TIMES.c05_v1.startSec,
          D25_CUE_TIMES.c06_v2.endSec - 0.3,
          sec
        );
        const curSpeed = Math.round(lerp(1674, 1608, easeInOutCubic(vDropP)));

        drawVerticalSpotlight(ctx, 514, 480, 420, 0.36, vDropP > 0.3 ? '251, 113, 133' : '56, 189, 248');

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 32px "Noto Sans SC", sans-serif';
        ctx.fillStyle = D25_COLORS.textSub;
        ctx.fillText('赤道自转时速（地球减速 4%）', 514, 338);

        ctx.font = '900 116px "JetBrains Mono", monospace';
        ctx.fillStyle =
          vDropP > 0.3 ? D25_COLORS.solarAmber : D25_COLORS.chronoCyan;
        ctx.fillText(`${curSpeed} km/h`, 514, 446);

        if (vDropP > 0.25) {
          drawAnamorphicFlare(ctx, 514, 446, 0.45 * Math.sin(vDropP * Math.PI), '#FFFFFF', D25_COLORS.solarAmber, 680);
        }

        // Seamless glowing speed gauge strip
        const barX = 94;
        const barW = 840;
        const barY = 532;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.20)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, 34, 17);
        ctx.fill();

        const normW = barW * lerp(1.0, 0.9601, vDropP);
        const bgGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        bgGrad.addColorStop(0, D25_COLORS.chronoCyan);
        bgGrad.addColorStop(1, vDropP > 0.3 ? D25_COLORS.alertCoral : D25_COLORS.chronoCyan);
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.roundRect(barX, barY, normW, 34, 17);
        ctx.fill();

        ctx.font = '800 30px "Noto Sans SC", sans-serif';
        ctx.fillStyle =
          sec >= D25_CUE_TIMES.c06_v2.startSec
            ? D25_COLORS.alertCoral
            : D25_COLORS.textMain;
        ctx.fillText(
          sec >= D25_CUE_TIMES.c07_v3.startSec
            ? '骤降 67 km/h -> 像急刹车时杯水向前狂泼!'
            : '一夜慢下来 67 km/h · 相当于 8 级狂风',
          514,
          620
        );

        // Lower Photo Theater: NASA ISS Atmospheric Horizon + Eastward Sloshing Streamlines
        const photoPop = springCurve(
          sec - D25_CUE_TIMES.c05_v1.startSec - 0.3,
          SPRING_UI.k,
          SPRING_UI.d
        );
        if (photoPop > 0.02) {
          ctx.save();
          ctx.globalAlpha *= photoPop;
          const pbox = drawVerticalPhotoFrame(ctx, {
            img: imgs.issEarthLimb,
            cx: 514,
            cy: 1045,
            maxW: 892,
            maxH: 615,
            caption: 'NASA 空间站实拍 · 地球大气层与东冲气流',
            borderColor:
              sec >= D25_CUE_TIMES.c07_v3.startSec
                ? 'rgba(251, 113, 133, 0.65)'
                : 'rgba(56, 189, 248, 0.55)',
          });

          if (pbox && sec >= D25_CUE_TIMES.c07_v3.startSec) {
            const windT = smoothstep(
              D25_CUE_TIMES.c07_v3.startSec,
              D25_CUE_TIMES.c08_v4.startSec,
              sec
            );
            ctx.save();
            ctx.globalAlpha *= windT * 0.90;
            ctx.strokeStyle = D25_COLORS.alertCoral;
            ctx.lineWidth = 4.5;
            ctx.lineCap = 'round';
            for (let k = 0; k < 6; k++) {
              const ly = pbox.y + 95 + k * 68;
              const offset = (sec * 440 + k * 135) % (pbox.w - 140);
              const lx = pbox.x + 28 + offset;
              ctx.beginPath();
              ctx.moveTo(lx, ly);
              ctx.lineTo(Math.min(pbox.x + pbox.w - 22, lx + 125), ly - 6);
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.restore();
        }

        ctx.restore();
      }
    }
  });
}

export function drawAct2CentrifugalOceans(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  _imgs: D25ImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const shakeT =
    sec >= D25_CUE_TIMES.c11_o2.startSec &&
    sec < D25_CUE_TIMES.c11_o2.startSec + 0.9
      ? dampedWave(sec - D25_CUE_TIMES.c11_o2.startSec, 11, 5.0)
      : 0;

  // Sub-beat camera push-in when revealing the ocean horizon cutaway!
  const zoom2B = smoothstep(
    D25_CUE_TIMES.c14_o5.startSec,
    D25_CUE_TIMES.c18_o9.endSec,
    sec
  );
  const camPose: SceneCameraPose = {
    ...pose,
    scale: pose.scale * lerp(1.0, 1.05, zoom2B),
    y: pose.y + lerp(0, -18, zoom2B),
  };

  applyVerticalPose(ctx, camPose, 0, 0, shakeT * 7, shakeT * 5, () => {
    const cx = 524;

    // 3D Globe with Spin-Dryer Rings + 120 Migrating Water Droplets!
    const oceanP = smoothstep(
      D25_CUE_TIMES.c12_o3.startSec,
      D25_CUE_TIMES.c14_o5.endSec,
      sec
    );
    const pullForce = 1 - smoothstep(D25_CUE_TIMES.c11_o2.startSec, D25_CUE_TIMES.c13_o4.startSec, sec) * 0.7;
    const globeSpin = 104 + (sec - actStartSec) * 9.5;
    drawDay25Globe(ctx, {
      cx,
      cy: 555,
      radius: 256,
      centerLon: globeSpin,
      centerLat: 18,
      sec,
      rimColor: D25_COLORS.polarIce,
      oceanShiftProgress: oceanP,
      centrifugalPull: pullForce,
      pins: [
        ...(sec >= D25_CUE_TIMES.c15_o6.startSec
          ? [
              {
                label: '赤道海水退近 300m',
                lon: 108,
                lat: 2,
                color: D25_COLORS.solarAmber,
                dx: -12,
                dy: 66,
                pulse: true,
              },
            ]
          : []),
        ...(sec >= D25_CUE_TIMES.c17_o8.startSec
          ? [
              {
                label: '两极暴涨 500+ 米',
                lon: 90,
                lat: 62,
                color: D25_COLORS.alertCoral,
                dx: 24,
                dy: -60,
                pulse: true,
              },
            ]
          : []),
      ],
    });

    // Clean Centrifugal badge top-left
    const cDrop = springCurve(
      sec - D25_CUE_TIMES.c12_o3.startSec,
      SPRING_POP.k,
      SPRING_POP.d
    );
    if (cDrop > 0.02) {
      ctx.save();
      ctx.globalAlpha *= cDrop;
      ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
      ctx.strokeStyle = D25_COLORS.alertCoral;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(62, 286, 336, 74, 14);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 30px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = D25_COLORS.alertCoral;
      ctx.fillText('甩水离心力少近 8%', 230, 324);
      ctx.restore();
    }

    // Borderless Fluid Ocean Horizon Cutaway (c13_o4 -> actEndSec)
    const cutT = clamp01(
      springCurve(sec - D25_CUE_TIMES.c13_o4.startSec, SPRING_UI.k, SPRING_UI.d)
    );
    if (cutT > 0.02) {
      ctx.save();
      ctx.globalAlpha *= cutT;
      const shiftProg = smoothstep(
        D25_CUE_TIMES.c14_o5.startSec,
        D25_CUE_TIMES.c17_o8.endSec,
        sec
      );
      drawFluidOceanHorizonCutaway(ctx, {
        y: 865,
        h: 410,
        progress: shiftProg,
        sec,
      });
      ctx.restore();
    }

    // Bottom Strip: Day/Night +30min thermal extreme bar on c18_o9
    const dnT = clamp01(
      springCurve(sec - D25_CUE_TIMES.c18_o9.startSec, SPRING_UI.k, SPRING_UI.d)
    );
    if (dnT > 0.02) {
      ctx.save();
      ctx.globalAlpha *= dnT;
      const barY = 1315;
      ctx.font = '900 30px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = D25_COLORS.solarAmber;
      ctx.fillText('白天多晒 30 分钟（更热）   |   黑夜多冻 30 分钟（更冷）', 524, barY);
      ctx.restore();
    }
  });
}
