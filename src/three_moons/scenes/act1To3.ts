import {
  applyCamera,
  clamp01,
  dampedWave,
  drawBrushRevealText,
  drawCalloutPin,
  drawFloatingPill,
  drawKineticBigNumber,
  drawOrbitingThreeMoonsSystem,
  drawPhotorealEarth,
  drawPhotorealMoon,
  drawShockwaveRing,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
  TMImageMap,
} from '../canvasHelpers';
import {
  TM_COLORS,
  TM_CUE_TIMES,
  TM_HEIGHT,
  TM_TITLE_CARD_WINDOW,
  TM_WIDTH,
} from '../constants';

export function drawAct1ThreeMoonsHook(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tcStart = TM_TITLE_CARD_WINDOW.startSec;
  const tcEnd = TM_TITLE_CARD_WINDOW.endSec;
  const tHook3 = TM_CUE_TIMES.c03_hook3;
  const tHill1 = TM_CUE_TIMES.c04_hill1;
  const tHill2 = TM_CUE_TIMES.c05_hill2;
  const tHill3 = TM_CUE_TIMES.c06_hill3;

  const impactAt = tHook3.startSec + 1.55;
  const dtImpact = sec - impactAt;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: NIGHT OCEAN HORIZON WITH THREE REAL MOONS =====================
  if (sec < tcStart + 0.35) {
    const fadeOut = 1 - smoothstep(tcStart - 0.35, tcStart + 0.3, sec);
    const camZ =
      sec < impactAt
        ? lerp(1.0, 1.07, easeInOutCubic(sec / impactAt))
        : lerp(1.07, 1.12, clamp01(dtImpact / 2.5));
    const quake = dtImpact > 0 ? dampedWave(dtImpact, 20, 4.0) * 14 : 0;

    ctx.save();
    ctx.globalAlpha *= fadeOut;

    applyCamera(
      ctx,
      { zoom: camZ, panX: 0, panY: 0, shakeX: quake * 0.45, shakeY: quake },
      () => {
        // Reveal three photographic moons progressively over the first 4 seconds
        const pM1 = smoothstep(0.2, 1.4, sec);
        const pM2 = smoothstep(1.1, 2.4, sec);
        const pM3 = smoothstep(2.0, 3.2, sec);

        // Giant inner moon (glowing warm silver-tan using real LROC 2k rotating map)
        if (pM1 > 0.02) {
          ctx.save();
          ctx.globalAlpha *= pM1;
          drawPhotorealMoon(ctx, {
            cx: 650,
            cy: 315 - (1 - pM1) * 35,
            radius: 150,
            img: images.moonTex2k,
            equirectangularShift: 0.32 + sec * 0.012,
            phaseAngleRad: -0.35,
            glowColor: 'rgba(252, 211, 77, 0.28)',
          });
          ctx.restore();
        }

        // Classic bright full Moon (FullMoon2010 photograph)
        if (pM2 > 0.02) {
          ctx.save();
          ctx.globalAlpha *= pM2;
          drawPhotorealMoon(ctx, {
            cx: 1095,
            cy: 255 - (1 - pM2) * 28,
            radius: 82,
            img: images.moonFull,
            phaseAngleRad: 0.2,
            glowColor: 'rgba(226, 232, 240, 0.32)',
          });
          ctx.restore();
        }

        // Outer icy third satellite (NASA Europa real imagery)
        if (pM3 > 0.02) {
          ctx.save();
          ctx.globalAlpha *= pM3;
          drawPhotorealMoon(ctx, {
            cx: 1365,
            cy: 360 - (1 - pM3) * 22,
            radius: 56,
            img: images.europaIcy,
            phaseAngleRad: -0.25,
            glowColor: 'rgba(125, 211, 252, 0.30)',
          });
          ctx.restore();
        }

        // Night Ocean Horizon Reflection Strip (y = 580 .. 735, cleanly above subtitle band!)
        const horizonY = 580;
        const surgeLift = dtImpact > 0 ? smoothstep(0, 0.9, dtImpact) * 58 : 0;
        const seaG = ctx.createLinearGradient(0, horizonY - surgeLift, 0, 745);
        seaG.addColorStop(0, '#0E7490');
        seaG.addColorStop(0.35, '#082F49');
        seaG.addColorStop(1, 'rgba(3, 6, 18, 0)');
        ctx.fillStyle = seaG;
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        for (let x = 0; x <= TM_WIDTH; x += 24) {
          const wave =
            Math.sin(x * 0.018 + sec * 3.8) * (6 + surgeLift * 0.32) +
            Math.cos(x * 0.042 - sec * 2.4) * 3;
          const crest =
            surgeLift > 5
              ? Math.exp(-Math.pow((x - 960) / 520, 2)) * -surgeLift
              : 0;
          ctx.lineTo(x, horizonY + wave + crest);
        }
        ctx.lineTo(TM_WIDTH, 755);
        ctx.lineTo(0, 755);
        ctx.closePath();
        ctx.fill();

        // Shimmering triple moonlight reflection columns on water
        for (const col of [
          { x: 650, w: 72, c: 'rgba(252, 211, 77, 0.24)', a: pM1 },
          { x: 1095, w: 42, c: 'rgba(226, 232, 240, 0.24)', a: pM2 },
          { x: 1365, w: 28, c: 'rgba(125, 211, 252, 0.20)', a: pM3 },
        ]) {
          if (col.a <= 0.05) continue;
          ctx.save();
          ctx.globalAlpha *= col.a;
          ctx.fillStyle = col.c;
          for (let r = 0; r < 6; r++) {
            const ry = horizonY + 14 + r * 20;
            const rw = col.w * (1 - r * 0.1) + Math.sin(sec * 5 + r) * 14;
            ctx.beginPath();
            ctx.ellipse(col.x, ry, Math.max(8, rw), 4, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Hook shockwaves on ocean heave
        drawShockwaveRing(ctx, 960, horizonY - 25, dtImpact, 460, TM_COLORS.tideCyan, 1.15);
        drawShockwaveRing(ctx, 960, horizonY - 25, dtImpact - 0.16, 360, TM_COLORS.rocheRed, 1.0);

        if (dtImpact > 0.1) {
          drawKineticBigNumber(
            ctx,
            1540,
            450,
            '×10',
            '潮汐失控狂飙',
            '引力瞬间打破地月万年平衡',
            TM_COLORS.rocheRed,
            clamp01((dtImpact - 0.1) / 0.55),
            sec
          );
        }
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: CLEAN CINEMATIC TITLE CARD =====================
  if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
    const fin = smoothstep(tcStart - 0.15, tcStart + 0.65, sec);
    const fout = 1 - smoothstep(tcEnd - 0.55, tcEnd + 0.25, sec);
    ctx.save();
    ctx.globalAlpha *= fin * fout;

    const camZ = lerp(1.0, 1.05, clamp01((sec - tcStart) / (tcEnd - tcStart)));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      // Soft faint background lunar halo trio
      const halo = ctx.createRadialGradient(960, 470, 20, 960, 470, 430);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
      halo.addColorStop(0.5, 'rgba(252, 211, 77, 0.10)');
      halo.addColorStop(1, 'rgba(3, 6, 18, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, TM_WIDTH, TM_HEIGHT);

      const pTag = smoothstep(tcStart + 0.25, tcStart + 0.9, sec);
      ctx.globalAlpha *= pTag;
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(520, 325);
      ctx.lineTo(735, 325);
      ctx.moveTo(1185, 325);
      ctx.lineTo(1400, 325);
      ctx.stroke();

      ctx.font = '800 26px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = TM_COLORS.coronaGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VIBE 知识大赏 · 天体物理推演', 960, 325);

      const pTitle = clamp01((sec - (tcStart + 0.6)) / 1.4);
      drawBrushRevealText(ctx, '如果地球有三颗月亮', 960, 452, pTitle, {
        font: '900 100px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
        fillStyle: '#FFFFFF',
        glowTipColor: TM_COLORS.coronaGold,
      });

      const pSub = smoothstep(tcStart + 1.8, tcStart + 2.75, sec);
      ctx.globalAlpha *= pSub;
      ctx.font = '700 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = TM_COLORS.iceBlue;
      ctx.fillText('十倍超级海啸、白昼黑夜、洛希撕裂光环与三体混沌终局', 960, 560);

      ctx.font = 'italic 600 26px "Georgia", serif';
      ctx.fillStyle = TM_COLORS.textSub;
      ctx.fillText('What If Earth Simultaneously Orbited Three Large Moons?', 960, 616);
    });
    ctx.restore();
  }

  // ===================== PHASE C: EARTH HILL SPHERE & THREE CROWDED ORBITS =====================
  if (sec >= tcEnd - 0.3) {
    const fin = smoothstep(tcEnd - 0.25, tcEnd + 0.5, sec);
    const localT = sec - tHill1.startSec;
    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(0.97, 1.045, clamp01(localT / 11.0)),
        panX: lerp(25, -20, clamp01(localT / 11.0)),
        panY: 0,
      },
      () => {
        const cx = 770;
        const cy = 480;

        // Dashed Earth Hill Sphere gravitational territory ring
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 430, 315, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TM_COLORS.iceBlue;
        ctx.textAlign = 'center';
        ctx.fillText('地球希尔球稳定边界（狭小引力口袋）', cx, cy - 335);
        ctx.restore();

        // 3D Z-sorted orbital system with all 3 real NASA moons
        drawOrbitingThreeMoonsSystem(
          ctx,
          cx,
          cy,
          {
            radius: 105,
            rotLonDeg: sec * 24,
            worldImg: images.worldMap,
            sunDirAngle: -Math.PI * 0.72,
          },
          [
            {
              orbitRx: 195,
              orbitRy: 62,
              orbitTilt: -0.14,
              angle: sec * 1.35 + 0.3,
              radius: 30,
              img: images.moonTex2k,
              equirectangularShift: sec * 0.08,
              orbitStrokeColor: 'rgba(252, 211, 77, 0.42)',
              tag: '近轨内月',
              tagColor: TM_COLORS.coronaGold,
            },
            {
              orbitRx: 285,
              orbitRy: 92,
              orbitTilt: 0.08,
              angle: sec * 0.8 + 2.8,
              radius: 26,
              img: images.moonFull,
              orbitStrokeColor: 'rgba(226, 232, 240, 0.38)',
              tag: '现今月球尺度',
              tagColor: TM_COLORS.lunarSilver,
            },
            {
              orbitRx: 375,
              orbitRy: 122,
              orbitTilt: -0.06,
              angle: sec * 0.45 + 5.1,
              radius: 23,
              img: images.europaIcy,
              orbitStrokeColor: 'rgba(56, 189, 248, 0.34)',
              tag: '外侧冰月',
              tagColor: TM_COLORS.iceBlue,
            },
          ],
          { sec }
        );

        drawKineticBigNumber(
          ctx,
          1515,
          365,
          '150 万 km',
          '地球希尔球半径',
          '真正稳定轨道仅数十万公里',
          TM_COLORS.tideCyan,
          smoothstep(tHill1.startSec, tHill1.startSec + 0.8, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          cx + 355,
          cy + 45,
          1265,
          565,
          '单行道并排三辆重卡',
          '木星希尔球比地球宽阔三十五倍',
          TM_COLORS.coronaGold,
          smoothstep(tHill3.startSec - 0.2, tHill3.startSec + 0.6, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2CubicTidesAndSyzygy(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tTide1 = TM_CUE_TIMES.c07_tide1.startSec;
  const tTide2 = TM_CUE_TIMES.c08_tide2.startSec;
  const tTide3 = TM_CUE_TIMES.c09_tide3.startSec;
  const tSyz1 = TM_CUE_TIMES.c10_syzygy1.startSec;
  const tSyz2 = TM_CUE_TIMES.c11_syzygy2.startSec;
  const tSyz4 = TM_CUE_TIMES.c13_syzygy4.startSec;

  const alignWindow = smoothstep(tSyz1 - 0.5, tSyz1 + 1.2, sec);
  const floodWave = smoothstep(tSyz2 - 0.2, tSyz2 + 1.4, sec);
  const ebbBack = smoothstep(tSyz4 - 0.5, tSyz4 + 1.6, sec);
  const shakeAtAlign = sec - (tSyz1 + 1.0);
  const quake = shakeAtAlign > 0 ? dampedWave(shakeAtAlign, 18, 4.0) * 9 : 0;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(1.0, 1.055, alignWindow),
      panX: lerp(25, -25, alignWindow),
      panY: 0,
      shakeX: quake * 0.4,
      shakeY: quake,
    },
    () => {
      // Left Stage: NASA Earth with Real-Time Tidal Bulge Ellipsoid & Moons Lining Up!
      const gx = 560;
      const gy = 465;

      // Before alignment moons orbit; during Syzygy all 3 lock cleanly horizontally right of Earth!
      const a1 = lerp(sec * 1.6, 0.0, alignWindow);
      const a2 = lerp(sec * 1.0 + 1.8, 0.0, alignWindow);
      const a3 = lerp(sec * 0.65 + 3.4, 0.0, alignWindow);

      const bulgeStrength = lerp(0.32, 0.96, alignWindow * (1 - 0.45 * ebbBack));

      drawOrbitingThreeMoonsSystem(
        ctx,
        gx,
        gy,
        {
          radius: 125,
          rotLonDeg: sec * 28,
          worldImg: images.worldMap,
          tidalBulgeMag: bulgeStrength,
          tidalBulgeAngle: alignWindow > 0.5 ? 0 : a1 * 0.35,
        },
        [
          {
            orbitRx: 205,
            orbitRy: 62,
            angle: a1,
            radius: 30,
            img: images.moonTex2k,
            equirectangularShift: sec * 0.09,
            orbitStrokeColor: 'rgba(252, 211, 77, 0.4)',
          },
          {
            orbitRx: 295,
            orbitRy: 85,
            angle: a2,
            radius: 25,
            img: images.moonFull,
            orbitStrokeColor: 'rgba(226, 232, 240, 0.32)',
          },
          {
            orbitRx: 385,
            orbitRy: 108,
            angle: a3,
            radius: 21,
            img: images.europaIcy,
            orbitStrokeColor: 'rgba(56, 189, 248, 0.3)',
          },
        ],
        {
          sec,
          drawGravityBeams: alignWindow > 0.25,
        }
      );

      if (alignWindow > 0.3) {
        drawFloatingPill(
          ctx,
          gx + 195,
          gy - 140,
          '三星连珠 Syzygy · 三重引力共振叠加',
          '#0F172A',
          TM_COLORS.coronaGold,
          '#FFFFFF',
          22
        );
      }

      // Right Stage Top: Inverse-Cube Formula + Tidal Multiplier Counter (no box!)
      if (sec < tSyz2 + 0.5) {
        const formulaFade = 1 - smoothstep(tSyz1 + 1.0, tSyz2 + 0.4, sec);
        ctx.save();
        ctx.globalAlpha *= formulaFade * smoothstep(tTide2 - 0.3, tTide2 + 0.5, sec);
        drawKineticBigNumber(
          ctx,
          1445,
          305,
          'F ∝ 1/d³',
          '距离减半 → 潮汐力 ×8',
          '三次方反比定律决定海洋生死',
          TM_COLORS.tideCyan,
          1,
          sec
        );
        ctx.restore();
      } else {
        const tideVal = (1.5 + 42.5 * floodWave * (1 - 0.85 * ebbBack)).toFixed(1);
        drawKineticBigNumber(
          ctx,
          1455,
          265,
          ebbBack > 0.5 ? '退潮暴露' : `${tideVal} m`,
          ebbBack > 0.5 ? '数十公里海底裸露' : '近十倍超级大潮浪高',
          '现今全球平均潮差仅 1~2 米',
          ebbBack > 0.5 ? TM_COLORS.amberWarm : TM_COLORS.rocheRed,
          smoothstep(tSyz2 - 0.2, tSyz2 + 0.5, sec),
          sec
        );
      }

      // Right Stage Bottom: Real-Scale Coastal City Skyline vs Rising Sea Wall Simulator (y: 455..705)
      if (sec >= tTide3 - 0.3) {
        const cityFade = smoothstep(tTide3 - 0.2, tTide3 + 0.6, sec);
        ctx.save();
        ctx.globalAlpha *= cityFade;

        const baseFloorY = 695;
        const leftX = 1130;
        const rightX = 1790;

        // Ground bedrock & exposed mudflat
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(leftX, baseFloorY, rightX - leftX, 24);

        // Minimal modern coastal skyscraper silhouettes (fixed crisp architecture scale)
        const towers = [
          { x: 1390, w: 38, h: 120 },
          { x: 1445, w: 46, h: 175 },
          { x: 1510, w: 34, h: 145 },
          { x: 1565, w: 50, h: 205 },
          { x: 1635, w: 40, h: 132 },
          { x: 1695, w: 44, h: 158 },
        ];
        for (const t of towers) {
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = 1.6;
          ctx.fillRect(t.x, baseFloorY - t.h, t.w, t.h);
          ctx.strokeRect(t.x, baseFloorY - t.h, t.w, t.h);

          // Tiny city window lights
          ctx.fillStyle = 'rgba(252, 211, 77, 0.55)';
          for (let wy = baseFloorY - t.h + 14; wy < baseFloorY - 12; wy += 18) {
            ctx.fillRect(t.x + 8, wy, t.w - 16, 6);
          }
        }

        // Dynamic Ocean Wave Wall advancing right over skyscrapers during floodWave -> receding on ebbBack
        const waterLevel =
          baseFloorY - 18 - floodWave * (1 - 0.92 * ebbBack) * 135;
        const reachX = lerp(1360, rightX, floodWave) - ebbBack * 185;

        const wg = ctx.createLinearGradient(0, waterLevel - 20, 0, baseFloorY + 24);
        wg.addColorStop(0, 'rgba(56, 189, 248, 0.88)');
        wg.addColorStop(1, 'rgba(3, 105, 161, 0.94)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(leftX, waterLevel);
        for (let wx = leftX; wx <= reachX; wx += 18) {
          const crest =
            Math.sin(wx * 0.04 + sec * 5.2) * 5 -
            (wx > reachX - 55 ? Math.sin(((reachX - wx) / 55) * Math.PI) * 18 : 0);
          ctx.lineTo(wx, waterLevel + crest);
        }
        ctx.lineTo(reachX, baseFloorY + 22);
        ctx.lineTo(leftX, baseFloorY + 22);
        ctx.closePath();
        ctx.fill();

        // Reference ruler label for city skyline
        ctx.font = '700 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TM_COLORS.textSub;
        ctx.textAlign = 'center';
        ctx.fillText(
          ebbBack > 0.5 ? '低潮退去 · 露出一望无际干涸海床' : '沿海现代都市海岸线（每格 ≈ 十层高楼）',
          1460,
          baseFloorY - 228
        );
        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct3BrightNightsAndSolidTides(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tN1 = TM_CUE_TIMES.c14_night1.startSec;
  const tN2 = TM_CUE_TIMES.c15_night2.startSec;
  const tN3 = TM_CUE_TIMES.c16_night3.startSec;
  const tEc = TM_CUE_TIMES.c17_eclipse.startSec;
  const tS1 = TM_CUE_TIMES.c18_solid1.startSec;
  const tS2 = TM_CUE_TIMES.c19_solid2.startSec;
  const tS3 = TM_CUE_TIMES.c20_solid3.startSec;
  const tS4 = TM_CUE_TIMES.c21_solid4.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: WASHED-OUT NIGHT SKY & TOTAL SOLAR ECLIPSE =====================
  if (sec < tS1 + 0.4) {
    const fadeOut = 1 - smoothstep(tS1 - 0.35, tS1 + 0.35, sec);
    const brightOut = 1 - smoothstep(tEc - 0.55, tEc - 0.15, sec);
    const ecIn = smoothstep(tEc - 0.25, tEc + 0.20, sec);
    ctx.save();
    ctx.globalAlpha *= fadeOut;

    applyCamera(
      ctx,
      {
        zoom: lerp(1.0, 1.06, clamp01((sec - tN1) / 14.0)),
        panX: lerp(-30, 30, ecIn),
        panY: 0,
      },
      () => {
        // Left Stage (before eclipse) — exits completely before Solar Eclipse enters!
        if (brightOut > 0.02) {
          ctx.save();
          ctx.globalAlpha *= brightOut;
          const brightGlow = smoothstep(tN1, tN2 + 1.2, sec);
          const wash = ctx.createRadialGradient(690, 420, 40, 690, 420, 620);
          wash.addColorStop(0, `rgba(226, 232, 240, ${(brightGlow * 0.28).toFixed(2)})`);
          wash.addColorStop(0.55, `rgba(125, 211, 252, ${(brightGlow * 0.14).toFixed(2)})`);
          wash.addColorStop(1, 'rgba(3, 6, 18, 0)');
          ctx.fillStyle = wash;
          ctx.fillRect(0, 0, TM_WIDTH, TM_HEIGHT);

          drawPhotorealMoon(ctx, { cx: 470, cy: 360, radius: 112, img: images.moonFull, fullIllum: true });
          drawPhotorealMoon(ctx, { cx: 745, cy: 315, radius: 84, img: images.moonTex2k, equirectangularShift: sec * 0.03, fullIllum: true });
          drawPhotorealMoon(ctx, { cx: 950, cy: 405, radius: 66, img: images.europaIcy, fullIllum: true });

          const lux = Math.round(lerp(1, 8, brightGlow));
          drawKineticBigNumber(
            ctx,
            1455,
            375,
            `×${lux} 照度`,
            '真正的黑夜彻底消失',
            '满月合力眩光抹平肉眼可见银河',
            TM_COLORS.lunarSilver,
            smoothstep(tN1 + 0.2, tN2 + 0.6, sec),
            sec
          );

          drawCalloutPin(
            ctx,
            745,
            405,
            1225,
            575,
            '夜行生态与睡眠失序',
            '海龟觅路、捕食者节律与褪黑素全线紊乱',
            TM_COLORS.iceBlue,
            smoothstep(tN3 - 0.2, tN3 + 0.5, sec),
            'left'
          );
          ctx.restore();
        }

        // Real 2017 Total Solar Eclipse Photo + Earth with Dark Umbra Sweeping Across Continents!
        if (ecIn > 0.02) {
          ctx.save();
          ctx.globalAlpha *= ecIn;

          // Left circular optical telescope lens showing real Wikimedia 2017 corona photo
          const cxL = 560;
          const cyL = 470;
          const rL = 250;

          if (images.solarEclipse && images.solarEclipse.complete) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cxL, cyL, rL, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(
              images.solarEclipse,
              cxL - rL * 1.15,
              cyL - rL * 1.15,
              rL * 2.3,
              rL * 2.3
            );
            ctx.restore();
          }
          ctx.strokeStyle = TM_COLORS.coronaGold;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cxL, cyL, rL, 0, Math.PI * 2);
          ctx.stroke();

          ctx.font = '700 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = TM_COLORS.coronaGold;
          ctx.textAlign = 'center';
          ctx.fillText('真实日全食日冕奇观 (2017 实景摄影)', cxL, cyL - rL - 26);

          // Right NASA Earth showing fast-moving moon umbra shadows sweeping across Pacific & Eurasia
          const umbraT = ((sec - tEc) * 0.45) % 1;
          drawPhotorealEarth(ctx, {
            cx: 1320,
            cy: 470,
            radius: 235,
            rotLonDeg: sec * 18,
            worldImg: images.worldMap,
            eclipseSpot: {
              dxNorm: lerp(-0.62, 0.62, umbraT),
              dyNorm: Math.sin(umbraT * Math.PI) * -0.18,
              alpha: 0.96,
            },
            sec,
          });

          drawFloatingPill(
            ctx,
            1320,
            200,
            '3× 高频日全食阴影横扫白昼地表',
            '#0F172A',
            TM_COLORS.coronaGold,
            '#FFFFFF',
            23
          );
          ctx.restore();
        }
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: LAPLACE 1:2:4 RESONANCE + IO VOLCANIC COMPARISON + EARTH MAGMA FAULTS =====================
  if (sec >= tS1 - 0.35) {
    const fin = smoothstep(tS1 - 0.3, tS1 + 0.4, sec);
    const tremorDelta = sec - (tS3 + 0.4);
    const shake = tremorDelta > 0 ? dampedWave(tremorDelta, 22, 3.2) * 12 : 0;

    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(1.0, 1.07, smoothstep(tS1, tS4 + 1.0, sec)),
        panX: 0,
        panY: 0,
        shakeX: shake * 0.45,
        shakeY: shake,
      },
      () => {
        const ioAlpha = smoothstep(tS2 - 0.3, tS2 + 0.6, sec);
        const crustGlow = smoothstep(tS1 + 0.4, tS4 + 0.6, sec);

        // Left: Real NASA Galileo Io True Color (living proof of 1:2:4 tidal heating!)
        if (ioAlpha > 0.04) {
          ctx.save();
          ctx.globalAlpha *= ioAlpha;
          drawPhotorealMoon(ctx, {
            cx: 485,
            cy: 455,
            radius: 195,
            img: images.ioVolcanic,
            phaseAngleRad: -0.25,
            fullIllum: true,
            glowColor: 'rgba(249, 115, 22, 0.42)',
          });

          drawFloatingPill(
            ctx,
            485,
            215,
            'NASA Galileo · 真实木卫一 Io (1:2:4 共振)',
            '#FFFFFF',
            '#9A3412',
            TM_COLORS.coronaGold,
            22
          );
          ctx.restore();
        }

        // Center-Right: Earth undergoing intense Triple Solid-Body Tidal Kneading!
        const ex = lerp(960, 1190, ioAlpha);
        const ey = 465;

        // Subtle periodic horizontal squash/stretch visualizing rocky crust flexing!
        ctx.save();
        const flex = Math.sin(sec * 7.5) * 0.035 * crustGlow;
        ctx.translate(ex, ey);
        ctx.scale(1 + flex, 1 - flex);
        ctx.translate(-ex, -ey);

        drawPhotorealEarth(ctx, {
          cx: ex,
          cy: ey,
          radius: 225,
          rotLonDeg: sec * 22,
          worldImg: images.worldMap,
          volcanicCrustGlow: crustGlow * (0.65 + 0.35 * Math.sin(sec * 5)),
          tidalBulgeMag: crustGlow * 0.55,
          tidalBulgeAngle: sec * 1.4,
          sec,
        });
        ctx.restore();

        drawCalloutPin(
          ctx,
          ex + 80,
          ey - 75,
          ex + 320,
          310,
          '地幔潮汐热揉捏',
          '超级火山与 8 级强震成常态',
          TM_COLORS.magmaOrange,
          smoothstep(tS3, tS4 + 0.5, sec),
          'left'
        );

        drawCalloutPin(
          ctx,
          ex + 90,
          ey + 95,
          ex + 320,
          565,
          '自转刹车加速',
          '潮汐摩擦让地球一日更快变长',
          TM_COLORS.coronaGold,
          smoothstep(tS4 - 0.3, tS4 + 0.6, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  ctx.restore();
}
