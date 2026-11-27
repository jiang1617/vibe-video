import {
  drawDemCardFrame,
  drawGeoRiverPath,
  drawMobileMapPin,
  drawRiverbedCutaway,
  drawVerticalArchiveFrame,
  RSImageMap,
} from '../canvasHelpers';
import {
  RS_COLORS,
  RS_CUE_TIMES,
  RS_DEM_REGIONS,
  RS_HEIGHT,
  RS_TITLE_CARD_WINDOW,
  RS_WIDTH,
  YANGTZE_LONLAT,
  YANGTZE_LOWER_LONLAT,
  YELLOW_LONLAT,
  projectLonLatToDemPx,
} from '../constants';
import {
  applyVerticalPose,
  clamp01,
  dampedWave,
  drawChromaticImpact,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  noise2D,
  SceneCameraPose,
  smoothstep,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';

function drawStatTank(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    fillFrac: number;
    color: string;
    glow: string;
    label: string;
    valueText: string;
    sec: number;
    isSand?: boolean;
  }
): void {
  const { x, y, w, h, fillFrac, color, glow, label, valueText, sec, isSand } =
    opts;
  const f = clamp01(fillFrac);

  ctx.save();
  ctx.fillStyle = 'rgba(4, 11, 24, 0.9)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  if (f > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12);
    ctx.clip();

    const fillH = (h - 12) * f;
    const topY = y + h - 6 - fillH;
    const g = ctx.createLinearGradient(0, topY, 0, y + h);
    g.addColorStop(0, glow);
    g.addColorStop(1, color);
    ctx.fillStyle = g;

    if (isSand) {
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      for (let i = 0; i <= 16; i++) {
        const px = lerp(x, x + w, i / 16);
        const py = topY + Math.sin(i * 0.45) * 4;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      for (let i = 0; i <= 20; i++) {
        const px = lerp(x, x + w, i / 20);
        const py = topY + noise2D('tank', i * 0.3, sec * 3.0) * 5;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.font = '900 30px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = RS_COLORS.textMain;
  ctx.fillText(label, x + w * 0.5, y - 26);

  ctx.font = '900 34px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = glow;
  ctx.fillText(valueText, x + w * 0.5, y + h + 30);
  ctx.restore();
}

export function drawAct1HydroSwap(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: RSImageMap,
  actEndSec: number
): void {
  if (sec > actEndSec + 0.55) return;

  const tcStart = RS_TITLE_CARD_WINDOW.startSec;
  const tcEnd = RS_TITLE_CARD_WINDOW.endSec;

  applyVerticalPose(ctx, pose, 0, 0, 0, 0, () => {
    const cx = 528;
    // Phase 1A + Title Card Backdrop Map (0 .. tcEnd + 0.35)
    if (sec < tcEnd + 0.4) {
      const mapFadeOut =
        sec > tcStart - 0.25 ? 1 - 0.87 * smoothstep(tcStart - 0.25, tcStart + 0.35, sec) : 1;
      const postTitleFade =
        sec > tcEnd - 0.2 ? 1 - smoothstep(tcEnd - 0.2, tcEnd + 0.35, sec) : 1;
      const mapAlpha = mapFadeOut * postTitleFade;

      if (mapAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= mapAlpha;

        const box = drawDemCardFrame(ctx, {
          regionId: 'china_dual',
          baseImg: imgs.demChinaDualBase,
          cx,
          cy: 790,
          maxW: 890,
          maxH: 810,
          caption: '实测 AWS Terrarium DEM · 长江与黄河双河流域',
          borderColor: 'rgba(56, 189, 248, 0.48)',
        });

        if (box) {
          const region = RS_DEM_REGIONS.china_dual;
          // Swap animation starts cleanly on c02_hook2 (2.143s) -> c04_hook4
          const swapRaw = clamp01((sec - RS_CUE_TIMES.c02_hook2.startSec) / 3.2);
          const swapT = easeInOutCubic(swapRaw);
          const archOffset = Math.sin(swapT * Math.PI) * 34;

          // Ghost reference dashed lines once swapped
          if (swapT > 0.08) {
            drawGeoRiverPath(ctx, 'china_dual', box, YANGTZE_LONLAT, {
              color: 'rgba(56, 189, 248, 0.35)',
              lineWidth: 3,
              dashed: true,
              alpha: 0.45 * swapT,
            });
            drawGeoRiverPath(ctx, 'china_dual', box, YELLOW_LONLAT, {
              color: 'rgba(245, 158, 11, 0.35)',
              lineWidth: 3,
              dashed: true,
              alpha: 0.45 * swapT,
            });
          }

          // Average north-south delta (~185px on this box height)
          const shiftPx = box.h * 0.235;
          const yzOffsetY = -shiftPx * swapT;
          const yzOffsetX = archOffset;
          const yrOffsetY = shiftPx * swapT;
          const yrOffsetX = -archOffset;

          const revFrac = clamp01((sec - 0.2) / 1.4);
          // Yangtze river bed moving north
          drawGeoRiverPath(ctx, 'china_dual', box, YANGTZE_LONLAT, {
            color: RS_COLORS.yangtzeCyan,
            glowColor: '#7DD3FC',
            lineWidth: 7,
            revealFrac: revFrac,
            offsetX: yzOffsetX,
            offsetY: yzOffsetY,
            flowSec: sec,
            pulseEnd: true,
          });
          // Yellow River bed moving south
          drawGeoRiverPath(ctx, 'china_dual', box, YELLOW_LONLAT, {
            color: RS_COLORS.yellowAmber,
            glowColor: '#FDE68A',
            lineWidth: 6.5,
            revealFrac: revFrac,
            offsetX: yrOffsetX,
            offsetY: yrOffsetY,
            flowSec: sec,
            pulseEnd: true,
          });

          // Curved swap vector arrows floating cleanly in central zone during c02..c04
          if (swapT > 0.15 && sec < tcStart + 0.1) {
            const pA = projectLonLatToDemPx(region, 113.5, 34.8, box);
            const pB = projectLonLatToDemPx(region, 113.5, 30.2, box);
            const arrXLeft = pA.x - 165;
            const arrXRight = pA.x + 150;

            ctx.save();
            ctx.globalAlpha *= smoothstep(0.15, 0.45, swapT);
            ctx.strokeStyle = RS_COLORS.yellowAmber;
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(arrXLeft, pA.y);
            ctx.quadraticCurveTo(arrXLeft - 45, (pA.y + pB.y) * 0.5, arrXLeft, pB.y + 34);
            ctx.stroke();

            ctx.strokeStyle = RS_COLORS.yangtzeCyan;
            ctx.beginPath();
            ctx.moveTo(arrXRight, pB.y + 34);
            ctx.quadraticCurveTo(arrXRight + 45, (pA.y + pB.y) * 0.5, arrXRight, pA.y);
            ctx.stroke();
            ctx.restore();
          }

          // Mobile Pins inside safe width (cleanly fade out before Title Card!)
          const pinTitleFade = 1 - smoothstep(tcStart - 0.65, tcStart - 0.12, sec);
          if (pinTitleFade > 0.02) {
            ctx.save();
            ctx.globalAlpha *= pinTitleFade;
            const yrCenter = projectLonLatToDemPx(region, 111.0, 35.8, box);
            const yzCenter = projectLonLatToDemPx(region, 114.2, 30.2, box);
            drawMobileMapPin(ctx, {
              x: yrCenter.x + yrOffsetX,
              y: yrCenter.y + yrOffsetY,
              label: swapT > 0.6 ? '黄河悬河槽南迁!' : '黄河 580亿方/年',
              color: RS_COLORS.yellowAmber,
              elapsedSec: sec - 0.65,
              dx: -20,
              dy: -54,
            });
            drawMobileMapPin(ctx, {
              x: yzCenter.x + yzOffsetX,
              y: yzCenter.y + yzOffsetY,
              label: swapT > 0.6 ? '长江巨槽北上!' : '长江 9600亿方/年',
              color: RS_COLORS.yangtzeCyan,
              elapsedSec: sec - 0.9,
              dx: 24,
              dy: 58,
            });

            if (sec >= RS_CUE_TIMES.c04_hook4.startSec && sec < tcStart) {
              drawChromaticImpact(
                ctx,
                yzCenter.x,
                yzCenter.y + 90,
                sec - RS_CUE_TIMES.c04_hook4.startSec,
                155
              );
            }
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }

    // Phase 1B: Dedicated Vertical 9:16 Title Card (11.586s .. 17.386s)
    if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
      const fin = smoothstep(tcStart - 0.15, tcStart + 0.45, sec);
      const fout = 1 - smoothstep(tcEnd - 0.45, tcEnd + 0.18, sec);
      const ta = clamp01(fin * fout);

      ctx.save();
      ctx.globalAlpha *= ta;

      // Backdrop focus plate behind Title Card so letters leap out cleanly on mobile
      const plate = ctx.createRadialGradient(
        RS_WIDTH * 0.5,
        820,
        40,
        RS_WIDTH * 0.5,
        820,
        620
      );
      plate.addColorStop(0, 'rgba(4, 12, 28, 0.92)');
      plate.addColorStop(0.75, 'rgba(4, 10, 22, 0.72)');
      plate.addColorStop(1, 'rgba(4, 10, 22, 0)');
      ctx.fillStyle = plate;
      ctx.fillRect(0, 320, RS_WIDTH, 1050);

      // Eyebrow pill
      const pillW = 510;
      const pillH = 52;
      const px = RS_WIDTH * 0.5 - pillW * 0.5;
      const py = 560;
      ctx.fillStyle = 'rgba(7, 22, 46, 0.92)';
      ctx.strokeStyle = RS_COLORS.yangtzeCyan;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 999);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = RS_COLORS.yangtzeCyan;
      ctx.fillText('VIBE 知识大赏 · 水文假想剧场', RS_WIDTH * 0.5, py + pillH * 0.5 + 1);

      // Giant two-line serif hero title (mobile ultra-crisp 86px!)
      const titlePop = springCurve(sec - tcStart, SPRING_POP.k, SPRING_POP.d);
      const tScale = lerp(0.92, 1.0, titlePop);
      ctx.save();
      ctx.translate(RS_WIDTH * 0.5, 760);
      ctx.scale(tScale, tScale);
      ctx.shadowColor = 'rgba(56, 189, 248, 0.42)';
      ctx.shadowBlur = 28;
      ctx.font = '900 84px "Noto Serif SC", "Noto Sans SC", serif';
      ctx.fillStyle = RS_COLORS.textMain;
      ctx.fillText('假如长江与黄河', 0, -56);

      const goldGrad = ctx.createLinearGradient(-320, 30, 320, 75);
      goldGrad.addColorStop(0, RS_COLORS.yangtzeCyan);
      goldGrad.addColorStop(0.5, '#FFFFFF');
      goldGrad.addColorStop(1, RS_COLORS.yellowAmber);
      ctx.fillStyle = goldGrad;
      ctx.fillText('河床完全对调', 0, 58);
      ctx.restore();

      // Thin divider lines
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(260, 915);
      ctx.lineTo(820, 915);
      ctx.stroke();

      ctx.font = '800 32px "Noto Sans SC", sans-serif';
      ctx.fillStyle = RS_COLORS.textMain;
      ctx.fillText('16 倍水量差 × 16 亿吨黄沙的南北大洗牌', RS_WIDTH * 0.5, 978);

      ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
      ctx.fillStyle = RS_COLORS.textSub;
      ctx.fillText(
        'What If the Yangtze & Yellow Riverbeds Swapped?',
        RS_WIDTH * 0.5,
        1032
      );

      ctx.restore();
    }

    // Phase 1C: Hard Hydrological Numbers — Dual Tank Showdown (17.2s .. 38.527s)
    if (sec >= tcEnd - 0.15) {
      const enterA = smoothstep(tcEnd - 0.15, tcEnd + 0.35, sec);
      ctx.save();
      ctx.globalAlpha *= enterA;

      // Top section title
      ctx.font = '900 38px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = RS_COLORS.textMain;
      ctx.fillText('中国双河 · 真实体量对比', 528, 328);

      // UPPER SHOWDOWN: Annual Runoff (9600亿 vs 580亿)
      const yzWaterFrac = smoothstep(
        RS_CUE_TIMES.c06_num2.startSec,
        RS_CUE_TIMES.c06_num2.endSec - 0.4,
        sec
      );
      const yrWaterFrac =
        (580 / 9600) *
        smoothstep(
          RS_CUE_TIMES.c07_num3.startSec,
          RS_CUE_TIMES.c07_num3.endSec - 0.3,
          sec
        );

      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = RS_COLORS.textSub;
      ctx.fillText('多年平均年径流量（水量）', 528, 386);

      drawStatTank(ctx, {
        x: 132,
        y: 454,
        w: 250,
        h: 355,
        fillFrac: yzWaterFrac * 0.92,
        color: '#0369A1',
        glow: RS_COLORS.yangtzeCyan,
        label: '长江年径流量',
        valueText: '9600 亿方',
        sec,
      });

      drawStatTank(ctx, {
        x: 674,
        y: 454,
        w: 250,
        h: 355,
        fillFrac: Math.max(0.03, yrWaterFrac * 0.92),
        color: '#B45309',
        glow: RS_COLORS.yellowAmber,
        label: '黄河年径流量',
        valueText: '580 亿方',
        sec,
      });

      // Giant 16x Multiplier Seal between tanks
      if (sec >= RS_CUE_TIMES.c08_num4.startSec - 0.1) {
        const dt16 = sec - RS_CUE_TIMES.c08_num4.startSec;
        const p16 = springCurve(dt16, SPRING_POP.k, SPRING_POP.d);
        ctx.save();
        ctx.translate(528, 622);
        ctx.scale(lerp(0.5, 1.0, p16), lerp(0.5, 1.0, p16));
        ctx.fillStyle = 'rgba(20, 8, 16, 0.94)';
        ctx.strokeStyle = RS_COLORS.dangerRed;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-118, -72, 236, 144, 22);
        ctx.fill();
        ctx.stroke();

        ctx.font = '900 72px "JetBrains Mono", sans-serif';
        ctx.fillStyle = RS_COLORS.alertCoral;
        ctx.fillText('16×', 0, -14);
        ctx.font = '800 30px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.textMain;
        ctx.fillText('水量差距', 0, 42);
        ctx.restore();

        drawChromaticImpact(ctx, 528, 622, dt16, 175);
      }

      // LOWER SHOWDOWN: Annual Silt Load (0.4B vs 1.6B tons/yr & concentration)
      const sedReveal = smoothstep(
        RS_CUE_TIMES.c09_sed1.startSec - 0.25,
        RS_CUE_TIMES.c09_sed1.startSec + 0.3,
        sec
      );
      if (sedReveal > 0.01) {
        ctx.save();
        ctx.globalAlpha *= sedReveal;
        ctx.font = '800 28px "Noto Sans SC", sans-serif';
        ctx.fillStyle = RS_COLORS.textSub;
        ctx.fillText('历史年均输沙量 & 含沙浓度对比', 528, 922);

        const yzSedFrac =
          0.26 *
          smoothstep(
            RS_CUE_TIMES.c09_sed1.startSec,
            RS_CUE_TIMES.c09_sed1.startSec + 1.0,
            sec
          );
        const yrSedFrac =
          0.92 *
          smoothstep(
            RS_CUE_TIMES.c09_sed1.startSec,
            RS_CUE_TIMES.c09_sed1.endSec - 0.2,
            sec
          );

        drawStatTank(ctx, {
          x: 132,
          y: 988,
          w: 250,
          h: 340,
          fillFrac: yzSedFrac,
          color: '#0F766E',
          glow: '#5EEAD4',
          label: '长江历史输沙',
          valueText: '~4 亿吨/年',
          sec,
          isSand: true,
        });

        drawStatTank(ctx, {
          x: 674,
          y: 988,
          w: 250,
          h: 340,
          fillFrac: yrSedFrac,
          color: '#92400E',
          glow: RS_COLORS.yellowAmber,
          label: '黄河历史输沙',
          valueText: '16 亿吨/年',
          sec,
          isSand: true,
        });

        if (sec >= RS_CUE_TIMES.c10_sed2.startSec - 0.1) {
          const dtS = sec - RS_CUE_TIMES.c10_sed2.startSec;
          const spS = springCurve(dtS, SPRING_UI.k, SPRING_UI.d);
          ctx.save();
          ctx.translate(528, 1152);
          ctx.scale(lerp(0.6, 1.0, spS), lerp(0.6, 1.0, spS));
          ctx.fillStyle = 'rgba(28, 16, 4, 0.94)';
          ctx.strokeStyle = RS_COLORS.yellowAmber;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-118, -68, 236, 136, 20);
          ctx.fill();
          ctx.stroke();

          ctx.font = '900 46px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.yellowAmber;
          ctx.fillText('几十倍', 0, -14);
          ctx.font = '800 28px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText('含沙浓度差', 0, 36);
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  });
}

export function drawAct2CollapseSouthNorth(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: RSImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.55 || sec > actEndSec + 0.55) return;

  const splitNorth = RS_CUE_TIMES.c16_n1.startSec;
  const shakeOffset =
    sec >= RS_CUE_TIMES.c13_s3.startSec && sec < splitNorth
      ? dampedWave(sec - RS_CUE_TIMES.c13_s3.startSec, 22, 4.5) * 9
      : 0;

  applyVerticalPose(ctx, pose, 0, 0, shakeOffset * 0.6, shakeOffset, () => {
    const cx = 528;

    // 2A: South Collapse into Suspended Bed (38.527 .. 58.365)
    if (sec < splitNorth + 0.45) {
      const aSouth =
        sec > splitNorth - 0.15
          ? 1 - smoothstep(splitNorth - 0.15, splitNorth + 0.35, sec)
          : 1;
      if (aSouth > 0.01) {
        ctx.save();
        ctx.globalAlpha *= aSouth;

        const floodProg = smoothstep(
          RS_CUE_TIMES.c11_s1.startSec,
          RS_CUE_TIMES.c14_s4.endSec,
          sec
        );

        // Top Cross-Section Theater: Elevated Yellow Levee Breaching under 16x Yangtze Flow
        drawRiverbedCutaway(ctx, {
          x: 56,
          y: 288,
          w: 936,
          h: 458,
          mode: 'suspended_breach',
          progress: floodProg,
          sec,
          title: '2A 南方崩溃剖面 · 悬河床高出地面 10 米直接漫堤',
        });

        // Lower Real Terrarium Flood DEM of Middle-Lower Yangtze Lowlands
        const lowlandReveal = smoothstep(
          RS_CUE_TIMES.c13_s3.startSec,
          RS_CUE_TIMES.c15_s5.midSec,
          sec
        );
        const box = drawDemCardFrame(ctx, {
          regionId: 'yangtze_flood',
          baseImg: imgs.demYangtzeFloodBase,
          overlayImg: imgs.demYangtzeFloodLowland,
          overlayAlpha: lowlandReveal * 0.92,
          cx,
          cy: 1088,
          maxW: 860,
          maxH: 540,
          caption: '实测 Terrarium DEM · 江汉-洞庭-鄱阳-太湖 0–40m',
          borderColor: 'rgba(251, 113, 133, 0.55)',
        });

        if (box) {
          drawGeoRiverPath(ctx, 'yangtze_flood', box, YANGTZE_LOWER_LONLAT, {
            color: RS_COLORS.alertCoral,
            glowColor: RS_COLORS.yangtzeCyan,
            lineWidth: 6.5,
            flowSec: sec,
            pulseEnd: true,
          });

          const rgn = RS_DEM_REGIONS.yangtze_flood;
          const pWh = projectLonLatToDemPx(rgn, 114.3, 30.58, box);
          const pPy = projectLonLatToDemPx(rgn, 116.2, 29.1, box);
          const pSh = projectLonLatToDemPx(rgn, 120.2, 31.3, box);

          drawMobileMapPin(ctx, {
            x: pWh.x,
            y: pWh.y,
            label: '武汉·江汉瞬间泽国',
            color: RS_COLORS.alertCoral,
            elapsedSec: sec - RS_CUE_TIMES.c14_s4.startSec,
            dx: -24,
            dy: -54,
          });
          drawMobileMapPin(ctx, {
            x: pPy.x,
            y: pPy.y,
            label: '洞庭鄱阳联片蓄洪',
            color: RS_COLORS.yellowAmber,
            elapsedSec: sec - RS_CUE_TIMES.c14_s4.midSec,
            dx: -16,
            dy: 58,
          });
          drawMobileMapPin(ctx, {
            x: pSh.x,
            y: pSh.y,
            label: '太湖长三角漫溢',
            color: RS_COLORS.yangtzeCyan,
            elapsedSec: sec - RS_CUE_TIMES.c15_s5.startSec,
            dx: -40,
            dy: -50,
          });
        }

        ctx.restore();
      }
    }

    // 2B: North Inherits Giant Deep Yangtze Trough -> Chokes in Silt (58.365 .. 73.332)
    if (sec >= splitNorth - 0.25) {
      const aNorth = smoothstep(splitNorth - 0.18, splitNorth + 0.35, sec);
      if (aNorth > 0.01) {
        ctx.save();
        ctx.globalAlpha *= aNorth;

        const siltProg = smoothstep(
          RS_CUE_TIMES.c16_n1.startSec,
          RS_CUE_TIMES.c19_n4.endSec,
          sec
        );

        drawRiverbedCutaway(ctx, {
          x: 56,
          y: 288,
          w: 936,
          h: 468,
          mode: 'deep_silt',
          progress: siltProg,
          sec,
          title: '2B 北方反差剖面 · 巨槽遇 1/16 细流疯狂淤沙',
        });

        // Lower balanced split: left NASA Yellow River Delta + right crisp large readout cards
        drawVerticalArchiveFrame(ctx, {
          img: imgs.yellowRiverDelta,
          cx: 300,
          cy: 1105,
          maxW: 460,
          maxH: 560,
          caption: 'NASA 实拍 · 黄河三角洲巨量泥沙',
          borderColor: 'rgba(251, 191, 36, 0.58)',
        });

        const cards = [
          {
            title: '来水缩水',
            stat: '1 / 16',
            desc: '只够润湿巨大河底',
            col: RS_COLORS.yangtzeCyan,
            t0: RS_CUE_TIMES.c17_n2.startSec,
          },
          {
            title: '流速断崖',
            stat: '狂淤泥沙',
            desc: '年 16 亿吨滞留槽底',
            col: RS_COLORS.yellowAmber,
            t0: RS_CUE_TIMES.c18_n3.startSec,
          },
          {
            title: '航运结局',
            stat: '变大沙沟',
            desc: '黄金深水航道彻底废掉',
            col: RS_COLORS.alertCoral,
            t0: RS_CUE_TIMES.c19_n4.startSec,
          },
        ];

        cards.forEach((card, idx) => {
          const sp = clamp01(springCurve(sec - card.t0, SPRING_UI.k, SPRING_UI.d));
          if (sp <= 0.02) return;
          const cyCard = 928 + idx * 176;
          const bx = 562;
          const bw = 398;
          const bh = 148;
          const by = cyCard - bh * 0.5 + (1 - sp) * 26;

          ctx.save();
          ctx.globalAlpha *= sp;
          ctx.fillStyle = 'rgba(5, 13, 28, 0.94)';
          ctx.strokeStyle = card.col;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 16);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '800 28px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textSub;
          ctx.fillText(card.title, bx + 24, by + 34);

          ctx.font = '900 40px "Noto Sans SC", sans-serif';
          ctx.fillStyle = card.col;
          ctx.fillText(card.stat, bx + 24, by + 78);

          ctx.font = '700 28px "Noto Sans SC", sans-serif';
          ctx.fillStyle = RS_COLORS.textMain;
          ctx.fillText(card.desc, bx + 24, by + 118);
          ctx.restore();
        });

        ctx.restore();
      }
    }
  });
}
