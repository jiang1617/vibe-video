import {
  applyPoseCamera,
  clamp01,
  drawChromaticImpact,
  drawSplitCompareSlider,
  drawTransitionOverlays,
  drawWaterlineCutaway,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  SceneCameraPose,
  smoothstep,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';
import {
  drawArchiveFrame,
  drawBrushRevealTitle,
  drawGlowingPill,
  drawKineticMetricHero,
  drawProgressiveDemFloodPlate,
  drawSpringCalloutPin,
  drawVerticalStrikeStamp,
  PFImageMap,
} from '../canvasHelpers';
import {
  PF_COLORS,
  PF_CUE_TIMES,
  PF_DEM_REGIONS,
  PF_TITLE_CARD_WINDOW,
} from '../constants';
import { drawPacificVectorGlobe } from '../geoGlobe';

/**
 * ACT 1: 50m Waterline Cutaway -> 3D Vector Globe Title Card -> Polar Ice Reservoirs (7.4m + 58m)
 */
export function drawAct1OceanScale(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: PFImageMap,
  actEndSec: number
): void {
  if (sec > actEndSec + 0.35) return;

  const titleStart = PF_TITLE_CARD_WINDOW.startSec;
  const titleEnd = PF_TITLE_CARD_WINDOW.endSec;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 1A: 0.0 -> 16.292s Hook (Waterline Cutaway + Live Rise Hero + Building Comparison)
    if (sec < titleStart + 0.3) {
      const a1 =
        sec <= titleStart - 0.3
          ? 1
          : 1 - smoothstep(titleStart - 0.3, titleStart + 0.25, sec);

      if (a1 > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a1;

        // Smooth rise from 0m -> 4.6m (c01 end) -> 50.0m (c02 end)
        let waterM = 0;
        if (sec < PF_CUE_TIMES.c02_hook2.startSec) {
          const p = clamp01(sec / Math.max(0.5, PF_CUE_TIMES.c02_hook2.startSec));
          waterM = easeInOutCubic(p) * 14.0;
        } else {
          const p = clamp01(
            (sec - PF_CUE_TIMES.c02_hook2.startSec) /
              Math.max(0.5, PF_CUE_TIMES.c03_hook3.midSec - PF_CUE_TIMES.c02_hook2.startSec)
          );
          waterM = lerp(14.0, 50.0, easeOutCubic(p));
        }

        drawWaterlineCutaway(ctx, {
          x: 155,
          y: 168,
          w: 840,
          h: 575,
          maxMeters: 50,
          currentMeters: waterM,
          sec,
          tuvaluMaxMeters: 4.6,
          buildingFloors: 16,
          accentColor: PF_COLORS.oceanCyan,
        });

        // Impact chromatic flash right as water reaches 48-50m landmark height
        const dtChroma = sec - (PF_CUE_TIMES.c02_hook2.startSec + 0.55);
        if (dtChroma > 0) {
          drawChromaticImpact(ctx, 625, 290, dtChroma, 145);
        }

        // Right Side Hero Metric & Sequential Story Callouts
        drawKineticMetricHero(
          ctx,
          1410,
          285,
          `+${waterM.toFixed(1)}m`,
          '假设太平洋绝对水位跃升',
          '淹没高度直逼 16 层海滨住宅顶端',
          waterM > 35 ? PF_COLORS.alertCoral : PF_COLORS.oceanCyan,
          sec + 0.4,
          sec
        );

        const dtC2 = sec - PF_CUE_TIMES.c02_hook2.startSec;
        if (dtC2 > 0) {
          drawSpringCalloutPin(
            ctx,
            845,
            215,
            1145,
            490,
            '物理参照：十六层楼齐顶',
            '图瓦卢全境 4.6m 在第一秒即被抹除',
            PF_COLORS.amberGold,
            dtC2,
            'left'
          );
        }

        const dtC3 = sec - PF_CUE_TIMES.c03_hook3.startSec;
        if (dtC3 > 0) {
          drawGlowingPill(
            ctx,
            1410,
            635,
            '75% 太平洋大都会位于 +50 米等高线以下',
            PF_COLORS.alertCoral,
            'rgba(4, 10, 22, 0.94)',
            PF_COLORS.alertCoral,
            24,
            dtC3
          );
        }

        ctx.restore();
      }
    }

    // 1B: 6.2s Pure Cinematic Title Card [16.292 .. 22.492] over slow-spinning 3D d3-geo Pacific Globe
    if (sec >= titleStart - 0.25 && sec <= titleEnd + 0.35) {
      const fin = smoothstep(titleStart - 0.15, titleStart + 0.45, sec);
      const fout = 1 - smoothstep(titleEnd - 0.38, titleEnd + 0.22, sec);
      const tAlpha = fin * fout;
      if (tAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= tAlpha;

        ctx.save();
        ctx.globalAlpha *= 0.38;
        const rotLon = lerp(175, 162, clamp01((sec - titleStart) / 6.2));
        drawPacificVectorGlobe(ctx, {
          cx: 960,
          cy: 495,
          radius: 365,
          centerLon: rotLon,
          centerLat: 6,
          sec,
          countryHighlights: {
            '156': '#0E7490',
            '392': '#0E7490',
            '360': '#0E7490',
            '704': '#0E7490',
            '036': '#0E7490',
            '840': '#0E7490',
          },
          rimColor: PF_COLORS.oceanCyan,
        });
        ctx.restore();

        const rg = ctx.createRadialGradient(960, 465, 30, 960, 465, 580);
        rg.addColorStop(0, 'rgba(3, 9, 22, 0.55)');
        rg.addColorStop(0.6, 'rgba(3, 9, 22, 0.18)');
        rg.addColorStop(1, 'rgba(3, 9, 22, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, 1920, 1080);

        const badgeLabel = 'VIBE 知识大赏  ·  开源 DEM 与水文沙盘推演';
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        const bw = ctx.measureText(badgeLabel).width + 36;
        ctx.fillStyle = PF_COLORS.oceanCyan;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, 960, 324);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(960 - bw * 0.5 - 210, 324);
        ctx.lineTo(960 - bw * 0.5 - 16, 324);
        ctx.moveTo(960 + bw * 0.5 + 16, 324);
        ctx.lineTo(960 + bw * 0.5 + 210, 324);
        ctx.stroke();

        const revealP = clamp01((sec - titleStart - 0.12) / 1.4);
        drawBrushRevealTitle(ctx, '假如太平洋海平面上升50米', 960, 434, revealP, {
          font: '900 88px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
          fillStyle: '#FFFFFF',
          glowTipColor: '#BAE6FD',
        });

        const subP = smoothstep(titleStart + 0.9, titleStart + 1.9, sec);
        if (subP > 0.01) {
          ctx.save();
          ctx.globalAlpha *= subP;
          ctx.font = '600 31px "Noto Serif SC", serif';
          ctx.fillStyle = PF_COLORS.oceanCyan;
          ctx.textAlign = 'center';
          ctx.fillText(
            '真实高程模型下的岛国沉没、东亚腹地失守与全球供应链剧震',
            960,
            540
          );

          ctx.font = 'italic 25px "Georgia", serif';
          ctx.fillStyle = PF_COLORS.iceWhite;
          ctx.fillText(
            'What If Pacific Sea Levels Rose 50 Meters?',
            960,
            596
          );
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 1C: 22.492s -> end (Antarctica Calving Photo + Greenland 7.4m & Antarctica 58m Ice Budget)
    if (sec >= titleEnd - 0.15) {
      const a3 = smoothstep(titleEnd - 0.1, titleEnd + 0.42, sec);
      const localDt = Math.max(0, sec - PF_CUE_TIMES.c05_ice1.startSec);

      ctx.save();
      ctx.globalAlpha *= a3;

      drawArchiveFrame(ctx, {
        img: imgs.antarcticaIce,
        cx: 505,
        cy: 448,
        maxW: 720,
        maxH: 500,
        caption: '南极冰架融蚀与冰山崩解实拍（NASA Public Domain）',
        elapsedSec: localDt + 0.35,
        sec,
        spotlightPhase: 0.35 + clamp01(localDt / 12) * 0.4,
        borderAccent: 'rgba(186, 230, 253, 0.72)',
        loupe:
          localDt > 1.0
            ? {
                xNorm: 0.56,
                yNorm: 0.62,
                r: 68,
                label: '南极冰盖融水潜能',
                mag: 1.7,
              }
            : undefined,
      });

      // Right Side: Polar Ice Sea Level Contribution Bars (7.4m + 58m = ~65.4m max!)
      drawGlowingPill(
        ctx,
        1380,
        175,
        'USGS / NSIDC 极地冰盖融水海平面等效潜能 (m)',
        PF_COLORS.iceWhite,
        'rgba(5, 12, 24, 0.92)',
        PF_COLORS.oceanCyan,
        23,
        localDt + 0.25
      );

      const iceBars = [
        {
          label: '格陵兰冰盖',
          sub: '全融海平面升幅',
          meters: 7.4,
          dt: sec - PF_CUE_TIMES.c06_ice2.startSec,
          col: PF_COLORS.oceanCyan,
        },
        {
          label: '南极大陆冰盖',
          sub: '占地球九成以上淡水冰',
          meters: 58.0,
          dt: sec - (PF_CUE_TIMES.c06_ice2.startSec + 1.05),
          col: PF_COLORS.iceWhite,
        },
        {
          label: '全球陆冰总极限',
          sub: '大洋连通 · 太平洋首当其冲',
          meters: 65.4,
          dt: sec - PF_CUE_TIMES.c07_ice3.startSec,
          col: PF_COLORS.alertCoral,
        },
      ];

      iceBars.forEach((b, idx) => {
        if (b.dt <= 0) return;
        const sp = springCurve(b.dt, 140, 22);
        const y = 305 + idx * 138;
        const barMaxW = 540;
        const w = (b.meters / 70.0) * barMaxW * clamp01(sp);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = '800 25px "Noto Sans SC", sans-serif';
        ctx.fillStyle = b.col;
        ctx.fillText(b.label, 1020, y - 34);

        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = PF_COLORS.textSub;
        ctx.fillText(b.sub, 1245, y - 34);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(1020, y - 4, barMaxW, 44, 10);
        ctx.fill();

        ctx.fillStyle = b.col;
        ctx.shadowColor = b.col;
        ctx.shadowBlur = idx === 2 ? 16 : 10;
        ctx.beginPath();
        ctx.roundRect(1020, y - 4, Math.max(18, w), 44, 10);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = '900 28px "JetBrains Mono", monospace';
        ctx.fillStyle = b.col;
        ctx.fillText(`+${(b.meters * clamp01(sp)).toFixed(1)}m`, 1020 + Math.max(18, w) + 18, y + 18);

        if (idx === 1 && b.dt < 0.72) {
          drawChromaticImpact(ctx, 1420, y + 18, b.dt, 95);
        }
      });

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.oceanCyan, sec);
}

/**
 * ACT 2: Pacific Atolls Erased -> Real Eastern China Terrarium DEM +0m -> +50m Surge
 */
export function drawAct2AtollsAndChinaDem(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: PFImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  const chinaCut = PF_CUE_TIMES.c11_cn1.startSec;
  const inAtollPhase = sec < chinaCut + 0.2;
  const inChinaPhase = sec >= chinaCut - 0.15;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 2A: Central Pacific Vector Globe + NASA Funafuti Tuvalu Atoll
    if (inAtollPhase) {
      const fadeOut =
        sec < chinaCut - 0.08
          ? 1
          : 1 - smoothstep(chinaCut - 0.08, chinaCut + 0.15, sec);
      if (fadeOut > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fadeOut;

        const dt = Math.max(0, sec - actStartSec);
        const rotLon = lerp(179, 171, clamp01(dt / 14));
        drawPacificVectorGlobe(ctx, {
          cx: 500,
          cy: 445,
          radius: 265,
          centerLon: rotLon,
          centerLat: -2,
          sec,
          countryHighlights: {
            '036': '#1B3B52',
            '554': '#1B3B52',
            '598': '#1B3B52',
          },
          pins: [
            {
              name: '马绍尔群岛 (均高 ~2m)',
              lon: 171.2,
              lat: 7.1,
              color: PF_COLORS.amberGold,
              dx: -18,
              dy: -48,
              align: 'center',
              pulse: true,
            },
            {
              name: '基里巴斯 (多数 <3m)',
              lon: 173.0,
              lat: 1.3,
              color: PF_COLORS.oceanCyan,
              dx: 42,
              dy: 6,
              align: 'left',
              pulse: true,
            },
            {
              name: '图瓦卢 (最高 4.6m)',
              lon: 179.2,
              lat: -8.5,
              color: PF_COLORS.alertCoral,
              dx: 0,
              dy: 50,
              align: 'center',
              pulse: true,
            },
          ],
          rimColor: PF_COLORS.alertCoral,
        });

        drawArchiveFrame(ctx, {
          img: imgs.tuvaluAtoll,
          cx: 1350,
          cy: 445,
          maxW: 660,
          maxH: 505,
          caption: '图瓦卢 Funafuti 环礁实拍（NASA Public Domain）· 最高仅 4.6m',
          elapsedSec: dt + 0.35,
          sec,
          spotlightPhase: 0.35 + clamp01(dt / 12) * 0.4,
          borderAccent: 'rgba(251, 113, 133, 0.72)',
        });

        // Rising cyan wash across Funafuti photo frame during c09-c10
        const floodFrac = smoothstep(PF_CUE_TIMES.c09_isl2.startSec, PF_CUE_TIMES.c10_isl3.endSec, sec);
        if (floodFrac > 0.02) {
          ctx.save();
          ctx.fillStyle = `rgba(14, 165, 233, ${(floodFrac * 0.44).toFixed(2)})`;
          ctx.beginPath();
          ctx.roundRect(1140, 200, 420, 490, 14);
          ctx.fill();
          ctx.restore();
        }

        if (sec >= PF_CUE_TIMES.c10_isl3.startSec) {
          drawVerticalStrikeStamp(
            ctx,
            1555,
            245,
            '环礁',
            '沉没',
            sec,
            PF_CUE_TIMES.c10_isl3.startSec,
            -0.11,
            114,
            PF_COLORS.dangerRed
          );
        }

        ctx.restore();
      }
    }

    // 2B: Real Eastern China Terrarium DEM Progressive Inundation (0m -> 50m) + Shanghai ISS Night
    if (inChinaPhase) {
      const fadeIn = smoothstep(chinaCut - 0.1, chinaCut + 0.25, sec);
      const dtCn = Math.max(0, sec - chinaCut);

      // Piecewise water rise tightly synced to Shanghai (4m) -> Jiangsu (24m) -> North China (42m) -> GBA (50m)
      let riseM = 0;
      if (sec < PF_CUE_TIMES.c12_cn2.startSec) {
        riseM = lerp(0, 4.0, clamp01((sec - chinaCut) / Math.max(0.5, PF_CUE_TIMES.c12_cn2.startSec - chinaCut)));
      } else if (sec < PF_CUE_TIMES.c13_cn3.startSec) {
        riseM = lerp(4.0, 24.0, clamp01((sec - PF_CUE_TIMES.c12_cn2.startSec) / 3.8));
      } else if (sec < PF_CUE_TIMES.c14_cn4.startSec) {
        riseM = lerp(24.0, 44.0, clamp01((sec - PF_CUE_TIMES.c13_cn3.startSec) / 4.2));
      } else {
        riseM = lerp(44.0, 50.0, clamp01((sec - PF_CUE_TIMES.c14_cn4.startSec) / 4.0));
      }

      ctx.save();
      ctx.globalAlpha *= fadeIn;

      const chinaPct = PF_DEM_REGIONS.china.flood50Pct;
      drawProgressiveDemFloodPlate(ctx, {
        regionKey: 'china',
        baseImg: imgs.demChinaBase,
        f10Img: imgs.demChinaF10,
        f30Img: imgs.demChinaF30,
        f50Img: imgs.demChinaF50,
        cx: 560,
        cy: 446,
        maxW: 820,
        maxH: 575,
        riseMeters: riseM,
        caption: `实测 AWS Terrarium DEM · 中国东部 (${chinaPct}% 陆域沉入 +50m 水线)`,
        elapsedSec: dtCn + 0.35,
        sec,
        markers: [
          {
            lon: 117.3,
            lat: 38.75,
            label: '华北狂退 400km',
            col: PF_COLORS.alertCoral,
            dx: 24,
            dy: -8,
            align: 'left',
            revealAtRise: 28,
          },
          {
            lon: 117.1,
            lat: 36.25,
            label: '泰山变海中孤岛',
            col: PF_COLORS.amberGold,
            dx: 24,
            dy: -4,
            align: 'left',
            revealAtRise: 36,
          },
          {
            lon: 119.5,
            lat: 33.4,
            label: '江苏均高 24m 沉海',
            col: PF_COLORS.oceanCyan,
            dx: -20,
            dy: -24,
            align: 'right',
            revealAtRise: 16,
          },
          {
            lon: 121.47,
            lat: 31.23,
            label: '上海均高 4m',
            col: PF_COLORS.dangerRed,
            dx: 22,
            dy: 8,
            align: 'left',
            revealAtRise: 3,
          },
          {
            lon: 113.3,
            lat: 23.1,
            label: '广佛与珠三角内湾',
            col: PF_COLORS.biolumTeal,
            dx: 20,
            dy: -24,
            align: 'left',
            revealAtRise: 43,
          },
        ],
      });

      // Right Side: Shanghai ISS Nighttime + Dynamic Depth Summary Badges (zero overlap!)
      drawArchiveFrame(ctx, {
        img: imgs.shanghaiIss,
        cx: 1415,
        cy: 342,
        maxW: 640,
        maxH: 350,
        caption: '国际空间站夜拍上海与长江口（NASA Public Domain）',
        elapsedSec: Math.max(0.25, sec - PF_CUE_TIMES.c12_cn2.startSec + 1.2),
        sec,
        spotlightPhase: 0.35 + clamp01(dtCn / 16) * 0.4,
        borderAccent: 'rgba(56, 189, 248, 0.68)',
      });

      drawKineticMetricHero(
        ctx,
        1415,
        645,
        `+${riseM.toFixed(1)}m`,
        riseM >= 45 ? '华北长三角珠三角三大核心重创' : '真实沿海等高线正在推进',
        `图框陆域淹没率实测：${chinaPct}%（含江苏、京津、广佛核心平原）`,
        riseM >= 25 ? PF_COLORS.alertCoral : PF_COLORS.oceanCyan,
        dtCn + 0.35,
        sec
      );

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.oceanCyan, sec);
}

/**
 * ACT 3: Japan Archipelago SplitCompareSlider + Southeast Asia Mekong/Bangkok/Jakarta DEM
 */
export function drawAct3JapanAndSoutheastAsia(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: PFImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  const seaCut = PF_CUE_TIMES.c20_sea1.startSec;
  const inJapanPhase = sec < seaCut + 0.2;
  const inSeaPhase = sec >= seaCut - 0.15;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 3A: Japan Real DEM SplitCompareSlider (0m vs +50m) + Tokyo Bay ISS Night Photo
    if (inJapanPhase) {
      const fadeOut =
        sec < seaCut - 0.08
          ? 1
          : 1 - smoothstep(seaCut - 0.08, seaCut + 0.15, sec);
      if (fadeOut > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fadeOut;

        const dtJp = Math.max(0, sec - actStartSec);
        const sweepP = smoothstep(PF_CUE_TIMES.c16_jp1.startSec + 1.2, PF_CUE_TIMES.c19_jp4.midSec, sec);
        const dividerFrac = lerp(0.84, 0.18, easeInOutCubic(sweepP));

        const w = 740;
        const h = 550;
        const cx = 535;
        const cy = 445;
        const x0 = cx - w * 0.5;
        const y0 = cy - h * 0.5;

        const drawJpLayer = (img: HTMLImageElement | undefined, overlayCol: string) => {
          if (img && img.complete && img.naturalWidth > 0) {
            const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            const dw = img.naturalWidth * sc;
            const dh = img.naturalHeight * sc;
            ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
          }
          ctx.fillStyle = overlayCol;
          ctx.fillRect(x0, y0, w, h);
        };

        drawSplitCompareSlider(ctx, {
          cx,
          cy,
          w,
          h,
          dividerFrac,
          labelBefore: '现实 0m · 日本列岛海岸',
          labelAfter: '推演 +50m · 关东大阪名古屋沉没',
          borderAccent: 'rgba(56, 189, 248, 0.72)',
          drawBefore: () => drawJpLayer(imgs.demJapanBase, 'rgba(3, 9, 22, 0.08)'),
          drawAfter: () => drawJpLayer(imgs.demJapan50m, 'rgba(14, 165, 233, 0.08)'),
        });

        drawGlowingPill(
          ctx,
          535,
          758,
          `日本实测 DEM · ${PF_DEM_REGIONS.japan.flood50Pct}% 低地承载绝大部分人口与工业`,
          PF_COLORS.oceanCyan,
          'rgba(4, 10, 22, 0.94)',
          PF_COLORS.oceanCyan,
          22,
          dtJp + 0.3
        );

        drawArchiveFrame(ctx, {
          img: imgs.tokyoIss,
          cx: 1410,
          cy: 390,
          maxW: 660,
          maxH: 430,
          caption: '国际空间站夜拍东京湾（NASA Public Domain）· 关东核心平原',
          elapsedSec: dtJp + 0.35,
          sec,
          spotlightPhase: 0.35 + clamp01(dtJp / 16) * 0.4,
          borderAccent: 'rgba(251, 113, 133, 0.72)',
          loupe: {
            xNorm: 0.52,
            yNorm: 0.62,
            r: 70,
            label: '东京湾沿岸高密带',
            mag: 1.75,
          },
        });

        if (sec >= PF_CUE_TIMES.c18_jp3.startSec) {
          drawGlowingPill(
            ctx,
            1410,
            695,
            '三大都市圈全处高危沉没带 · 工业命脉腰斩',
            PF_COLORS.alertCoral,
            'rgba(4, 10, 22, 0.94)',
            PF_COLORS.alertCoral,
            23,
            sec - PF_CUE_TIMES.c18_jp3.startSec
          );
        }

        ctx.restore();
      }
    }

    // 3B: Southeast Asia Mekong/Bangkok/Jakarta Real DEM + NASA Mekong Flooding
    if (inSeaPhase) {
      const fadeIn = smoothstep(seaCut - 0.1, seaCut + 0.25, sec);
      const dtSea = Math.max(0, sec - seaCut);
      let riseM = 0;
      if (sec < PF_CUE_TIMES.c21_sea2.startSec) {
        riseM = lerp(0, 5.0, clamp01(dtSea / 4.2));
      } else if (sec < PF_CUE_TIMES.c23_sea4.startSec) {
        riseM = lerp(5.0, 26.0, clamp01((sec - PF_CUE_TIMES.c21_sea2.startSec) / 7.5));
      } else {
        riseM = lerp(26.0, 50.0, clamp01((sec - PF_CUE_TIMES.c23_sea4.startSec) / 7.2));
      }

      ctx.save();
      ctx.globalAlpha *= fadeIn;

      const seaPct = PF_DEM_REGIONS.sea.flood50Pct;
      drawProgressiveDemFloodPlate(ctx, {
        regionKey: 'sea',
        baseImg: imgs.demSeaBase,
        f10Img: imgs.demSeaF10,
        f30Img: imgs.demSeaF30,
        f50Img: imgs.demSeaF50,
        cx: 545,
        cy: 446,
        maxW: 800,
        maxH: 575,
        riseMeters: riseM,
        caption: `实测 Terrarium DEM · 东南亚低洼三角洲 (${seaPct}% 陆域淹没)`,
        elapsedSec: dtSea + 0.35,
        sec,
        markers: [
          {
            lon: 100.5,
            lat: 13.75,
            label: '曼谷 (~1.5m) 沉底',
            col: PF_COLORS.amberGold,
            dx: 22,
            dy: -34,
            align: 'left',
            revealAtRise: 3,
          },
          {
            lon: 105.7,
            lat: 9.8,
            label: '湄公河均高 0.8m · 2000 万人',
            col: PF_COLORS.alertCoral,
            dx: 26,
            dy: 6,
            align: 'left',
            revealAtRise: 1,
          },
          {
            lon: 106.82,
            lat: -6.2,
            label: '雅加达 (40%已低于海平)',
            col: PF_COLORS.dangerRed,
            dx: 24,
            dy: -30,
            align: 'left',
            revealAtRise: 12,
          },
        ],
      });

      drawArchiveFrame(ctx, {
        img: imgs.mekongNasa,
        cx: 1415,
        cy: 390,
        maxW: 540,
        maxH: 430,
        caption: 'NASA MODIS 实拍湄公河三角洲洪泛实景（Public Domain）',
        elapsedSec: Math.max(0.25, sec - PF_CUE_TIMES.c21_sea2.startSec + 1.0),
        sec,
        spotlightPhase: 0.38 + clamp01(dtSea / 18) * 0.4,
        borderAccent: 'rgba(244, 63, 94, 0.72)',
      });

      const dtHero = sec - PF_CUE_TIMES.c22_sea3.startSec;
      if (dtHero > 0) {
        drawGlowingPill(
          ctx,
          1415,
          695,
          '均高 0.8 米 · 不到百厘米缓冲守着亚洲主粮仓',
          PF_COLORS.alertCoral,
          'rgba(4, 10, 22, 0.94)',
          PF_COLORS.alertCoral,
          23,
          dtHero
        );
      }

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.alertCoral, sec);
}
