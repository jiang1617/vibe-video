import {
  D25ImageMap,
  drawFlipClockAndCalendar,
  drawFullBleedTidalCosmos,
  drawHumanBrainCircadian,
  drawVerticalPhotoFrame,
} from '../canvasHelpers';
import { D25_COLORS, D25_CUE_TIMES } from '../constants';
import { drawDay25Globe } from '../geoEarth25';
import {
  applyVerticalPose,
  clamp01,
  dampedWave,
  drawAnamorphicFlare,
  drawVerticalSpotlight,
  lerp,
  SceneCameraPose,
  smoothstep,
  SPRING_UI,
  springCurve,
} from '../motionEngine';

export function drawAct3TechCalendarCrash(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: D25ImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const techSplit = D25_CUE_TIMES.c24_t6.startSec;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    const cx = 524;

    // 3A: Sky Signal Tower (Sync Satellite) + Laser Signal Snap Sparks!
    if (sec < techSplit + 0.45) {
      const a3A =
        sec > techSplit - 0.15
          ? 1 - smoothstep(techSplit - 0.15, techSplit + 0.32, sec)
          : 1;
      if (a3A > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a3A;

        const geoP = smoothstep(
          D25_CUE_TIMES.c20_t2.startSec - 0.2,
          D25_CUE_TIMES.c23_t5.endSec - 0.3,
          sec
        );
        drawDay25Globe(ctx, {
          cx,
          cy: 625,
          radius: 235,
          centerLon: 112 + (sec - actStartSec) * 6,
          centerLat: 12,
          sec,
          rimColor:
            sec >= D25_CUE_TIMES.c22_t4.startSec
              ? D25_COLORS.dangerRed
              : D25_COLORS.chronoCyan,
          geoOrbitProgress: 0.12 + 0.88 * geoP,
        });

        const cardT = clamp01(
          springCurve(sec - D25_CUE_TIMES.c20_t2.startSec, SPRING_UI.k, SPRING_UI.d)
        );
        if (cardT > 0.02) {
          ctx.save();
          ctx.globalAlpha *= cardT;
          drawVerticalPhotoFrame(ctx, {
            img: imgs.goesSatellite,
            cx: 282,
            cy: 1185,
            maxW: 430,
            maxH: 350,
            caption: '真实气象同步卫星实景',
            borderColor: 'rgba(56, 189, 248, 0.55)',
          });

          // Right borderless telemetry readout over soft spotlight!
          drawVerticalSpotlight(ctx, 738, 1185, 250, 0.35, '244, 63, 94');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '900 32px "Noto Sans SC", sans-serif';
          ctx.fillStyle = D25_COLORS.chronoCyan;
          ctx.fillText('空中信号塔跑偏', 738, 1082);

          ctx.font = '900 40px "JetBrains Mono", monospace';
          ctx.fillStyle = D25_COLORS.textMain;
          ctx.fillText('35,786 km', 738, 1148);

          ctx.font = '900 36px "JetBrains Mono", monospace';
          ctx.fillStyle = D25_COLORS.solarAmber;
          ctx.fillText('-> 外挪 1,160km', 738, 1206);

          ctx.font = '800 28px "Noto Sans SC", sans-serif';
          ctx.fillStyle = D25_COLORS.alertCoral;
          ctx.fillText('每天向东偏 15°', 738, 1278);
          ctx.fillText('电视气象全断线!', 738, 1322);

          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 3B: Split-Flap 86,400 -> 90,000s + Evaporating Calendar Sheets!
    if (sec >= techSplit - 0.25) {
      const a3B = smoothstep(techSplit - 0.18, techSplit + 0.32, sec);
      if (a3B > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a3B;

        const jumpP = smoothstep(
          D25_CUE_TIMES.c25_t7.startSec,
          D25_CUE_TIMES.c25_t7.midSec + 0.5,
          sec
        );
        const shrinkP = smoothstep(
          D25_CUE_TIMES.c26_t8.startSec + 0.2,
          D25_CUE_TIMES.c27_t9.midSec,
          sec
        );

        drawFlipClockAndCalendar(ctx, {
          sec,
          jumpProgress: jumpP,
          shrinkProgress: shrinkP,
          nistImg: imgs.nistAtomicClock,
        });
        ctx.restore();
      }
    }
  });
}

export function drawAct4CircadianReversal(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  _imgs: D25ImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const impactT =
    sec >= D25_CUE_TIMES.c30_b3.startSec &&
    sec < D25_CUE_TIMES.c30_b3.startSec + 0.85
      ? dampedWave(sec - D25_CUE_TIMES.c30_b3.startSec, 12, 5.2)
      : 0;

  const zoom4 = smoothstep(
    D25_CUE_TIMES.c33_b6.startSec,
    D25_CUE_TIMES.c36_b9.endSec,
    sec
  );
  const camPose: SceneCameraPose = {
    ...pose,
    scale: pose.scale * lerp(1.0, 1.045, zoom4),
    y: pose.y + lerp(0, -16, zoom4),
  };

  applyVerticalPose(ctx, camPose, 0, 0, impactT * 6, impactT * 5, () => {
    const debunkP = smoothstep(
      D25_CUE_TIMES.c30_b3.startSec,
      D25_CUE_TIMES.c31_b4.startSec,
      sec
    );
    const daySweep = lerp(
      1,
      12,
      smoothstep(
        D25_CUE_TIMES.c34_b7.startSec,
        D25_CUE_TIMES.c36_b9.startSec,
        sec
      )
    );
    const cropLossP = smoothstep(
      D25_CUE_TIMES.c36_b9.startSec - 0.4,
      D25_CUE_TIMES.c36_b9.endSec - 0.3,
      sec
    );

    drawHumanBrainCircadian(ctx, {
      sec,
      debunkProgress: debunkP,
      dayIndex: daySweep,
      cropLossProgress: cropLossP,
    });
  });
}

export function drawAct5LunarTidalFuture(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: D25ImageMap,
  actStartSec: number
): void {
  if (sec < actStartSec - 0.55) return;

  const outroStart = D25_CUE_TIMES.c45_outro.startSec;
  const inOutro = sec >= outroStart - 0.15;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    const mainFade = inOutro ? 1 - smoothstep(outroStart - 0.15, outroStart + 0.5, sec) : 1;
    if (mainFade > 0.01) {
      ctx.save();
      ctx.globalAlpha *= mainFade;

      const tlP = smoothstep(
        D25_CUE_TIMES.c41_f5.startSec - 0.6,
        D25_CUE_TIMES.c44_f8.startSec,
        sec
      );
      drawFullBleedTidalCosmos(ctx, {
        sec,
        earthImg: imgs.apollo17Earth,
        moonImg: imgs.moonFull,
        timelineProgress: tlP,
      });

      ctx.restore();
    }

    // Outro Golden Quote + Clean Accessible Academic References Panel
    if (inOutro) {
      const outroA = smoothstep(outroStart - 0.1, outroStart + 0.55, sec);
      ctx.save();
      ctx.globalAlpha *= outroA;

      drawVerticalSpotlight(ctx, 520, 410, 460, 0.42, '245, 158, 11');
      drawAnamorphicFlare(ctx, 520, 430, 0.5, '#FFFFFF', D25_COLORS.solarAmber, 680);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 44px "Noto Serif SC", "Noto Sans SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('毁掉世界的，从不是多出的一小时，', 540, 355);
      ctx.fillStyle = D25_COLORS.solarAmber;
      ctx.fillText('而是骤然发生、来不及缓冲的速度。', 540, 425);

      ctx.fillStyle = 'rgba(4, 11, 24, 0.94)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(58, 515, 900, 865, 22);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 32px "Noto Sans SC", sans-serif';
      ctx.fillStyle = D25_COLORS.chronoCyan;
      ctx.fillText('科普资料依据与推演说明', 508, 578);

      const refs = [
        '1. Czeisler et al. (1999) Science: 人类生物钟真实周期 24小时11分',
        '2. Scheer et al. (2007) PNAS: 室内光下连 24.65h 火星日都难适应',
        '3. Dodd et al. (2005) Science: 光暗周期错配会导致植物明显减产',
        '4. Stephenson et al. (2016) Proc. R. Soc. A: 百年日长增约 1.8 毫秒',
        '5. de Winter (2020) / Meyers (2018): 恐龙时代 23.5h、远古 18.7h',
      ];
      ctx.textAlign = 'left';
      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      refs.forEach((line, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? D25_COLORS.textMain : D25_COLORS.textSub;
        ctx.fillText(line, 92, 668 + idx * 78);
      });

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(92, 1080);
      ctx.lineTo(924, 1080);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = D25_COLORS.solarAmber;
      ctx.fillText('公开太空实拍：NASA Apollo 17 / LRO / ISS / NOAA / NIST', 508, 1140);
      ctx.fillStyle = D25_COLORS.textSub;
      ctx.fillText('海洋与纵切剖面为基于离心力变化的“瞬态物理推演示意图”，', 508, 1212);
      ctx.fillText('仅用于科普原理讲解，实际地质与气候需漫长演化平衡。', 508, 1260);
      ctx.fillStyle = D25_COLORS.bioTeal;
      ctx.fillText('@Vibe知识大赏 · 感谢观看', 508, 1326);

      ctx.restore();
    }
  });
}
