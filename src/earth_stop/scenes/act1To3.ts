import { ES_COLORS, ES_HEIGHT, ES_WIDTH } from '../constants';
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

interface EjectedDebris {
  bx: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rotSp: number;
  col: string;
  isTower: boolean;
}

const CITY_DEBRIS: EjectedDebris[] = (() => {
  const rng = mulberry32(4651670);
  const items: EjectedDebris[] = [];
  for (let i = 0; i < 34; i++) {
    const isTower = i < 18;
    items.push({
      bx: isTower ? -520 + i * 112 + (rng() - 0.5) * 24 : -480 + rng() * 1750,
      w: isTower ? 38 + rng() * 34 : 18 + rng() * 20,
      h: isTower ? 85 + rng() * 135 : 10 + rng() * 14,
      vx: 310 + rng() * 240,
      vy: -(68 + rng() * 125),
      rotSp: (rng() - 0.3) * 1.8,
      col: isTower ? '#334155' : rng() > 0.5 ? '#F43F5E' : '#FCD34D',
      isTower,
    });
  }
  return items;
})();

const WIND_STREAMLINES: Array<{ yNorm: number; speed: number; phase: number; len: number }> = (() => {
  const rng = mulberry32(1360340);
  const arr = [];
  for (let i = 0; i < 64; i++) {
    arr.push({
      yNorm: -0.92 + rng() * 1.84,
      speed: 1.1 + rng() * 1.4,
      phase: rng(),
      len: 42 + rng() * 88,
    });
  }
  return arr;
})();

const SPRAY_PARTICLES: Array<{ rx: number; ry: number; vx: number; vy: number; r: number }> = (() => {
  const rng = mulberry32(8102026);
  const arr = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      rx: rng(),
      ry: rng(),
      vx: 0.6 + rng() * 1.1,
      vy: (rng() - 0.7) * 0.8,
      r: 2 + rng() * 4.5,
    });
  }
  return arr;
})();

export function drawAct1HookAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isTitleCard = sec >= 14.8;
  const brakeSec = 12.5;
  const stopped = sec >= brakeSec;

  // Continuous slow push-in before brake -> crisp damped quake at 12.5s -> gentle pull-back for title
  const baseZoom = isTitleCard
    ? lerp(1.08, 1.0, easeOutCubic(clamp01((sec - 14.8) / 2.2)))
    : lerp(1.0, 1.08, smoothstep(0, 12.5, sec));
  const brakeShake = stopped && sec < 14.8 ? dampedWave(sec - brakeSec, 34, 4.2) * 14 : 0;

  // Earth spin locks abruptly at 12.5s!
  const rotLonDeg =
    sec < brakeSec
      ? (sec / brakeSec) * 145
      : 145 + dampedWave(sec - brakeSec, 28, 7.0) * 2.5;

  const titleDim = smoothstep(14.6, 15.6, sec);
  const globeRadius = lerp(224, 178, titleDim);
  const globeAlpha = lerp(1.0, 0.28, titleDim);

  applyCamera(
    ctx,
    {
      zoom: baseZoom,
      panX: 0,
      panY: 0,
      shakeX: brakeShake,
      shakeY: brakeShake * 0.45,
    },
    () => {
      // Hero Earth centered cleanly above subtitle band
      ctx.save();
      ctx.globalAlpha *= globeAlpha;
      const isAnticipation = sec >= 9.1 && !stopped;
      drawEarthGlobe(ctx, {
        cx: ES_WIDTH * 0.5,
        cy: 405,
        radius: globeRadius,
        rotLonDeg,
        oblateRatio: 1.025,
        worldImg: images?.worldMap,
        terminatorMode: 'normal',
        atmosphereColor: stopped
          ? ES_COLORS.dangerRed
          : isAnticipation
            ? ES_COLORS.solarAmber
            : ES_COLORS.oceanCyan,
        velocityArcProg: !isTitleCard ? smoothstep(1.0, 3.6, sec) : 0,
        sec,
      });
      ctx.restore();

      if (!isTitleCard) {
        // Right Kinetic Speed Counter: smoothly counts up to 1,670 km/h -> SLAM to 0 km/h!
        const speedVal = stopped
          ? 0
          : Math.round(lerp(240, 1670, easeOutCubic(clamp01((sec - 0.6) / 1.8))));
        const speedStr = stopped ? '0' : `${speedVal.toLocaleString()}`;
        drawKineticBigNumber(
          ctx,
          1490,
          360,
          speedStr,
          'km/h',
          stopped ? '瞬间急刹归零!' : '赤道自转线速度',
          stopped ? ES_COLORS.dangerRed : ES_COLORS.sunGold,
          smoothstep(1.2, 2.2, sec),
          sec
        );

        // Left borderless latitude reference pins sorted strictly monotonic top-to-bottom (no X crossing!)
        drawCalloutPin(
          ctx,
          ES_WIDTH * 0.5,
          184,
          620,
          195,
          '南北极点 · 0 km/h',
          '自转轴心唯一静止区',
          ES_COLORS.safeGreen,
          smoothstep(7.6, 8.5, sec),
          'right'
        );
        drawCalloutPin(
          ctx,
          ES_WIDTH * 0.5 - 165,
          285,
          620,
          295,
          '北京 · 1,280 km/h',
          '每 1 秒向东飞过 355 米',
          ES_COLORS.oceanCyan,
          smoothstep(6.2, 7.1, sec),
          'right'
        );
        drawCalloutPin(
          ctx,
          ES_WIDTH * 0.5 - 216,
          405,
          620,
          415,
          '赤道 · 465 米/秒',
          '约 5 倍高铁时速狂飙',
          ES_COLORS.sunGold,
          smoothstep(4.5, 5.4, sec),
          'right'
        );

        // Disney Anticipation locking caliper ring (9.1 .. 12.5s)
        if (sec >= 9.1 && !stopped) {
          const lockP = smoothstep(9.1, 12.4, sec);
          const lockR = lerp(310, 232, easeInOutCubic(lockP));
          ctx.save();
          ctx.strokeStyle = ES_COLORS.dangerRed;
          ctx.lineWidth = 3.5;
          ctx.setLineDash([18, 12]);
          ctx.beginPath();
          ctx.arc(ES_WIDTH * 0.5, 405, lockR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Massive 12.5s Emergency Brake Shockwaves + Slam Stamp!
        drawShockwaveRing(ctx, ES_WIDTH * 0.5, 405, sec - brakeSec, 520, ES_COLORS.dangerRed, 1.1);
        drawShockwaveRing(ctx, ES_WIDTH * 0.5, 405, sec - brakeSec - 0.14, 380, ES_COLORS.sunGold, 0.9);
        drawSlamStamp(ctx, 1490, 515, '强行急刹!', sec, brakeSec, {
          color: ES_COLORS.dangerRed,
          fontSize: 30,
        });
      }
    }
  );

  // Epic Centered Title Plaque (14.8 .. 22.0s)
  if (isTitleCard) {
    const tFade = smoothstep(14.8, 15.6, sec) * (1 - smoothstep(21.2, 22.0, sec));
    ctx.save();
    ctx.globalAlpha = alpha * tFade;

    const ruleExt = lerp(0, 185, easeOutCubic(clamp01((sec - 14.9) / 0.7)));
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.68)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ES_WIDTH * 0.5 - 260 - ruleExt, 285);
    ctx.lineTo(ES_WIDTH * 0.5 - 260, 285);
    ctx.moveTo(ES_WIDTH * 0.5 + 260, 285);
    ctx.lineTo(ES_WIDTH * 0.5 + 260 + ruleExt, 285);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = ES_COLORS.sunGold;
    ctx.fillText('VIBE 知 识 大 赏 · 硬 核 推 演', ES_WIDTH * 0.5, 285);

    ctx.save();
    ctx.shadowColor = 'rgba(252, 211, 77, 0.42)';
    ctx.shadowBlur = 32;
    drawBrushRevealText(
      ctx,
      '《如果地球停止自转一天》',
      ES_WIDTH * 0.5,
      392,
      clamp01((sec - 15.2) / 1.45),
      {
        font: '900 72px "Noto Serif SC", "Songti SC", serif',
        fillStyle: ES_COLORS.textMain,
        glowTipColor: 'rgba(252, 211, 77, 0.85)',
      }
    );
    ctx.restore();

    const subIn = smoothstep(16.4, 17.2, sec);
    if (subIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= subIn;
      ctx.font = '700 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = ES_COLORS.oceanCyan;
      ctx.fillText('24 小时停转全推演 · 第 1 秒到第 24 小时的物理末日', ES_WIDTH * 0.5, 492);
      ctx.font = 'italic 24px Georgia, serif';
      ctx.fillStyle = ES_COLORS.textSub;
      ctx.fillText(
        'What If Earth Stopped Spinning for 24 Hours?  ·  Newtonian & Geophysical Simulation',
        ES_WIDTH * 0.5,
        544
      );
      ctx.restore();
    }

    const pills = [
      { label: '1,670 km/h 惯性急刹', col: ES_COLORS.dangerRed },
      { label: '21 km 赤道海洋隆起崩塌', col: ES_COLORS.oceanCyan },
      { label: '第 24 小时灾难重启', col: ES_COLORS.sunGold },
    ];
    for (let i = 0; i < pills.length; i++) {
      const pi = smoothstep(17.5 + i * 0.35, 18.0 + i * 0.35, sec);
      if (pi <= 0.01) continue;
      const sc = easeOutBack(pi, 1.3);
      ctx.save();
      ctx.globalAlpha *= pi;
      ctx.translate(540 + i * 420, 628);
      ctx.scale(sc, sc);
      drawFloatingPill(
        ctx,
        0,
        0,
        pills[i].label,
        '#FFFFFF',
        'rgba(10, 18, 40, 0.90)',
        pills[i].col,
        23
      );
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2InertiaEjection(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Phase splits:
  // 22.0..26.2: Match-Cut Dive down into surface horizon + Bus Brake Metaphor
  // 26.2..45.8: Full-bleed Equatorial City Bedrock Lock & Eastward Ejection (T+00:00:01)
  // 45.8..60.0: Pull back out to Earth Globe for Latitude Escape Scanner
  const diveP = smoothstep(22.0, 25.5, sec);
  const scanSwitch = smoothstep(45.2, 46.8, sec);

  // Beat A + B (22 .. 46s): Match-cut dive & Full-Bleed City Inertia Physics
  if (1 - scanSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - scanSwitch);

    const isEjecting = sec >= 33.0;
    const ejectSec = Math.max(0, sec - 33.0);
    const busBrakeSec = 28.0;

    const camZoom =
      sec < 26.0
        ? lerp(1.0, 1.05, diveP)
        : sec < 33.0
          ? lerp(1.0, 1.04, smoothstep(26.0, 33.0, sec))
          : lerp(1.04, 1.0, smoothstep(33.0, 44.0, sec));
    const impactShake = isEjecting ? dampedWave(ejectSec, 32, 4.5) * 12 : 0;

    applyCamera(
      ctx,
      {
        zoom: camZoom,
        panX: 0,
        panY: 0,
        shakeX: impactShake,
        shakeY: impactShake * 0.5,
      },
      () => {
        // 22..25.6 Match-cut shrinking/sinking curved Earth horizon into flat ground plane
        if (sec < 26.2) {
          ctx.save();
          ctx.globalAlpha *= 1 - smoothstep(24.6, 26.2, sec);
          drawEarthGlobe(ctx, {
            cx: ES_WIDTH * 0.5,
            cy: lerp(405, 1140, easeInOutCubic(diveP)),
            radius: lerp(224, 720, easeInOutCubic(diveP)),
            rotLonDeg: 145,
            worldImg: images?.worldMap,
            atmosphereColor: ES_COLORS.dangerRed,
            sec,
          });
          ctx.restore();
        }

        // Curved Equatorial Ground Plane (Full-Bleed Bedrock)
        const groundIn = smoothstep(24.5, 26.0, sec);
        if (groundIn > 0.01) {
          const gY = 588;
          ctx.save();
          ctx.globalAlpha *= groundIn;

          // Deep bedrock fill cleanly ending above annotation strip (710)
          const bedGrad = ctx.createLinearGradient(0, gY, 0, 700);
          bedGrad.addColorStop(0, isEjecting ? 'rgba(225, 29, 72, 0.25)' : 'rgba(56, 189, 248, 0.16)');
          bedGrad.addColorStop(1, 'rgba(4, 7, 18, 0)');
          ctx.fillStyle = bedGrad;
          ctx.fillRect(0, gY, ES_WIDTH, 112);

          // Bedrock Horizon Line (flashes intense red at instant lock!)
          ctx.strokeStyle = isEjecting ? ES_COLORS.dangerRed : ES_COLORS.oceanCyan;
          ctx.lineWidth = isEjecting ? 4.5 : 3;
          ctx.beginPath();
          ctx.moveTo(80, gY);
          ctx.quadraticCurveTo(ES_WIDTH * 0.5, gY - 18, ES_WIDTH - 80, gY);
          ctx.stroke();

          // Anchor bedrock label
          ctx.textAlign = 'left';
          ctx.font = '800 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = isEjecting ? ES_COLORS.dangerRed : ES_COLORS.oceanCyan;
          ctx.fillText(
            isEjecting ? '地球基岩地壳：瞬间锁死 0 km/h' : '地球赤道地表：正以 465 m/s 共同向东高速运动',
            120,
            630
          );

          // 26.2 .. 32.5s: Minimalist Intuitive Bus Analogy in Upper Sky
          if (sec >= 26.0 && sec < 33.5) {
            const busFade = smoothstep(26.0, 26.8, sec) * (1 - smoothstep(32.2, 33.2, sec));
            ctx.save();
            ctx.globalAlpha *= busFade;
            const busT = smoothstep(26.4, busBrakeSec, sec);
            const busX = lerp(380, 920, easeOutCubic(busT));
            const braked = sec >= busBrakeSec;
            const brDt = Math.max(0, sec - busBrakeSec);

            // Road line
            ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(300, 326);
            ctx.lineTo(1560, 326);
            ctx.stroke();

            // Minimal vector Bus body (tilts forward slightly with damped bounce on braking!)
            ctx.save();
            ctx.translate(busX, 290);
            const tilt = braked ? dampedWave(brDt, 16, 4.5) * 0.10 : 0;
            ctx.rotate(tilt);
            ctx.strokeStyle = ES_COLORS.oceanCyan;
            ctx.fillStyle = 'rgba(14, 24, 52, 0.92)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(-80, -34, 160, 62, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = ES_COLORS.textMain;
            ctx.textAlign = 'center';
            ctx.font = '800 22px "Noto Sans SC", sans-serif';
            ctx.fillText(braked ? '车已刹死' : '匀速公交', 0, -2);
            ctx.restore();

            // Passenger silhouette launching forward out the windshield on brake!
            const flyT = clamp01(brDt / 1.8);
            const px = braked ? lerp(busX + 35, busX + 410, easeOutCubic(flyT)) : busX;
            const py = braked ? 278 - Math.sin(flyT * Math.PI) * 95 + flyT * 42 : 290;
            ctx.fillStyle = ES_COLORS.sunGold;
            ctx.beginPath();
            ctx.arc(px, py - 14, 12, 0, Math.PI * 2);
            ctx.fill();
            if (braked) {
              drawVelocityArrow(ctx, busX + 40, 268, px - 18, py - 14, clamp01(flyT * 1.4), ES_COLORS.dangerRed, 3.5, true);
              drawCalloutPin(
                ctx,
                px,
                py - 28,
                px + 42,
                165,
                '牛顿第一定律（惯性）',
                '车停人没停 · 直接向前飞出',
                ES_COLORS.sunGold,
                smoothstep(0.05, 0.35, flyT),
                'left'
              );
            }
            ctx.restore();
          }

          // Full-Bleed Equatorial Skyline & Debris Shearing Eastward at 33.0s!
          const cityIn = smoothstep(30.5, 31.5, sec);
          if (cityIn > 0.01) {
            ctx.save();
            ctx.globalAlpha *= cityIn;
            // Sheared foundation stumps pinned to locked bedrock (vivid contrast vs airborne upper shards)
            if (isEjecting) {
              for (let s = 0; s < 14; s++) {
                const sx = 200 + s * 112;
                ctx.fillStyle = '#1E293B';
                ctx.strokeStyle = ES_COLORS.dangerRed;
                ctx.lineWidth = 2;
                ctx.fillRect(sx - 20, gY - 22, 40, 20);
                ctx.strokeRect(sx - 20, gY - 22, 40, 20);
              }
            }
            for (const d of CITY_DEBRIS) {
              const tFlight = clamp01(ejectSec / 4.2);
              const dx = isEjecting ? d.vx * ejectSec : 0;
              const dy = isEjecting
                ? d.vy * ejectSec + 0.5 * 82 * ejectSec * ejectSec
                : 0;
              const xPos = d.bx + dx;
              const yPos = gY - d.h * 0.5 - 4 + dy;
              if (xPos < -120 || xPos > ES_WIDTH + 220 || yPos > 720) continue;

              const ang = isEjecting ? d.rotSp * ejectSec : 0;
              // Stretch slightly along velocity (Disney squash & stretch)
              const stretchX = isEjecting ? 1 + Math.min(0.45, ejectSec * 0.25) : 1;

              // Trailing supersonic red smear behind hurled debris
              if (isEjecting && ejectSec < 3.6) {
                ctx.strokeStyle = d.isTower ? 'rgba(244, 63, 94, 0.42)' : 'rgba(252, 211, 77, 0.55)';
                ctx.lineWidth = d.isTower ? 4 : 2.5;
                ctx.beginPath();
                ctx.moveTo(xPos, yPos);
                ctx.lineTo(xPos - Math.min(240, tFlight * 380), yPos + 12);
                ctx.stroke();
              }

              ctx.save();
              ctx.translate(xPos, yPos);
              ctx.rotate(ang);
              ctx.scale(stretchX, 1 / Math.sqrt(stretchX));
              ctx.fillStyle = d.col;
              ctx.strokeStyle = isEjecting ? ES_COLORS.dangerRed : 'rgba(125, 211, 252, 0.45)';
              ctx.lineWidth = d.isTower ? 2 : 1.5;
              ctx.beginPath();
              ctx.rect(-d.w * 0.5, -d.h * 0.5, d.w, d.h);
              ctx.fill();
              if (d.isTower) ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
          }

          // Hero Kinetic Number at 34.2s: 465 m/s ≈ High-Speed Rail x5
          if (sec >= 34.2) {
            drawKineticBigNumber(
              ctx,
              520,
              275,
              '465',
              'm/s 向东飞出',
              '相当于 5 倍高铁正面相撞',
              ES_COLORS.dangerRed,
              smoothstep(34.2, 35.1, sec),
              sec
            );
            drawSlamStamp(ctx, 1180, 260, '地表万物向东抛射!', sec, 36.5, {
              color: ES_COLORS.dangerRed,
              fontSize: 28,
            });
          }

          ctx.restore();
        }
      }
    );

    ctx.restore();
  }

  // Beat C (45.8 .. 60.0s): Pull back to Full Earth for Latitude Survival Scan!
  if (scanSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * scanSwitch;

    const camZ = lerp(0.95, 1.05, smoothstep(45.8, 59.5, sec));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      const gx = 610;
      const gy = 415;
      const gr = 222;
      drawEarthGlobe(ctx, {
        cx: gx,
        cy: gy,
        radius: gr,
        rotLonDeg: 145,
        worldImg: images?.worldMap,
        atmosphereColor: ES_COLORS.oceanCyan,
        sec,
      });

      // Latitude Laser Scanner sweeping smoothly from Equator (0 deg -> y=gy) up to North Pole (90 deg -> y=gy-gr)!
      const scanP = smoothstep(46.2, 54.0, sec);
      const scanY = lerp(gy, gy - gr + 6, scanP);

      ctx.save();
      ctx.strokeStyle = scanP > 0.85 ? ES_COLORS.safeGreen : ES_COLORS.sunGold;
      ctx.lineWidth = 3;
      ctx.shadowColor = scanP > 0.85 ? ES_COLORS.safeGreen : ES_COLORS.sunGold;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(gx - gr - 45, scanY);
      ctx.lineTo(gx + gr + 45, scanY);
      ctx.stroke();
      ctx.restore();

      // Axis line showing 0 speed at poles
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(gx, gy - gr - 30);
      ctx.lineTo(gx, gy + gr + 25);
      ctx.stroke();
      ctx.setLineDash([]);

      // Progressive Latitude Speed Callouts (borderless pins right in open dark space!)
      const pins = [
        { latY: gy, ty: 525, title: '赤道 0° · 1,670 km/h', sub: '瞬间粉身碎骨', col: ES_COLORS.dangerRed, at: 46.2 },
        { latY: gy - gr * 0.64, ty: 385, title: '北京 40°N · 1,280 km/h', sub: '仍高于音速直接起飞', col: ES_COLORS.solarAmber, at: 47.4 },
        { latY: gy - gr * 0.78, ty: 270, title: '伦敦 51°N · 1,040 km/h', sub: '同样逃不过超音速抛射', col: ES_COLORS.oceanCyan, at: 49.0 },
        { latY: gy - gr + 4, ty: 175, title: '南北极点 90° · 0 km/h', sub: '轴心线速度为零 · 唯一站稳区', col: ES_COLORS.safeGreen, at: 51.4 },
      ];
      for (const pn of pins) {
        const pIn = smoothstep(pn.at, pn.at + 0.75, sec);
        if (pIn <= 0.01) continue;
        drawCalloutPin(ctx, gx + 40, pn.latY, 1080, pn.ty, pn.title, pn.sub, pn.col, pIn, 'left');
      }

      // Pulsing safe green beacon at North Pole once scanned!
      if (sec >= 52.0) {
        drawShockwaveRing(ctx, gx, gy - gr + 4, (sec - 52.0) % 2.0, 75, ES_COLORS.safeGreen, 1.6);
      }
    });

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct3WindAndTsunami(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: ESImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const waveSwitch = smoothstep(79.5, 81.2, sec);

  // Beat A (60 .. 80.5s): Supersonic Atmosphere Shear + Scale Comparison Bar (Typhoon vs Earth Wind)
  if (1 - waveSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - waveSwitch);

    const camZ = lerp(1.0, 1.07, smoothstep(60.0, 79.0, sec));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      const gx = 560;
      const gy = 415;
      const gr = 216;

      drawEarthGlobe(ctx, {
        cx: gx,
        cy: gy,
        radius: gr,
        rotLonDeg: 145,
        worldImg: images?.worldMap,
        atmosphereColor: ES_COLORS.dangerRed,
        sec,
      });

      // 64 Supersonic Atmospheric Wind Streamlines ripping Eastward over locked planet!
      const windIntensity = smoothstep(61.0, 65.5, sec);
      if (windIntensity > 0.01) {
        ctx.save();
        for (const ws of WIND_STREAMLINES) {
          const yOffset = ws.yNorm * gr * 0.94;
          const halfSpan = Math.sqrt(Math.max(0, gr * gr - yOffset * yOffset));
          const frac = ((sec - 60.0) * ws.speed + ws.phase) % 1;
          const sx = lerp(gx - halfSpan - 60, gx + halfSpan + 160, frac);
          const sy = gy + yOffset;

          const grad = ctx.createLinearGradient(sx - ws.len, sy, sx, sy);
          grad.addColorStop(0, 'rgba(244, 63, 94, 0)');
          grad.addColorStop(0.6, `rgba(252, 211, 77, ${(0.65 * windIntensity).toFixed(2)})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${(0.92 * windIntensity).toFixed(2)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx - ws.len, sy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Open-Space Scale Duel Comparison (Typhoon 300 vs Supersonic Atmosphere 1,670)
      const cmpIn = smoothstep(66.5, 68.5, sec);
      if (cmpIn > 0.01) {
        ctx.save();
        ctx.globalAlpha *= cmpIn;

        const baseX = 1040;
        ctx.textAlign = 'left';
        ctx.font = '800 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle = ES_COLORS.oceanCyan;
        ctx.fillText('地球史上最强台风  ~300 km/h', baseX, 275);

        const w1 = 620 * (300 / 1670) * easeOutCubic(clamp01((sec - 67.0) / 0.8));
        ctx.fillStyle = ES_COLORS.oceanCyan;
        ctx.beginPath();
        ctx.roundRect(baseX, 300, w1, 28, 8);
        ctx.fill();

        const bar2P = easeOutCubic(clamp01((sec - 67.6) / 2.2));
        const shake = sec > 69.4 && sec < 71.2 ? dampedWave(sec - 69.5, 28, 5) * 6 : 0;
        ctx.font = '900 30px "Noto Sans SC", sans-serif';
        ctx.fillStyle = ES_COLORS.dangerRed;
        ctx.fillText('停转后全球音爆狂风  1,670 km/h（5.5 倍台风!）', baseX + shake, 405);

        ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.beginPath();
        ctx.roundRect(baseX, 434, 680, 42, 10);
        ctx.fill();

        const barGrad = ctx.createLinearGradient(baseX, 0, baseX + 680, 0);
        barGrad.addColorStop(0, ES_COLORS.solarAmber);
        barGrad.addColorStop(1, ES_COLORS.dangerRed);
        ctx.fillStyle = barGrad;
        ctx.beginPath();
        ctx.roundRect(baseX, 434, 680 * bar2P, 42, 10);
        ctx.fill();

        const fireIn = smoothstep(75.2, 76.2, sec);
        if (fireIn > 0.01) {
          ctx.save();
          ctx.globalAlpha *= fireIn;
          ctx.font = '700 24px "Noto Sans SC", sans-serif';
          ctx.fillStyle = ES_COLORS.sunGold;
          ctx.fillText('空气与地表剧烈摩擦 → 剥去表土并点燃全球大火', baseX, 530);
          ctx.restore();
        }
        ctx.restore();
      }
    });

    ctx.restore();
  }

  // Beat B (80.0 .. 96.0s): Full-Bleed Multi-Kilometer Mega-Tsunami Flooding East Coast
  if (waveSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * waveSwitch;

    const waveSurge = smoothstep(81.0, 91.5, sec);
    const camZ = lerp(1.0, 1.06, smoothstep(80.0, 95.5, sec));

    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      const floorY = 635;

      // Continental Shelf & Coastal Highland Silhouette (Right side: x 980..1920)
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(940, floorY);
      ctx.lineTo(1060, 560);
      ctx.lineTo(1320, 550);
      ctx.lineTo(1560, 465);
      ctx.lineTo(1920, 450);
      ctx.lineTo(1920, 720);
      ctx.lineTo(0, 720);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny coastal skyscrapers about to be dwarfed by kilometer-high water walls
      for (let i = 0; i < 6; i++) {
        const tx = 1090 + i * 38;
        const th = 42 + (i % 3) * 20;
        ctx.fillStyle = '#334155';
        ctx.fillRect(tx, 554 - th, 22, th);
      }

      // 3 Layered Surging Ocean Wave Walls roaring East!
      const layers = [
        { offset: 0, h: 320, col: 'rgba(14, 165, 233, 0.42)', crest: '#7DD3FC' },
        { offset: 0.12, h: 375, col: 'rgba(56, 189, 248, 0.58)', crest: '#BAE6FD' },
        { offset: 0.24, h: 410, col: 'rgba(2, 132, 199, 0.76)', crest: '#FFFFFF' },
      ];
      for (let li = 0; li < layers.length; li++) {
        const L = layers[li];
        const frontX = lerp(520, 1820, easeInOutCubic(clamp01(waveSurge - L.offset * 0.4)));
        const waveH = L.h * smoothstep(0, 0.35, waveSurge + 0.15);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, floorY + 60);
        ctx.lineTo(0, floorY - waveH * 0.45);
        // Swelling water wall curling cleanly east
        ctx.bezierCurveTo(
          frontX * 0.55,
          floorY - waveH * 0.85,
          frontX - 110,
          floorY - waveH * 1.12,
          frontX,
          floorY - waveH * 0.65
        );
        ctx.quadraticCurveTo(frontX + 45, floorY - 30, frontX + 120, floorY + 20);
        ctx.lineTo(0, floorY + 60);
        ctx.closePath();
        ctx.fillStyle = L.col;
        ctx.fill();

        // Luminous white foam crest stroke
        ctx.strokeStyle = L.crest;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, frontX - 240), floorY - waveH * 0.86);
        ctx.quadraticCurveTo(frontX - 60, floorY - waveH * 1.06, frontX, floorY - waveH * 0.65);
        ctx.stroke();
        ctx.restore();
      }

      // Spray Foam Particles exploding ahead of advancing crest
      const leadX = lerp(520, 1780, easeInOutCubic(waveSurge));
      for (const sp of SPRAY_PARTICLES) {
        const px = leadX - 90 + sp.rx * 220 + ((sec * sp.vx * 55) % 140);
        const py = 260 + sp.ry * 340 + Math.sin(sec * 5 + sp.rx * 10) * 14;
        if (px > ES_WIDTH - 40) continue;
        ctx.beginPath();
        ctx.arc(px, py, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.fill();
      }

      // Dramatic Scale Callout Pin above crest
      drawCalloutPin(
        ctx,
        Math.min(1500, Math.max(660, leadX - 40)),
        270,
        540,
        215,
        '数公里高超级海啸墙',
        '亿万吨海水惯性东涌 · 横扫整片大陆内陆',
        ES_COLORS.sunGold,
        smoothstep(82.5, 84.5, sec),
        'right'
      );
    });

    ctx.restore();
  }

  ctx.restore();
}
