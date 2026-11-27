import { ES_COLORS, ES_WIDTH } from '../constants';
import {
  applyCamera,
  clamp01,
  dampedWave,
  drawBrushRevealText,
  drawCalloutPin,
  drawEarthGlobe,
  drawFloatingPill,
  drawKineticBigNumber,
  drawShockwaveRing,
  drawSlamStamp,
  drawVelocityArrow,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  ESImageMap,
  lerp,
  mulberry32,
  smoothstep,
} from '../canvasHelpers';

const MERIDIAN_DROPLETS: Array<{ lonFrac: number; phase: number; speed: number; north: boolean }> = (() => {
  const rng = mulberry32(2140021);
  const arr = [];
  for (let i = 0; i < 64; i++) {
    arr.push({
      lonFrac: -0.78 + rng() * 1.56,
      phase: rng(),
      speed: 0.45 + rng() * 0.45,
      north: i % 2 === 0,
    });
  }
  return arr;
})();

const SOLAR_WIND_RAYS: Array<{ yOff: number; speed: number; phase: number; len: number }> = (() => {
  const rng = mulberry32(3000300);
  const arr = [];
  for (let i = 0; i < 28; i++) {
    arr.push({
      yOff: -195 + rng() * 390,
      speed: 0.9 + rng() * 0.8,
      phase: rng(),
      len: 36 + rng() * 58,
    });
  }
  return arr;
})();

export function drawAct4OceanMigration(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const camZ = lerp(1.0, 1.07, smoothstep(96.0, 137.0, sec));
  // Earth relaxes from spin-flattened ellipsoid (oblateRatio 1.09) back to true sphere (1.00) with damped overshoot!
  const collapseT = clamp01((sec - 113.0) / 8.0);
  const baseOblate = lerp(1.09, 1.0, easeInOutCubic(collapseT));
  const oblateRing = sec > 113.0 && sec < 123.0 ? dampedWave(sec - 113.0, 6.5, 0.7) * 0.012 : 0;
  const oblateRatio = baseOblate + oblateRing;

  // Oceans flood North & South Poles while Equator drains into dry megacontinent!
  const polarFloodProg = smoothstep(119.5, 132.0, sec);

  applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
    const gx = 640;
    const gy = 410;
    const gr = 224;

    drawEarthGlobe(ctx, {
      cx: gx,
      cy: gy,
      radius: gr,
      rotLonDeg: 145,
      oblateRatio,
      worldImg: images?.worldMap,
      polarFloodProg,
      atmosphereColor: polarFloodProg > 0.35 ? ES_COLORS.iceBlue : ES_COLORS.sunGold,
      sec,
    });

    // Centrifugal force outward arrows shrinking as spin vanishes (96 .. 113s)
    if (sec < 114.5) {
      const fAlpha = 1 - smoothstep(108.0, 114.5, sec);
      const arrowLen = lerp(130, 18, smoothstep(106.0, 113.5, sec));
      ctx.save();
      ctx.globalAlpha *= fAlpha;
      drawVelocityArrow(ctx, gx - gr * 1.06, gy, gx - gr * 1.06 - arrowLen, gy, 1, ES_COLORS.sunGold, 4.5);
      drawVelocityArrow(ctx, gx + gr * 1.06, gy, gx + gr * 1.06 + arrowLen, gy, 1, ES_COLORS.sunGold, 4.5);
      ctx.textAlign = 'center';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.fillText('惯性离心力', gx - gr * 1.06 - arrowLen * 0.5, gy - 26);
      ctx.restore();
    }

    // Precision Cosmic Vernier Caliper showing 21 km Equatorial Bulge (~2.4 Mount Everests!)
    const calIn = smoothstep(102.0, 104.0, sec) * (1 - smoothstep(123.0, 125.0, sec));
    if (calIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= calIn;
      const calX = gx + gr * oblateRatio + 28;
      const eqEdgeX = gx + gr * oblateRatio;
      const sphEdgeX = gx + gr;

      // Dashed vertical reference from Pole Radius vs Equator Radius
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sphEdgeX, gy - gr - 34);
      ctx.lineTo(sphEdgeX, gy + 36);
      ctx.moveTo(eqEdgeX, gy - gr - 34);
      ctx.lineTo(eqEdgeX, gy + 36);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top caliper bracket
      ctx.strokeStyle = ES_COLORS.sunGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sphEdgeX, gy - gr - 22);
      ctx.lineTo(eqEdgeX, gy - gr - 22);
      ctx.stroke();

      drawCalloutPin(
        ctx,
        calX,
        gy - 40,
        1060,
        245,
        '赤道高出 21.4 公里',
        '约等于 2.4 座珠穆朗玛峰堆在地球腰间',
        ES_COLORS.sunGold,
        smoothstep(107.0, 108.5, sec),
        'left'
      );
      ctx.restore();
    }

    // 64 Meridian Ocean Streamlines surging from Equator up toward North/South Poles!
    const streamAlpha = smoothstep(119.5, 122.0, sec);
    if (streamAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= streamAlpha;
      for (const md of MERIDIAN_DROPLETS) {
        const p = ((sec - 119.5) * md.speed + md.phase) % 1;
        const yLat = md.north ? lerp(0, -0.9, p) : lerp(0, 0.9, p);
        const xSpan = Math.sqrt(Math.max(0.05, 1 - yLat * yLat));
        const px = gx + md.lonFrac * gr * xSpan * 0.92;
        const py = gy + yLat * gr;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${(1 - p * 0.45).toFixed(2)})`;
        ctx.fill();
      }
      ctx.restore();
    }

    // Right Geographic Reconstruction Callouts (123.4s .. 138s)
    if (sec >= 123.4) {
      drawCalloutPin(
        ctx,
        gx + 85,
        gy - gr * 0.66,
        1060,
        240,
        '两大极地深海形成',
        '北美 · 欧洲 · 西伯利亚沉入北极洋',
        ES_COLORS.oceanCyan,
        smoothstep(123.5, 124.8, sec),
        'left'
      );
      drawCalloutPin(
        ctx,
        gx + gr * 0.82,
        gy + 12,
        1060,
        445,
        '一条赤道超级大陆',
        '旧大洋海底隆起成干涸沙漠环带',
        ES_COLORS.sunGold,
        smoothstep(130.5, 132.0, sec),
        'left'
      );
    }
  });

  ctx.restore();
}

export function drawAct5ThermalAndMagnetic(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isCoreStage = sec >= 161.5;
  const stageBlend = smoothstep(161.0, 163.0, sec);

  const camZ = isCoreStage
    ? lerp(1.0, 1.10, smoothstep(162.0, 177.5, sec))
    : lerp(1.0, 1.06, smoothstep(138.0, 161.0, sec));

  applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
    // Frozen Sun blazing on far left edge (138 .. 178s)
    const sunX = lerp(135, 95, stageBlend);
    const sunY = 415;
    const sunPulse = 1 + Math.sin(sec * 2.5) * 0.04;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 35, sunX, sunY, 290 * sunPulse);
    sunGlow.addColorStop(0, '#FEF08A');
    sunGlow.addColorStop(0.26, 'rgba(245, 158, 11, 0.85)');
    sunGlow.addColorStop(0.55, 'rgba(245, 158, 11, 0.18)');
    sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 290 * sunPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
    ctx.fillStyle = '#FDE047';
    ctx.fill();

    if (!isCoreStage) {
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.textAlign = 'center';
      ctx.fillText('太阳悬停', sunX, sunY + 102);
    }

    // Center Globe shifting smoothly right slightly during core cutaway stage
    const gx = lerp(740, 880, stageBlend);
    const gy = 415;
    const gr = lerp(212, 224, stageBlend);
    const coreCutawayProg = smoothstep(162.0, 166.0, sec);

    drawEarthGlobe(ctx, {
      cx: gx,
      cy: gy,
      radius: gr,
      rotLonDeg: 145,
      worldImg: images?.worldMap,
      terminatorMode: 'frozen_split',
      polarFloodProg: 1.0,
      coreCutawayProg,
      atmosphereColor: isCoreStage ? ES_COLORS.solarAmber : ES_COLORS.iceBlue,
      sec,
    });

    // Sub-stage A (138 .. 161.5s): Thermal Extremes & Convection Wind Engine
    if (1 - stageBlend > 0.01) {
      ctx.save();
      ctx.globalAlpha *= 1 - stageBlend;

      // Parallel sunlight rays piercing toward frozen Earth
      for (let ry = -160; ry <= 160; ry += 64) {
        ctx.strokeStyle = 'rgba(252, 211, 77, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sunX + 95, sunY + ry * 0.45);
        ctx.lineTo(gx - gr - 18, gy + ry);
        ctx.stroke();
      }

      // Left Heat Arc Thermometer vs Right Freeze Arc Thermometer hugging Earth
      const bakeP = smoothstep(144.0, 146.0, sec);
      if (bakeP > 0.01) {
        ctx.save();
        ctx.globalAlpha *= bakeP;
        ctx.strokeStyle = ES_COLORS.solarAmber;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(gx, gy, gr + 26, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();

        drawCalloutPin(
          ctx,
          gx - gr - 26,
          gy - 85,
          440,
          245,
          '永昼灼热半球',
          '连续暴晒蒸发海洋 · 温室狂风四起',
          ES_COLORS.solarAmber,
          bakeP,
          'right'
        );
        ctx.restore();
      }

      const freezeP = smoothstep(150.0, 152.0, sec);
      if (freezeP > 0.01) {
        ctx.save();
        ctx.globalAlpha *= freezeP;
        ctx.strokeStyle = ES_COLORS.oceanCyan;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(gx, gy, gr + 26, -Math.PI * 0.35, Math.PI * 0.35);
        ctx.stroke();

        drawCalloutPin(
          ctx,
          gx + gr + 26,
          gy - 40,
          1120,
          290,
          '无尽极夜半球',
          '热量迅速散失 · 气温骤破冰点严寒',
          ES_COLORS.iceBlue,
          freezeP,
          'left'
        );
        ctx.restore();
      }

      const windLoopP = smoothstep(153.5, 155.5, sec);
      if (windLoopP > 0.01) {
        drawCalloutPin(
          ctx,
          gx + 10,
          gy + gr - 16,
          1120,
          500,
          '冰火巨型对流热机',
          '炽热空气奔向极夜 · 极地寒流倒灌昼侧',
          ES_COLORS.sunGold,
          windLoopP,
          'left'
        );
      }

      ctx.restore();
    }

    // Sub-stage B (161.5 .. 178s): 3,000 km Underground Core Decoupling & Magnetic Shield Collapse!
    if (stageBlend > 0.01) {
      ctx.save();
      ctx.globalAlpha *= stageBlend;

      const collapseP = smoothstep(168.0, 175.0, sec);
      // Wide Dipole Magnetic Shield Loops arching well clear of the atmosphere before fragmenting
      for (const side of [-1, 1]) {
        for (const spread of [245, 345]) {
          ctx.save();
          const shieldFlicker =
            collapseP > 0.2
              ? Math.max(0.15, (1 - collapseP * 0.78) * (0.65 + 0.35 * Math.sin(sec * 18)))
              : 0.85;
          ctx.globalAlpha *= shieldFlicker;
          ctx.strokeStyle = collapseP > 0.45 ? ES_COLORS.dangerRed : ES_COLORS.oceanCyan;
          ctx.lineWidth = 3;
          if (collapseP > 0.35) ctx.setLineDash([14, 16]);
          ctx.beginPath();
          ctx.moveTo(gx, gy - gr + 10);
          ctx.bezierCurveTo(
            gx + side * spread * 1.45,
            gy - gr * 1.25,
            gx + side * spread * 1.45,
            gy + gr * 1.25,
            gx,
            gy + gr - 10
          );
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }

      // Solar Wind Particles piercing past shattered western magnetosphere!
      const rayAlpha = smoothstep(168.5, 170.5, sec);
      if (rayAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= rayAlpha;
        for (const sr of SOLAR_WIND_RAYS) {
          const p = ((sec - 168.0) * sr.speed + sr.phase) % 1;
          const sx = lerp(190, gx - gr + 35, p);
          const sy = gy + sr.yOff;
          ctx.strokeStyle = ES_COLORS.sunGold;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(sx - sr.len, sy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      drawCalloutPin(
        ctx,
        gx + gr * 0.48,
        gy + gr * 0.48,
        1250,
        490,
        '地下 3,000 km 液态铁外核',
        '外壳停转引发脱耦 · 地磁发电机急剧衰退',
        ES_COLORS.solarAmber,
        smoothstep(163.0, 164.5, sec),
        'left'
      );

      drawCalloutPin(
        ctx,
        gx - gr - 95,
        gy - 115,
        520,
        215,
        '太阳风高能粒子长驱直入',
        '剥离臭氧与高层大气 · 地表直面强辐射',
        ES_COLORS.dangerRed,
        smoothstep(172.0, 173.5, sec),
        'right'
      );

      ctx.restore();
    }
  });

  ctx.restore();
}

export function drawAct6RestartAndMiracle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const slowBlend = smoothstep(197.5, 199.5, sec);
  const outroBlend = smoothstep(217.2, 219.5, sec);

  // ================= Sub-act A (178 .. 198.5s): 24h Countdown + Reverse 1,670 km/h Restart Cataclysm! =================
  if (1 - slowBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - slowBlend);

    const restartSec = 181.5;
    const restarted = sec >= restartSec;
    const rAge = Math.max(0, sec - restartSec);

    const camZoom = restarted ? lerp(1.0, 1.08, smoothstep(181.5, 196.0, sec)) : 1.02;
    const shake = restarted ? dampedWave(rAge, 36, 3.8) * 16 : 0;

    // On restart, planet violently whips forward eastward & oceans snap back toward equator with slosh!
    const spinRestart = restarted ? easeOutCubic(clamp01(rAge / 12.0)) * 220 : 0;
    const backSlosh = restarted ? lerp(1.0, 0.25, easeOutCubic(clamp01(rAge / 7.0))) : 1.0;

    applyCamera(
      ctx,
      {
        zoom: camZoom,
        panX: 0,
        panY: 0,
        shakeX: shake,
        shakeY: shake * 0.5,
      },
      () => {
        const gx = 680;
        const gy = 435;
        const gr = 216;

        drawEarthGlobe(ctx, {
          cx: gx,
          cy: gy,
          radius: gr,
          rotLonDeg: 145 + spinRestart,
          oblateRatio: lerp(1.0, 1.08, smoothstep(182.0, 189.0, sec)),
          worldImg: images?.worldMap,
          polarFloodProg: backSlosh,
          faultGlowProg: smoothstep(181.6, 185.0, sec),
          atmosphereColor: restarted ? ES_COLORS.dangerRed : ES_COLORS.oceanCyan,
          sec,
        });

        // Countdown Clock ticking 23:59:57 -> 58 -> 59 -> 24:00:00!
        const secRem = Math.floor(sec - 178.0);
        const clockText =
          sec < 179.0
            ? '23:59:57'
            : sec < 180.0
              ? '23:59:58'
              : sec < 181.5
                ? '23:59:59'
                : '24:00:00';
        ctx.textAlign = 'center';
        ctx.font = '900 54px "JetBrains Mono", monospace';
        ctx.fillStyle = restarted ? ES_COLORS.dangerRed : ES_COLORS.sunGold;
        ctx.fillText(clockText, ES_WIDTH * 0.5, 165 + (secRem < 0 ? 0 : 0));

        // Double Restart Shockwave Rings & Slam Stamp!
        drawShockwaveRing(ctx, gx, gy, rAge, 560, ES_COLORS.dangerRed, 1.15);
        drawShockwaveRing(ctx, gx, gy, rAge - 0.16, 400, ES_COLORS.sunGold, 0.95);

        if (restarted) {
          drawKineticBigNumber(
            ctx,
            1380,
            340,
            '2×',
            '反向超音速甩击',
            '两极巨浪猛烈回冲赤道对撞',
            ES_COLORS.dangerRed,
            smoothstep(182.2, 183.4, sec),
            sec
          );
          drawSlamStamp(ctx, 1380, 515, '重启 = 二次清零', sec, 184.0, {
            color: ES_COLORS.dangerRed,
            fontSize: 30,
          });
        }
      }
    );

    ctx.restore();
  }

  // ================= Sub-act B (198.2 .. 218.0s): Slow Spin-Down Control Scenario (6-Mo Day / Night) =================
  if (slowBlend * (1 - outroBlend) > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * slowBlend * (1 - outroBlend);

    const camZ = lerp(0.98, 1.05, smoothstep(198.2, 217.5, sec));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      // Top-down / tilted Orbital View: Blazing Sun left, Earth in center with crisp 6-Month Day/Night split!
      const sunX = 280;
      const sunY = 415;

      const sGlow = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 220);
      sGlow.addColorStop(0, '#FEF08A');
      sGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.72)');
      sGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();

      // Earth slowly circling on 365-day year orbit without spinning
      const ex = 900;
      const ey = 415;
      const er = 195;

      // Dashed orbital path passing through Earth
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.arc(sunX, sunY, ex - sunX, -0.45, 0.45);
      ctx.stroke();
      ctx.setLineDash([]);

      drawEarthGlobe(ctx, {
        cx: ex,
        cy: ey,
        radius: er,
        rotLonDeg: 110,
        worldImg: images?.worldMap,
        terminatorMode: 'frozen_split',
        atmosphereColor: ES_COLORS.iceBlue,
        sec,
      });

      // Glowing Twilight Ring highlight along vertical meridian of survival!
      const twP = smoothstep(210.5, 212.5, sec);
      if (twP > 0.01) {
        ctx.save();
        ctx.globalAlpha *= twP;
        ctx.strokeStyle = ES_COLORS.safeGreen;
        ctx.shadowColor = ES_COLORS.safeGreen;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(ex, ey - er + 6);
        ctx.lineTo(ex, ey + er - 6);
        ctx.stroke();
        ctx.restore();
      }

      drawCalloutPin(
        ctx,
        ex - er * 0.6,
        ey - 85,
        520,
        220,
        '半年连续酷热白昼',
        '公转带来极慢的「一年一昼」',
        ES_COLORS.solarAmber,
        smoothstep(204.5, 206.0, sec),
        'right'
      );
      drawCalloutPin(
        ctx,
        ex + er * 0.6,
        ey + 40,
        1220,
        300,
        '半年极寒黑夜',
        '植物停摆 · 生态系统全面重组',
        ES_COLORS.iceBlue,
        smoothstep(206.0, 207.5, sec),
        'left'
      );
      drawCalloutPin(
        ctx,
        ex,
        ey + er - 20,
        1220,
        515,
        '人类唯一求生环带：晨昏线',
        '随地球公转一年，迁徙追着黄昏走',
        ES_COLORS.safeGreen,
        smoothstep(211.0, 212.5, sec),
        'left'
      );
    });

    ctx.restore();
  }

  // ================= Sub-act C (217.5 .. 240s): Cosmic Poise Outro & Scientific References =================
  if (outroBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * outroBlend;

    // Gentle camera pull-out leaving quiet breathing room around our living Blue Planet
    const zoomOut = lerp(1.08, 0.96, easeOutCubic(clamp01((sec - 218.0) / 14.0)));
    const globeDim = lerp(1.0, 0.42, smoothstep(230.0, 232.5, sec));

    applyCamera(ctx, { zoom: zoomOut, panX: 0, panY: 0 }, () => {
      ctx.save();
      ctx.globalAlpha *= globeDim;
      drawEarthGlobe(ctx, {
        cx: ES_WIDTH * 0.5,
        cy: 410,
        radius: 224,
        rotLonDeg: 145 + (sec - 217.5) * 14,
        oblateRatio: 1.025,
        worldImg: images?.worldMap,
        terminatorMode: 'normal',
        atmosphereColor: ES_COLORS.oceanCyan,
        sec,
      });
      ctx.restore();
    });

    // Staggered Closing Tribute & Scientific Citations (after final subtitle fades at 229.8s)
    const outroTextIn = smoothstep(230.0, 231.5, sec);
    if (outroTextIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= outroTextIn;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      drawBrushRevealText(
        ctx,
        '以 每 秒 465 米 狂 奔 · 却 护 我 们 一 生 安 稳',
        ES_WIDTH * 0.5,
        348,
        clamp01((sec - 230.4) / 1.5),
        {
          font: '900 48px "Noto Serif SC", "Songti SC", serif',
          fillStyle: ES_COLORS.textMain,
          glowTipColor: 'rgba(125, 211, 252, 0.75)',
        }
      );

      const enIn = smoothstep(232.0, 233.2, sec);
      ctx.save();
      ctx.globalAlpha *= enIn;
      ctx.font = 'italic 25px Georgia, serif';
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.fillText(
        'Earth spins smoothly at 1,670 km/h — the quietest miracle beneath your feet.',
        ES_WIDTH * 0.5,
        420
      );
      ctx.restore();

      const citeIn = smoothstep(233.5, 235.0, sec);
      if (citeIn > 0.01) {
        ctx.save();
        ctx.globalAlpha *= citeIn;
        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = ES_COLORS.textSub;
        ctx.fillText(
          '物理依据与文献参考：牛顿第一定律（惯性系）· NASA Blue Marble 观测 · Esri 零自转海洋重构模型 · 地核发电机理论',
          ES_WIDTH * 0.5,
          524
        );
        ctx.font = '600 21px "Noto Sans SC", sans-serif';
        ctx.fillStyle = ES_COLORS.textMuted;
        ctx.fillText(
          '注：本片为理想极端物理推演示意图，仅供科学原理科普理解 · @VibePlay 感谢收看',
          ES_WIDTH * 0.5,
          574
        );
        drawFloatingPill(
          ctx,
          ES_WIDTH * 0.5,
          652,
          '点亮收藏 · 下期想看什么脑洞科学留言告诉我',
          '#0F172A',
          ES_COLORS.sunGold,
          '#FFFFFF',
          23
        );
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}
