import {
  drawDemCardFrame,
  drawGeoRiverPath,
  drawMobileMapPin,
  drawRiverbedCutaway,
  drawVerticalArchiveFrame,
  RSImageMap,
} from '../canvasHelpers';
import {
  QINLING_HUAIHE_LONLAT,
  RS_COLORS,
  RS_CUE_TIMES,
  RS_DEM_REGIONS,
  SNWD_EAST_LONLAT,
  SNWD_MID_LONLAT,
  YANGTZE_LONLAT,
  YANGTZE_LOWER_LONLAT,
  YELLOW_LONLAT,
  YELLOW_LOWER_LONLAT,
  projectLonLatToDemPx,
} from '../constants';
import {
  applyVerticalPose,
  clamp01,
  drawChromaticImpact,
  drawSplitCompareSlider,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  noise2D,
  SceneCameraPose,
  smoothstep,
  SPRING_UI,
  springCurve,
} from '../motionEngine';

export function drawAct3ClimateMold(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: RSImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const evoSplit = RS_CUE_TIMES.c24_g5.startSec;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    // 3A: Climate & Sediment Mold Map (73.332 .. 89.846)
    if (sec < evoSplit + 0.45) {
      const a3A =
        sec > evoSplit - 0.15
          ? 1 - smoothstep(evoSplit - 0.15, evoSplit + 0.35, sec)
          : 1;
      if (a3A > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a3A;

        const box = drawDemCardFrame(ctx, {
          regionId: 'china_dual',
          baseImg: imgs.demChinaDualBase,
          cx: 528,
          cy: 670,
          maxW: 870,
          maxH: 720,
          caption: '秦岭—淮河 800mm 降水界线 & 黄土高原产沙中心',
          borderColor: 'rgba(245, 158, 11, 0.55)',
        });

        if (box) {
          const rgn = RS_DEM_REGIONS.china_dual;
          // 800mm Monsoon Wall
          const qinFrac = smoothstep(
            RS_CUE_TIMES.c21_g2.startSec,
            RS_CUE_TIMES.c22_g3.midSec,
            sec
          );
          drawGeoRiverPath(ctx, 'china_dual', box, QINLING_HUAIHE_LONLAT, {
            color: RS_COLORS.alertCoral,
            glowColor: '#FECDD3',
            lineWidth: 7,
            revealFrac: qinFrac,
            dashed: true,
          });

          drawGeoRiverPath(ctx, 'china_dual', box, YANGTZE_LONLAT, {
            color: RS_COLORS.yangtzeCyan,
            lineWidth: 5,
            flowSec: sec,
          });
          drawGeoRiverPath(ctx, 'china_dual', box, YELLOW_LONLAT, {
            color: RS_COLORS.yellowAmber,
            lineWidth: 5,
            flowSec: sec,
          });

          const pLoess = projectLonLatToDemPx(rgn, 109.1, 36.7, box);
          const pQin = projectLonLatToDemPx(rgn, 111.5, 33.4, box);
          const pSouth = projectLonLatToDemPx(rgn, 113.5, 28.5, box);

          drawMobileMapPin(ctx, {
            x: pLoess.x,
            y: pLoess.y,
            label: '黄土高原持续输沙',
            color: RS_COLORS.yellowAmber,
            elapsedSec: sec - RS_CUE_TIMES.c23_g4.startSec,
            dx: 10,
            dy: -54,
          });
          drawMobileMapPin(ctx, {
            x: pQin.x,
            y: pQin.y,
            label: '800mm 季风暴雨墙',
            color: RS_COLORS.alertCoral,
            elapsedSec: sec - RS_CUE_TIMES.c22_g3.startSec,
            dx: 38,
            dy: 46,
          });
          drawMobileMapPin(ctx, {
            x: pSouth.x,
            y: pSouth.y,
            label: '南方丰沛暴雨带不变',
            color: RS_COLORS.yangtzeCyan,
            elapsedSec: sec - RS_CUE_TIMES.c22_g3.midSec,
            dx: -24,
            dy: 58,
          });
        }

        // Bottom balanced row: NASA MODIS Yellow Sea plume + Mold theorem card
        drawVerticalArchiveFrame(ctx, {
          img: imgs.yellowSeaSediment,
          cx: 280,
          cy: 1240,
          maxW: 430,
          maxH: 330,
          caption: 'NASA MODIS · 泥沙入海实景',
          borderColor: 'rgba(245, 158, 11, 0.55)',
        });

        const cxCard = 735;
        ctx.fillStyle = 'rgba(5, 13, 28, 0.94)';
        ctx.strokeStyle = RS_COLORS.yellowAmber;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(520, 1085, 430, 310, 18);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 34px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.yellowAmber;
        ctx.fillText('气候才是模具', cxCard, 1148);
        ctx.font = '800 30px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.textMain;
        ctx.fillText('河床只是降雨与产沙的', cxCard, 1218);
        ctx.fillStyle = RS_COLORS.yangtzeCyan;
        ctx.fillText('长期地质结果', cxCard, 1270);
        ctx.font = '700 28px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.textSub;
        ctx.fillText('只对调河床必被重塑！', cxCard, 1336);

        ctx.restore();
      }
    }

    // 3B: 1000-Year Self-Healing Simulator (89.846 .. 107.832)
    if (sec >= evoSplit - 0.25) {
      const a3B = smoothstep(evoSplit - 0.18, evoSplit + 0.35, sec);
      if (a3B > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a3B;

        const evoProg = smoothstep(
          RS_CUE_TIMES.c24_g5.startSec,
          RS_CUE_TIMES.c27_g8.midSec,
          sec
        );

        drawRiverbedCutaway(ctx, {
          x: 56,
          y: 295,
          w: 936,
          h: 530,
          mode: 'dual_evolution',
          progress: evoProg,
          sec,
          title: '百年至千年演化 · 南北双槽自我复原模拟',
        });

        // Two large ultra-clear mobile verdict cards stacked cleanly below cutaway
        const cTopT = clamp01(
          springCurve(sec - RS_CUE_TIMES.c25_g6.startSec, SPRING_UI.k, SPRING_UI.d)
        );
        if (cTopT > 0.02) {
          ctx.save();
          ctx.globalAlpha *= cTopT;
          ctx.fillStyle = 'rgba(24, 14, 4, 0.94)';
          ctx.strokeStyle = RS_COLORS.yellowAmber;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.roundRect(72, 875, 908, 220, 18);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '900 36px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.yellowAmber;
          ctx.fillText('几百年后 · 华北再长“地上悬河”', 108, 938);
          ctx.font = '700 30px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText('16 亿吨黄沙填满借来的宽深北槽，泥沙重新淤高堤岸', 108, 1018);
          ctx.restore();
        }

        const cBotT = clamp01(
          springCurve(sec - RS_CUE_TIMES.c26_g7.startSec, SPRING_UI.k, SPRING_UI.d)
        );
        if (cBotT > 0.02) {
          ctx.save();
          ctx.globalAlpha *= cBotT;
          ctx.fillStyle = 'rgba(5, 18, 36, 0.94)';
          ctx.strokeStyle = RS_COLORS.yangtzeCyan;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.roundRect(72, 1130, 908, 220, 18);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '900 36px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.yangtzeCyan;
          ctx.fillText('一千年内 · 江南重切“新长江”', 108, 1193);
          ctx.font = '700 30px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText('南方丰沛洪峰反复冲刷决口，最终下切基岩形成深槽', 108, 1273);
          ctx.restore();
        }

        ctx.restore();
      }
    }
  });
}

export function drawAct4FullHydroSwap(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: RSImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const southSplit = RS_CUE_TIMES.c33_x6.startSec;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    // 4A: North China 960B Water Corridor + Winter Ice Lock (107.832 .. 131.357)
    if (sec < southSplit + 0.45) {
      const a4A =
        sec > southSplit - 0.15
          ? 1 - smoothstep(southSplit - 0.15, southSplit + 0.35, sec)
          : 1;
      if (a4A > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a4A;

        const rgn = RS_DEM_REGIONS.north_plain;
        const mapCx = 528;
        const mapCy = 670;
        const cardW = 870;
        const cardH = 748;
        const box = {
          x: mapCx - cardW * 0.5,
          y: mapCy - cardH * 0.5,
          w: cardW,
          h: cardH,
        };

        const divP =
          0.84 -
          0.70 *
            easeInOutCubic(
              clamp01(
                (sec - RS_CUE_TIMES.c29_x2.startSec) /
                  Math.max(1.2, RS_CUE_TIMES.c30_x3.endSec - RS_CUE_TIMES.c29_x2.startSec)
              )
            );

        drawSplitCompareSlider(ctx, {
          cx: mapCx,
          cy: mapCy,
          w: cardW,
          h: cardH,
          dividerFrac: divP,
          labelBefore: '现状悬河 580亿方',
          labelAfter: '假设北江 9600亿方',
          borderAccent: 'rgba(56, 189, 248, 0.55)',
          fontSize: 28,
          drawBefore: () => {
            if (imgs.demNorthPlainBase?.complete) {
              ctx.drawImage(imgs.demNorthPlainBase, box.x, box.y, box.w, box.h);
            }
            drawGeoRiverPath(ctx, 'north_plain', box, YELLOW_LOWER_LONLAT, {
              color: RS_COLORS.yellowAmber,
              lineWidth: 6,
            });
          },
          drawAfter: () => {
            if (imgs.demNorthPlainFull?.complete) {
              ctx.drawImage(imgs.demNorthPlainFull, box.x, box.y, box.w, box.h);
            }
            drawGeoRiverPath(ctx, 'north_plain', box, YELLOW_LOWER_LONLAT, {
              color: RS_COLORS.yangtzeCyan,
              glowColor: '#A5F3FC',
              lineWidth: 10,
              flowSec: sec,
            });
          },
        });

        // Inland giant port pins appear cleanly on c30_x3
        const pZz = projectLonLatToDemPx(rgn, 113.65, 34.78, box);
        const pKf = projectLonLatToDemPx(rgn, 114.6, 34.88, box);
        const pJn = projectLonLatToDemPx(rgn, 116.95, 36.72, box);

        drawMobileMapPin(ctx, {
          x: pZz.x,
          y: pZz.y,
          label: '郑州 万吨内河港',
          color: RS_COLORS.yangtzeCyan,
          elapsedSec: sec - RS_CUE_TIMES.c30_x3.startSec,
          dx: -120,
          dy: -48,
        });
        drawMobileMapPin(ctx, {
          x: pKf.x,
          y: pKf.y,
          label: '开封 黄金港群',
          color: RS_COLORS.biolumTeal,
          elapsedSec: sec - RS_CUE_TIMES.c30_x3.startSec - 0.3,
          dx: 36,
          dy: 58,
        });
        drawMobileMapPin(ctx, {
          x: pJn.x,
          y: pJn.y,
          label: '济南 巨轮母港',
          color: RS_COLORS.yellowAmber,
          elapsedSec: sec - RS_CUE_TIMES.c30_x3.midSec,
          dx: 32,
          dy: -50,
        });

        // Winter Freeze Sweep (`c31_x4 -> c32_x5`)
        const iceP = smoothstep(
          RS_CUE_TIMES.c31_x4.startSec,
          RS_CUE_TIMES.c32_x5.startSec + 0.6,
          sec
        );
        if (iceP > 0.02) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(box.x, box.y, box.w, box.h * iceP, 16);
          ctx.clip();

          // Glacial crystalline sheet using noise2D
          const iceGrad = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
          iceGrad.addColorStop(0, 'rgba(186, 230, 253, 0.56)');
          iceGrad.addColorStop(1, 'rgba(56, 189, 248, 0.34)');
          ctx.fillStyle = iceGrad;
          ctx.fillRect(box.x, box.y, box.w, box.h);

          // Ice crack facets
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 2.4;
          for (let row = 0; row < 5; row++) {
            const cyLine = box.y + 80 + row * 120;
            ctx.beginPath();
            for (let i = 0; i <= 14; i++) {
              const lx = lerp(box.x + 20, box.x + box.w - 20, i / 14);
              const ly = cyLine + noise2D('ice', i * 0.6, row) * 28;
              if (i === 0) ctx.moveTo(lx, ly);
              else ctx.lineTo(lx, ly);
            }
            ctx.stroke();
          }
          ctx.restore();

          // Lower bold warning banner inside theater
          const by = 1135;
          ctx.fillStyle = 'rgba(8, 26, 46, 0.94)';
          ctx.strokeStyle = RS_COLORS.iceBlue;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.roundRect(72, by, 908, 225, 18);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '900 38px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.iceBlue;
          ctx.fillText('纬度未变：冬季 0°C 冰封 + 凌汛防线', 526, by + 76);
          ctx.font = '700 30px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText('即便水量暴涨 16 倍，冬三月航运仍会被坚冰锁死', 526, by + 150);
        } else {
          // Before winter freeze hits: positive boom card
          const b0 = 1135;
          ctx.fillStyle = 'rgba(5, 15, 32, 0.94)';
          ctx.strokeStyle = RS_COLORS.yangtzeCyan;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(72, b0, 908, 225, 18);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '900 38px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.yangtzeCyan;
          ctx.fillText('9600 亿水量润泽中原，华北彻底告别干渴', 526, b0 + 76);
          ctx.font = '700 30px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText('滑动对比：从枯浅悬河跃升为通海黄金航道网', 526, b0 + 150);
        }

        ctx.restore();
      }
    }

    // 4B: East Sea Saline Intrusion & Grand Canal Reversal (131.357 .. 150.357)
    if (sec >= southSplit - 0.25) {
      const a4B = smoothstep(southSplit - 0.18, southSplit + 0.35, sec);
      if (a4B > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a4B;

        const salineP = smoothstep(
          RS_CUE_TIMES.c33_x6.startSec,
          RS_CUE_TIMES.c34_x7.endSec,
          sec
        );

        const box = drawDemCardFrame(ctx, {
          regionId: 'yangtze_flood',
          baseImg: imgs.demYangtzeFloodBase,
          overlayImg: imgs.demYangtzeFloodSaline,
          overlayAlpha: salineP * 0.95,
          cx: 528,
          cy: 615,
          maxW: 870,
          maxH: 590,
          caption: '实测 DEM 咸潮警戒：0–12m 东海咸潮长驱直入长三角',
          borderColor: 'rgba(244, 63, 94, 0.62)',
        });

        if (box) {
          drawGeoRiverPath(ctx, 'yangtze_flood', box, YANGTZE_LOWER_LONLAT, {
            color: RS_COLORS.yellowAmber,
            lineWidth: 4.5,
            alpha: 0.72,
          });
          const rgn = RS_DEM_REGIONS.yangtze_flood;
          const pSh = projectLonLatToDemPx(rgn, 121.35, 31.25, box);
          const pNj = projectLonLatToDemPx(rgn, 118.78, 32.06, box);

          drawMobileMapPin(ctx, {
            x: pSh.x,
            y: pSh.y,
            label: '东海咸潮直扑上海',
            color: RS_COLORS.dangerRed,
            elapsedSec: sec - RS_CUE_TIMES.c34_x7.startSec,
            dx: -100,
            dy: 46,
          });
          drawMobileMapPin(ctx, {
            x: pNj.x,
            y: pNj.y,
            label: '淡水顶托降至 1/16',
            color: RS_COLORS.yellowAmber,
            elapsedSec: sec - RS_CUE_TIMES.c33_x6.startSec,
            dx: -90,
            dy: -54,
          });
        }

        // Bottom balanced row: NASA Shanghai + Paradigm shift card
        drawVerticalArchiveFrame(ctx, {
          img: imgs.yangtzeShanghai,
          cx: 280,
          cy: 1185,
          maxW: 430,
          maxH: 355,
          caption: 'NASA ISS · 上海长江入海口实拍',
          borderColor: 'rgba(244, 63, 94, 0.55)',
        });

        const cxCard = 735;
        ctx.fillStyle = 'rgba(18, 8, 16, 0.94)';
        ctx.strokeStyle = RS_COLORS.alertCoral;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(520, 1008, 430, 354, 18);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 32px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.alertCoral;
        ctx.fillText('经济地理历史重构', cxCard, 1068);

        ctx.font = '800 30px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.textMain;
        ctx.fillText('长三角低地盐碱化', cxCard, 1140);
        ctx.fillStyle = RS_COLORS.yellowAmber;
        ctx.fillText('经济重心或留中原', cxCard, 1208);

        ctx.font = '900 34px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.yangtzeCyan;
        ctx.fillText('大运河 → 北粮南运', cxCard, 1290);

        ctx.restore();
      }
    }
  });
}

export function drawAct5RealEngineering(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: RSImageMap,
  actStartSec: number
): void {
  if (sec < actStartSec - 0.55) return;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    const cx = 528;
    const box = drawDemCardFrame(ctx, {
      regionId: 'china_dual',
      baseImg: imgs.demChinaDualBase,
      cx,
      cy: 640,
      maxW: 870,
      maxH: 710,
      caption: '现实中的水沙重构：南水北调 + 黄土复绿 + 小浪底调沙',
      borderColor: 'rgba(45, 212, 191, 0.58)',
    });

    if (box) {
      const rgn = RS_DEM_REGIONS.china_dual;

      // Emerald Loess Greening aura pulsing gently during c41_r5+
      const greenP = smoothstep(
        RS_CUE_TIMES.c41_r5.startSec,
        RS_CUE_TIMES.c42_r6.endSec,
        sec
      );
      if (greenP > 0.02) {
        const pLoess = projectLonLatToDemPx(rgn, 109.1, 36.7, box);
        const auraR = box.w * 0.22;
        const gA = ctx.createRadialGradient(
          pLoess.x,
          pLoess.y,
          14,
          pLoess.x,
          pLoess.y,
          auraR
        );
        gA.addColorStop(0, `rgba(52, 211, 153, ${(0.55 * greenP).toFixed(2)})`);
        gA.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = gA;
        ctx.beginPath();
        ctx.arc(pLoess.x, pLoess.y, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Yangtze & Yellow real corridors
      drawGeoRiverPath(ctx, 'china_dual', box, YANGTZE_LONLAT, {
        color: RS_COLORS.yangtzeCyan,
        lineWidth: 5,
        flowSec: sec,
      });
      drawGeoRiverPath(ctx, 'china_dual', box, YELLOW_LONLAT, {
        color: greenP > 0.4 ? '#34D399' : RS_COLORS.yellowAmber,
        lineWidth: 5,
        flowSec: sec,
      });

      // South-to-North Water Diversion Middle + East routes pulsing northward!
      const snwdFrac = smoothstep(
        RS_CUE_TIMES.c39_r3.startSec,
        RS_CUE_TIMES.c40_r4.midSec,
        sec
      );
      if (snwdFrac > 0.02) {
        drawGeoRiverPath(ctx, 'china_dual', box, SNWD_MID_LONLAT, {
          color: '#38BDF8',
          glowColor: '#E0F2FE',
          lineWidth: 7.5,
          revealFrac: snwdFrac,
          flowSec: sec,
          pulseEnd: true,
        });
        drawGeoRiverPath(ctx, 'china_dual', box, SNWD_EAST_LONLAT, {
          color: RS_COLORS.biolumTeal,
          glowColor: '#99F6E4',
          lineWidth: 7.5,
          revealFrac: snwdFrac,
          flowSec: sec,
          pulseEnd: true,
        });
      }

      const pSnwd = projectLonLatToDemPx(rgn, 114.6, 37.8, box);
      const pLoessPin = projectLonLatToDemPx(rgn, 108.8, 36.8, box);
      const pXld = projectLonLatToDemPx(rgn, 112.35, 34.92, box);

      drawMobileMapPin(ctx, {
        x: pSnwd.x,
        y: pSnwd.y,
        label: '南水北调 >920亿m³',
        color: RS_COLORS.yangtzeCyan,
        elapsedSec: sec - RS_CUE_TIMES.c39_r3.startSec,
        dx: 88,
        dy: -28,
      });
      drawMobileMapPin(ctx, {
        x: pLoessPin.x,
        y: pLoessPin.y,
        label: '输沙 16亿→2~3亿吨',
        color: RS_COLORS.emeraldGreen,
        elapsedSec: sec - RS_CUE_TIMES.c42_r6.startSec,
        dx: -98,
        dy: -68,
      });
      drawMobileMapPin(ctx, {
        x: pXld.x,
        y: pXld.y,
        label: '小浪底调水调沙护堤',
        color: RS_COLORS.yellowAmber,
        elapsedSec: sec - RS_CUE_TIMES.c43_r7.startSec,
        dx: 45,
        dy: 58,
      });
    }

    // Bottom slot: CC0 Xiaolangdi + Engineering summary -> Outro Scientific Citations
    const outroStart = RS_CUE_TIMES.c44_outro.startSec;
    if (sec < outroStart + 0.35) {
      const aEng =
        sec > outroStart - 0.15
          ? 1 - smoothstep(outroStart - 0.15, outroStart + 0.35, sec)
          : 1;
      if (aEng > 0.01) {
        ctx.save();
        ctx.globalAlpha *= aEng;

        drawVerticalArchiveFrame(ctx, {
          img: imgs.xiaolangdi,
          cx: 280,
          cy: 1215,
          maxW: 430,
          maxH: 345,
          caption: 'CC0 实拍 · 黄河小浪底调沙枢纽',
          borderColor: 'rgba(45, 212, 191, 0.58)',
        });

        const cxCard = 735;
        ctx.fillStyle = 'rgba(5, 16, 28, 0.94)';
        ctx.strokeStyle = RS_COLORS.biolumTeal;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(520, 1044, 430, 342, 18);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 34px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.biolumTeal;
        ctx.fillText('工程改写水沙三支柱', cxCard, 1102);

        ctx.font = '800 29px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.yangtzeCyan;
        ctx.fillText('1. 调水：等于 1.5 条黄河', cxCard, 1175);
        ctx.fillStyle = RS_COLORS.emeraldGreen;
        ctx.fillText('2. 植树：泥沙骤降超 80%', cxCard, 1245);
        ctx.fillStyle = RS_COLORS.yellowAmber;
        ctx.fillText('3. 冲沙：深槽护百年大堤', cxCard, 1315);

        ctx.restore();
      }
    }

    if (sec >= outroStart - 0.15) {
      const aCite = smoothstep(outroStart - 0.15, outroStart + 0.45, sec);
      ctx.save();
      ctx.globalAlpha *= aCite;

      ctx.fillStyle = 'rgba(5, 12, 26, 0.95)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(62, 1042, 932, 355, 20);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 32px "Noto Sans SC", sans-serif';
      ctx.fillStyle = RS_COLORS.yellowAmber;
      ctx.fillText('科学参考文献与声明（极端思想实验示意）', 102, 1098);

      ctx.font = '700 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = RS_COLORS.textMain;
      ctx.fillText('• 水文基准：水利部 / 黄委（长江 ~9600亿m³ · 黄河 ~580亿m³）', 102, 1168);
      ctx.fillText('• 治理数据：南水北调累计 >920亿m³ · 黄河近十年沙降 >80%', 102, 1236);
      ctx.fillText('• 地形高程：AWS Open Data / Mapzen Terrarium DEM 实测', 102, 1304);
      ctx.fillStyle = RS_COLORS.yangtzeCyan;
      ctx.fillText('• 卫星影像：NASA Public Domain & Wikimedia CC0', 102, 1362);

      ctx.restore();
    }
  });
}
