import {
  anticipationCurve,
  applyCamera,
  clamp01,
  dampedWave,
  drawArchivalMapPlate,
  drawBrushRevealText,
  drawCalloutPin,
  drawFloatingPill,
  drawKineticBigNumber,
  drawMorphingContinentsGlobe,
  drawShockwaveRing,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  mulberry32,
  SCImageMap,
  smoothstep,
} from '../canvasHelpers';
import {
  SC_COLORS,
  SC_CUE_TIMES,
  SC_HEIGHT,
  SC_TITLE_CARD_WINDOW,
  SC_WIDTH,
} from '../constants';

const RAIN_DROPS = (() => {
  const rng = mulberry32(9901);
  return Array.from({ length: 85 }, () => ({
    x: rng(),
    y: rng(),
    speed: 0.7 + rng() * 0.8,
    len: 12 + rng() * 14,
  }));
})();

const DUST_PARTICLES = (() => {
  const rng = mulberry32(8802);
  return Array.from({ length: 70 }, () => ({
    x: rng(),
    y: rng(),
    speed: 0.55 + rng() * 0.9,
    r: 1.8 + rng() * 3.0,
    phase: rng() * Math.PI * 2,
  }));
})();

export function drawAct1CollisionAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: SCImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tHook3 = SC_CUE_TIMES.c03_hook3;
  const tcStart = SC_TITLE_CARD_WINDOW.startSec;
  const tcEnd = SC_TITLE_CARD_WINDOW.endSec;
  const tPangaea1 = SC_CUE_TIMES.c04_pangaea1;
  const tPangaea2 = SC_CUE_TIMES.c05_pangaea2;
  const tPangaea3 = SC_CUE_TIMES.c06_pangaea3;

  // Impact hits right when narrator delivers "地球会变成炼狱"
  const impactSec = tHook3.startSec + 1.45;
  const dtImpact = sec - impactSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: CONTINENTS SLAM INTO ONE (0 .. tcStart) =====================
  if (sec < tcStart + 0.35) {
    const fadeOut = 1 - smoothstep(tcStart - 0.35, tcStart + 0.3, sec);
    ctx.save();
    ctx.globalAlpha *= fadeOut;

    const rawMerge = clamp01((sec - 0.8) / Math.max(2.0, impactSec - 0.8));
    const mergeProg =
      sec < 2.2
        ? Math.max(0, anticipationCurve(rawMerge * 1.4, 0.08))
        : smoothstep(0.8, impactSec, sec);

    const camZoom =
      sec < impactSec
        ? lerp(0.95, 1.07, easeInOutCubic(sec / impactSec))
        : lerp(1.07, 1.14, clamp01(dtImpact / 3.0));
    const shakeAmp = dtImpact > 0 ? dampedWave(dtImpact, 22, 4.2) * 16 : 0;

    applyCamera(
      ctx,
      {
        zoom: camZoom,
        panX: sec < 3.5 ? 0 : lerp(0, -140, smoothstep(3.0, 6.2, sec)),
        panY: 0,
        shakeX: shakeAmp,
        shakeY: shakeAmp * 0.55,
      },
      () => {
        const gx = 960;
        const gy = 485;
        const gr = 278;

        drawMorphingContinentsGlobe(ctx, {
          cx: gx,
          cy: gy,
          radius: gr,
          mergeProg: dtImpact >= 0 ? 1.0 : mergeProg,
          sec,
          showForceVectors: sec >= 1.4 && sec < impactSec,
          sutureGlow: smoothstep(impactSec - 0.3, impactSec + 0.7, sec),
          infernoHeat: smoothstep(impactSec + 0.1, impactSec + 2.1, sec) * 0.85,
          habitableShrink: 0,
        });

        drawShockwaveRing(ctx, gx, gy, dtImpact, gr * 1.65, SC_COLORS.infernoRed, 1.15);
        drawShockwaveRing(ctx, gx, gy, dtImpact - 0.16, gr * 1.38, SC_COLORS.sunGold, 1.05);

        // Phase bullets synchronized to c02_hook2 & c03_hook3
        if (sec >= SC_CUE_TIMES.c02_hook2.startSec && sec < tcStart) {
          const pPin1 = clamp01((sec - SC_CUE_TIMES.c02_hook2.startSec) / 0.7);
          drawCalloutPin(
            ctx,
            gx - 115,
            gy - 75,
            gx - 420,
            gy - 125,
            '7 大洲全速缝合',
            '泛大陆高铁直通构想',
            SC_COLORS.sunGold,
            pPin1,
            'right'
          );
        }

        if (dtImpact > 0.15) {
          const pNum = clamp01((dtImpact - 0.15) / 0.65);
          drawKineticBigNumber(
            ctx,
            1490,
            455,
            '7 → 1',
            '单一超级大陆',
            '海洋调节器瞬间丧失',
            SC_COLORS.infernoRed,
            pNum,
            sec
          );
        }
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: CLEAN CINEMATIC TITLE CARD (10.65 .. 16.85) =====================
  if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
    const fin = smoothstep(tcStart - 0.15, tcStart + 0.65, sec);
    const fout = 1 - smoothstep(tcEnd - 0.55, tcEnd + 0.25, sec);
    const ta = fin * fout;

    ctx.save();
    ctx.globalAlpha *= ta;

    const camZ = lerp(1.0, 1.055, clamp01((sec - tcStart) / (tcEnd - tcStart)));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      // Faint background globe silhouette halo
      const halo = ctx.createRadialGradient(960, 480, 30, 960, 480, 440);
      halo.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      halo.addColorStop(0.6, 'rgba(56, 189, 248, 0.08)');
      halo.addColorStop(1, 'rgba(4, 7, 18, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, SC_WIDTH, SC_HEIGHT);

      // Top label with clean non-touching hairlines (220px gap clear of text)
      const pTag = smoothstep(tcStart + 0.3, tcStart + 1.0, sec);
      ctx.globalAlpha *= pTag;
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(540, 330);
      ctx.lineTo(750, 330);
      ctx.moveTo(1170, 330);
      ctx.lineTo(1380, 330);
      ctx.stroke();

      ctx.font = '800 26px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = SC_COLORS.sunGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VIBE 知识大赏 · 地学推演', 960, 330);

      // Brush-reveal Golden Serif Title
      const pTitle = clamp01((sec - (tcStart + 0.65)) / 1.45);
      drawBrushRevealText(ctx, '如果大陆连成一块', 960, 455, pTitle, {
        font: '900 102px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
        fillStyle: '#FFFFFF',
        glowTipColor: SC_COLORS.sunGold,
      });

      const pSub = smoothstep(tcStart + 1.85, tcStart + 2.8, sec);
      ctx.globalAlpha *= pSub;
      ctx.font = '700 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SC_COLORS.iceBlue;
      ctx.fillText('超大陆重塑下的气候炼狱、生物洗牌与人类文明命运', 960, 562);

      ctx.font = 'italic 600 26px "Georgia", serif';
      ctx.fillStyle = SC_COLORS.textSub;
      ctx.fillText('What If All Seven Continents Merged Into One Supercontinent?', 960, 616);
    });
    ctx.restore();
  }

  // ===================== PHASE C: HISTORICAL ANCHOR — PANGAEA 250Ma PLATE =====================
  if (sec >= tcEnd - 0.3) {
    const fin = smoothstep(tcEnd - 0.25, tcEnd + 0.5, sec);
    const localT = sec - tPangaea1.startSec;
    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(0.98, 1.045, clamp01(localT / 11.0)),
        panX: lerp(30, -35, clamp01(localT / 11.0)),
        panY: 0,
      },
      () => {
        // Loupe drifts smoothly across Africa–South America collision suture lock
        const loupeX = lerp(0.495, 0.545, smoothstep(tPangaea2.startSec, tPangaea3.endSec, sec));
        const loupeY = lerp(0.51, 0.43, smoothstep(tPangaea2.startSec, tPangaea3.endSec, sec));

        drawArchivalMapPlate(
          ctx,
          images.pangaea200,
          760,
          470,
          960,
          500,
          '古地理重建图 · 盘古大陆 Pangaea (~2.5–2 亿年前 | Wikimedia CC BY-SA 4.0)',
          clamp01((sec - tcEnd) / 0.8),
          {
            x: loupeX,
            y: loupeY,
            r: 84,
            label: sec < tPangaea3.startSec ? '大西洋尚未撕裂' : '两岸海岸线严丝合缝',
          }
        );

        // Progressive historical data counter & callout on right stage
        drawKineticBigNumber(
          ctx,
          1525,
          350,
          '2.5 亿年前',
          '二叠纪 — 三叠纪',
          '「Pangaea」意为唯一完整陆地',
          SC_COLORS.sunGold,
          smoothstep(tPangaea1.startSec, tPangaea1.startSec + 0.9, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          1155,
          480,
          1310,
          565,
          '板块完美拼图证据',
          '南美与非洲曾共用同一岩石与化石带',
          SC_COLORS.oceanCyan,
          smoothstep(tPangaea3.startSec, tPangaea3.startSec + 0.8, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2MegaMountainsAndRainShadow(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number
): void {
  if (envAlpha <= 0.01) return;

  const t0 = SC_CUE_TIMES.c07_mtn1.startSec - 0.75;
  const tMtn2 = SC_CUE_TIMES.c08_mtn2.startSec;
  const tMtn3 = SC_CUE_TIMES.c09_mtn3.startSec;
  const tRain1 = SC_CUE_TIMES.c10_rain1.startSec;
  const tRain2 = SC_CUE_TIMES.c11_rain2.startSec;
  const tDesert = SC_CUE_TIMES.c13_desert.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // Camera slides left->right smoothly across crustal cross-section from ocean coast -> suture peak -> inland desert
  const rainPan = smoothstep(tRain1 - 0.5, tDesert + 0.8, sec);
  const impactDelta = sec - (tMtn2 + 0.35);
  const quake = impactDelta > 0 ? dampedWave(impactDelta, 20, 3.6) * 11 : 0;

  applyCamera(
    ctx,
    {
      zoom: lerp(1.06, 1.0, smoothstep(t0, tRain1, sec)),
      panX: lerp(65, -45, rainPan),
      panY: 0,
      shakeX: quake * 0.4,
      shakeY: quake,
    },
    () => {
      const groundY = 610;
      const upliftProg = smoothstep(t0 + 0.5, tMtn3 + 0.5, sec);
      const peakHeightPx = lerp(65, 345, easeOutCubic(upliftProg));
      const peakMeters = Math.round(lerp(1800, 10800, easeOutCubic(upliftProg)));

      // Left plate slab & right plate slab colliding toward center peak (x = 770)
      const peakX = 770;
      const slideIn = lerp(110, 0, easeOutCubic(clamp01((sec - t0) / 3.8)));

      // Subtle atmospheric sky zone above cross-section (full-width fade removes rectangular seam)
      const skyG = ctx.createLinearGradient(0, 140, 0, groundY);
      skyG.addColorStop(0, 'rgba(4, 7, 18, 0)');
      skyG.addColorStop(
        1,
        rainPan > 0.45 ? 'rgba(217, 119, 6, 0.14)' : 'rgba(56, 189, 248, 0.09)'
      );
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 140, SC_WIDTH, groundY - 140);

      // Panthalassa Ocean on Far Left (x: 110..390)
      const seaLevel = groundY - 48;
      const seaG = ctx.createLinearGradient(0, seaLevel, 0, groundY + 120);
      seaG.addColorStop(0, '#0EA5E9');
      seaG.addColorStop(0.5, '#0369A1');
      seaG.addColorStop(1, '#082F49');
      ctx.fillStyle = seaG;
      ctx.beginPath();
      ctx.moveTo(100, seaLevel);
      for (let x = 100; x <= 440; x += 20) {
        const wy = seaLevel + Math.sin(x * 0.05 + sec * 3.5) * 4;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(440, groundY + 140);
      ctx.lineTo(100, groundY + 140);
      ctx.closePath();
      ctx.fill();

      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SC_COLORS.iceBlue;
      ctx.textAlign = 'center';
      ctx.fillText('泛大洋暖湿水面', 250, seaLevel - 26);

      // Buckling Crustal Collision Mountain Polygon
      const mtnTopY = groundY - peakHeightPx;
      const crustG = ctx.createLinearGradient(0, mtnTopY, 0, groundY + 135);
      crustG.addColorStop(0, '#E2E8F0');
      crustG.addColorStop(0.24, '#94A3B8');
      crustG.addColorStop(0.55, '#78350F');
      crustG.addColorStop(1, '#451A03');

      ctx.fillStyle = crustG;
      ctx.beginPath();
      ctx.moveTo(350 - slideIn, groundY);
      ctx.lineTo(435, groundY - 22);
      ctx.lineTo(590, groundY - peakHeightPx * 0.44);
      ctx.lineTo(peakX - 42, mtnTopY + 18);
      ctx.lineTo(peakX, mtnTopY);
      ctx.lineTo(peakX + 52, mtnTopY + 26);
      ctx.lineTo(985, groundY - peakHeightPx * 0.36);
      ctx.lineTo(1220, groundY - 26);
      ctx.lineTo(1760 + slideIn, groundY - 12);
      ctx.lineTo(1760 + slideIn, groundY + 140);
      ctx.lineTo(350 - slideIn, groundY + 140);
      ctx.closePath();
      ctx.fill();

      // Desert ochre dune gradient on inland right side during Rain Shadow beat
      if (rainPan > 0.05) {
        ctx.save();
        ctx.globalAlpha *= rainPan;
        const duneG = ctx.createLinearGradient(960, 0, 1780, 0);
        duneG.addColorStop(0, 'rgba(217, 119, 6, 0)');
        duneG.addColorStop(0.35, 'rgba(217, 119, 6, 0.85)');
        duneG.addColorStop(1, 'rgba(180, 83, 9, 0.96)');
        ctx.fillStyle = duneG;
        ctx.beginPath();
        ctx.moveTo(985, groundY - 30);
        for (let x = 985; x <= 1780; x += 40) {
          const ridge = Math.sin((x - 985) * 0.025) * 14 - 16;
          ctx.lineTo(x, groundY + ridge);
        }
        ctx.lineTo(1780, groundY + 140);
        ctx.lineTo(985, groundY + 140);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Geological folded rock strata lines inside the uplifted mountain
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
      ctx.lineWidth = 2.5;
      for (const depth of [38, 72, 106]) {
        ctx.beginPath();
        ctx.moveTo(390, groundY + depth * 0.4);
        ctx.quadraticCurveTo(
          peakX,
          groundY - peakHeightPx * 0.65 + depth * 0.55,
          1720,
          groundY + depth * 0.4
        );
        ctx.stroke();
      }

      // Plate horizontal crushing velocity arrows inside crust slab (clear of y=752 HUD note)
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      const arrowProg = clamp01((sec - t0) / 1.4);
      ctx.save();
      ctx.strokeStyle = SC_COLORS.magmaAmber;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(410, groundY + 42);
      ctx.lineTo(lerp(410, 680, arrowProg), groundY + 42);
      ctx.moveTo(1160, groundY + 42);
      ctx.lineTo(lerp(1160, 860, arrowProg), groundY + 42);
      ctx.stroke();
      ctx.fillStyle = SC_COLORS.sunGold;
      ctx.textAlign = 'center';
      ctx.fillText('大陆板块对撞挤压 → ←', peakX, groundY + 82);
      ctx.restore();

      // Vertical Altitude Benchmark Ruler comparing Everest (8,848m) vs Mega-Peak (10,800m)
      const rulerX = 560;
      const everestY = groundY - (345 * 8848) / 10800;
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rulerX, groundY);
      ctx.lineTo(rulerX, groundY - 390);
      ctx.stroke();

      // Everest reference dashed benchmark
      if (upliftProg > 0.45) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)';
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(rulerX, everestY);
        ctx.lineTo(peakX + 60, everestY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 22px "JetBrains Mono", "Noto Sans SC", sans-serif';
        ctx.fillStyle = SC_COLORS.iceBlue;
        ctx.textAlign = 'right';
        ctx.fillText('现代珠峰 8,848m', rulerX - 14, everestY);
      }

      // Live Altitude Counter
      ctx.font = '900 54px "JetBrains Mono", sans-serif';
      ctx.fillStyle = peakMeters > 8848 ? SC_COLORS.sunGold : SC_COLORS.textMain;
      ctx.textAlign = 'left';
      ctx.fillText(`${peakMeters.toLocaleString()} m`, peakX + 75, mtnTopY + 10);
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SC_COLORS.textSub;
      ctx.fillText('缝合超级山脉海拔', peakX + 75, mtnTopY + 50);
      ctx.restore();

      // ===================== RAIN-SHADOW MOISTURE + ARID FOEHN ENGINE =====================
      if (sec >= tRain1 - 0.3) {
        const rainFade = smoothstep(tRain1 - 0.3, tRain1 + 0.8, sec);
        ctx.save();
        ctx.globalAlpha *= rainFade;

        // Windward cool blue moisture arcs lifting up slope & condensing heavy rain
        for (let k = 0; k < 4; k++) {
          const cycle = ((sec * 0.45 + k * 0.25) % 1);
          const ax = lerp(220, peakX - 55, cycle);
          const ay = lerp(seaLevel - 50, mtnTopY + 25, Math.pow(cycle, 1.4));
          ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
          ctx.beginPath();
          ctx.arc(ax, ay, 14 + Math.sin(cycle * Math.PI) * 18, 0, Math.PI * 2);
          ctx.fill();
        }

        // Torrential rain streaks on windward slope (x: 410..675)
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 2.2;
        for (const drop of RAIN_DROPS) {
          const rx = lerp(415, peakX - 75, drop.x);
          const fall = ((sec * drop.speed + drop.y) % 1);
          const topY = mtnTopY + 60;
          const ry = lerp(topY, groundY - 25, fall);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + drop.len);
          ctx.stroke();
        }

        drawCalloutPin(
          ctx,
          520,
          mtnTopY + 105,
          365,
          250,
          '迎风坡倾盆暴雨',
          '水汽遭万米地形强迫凝结',
          SC_COLORS.oceanCyan,
          smoothstep(tRain2 - 0.2, tRain2 + 0.6, sec),
          'right'
        );

        // Leeward Hot Dry Foehn Wind + Inland Desert Sandstorm (x: 840..1760)
        const dryFade = smoothstep(tRain2 + 0.3, tDesert + 0.8, sec);
        ctx.globalAlpha *= dryFade;
        for (const dust of DUST_PARTICLES) {
          const cycle = (sec * dust.speed * 0.55 + dust.x) % 1;
          const dx = lerp(peakX + 40, 1750, cycle);
          const baseH = lerp(mtnTopY + 55, groundY - 35, Math.min(1, cycle * 1.45));
          const dy = baseH + Math.sin(sec * 3.5 + dust.phase) * 18;
          ctx.fillStyle =
            cycle < 0.3 ? 'rgba(251, 191, 36, 0.75)' : 'rgba(244, 63, 94, 0.65)';
          ctx.beginPath();
          ctx.arc(dx, dy, dust.r, 0, Math.PI * 2);
          ctx.fill();
        }

        drawKineticBigNumber(
          ctx,
          1445,
          345,
          '2,000+ km',
          '绝对雨影荒漠带',
          '水汽彻底耗尽 · 年降水趋近于零',
          SC_COLORS.magmaAmber,
          smoothstep(tDesert - 0.3, tDesert + 0.6, sec),
          sec
        );
        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct3InfernoAndHabitableZone(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number
): void {
  if (envAlpha <= 0.01) return;

  const tHeat1 = SC_CUE_TIMES.c14_heat1.startSec;
  const tHeat2 = SC_CUE_TIMES.c15_heat2.startSec;
  const tHeat3 = SC_CUE_TIMES.c16_heat3.startSec;
  const tMonsoon = SC_CUE_TIMES.c17_monsoon.startSec;
  const tBristol1 = SC_CUE_TIMES.c18_bristol1.startSec;
  const tBristol2 = SC_CUE_TIMES.c19_bristol2.startSec;
  const tBristol3 = SC_CUE_TIMES.c20_bristol3.startSec;
  const tBristol4 = SC_CUE_TIMES.c21_bristol4.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  const camZoom = lerp(1.0, 1.07, smoothstep(tHeat1, tBristol4 + 1.5, sec));
  const panShift = lerp(-80, 60, smoothstep(tMonsoon, tBristol4, sec));

  applyCamera(ctx, { zoom: camZoom, panX: panShift, panY: 0 }, () => {
    const gx = 910;
    const gy = 485;
    const gr = 285;

    const heatProg = smoothstep(tHeat1 + 0.4, tHeat2 + 1.8, sec);
    const shrinkProg = smoothstep(tBristol3, tBristol4 + 1.2, sec);

    drawMorphingContinentsGlobe(ctx, {
      cx: gx,
      cy: gy,
      radius: gr,
      mergeProg: 1.0,
      sec,
      sutureGlow: 0.45,
      infernoHeat: lerp(0.35, 1.0, heatProg),
      habitableShrink: shrinkProg,
      hideLabels: shrinkProg > 0.35,
    });

    // Winter freeze rim pulse during c16_heat3 ("冰火两重天")
    if (sec >= tHeat3 - 0.2 && sec < tBristol1) {
      const fAlpha =
        smoothstep(tHeat3 - 0.2, tHeat3 + 0.4, sec) *
        (1 - smoothstep(tBristol1 - 0.5, tBristol1, sec));
      ctx.save();
      ctx.globalAlpha *= fAlpha;
      drawCalloutPin(
        ctx,
        gx - 85,
        gy - 165,
        gx - 420,
        295,
        '冬夏冰火极端摆动',
        '内陆无海洋蓄热缓冲，温差破百度',
        SC_COLORS.iceBlue,
        1,
        'right'
      );
      ctx.restore();
    }

    // Dynamic Megamonsoon Pulsing Seasonal Wind Arcs around coast (c17_monsoon .. tBristol2)
    if (sec >= tMonsoon - 0.2 && sec < tBristol3) {
      const mAlpha =
        smoothstep(tMonsoon - 0.2, tMonsoon + 0.6, sec) *
        (1 - smoothstep(tBristol3 - 0.4, tBristol3 + 0.2, sec));
      ctx.save();
      ctx.globalAlpha *= mAlpha;
      const inward = Math.sin(sec * 2.2) >= 0;
      ctx.strokeStyle = inward ? SC_COLORS.oceanCyan : SC_COLORS.magmaAmber;
      ctx.fillStyle = inward ? SC_COLORS.oceanCyan : SC_COLORS.magmaAmber;
      ctx.lineWidth = 4.5;
      for (const ang of [-0.42, 0.28, 1.15, 2.55, -2.65]) {
        const rIn = gr * 0.48;
        const rOut = gr * 1.12;
        const x1 = Math.cos(ang) * (inward ? rOut : rIn) + gx;
        const y1 = Math.sin(ang) * (inward ? rOut : rIn) + gy;
        const x2 = Math.cos(ang) * (inward ? rIn : rOut) + gx;
        const y2 = Math.sin(ang) * (inward ? rIn : rOut) + gy;
        const phase = (sec * 1.1) % 1;
        const tipX = lerp(x1, x2, phase);
        const tipY = lerp(y1, y2, phase);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Crisp directional arrowhead dot so flow direction reads immediately
        ctx.beginPath();
        ctx.arc(tipX, tipY, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawFloatingPill(
        ctx,
        365,
        625,
        inward ? '夏半年 · 超级暴雨洪水季风' : '冬半年 · 暴晒灼热旱季风',
        '#FFFFFF',
        inward ? 'rgba(3, 105, 161, 0.88)' : 'rgba(180, 83, 9, 0.88)',
        SC_COLORS.sunGold,
        24
      );
      ctx.restore();
    }

    // Dynamic Temperature Peak Kinetic Number (on left before Bristol takeover)
    if (sec >= tHeat2 - 0.2 && sec < tBristol2) {
      const fadeOut = 1 - smoothstep(tBristol1 + 0.5, tBristol2, sec);
      const deg = Math.round(lerp(28, 50, smoothstep(tHeat2 - 0.2, tHeat2 + 1.5, sec)));
      ctx.save();
      ctx.globalAlpha *= fadeOut;
      drawKineticBigNumber(
        ctx,
        360,
        445,
        `${deg}°C`,
        '内陆夏季常态高温',
        '高温沙石地表吸热极快',
        SC_COLORS.infernoRed,
        smoothstep(tHeat2 - 0.2, tHeat2 + 0.5, sec),
        sec
      );
      ctx.restore();
    }

    // Nature Geoscience 2023 Triple-Whammy Stressors + 8%–16% Emerald Coast Strip
    if (sec >= tBristol1 - 0.3) {
      drawFloatingPill(
        ctx,
        1475,
        220,
        'Nature Geoscience 2023 · 布里斯托模型',
        '#0F172A',
        SC_COLORS.sunGold,
        '#FFFFFF',
        23
      );

      const p1 = smoothstep(tBristol1, tBristol1 + 0.8, sec);
      const p2 = smoothstep(tBristol2, tBristol2 + 0.8, sec);
      const p3 = smoothstep(tBristol3, tBristol3 + 0.8, sec);

      drawCalloutPin(
        ctx,
        gx + 40,
        gy - 60,
        1290,
        310,
        '01 · 大陆度核心升温',
        '内陆彻底脱离海洋热缓冲',
        SC_COLORS.magmaAmber,
        p1,
        'left'
      );

      drawCalloutPin(
        ctx,
        gx + 115,
        gy + 15,
        1290,
        420,
        '02 · 太阳 +2.5% & 火山CO2',
        '板块碰撞裂解放大温室效应',
        SC_COLORS.infernoRed,
        p2,
        'left'
      );

      drawCalloutPin(
        ctx,
        gx - 25,
        gy + 45,
        380,
        390,
        '03 · 湿球排汗极限锁死',
        '哺乳动物无法靠出汗散热存活',
        SC_COLORS.infernoRed,
        p3,
        'right'
      );

      if (sec >= tBristol4 - 0.4) {
        const habP = clamp01((sec - (tBristol4 - 0.4)) / 0.8);
        const pctLo = Math.round(lerp(100, 8, easeOutBack(habP, 1.0)));
        const pctHi = Math.round(lerp(100, 16, easeOutBack(habP, 1.0)));
        drawKineticBigNumber(
          ctx,
          1480,
          575,
          `${pctLo}–${pctHi}%`,
          '唯一沿海宜居窄带',
          '超级大陆上哺乳动物最后的诺亚方舟',
          SC_COLORS.landEmerald,
          habP,
          sec
        );
      }
    }
  });
  ctx.restore();
}
