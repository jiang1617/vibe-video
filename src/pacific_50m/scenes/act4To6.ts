import {
  applyPoseCamera,
  clamp01,
  drawChromaticImpact,
  drawTransitionOverlays,
  lerp,
  SceneCameraPose,
  smoothstep,
  SPRING_UI,
  springCurve,
} from '../motionEngine';
import {
  drawArchiveFrame,
  drawGlowingPill,
  drawKineticMetricHero,
  drawProgressiveDemFloodPlate,
  drawSpringCalloutPin,
  PFImageMap,
} from '../canvasHelpers';
import { PF_COLORS, PF_CUE_TIMES, PF_DEM_REGIONS } from '../constants';
import { drawPacificVectorGlobe, projectOnGlobe } from '../geoGlobe';

/**
 * ACT 4: California Inland Sea Real DEM + Chile/Peru Andes Shield vs Australia 85% Coast
 */
export function drawAct4EastAndSouthRim(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: PFImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  const rimCut = PF_CUE_TIMES.c29_sa1.startSec;
  const inCaliPhase = sec < rimCut + 0.2;
  const inSouthPhase = sec >= rimCut - 0.15;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 4A: California Central Valley Inland Sea DEM + SF Bay ISS
    if (inCaliPhase) {
      const fadeOut =
        sec < rimCut - 0.08 ? 1 : 1 - smoothstep(rimCut - 0.08, rimCut + 0.15, sec);
      if (fadeOut > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fadeOut;

        const dtCa = Math.max(0, sec - actStartSec);
        const riseM = lerp(
          0,
          50.0,
          clamp01((sec - actStartSec) / Math.max(1, PF_CUE_TIMES.c28_ca4.endSec - actStartSec))
        );

        drawProgressiveDemFloodPlate(ctx, {
          regionKey: 'cali',
          baseImg: imgs.demCaliBase,
          f10Img: imgs.demCaliF10,
          f30Img: imgs.demCaliF30,
          f50Img: imgs.demCaliF50,
          cx: 545,
          cy: 446,
          maxW: 790,
          maxH: 570,
          riseMeters: riseM,
          caption: `实测 Terrarium DEM · 金门突破后加州中央谷地灌出内海 (+50m)`,
          elapsedSec: dtCa + 0.35,
          sec,
          markers: [
            {
              lon: -122.45,
              lat: 37.81,
              label: '金门海峡突破口',
              col: PF_COLORS.oceanCyan,
              dx: -18,
              dy: -16,
              align: 'right',
              revealAtRise: 4,
            },
            {
              lon: -121.49,
              lat: 38.58,
              label: '萨克拉门托 (~9m)',
              col: PF_COLORS.alertCoral,
              dx: 28,
              dy: -34,
              align: 'left',
              revealAtRise: 9,
            },
            {
              lon: -120.8,
              lat: 36.8,
              label: '加州中央谷地内海',
              col: PF_COLORS.amberGold,
              dx: 28,
              dy: 14,
              align: 'left',
              revealAtRise: 22,
            },
            {
              lon: -118.24,
              lat: 34.05,
              label: '洛杉矶沿岸低地',
              col: PF_COLORS.alertCoral,
              dx: -20,
              dy: -24,
              align: 'right',
              revealAtRise: 34,
            },
          ],
        });

        drawArchiveFrame(ctx, {
          img: imgs.sfBayIss,
          cx: 1410,
          cy: 390,
          maxW: 660,
          maxH: 430,
          caption: 'NASA 空间站实拍旧金山湾与海岸山脉裂谷入口',
          elapsedSec: dtCa + 0.35,
          sec,
          spotlightPhase: 0.38 + clamp01(dtCa / 18) * 0.4,
          borderAccent: 'rgba(252, 211, 77, 0.72)',
          loupe: {
            xNorm: 0.38,
            yNorm: 0.56,
            r: 68,
            label: '金门潮水唯一缺口',
            mag: 1.75,
          },
        });

        drawGlowingPill(
          ctx,
          1410,
          695,
          `西岸地形奇观：狭长海岸山脉后方藏着低洼谷地`,
          PF_COLORS.amberGold,
          'rgba(4, 10, 22, 0.94)',
          PF_COLORS.amberGold,
          23,
          dtCa + 0.2
        );

        ctx.restore();
      }
    }

    // 4B: 3D Globe Rotates from Andes Wall (Chile/Peru) -> Australia 85% Coastal Rim
    if (inSouthPhase) {
      const fadeIn = smoothstep(rimCut - 0.1, rimCut + 0.25, sec);
      const dtS = Math.max(0, sec - rimCut);
      const isAusFocus = sec >= PF_CUE_TIMES.c31_au1.startSec - 0.35;
      const panFrac = smoothstep(
        PF_CUE_TIMES.c30_sa2.endSec - 0.3,
        PF_CUE_TIMES.c31_au1.midSec,
        sec
      );

      // Rotate smoothly West across South Pacific from Chile (-76°) -> Australia (+136°)
      const centerLon =
        panFrac < 0.5
          ? lerp(-76, -155, panFrac * 2)
          : lerp(205, 136, (panFrac - 0.5) * 2);

      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawPacificVectorGlobe(ctx, {
        cx: 560,
        cy: 445,
        radius: 270,
        centerLon,
        centerLat: -22,
        sec,
        countryHighlights: {
          '152': '#14B8A6', // Chile (Andes Shield)
          '604': '#14B8A6', // Peru (Andes Shield)
          '036': '#E11D48', // Australia (85% Coastal Belt)
          '554': '#FB7185', // New Zealand
        },
        pins: [
          {
            name: '智利 · 秘鲁：安第斯山墙护盾',
            lon: -70.6,
            lat: -23.0,
            color: PF_COLORS.biolumTeal,
            dx: 0,
            dy: -42,
            align: 'center',
            pulse: !isAusFocus,
          },
          {
            name: '澳大利亚：85% 人口紧贴海岸线',
            lon: 148.0,
            lat: -32.0,
            color: PF_COLORS.alertCoral,
            dx: 0,
            dy: -46,
            align: 'center',
            pulse: isAusFocus,
          },
          {
            name: '新西兰南北岛海港重创',
            lon: 174.0,
            lat: -41.0,
            color: PF_COLORS.amberGold,
            dx: 0,
            dy: 40,
            align: 'center',
          },
        ],
        rimColor: isAusFocus ? PF_COLORS.alertCoral : PF_COLORS.biolumTeal,
      });

      // Right Side: Andes Shield vs 85% Coastal Vulnerability Contrast
      drawSpringCalloutPin(
        ctx,
        825,
        365,
        1030,
        295,
        '东岸：陡峭安第斯陆坡守住大陆',
        '外港被淹但内陆高原首都几乎毫发无伤',
        PF_COLORS.biolumTeal,
        dtS + 0.3,
        'left'
      );

      const dtAus = sec - PF_CUE_TIMES.c31_au1.startSec;
      if (dtAus > 0) {
        drawKineticMetricHero(
          ctx,
          1390,
          560,
          '85%',
          '澳大利亚沿海城市带紧贴海平线',
          '悉尼 · 墨尔本 · 布里斯班低地全线承压',
          PF_COLORS.alertCoral,
          dtAus,
          sec
        );
      }

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.biolumTeal, sec);
}

/**
 * ACT 5: Whole Pacific Basin Supply Chain, Ports, Chips & Submarine Cables Severed
 */
export function drawAct5SupplyChainShock(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const dt = Math.max(0, sec - actStartSec);
    const gx = 610;
    const gy = 445;
    const gr = 275;
    const cLon = lerp(172, 166, clamp01(dt / 21));
    const cLat = 12;

    const arcP1 = clamp01((sec - PF_CUE_TIMES.c32_net1.startSec) / 2.2);
    const arcP2 = clamp01((sec - PF_CUE_TIMES.c33_net2.startSec) / 2.0);
    const arcP3 = clamp01((sec - PF_CUE_TIMES.c34_net3.startSec) / 2.0);

    drawPacificVectorGlobe(ctx, {
      cx: gx,
      cy: gy,
      radius: gr,
      centerLon: cLon,
      centerLat: cLat,
      sec,
      countryHighlights: {
        '156': '#BE123C',
        '392': '#BE123C',
        '704': '#E11D48',
        '764': '#E11D48',
        '360': '#E11D48',
        '608': '#F43F5E',
        '840': '#0369A1',
        '036': '#B91C1C',
        '554': '#E11D48',
      },
      arcs: [
        { from: [121.5, 31.2], to: [-118.2, 33.8], color: PF_COLORS.amberGold, progress: arcP1 },
        { from: [139.8, 35.6], to: [-122.4, 37.8], color: PF_COLORS.oceanCyan, progress: arcP2 },
        { from: [103.8, 1.3], to: [121.5, 31.2], color: PF_COLORS.biolumTeal, progress: arcP2 },
        { from: [151.2, -33.8], to: [139.8, 35.6], color: PF_COLORS.alertCoral, progress: arcP3 },
        { from: [103.8, 1.3], to: [-118.2, 33.8], color: PF_COLORS.oceanCyan, progress: arcP3 },
      ],
      pins: [
        { name: '上海港', lon: 121.5, lat: 31.2, color: PF_COLORS.alertCoral, dx: -18, dy: -32, align: 'right', pulse: true },
        { name: '东京湾', lon: 139.8, lat: 35.6, color: PF_COLORS.amberGold, dx: 24, dy: -24, align: 'left', pulse: true },
        { name: '新加坡', lon: 103.8, lat: 1.3, color: PF_COLORS.biolumTeal, dx: 18, dy: 28, align: 'left', pulse: true },
        { name: '洛杉矶港', lon: -118.2, lat: 33.8, color: PF_COLORS.oceanCyan, dx: -12, dy: -26, align: 'right', pulse: true },
      ],
      rimColor: PF_COLORS.alertCoral,
    });

    // Sequential Chromatic Shock Rings Firing at Projected Harbor Hubs
    const hubChokes: { lon: number; lat: number; triggerSec: number }[] = [
      { lon: 121.5, lat: 31.2, triggerSec: PF_CUE_TIMES.c33_net2.startSec },
      { lon: 139.8, lat: 35.6, triggerSec: PF_CUE_TIMES.c33_net2.startSec + 0.7 },
      { lon: 103.8, lat: 1.3, triggerSec: PF_CUE_TIMES.c33_net2.startSec + 1.4 },
      { lon: -118.2, lat: 33.8, triggerSec: PF_CUE_TIMES.c35_net4.startSec },
    ];
    for (const h of hubChokes) {
      const hDt = sec - h.triggerSec;
      if (hDt > 0 && hDt < 0.72) {
        const pt = projectOnGlobe(h.lon, h.lat, gx, gy, gr, cLon, cLat);
        if (pt) drawChromaticImpact(ctx, pt[0], pt[1], hDt, 82);
      }
    }

    // Right Open Space: Three Sequential Chokepoint Readout Pillars
    const items = [
      {
        dt: sec - PF_CUE_TIMES.c33_net2.startSec,
        y: 255,
        title: '核心深水集装箱枢纽失守',
        sub: '上海 · 东京 · 新加坡 · 洛杉矶全部浸水',
        col: PF_COLORS.amberGold,
      },
      {
        dt: sec - PF_CUE_TIMES.c34_net3.startSec,
        y: 440,
        title: '半导体晶圆与跨洋海底光缆',
        sub: '高精制造集群与通信登陆站同步受阻',
        col: PF_COLORS.oceanCyan,
      },
      {
        dt: sec - PF_CUE_TIMES.c35_net4.startSec,
        y: 625,
        title: '失守七成海岸门户 · 上亿大迁移',
        sub: '能源、粮食与资本航运供应链全球剧震',
        col: PF_COLORS.dangerRed,
      },
    ];

    items.forEach((it) => {
      if (it.dt <= 0) return;
      const sp = springCurve(it.dt, SPRING_UI.k, SPRING_UI.d);
      const a = clamp01(it.dt / 0.22);
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(1410 + (1 - sp) * 28, it.y);
      ctx.fillStyle = 'rgba(4, 10, 22, 0.90)';
      ctx.strokeStyle = it.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-295, -52, 590, 104, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = it.col;
      ctx.fillText(it.title, 0, -16);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = PF_COLORS.textSub;
      ctx.fillText(it.sub, 0, 20);
      ctx.restore();
    });
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.alertCoral, sec);
}

/**
 * ACT 6: Pullback-Cool Finale ("Realistic +0.5~1m + Storm Surges Have Already Begun")
 */
export function drawAct6RealityCountdown(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  actStartSec: number
): void {
  if (sec < actStartSec - 0.35) return;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const dt = Math.max(0, sec - actStartSec);

    drawPacificVectorGlobe(ctx, {
      cx: 960,
      cy: 345,
      radius: 192,
      centerLon: lerp(164, 152, clamp01(dt / 25)),
      centerLat: 8,
      sec,
      countryHighlights: {
        '156': '#0D9488',
        '392': '#0D9488',
        '360': '#F59E0B',
        '704': '#0EA5E9',
        '764': '#0EA5E9',
        '840': '#0284C7',
        '036': '#0284C7',
      },
      rimColor: PF_COLORS.biolumTeal,
    });

    const cards = [
      {
        dt: sec - PF_CUE_TIMES.c37_real2.startSec,
        x: 520,
        title: '+0.5~1m 叠加风暴潮',
        sub: '全融需千年，但百厘米已足够破防',
        col: PF_COLORS.amberGold,
      },
      {
        dt: sec - PF_CUE_TIMES.c38_real3.startSec,
        x: 960,
        title: '迁都与数字立国',
        sub: '印尼迁都努山塔拉 · 图瓦卢云端建国',
        col: PF_COLORS.oceanCyan,
      },
      {
        dt: sec - (PF_CUE_TIMES.c38_real3.startSec + 1.3),
        x: 1400,
        title: '保卫海岸线倒计时',
        sub: '减排控温与海堤韧性就是自救之战',
        col: PF_COLORS.biolumTeal,
      },
    ];

    cards.forEach((c) => {
      if (c.dt <= 0) return;
      const sp = springCurve(c.dt, SPRING_UI.k, SPRING_UI.d);
      const a = clamp01(c.dt / 0.25);
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(c.x, 625 + (1 - sp) * 20);
      ctx.scale(lerp(0.92, 1.0, sp), lerp(0.92, 1.0, sp));

      ctx.fillStyle = 'rgba(4, 10, 22, 0.90)';
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-195, -46, 390, 92, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 25px "Noto Sans SC", sans-serif';
      ctx.fillStyle = c.col;
      ctx.fillText(c.title, 0, -14);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = PF_COLORS.textSub;
      ctx.fillText(c.sub, 0, 20);
      ctx.restore();
    });

    // Scholarly References & Open-Source Attribution Block
    const endDt = sec - PF_CUE_TIMES.c39_outro.startSec;
    if (endDt > 0) {
      const refAlpha = smoothstep(
        PF_CUE_TIMES.c39_outro.startSec + 0.5,
        PF_CUE_TIMES.c39_outro.startSec + 1.5,
        sec
      );
      const refY =
        sec <= PF_CUE_TIMES.c39_outro.endSec
          ? 736
          : lerp(
              736,
              796,
              smoothstep(PF_CUE_TIMES.c39_outro.endSec, PF_CUE_TIMES.c39_outro.endSec + 0.8, sec)
            );

      ctx.save();
      ctx.globalAlpha *= refAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = PF_COLORS.iceWhite;
      ctx.fillText(
        '科学参考：IPCC AR6 · NASA / USGS / NSIDC 极地冰量报告 · Minderhoud 等湄公河与沿岸高程研究',
        960,
        refY
      );
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = PF_COLORS.textMuted;
      ctx.fillText(
        '开源数据与制图：d3-geo + Natural Earth · @remotion/noise · AWS/Mapzen Terrarium DEM · NASA Public Domain（情景推演示意）',
        960,
        refY + 36
      );
      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, PF_COLORS.biolumTeal, sec);
}
