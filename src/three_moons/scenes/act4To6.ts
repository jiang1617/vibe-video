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
  mulberry32,
  smoothstep,
  TMImageMap,
} from '../canvasHelpers';
import {
  TM_COLORS,
  TM_CUE_TIMES,
  TM_DURATION_SEC,
} from '../constants';

const COLLISION_SPARKS = (() => {
  const rng = mulberry32(4041);
  return Array.from({ length: 48 }, () => {
    const a = rng() * Math.PI * 2;
    const sp = 0.5 + rng() * 1.4;
    return { dx: Math.cos(a) * sp, dy: Math.sin(a) * sp, r: 2 + rng() * 3.5 };
  });
})();

const METEOR_STREAKS = (() => {
  const rng = mulberry32(5501);
  return Array.from({ length: 16 }, () => ({
    x: rng(),
    phase: rng(),
    speed: 0.7 + rng() * 0.9,
  }));
})();

export function drawAct4ThreeBodyChaos(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tC1 = TM_CUE_TIMES.c22_chaos1.startSec;
  const tC3 = TM_CUE_TIMES.c24_chaos3.startSec;
  const tF1 = TM_CUE_TIMES.c25_fate1.startSec;
  const tF2 = TM_CUE_TIMES.c26_fate2.startSec;
  const tF3 = TM_CUE_TIMES.c27_fate3.startSec;

  const ejectP = smoothstep(tF1, tF1 + 2.5, sec);
  const boomAt = tF2 + 1.05;
  const dtBoom = sec - boomAt;
  const boomShake = dtBoom > 0 ? dampedWave(dtBoom, 20, 4.2) * 11 : 0;
  const spiralP = smoothstep(tF3 - 0.2, tF3 + 3.0, sec);

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(0.96, 1.05, smoothstep(tC1, tF3, sec)),
      panX: lerp(25, -20, smoothstep(tF1, tF3, sec)),
      panY: 0,
      shakeX: boomShake * 0.4,
      shakeY: boomShake,
    },
    () => {
      const cx = 735;
      const cy = 475;

      // Dashed chaotic perturbation instability boundary + inner Roche limit danger halo
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 420, 290, 0.08, 0, Math.PI * 2);
      ctx.stroke();

      // Roche Limit red ring pulsing tightly around Earth
      const rocheAlpha = 0.25 + 0.55 * spiralP;
      ctx.strokeStyle = `rgba(244, 63, 94, ${rocheAlpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 152, 60, -0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner moon spirals steadily inward toward Roche limit
      const inRx = lerp(225, 146, spiralP);
      const inRy = lerp(74, 48, spiralP);
      const inAngle = sec * lerp(1.6, 2.8, spiralP);

      // Outer icy moon follows normal orbit -> hyperbola gravitational slingshot upward-right!
      const outPos =
        ejectP > 0.01
          ? {
              x: lerp(Math.cos(sec * 0.7) * 350, 920, easeInOutCubic(ejectP)),
              y: lerp(Math.sin(sec * 0.7) * 115, -480, easeInOutCubic(ejectP)),
              z: 0.4,
            }
          : undefined;

      // Middle moon & stray body meet at (cx + 240, cy - 82) for mid-air collision!
      const preCollT = clamp01((sec - tC1) / Math.max(1.0, boomAt - tC1));
      const midPos =
        dtBoom < 0.05
          ? {
              x: lerp(-255, 240, easeInOutCubic(preCollT)),
              y: lerp(85, -82, easeInOutCubic(preCollT)),
              z: 0.5,
            }
          : { x: 9999, y: 9999, z: -1 };

      drawOrbitingThreeMoonsSystem(
        ctx,
        cx,
        cy,
        {
          radius: 96,
          rotLonDeg: sec * 24,
          worldImg: images.worldMap,
        },
        [
          {
            orbitRx: inRx,
            orbitRy: inRy,
            orbitTilt: -0.14,
            angle: inAngle,
            radius: 28,
            img: images.moonTex2k,
            equirectangularShift: sec * 0.1,
            orbitStrokeColor: 'rgba(244, 63, 94, 0.55)',
            tag: spiralP > 0.35 ? '失稳内旋失控' : '内侧近月',
            tagColor: TM_COLORS.rocheRed,
          },
          ...(dtBoom < 0.15
            ? [
                {
                  orbitRx: 0,
                  orbitRy: 0,
                  angle: 0,
                  radius: 25,
                  img: images.moonFull,
                  customPos: midPos,
                  tag: '交错危险轨',
                  tagColor: TM_COLORS.coronaGold,
                },
              ]
            : []),
          ...(ejectP < 0.98
            ? [
                {
                  orbitRx: 350,
                  orbitRy: 115,
                  angle: sec * 0.7 + 1.5,
                  radius: 23,
                  img: images.europaIcy,
                  fullIllum: true,
                  customPos: outPos,
                  orbitStrokeColor: 'rgba(125, 211, 252, 0.35)',
                  tag: ejectP > 0.15 ? '引力弹弓甩飞!' : '外侧冰月',
                  tagColor: TM_COLORS.iceBlue,
                },
              ]
            : []),
        ],
        { sec }
      );

      // Slingshot hyperbola trajectory tail
      if (ejectP > 0.05) {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(cx + 220, cy - 30);
        ctx.quadraticCurveTo(cx + 420, cy - 160, cx + 680, cy - 350);
        ctx.stroke();
        ctx.restore();
      }

      // Fiery dual-moon collision explosion at (cx + 240, cy - 82)!
      if (dtBoom >= 0 && dtBoom < 3.6) {
        const bx = cx + 240;
        const by = cy - 82;
        drawShockwaveRing(ctx, bx, by, dtBoom, 260, TM_COLORS.coronaGold, 1.3);
        drawShockwaveRing(ctx, bx, by, dtBoom - 0.12, 185, TM_COLORS.rocheRed, 1.1);

        const sparksAlpha = Math.max(0, 1 - dtBoom / 3.4);
        ctx.save();
        ctx.globalAlpha *= sparksAlpha;
        for (const sp of COLLISION_SPARKS) {
          const sx = bx + sp.dx * dtBoom * 125;
          const sy = by + sp.dy * dtBoom * 125;
          ctx.fillStyle = sp.r > 3.6 ? TM_COLORS.coronaGold : TM_COLORS.magmaOrange;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Right Stage: Hill Sphere Comparison -> Three-Body Chaos Scorecard (zero overlaps!)
      if (sec < tF1 - 0.2) {
        drawKineticBigNumber(
          ctx,
          1430,
          365,
          '5300万:150万',
          '木星 vs 地球希尔球(km)',
          '狭小引力空间容不下三颗大卫星',
          TM_COLORS.tideCyan,
          smoothstep(tC1, tC1 + 0.8, sec),
          sec
        );
      } else {
        drawCalloutPin(
          ctx,
          cx + 315,
          cy - 185,
          1265,
          255,
          '结局 01 · 引力弹弓甩出系统',
          '沦为威胁地球的流浪天体',
          TM_COLORS.iceBlue,
          smoothstep(tF1, tF1 + 0.6, sec),
          'left'
        );
        drawCalloutPin(
          ctx,
          cx + 240,
          cy - 82,
          1265,
          415,
          '结局 02 · 双月迎头相撞粉碎',
          '高温岩浆碎片化作流星火雨',
          TM_COLORS.coronaGold,
          smoothstep(tF2, tF2 + 0.6, sec),
          'left'
        );
        drawCalloutPin(
          ctx,
          cx + 150,
          cy + 45,
          1265,
          575,
          '结局 03 · 失稳螺旋坠向地球',
          '即将撞上最致命的引力红线……',
          TM_COLORS.rocheRed,
          smoothstep(tF3, tF3 + 0.6, sec),
          'left'
        );
      }

      if (sec >= tC3 && sec < tF1) {
        drawFloatingPill(
          ctx,
          1465,
          585,
          '三体混沌终局 · 注定无法长期共存',
          '#FFFFFF',
          'rgba(159, 18, 57, 0.90)',
          TM_COLORS.rocheRed,
          23
        );
      }
    }
  );
  ctx.restore();
}

export function drawAct5RocheLimitAndRing(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tR1 = TM_CUE_TIMES.c28_roche1.startSec;
  const tR2 = TM_CUE_TIMES.c29_roche2.startSec;
  const tR3 = TM_CUE_TIMES.c30_roche3.startSec;
  const tRing1 = TM_CUE_TIMES.c31_ring1.startSec;
  const tRing2 = TM_CUE_TIMES.c32_ring2.startSec;
  const tRing3 = TM_CUE_TIMES.c33_ring3.startSec;

  const shatterAt = tR3 + 0.85;
  const dtShatter = sec - shatterAt;
  const ringExpand = smoothstep(shatterAt - 0.1, shatterAt + 2.1, sec);
  const iceFreeze = smoothstep(tRing1, tRing2 + 1.2, sec);
  const boomShake = dtShatter > 0 ? dampedWave(dtShatter, 22, 3.8) * 14 : 0;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(1.06, 0.99, ringExpand),
      panX: lerp(30, -15, iceFreeze),
      panY: 0,
      shakeX: boomShake * 0.45,
      shakeY: boomShake,
    },
    () => {
      const gx = 755;
      const gy = 475;
      const er = 175;
      const ringTilt = -0.25;

      // Dashed 18,000 km Roche limit perimeter pulsing crimson before moon shreds
      if (dtShatter < 1.8) {
        const limA = 1 - smoothstep(0.6, 1.8, dtShatter);
        ctx.save();
        ctx.globalAlpha *= limA;
        ctx.strokeStyle = TM_COLORS.rocheRed;
        ctx.lineWidth = 3.2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.ellipse(gx, gy, er * 1.72, er * 0.56, ringTilt, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TM_COLORS.rocheRed;
        ctx.textAlign = 'center';
        ctx.fillText('18,000 km 洛希极限红线', gx - 245, gy - 125);
        ctx.restore();
      }

      // Approaching / Tidally Elongated Moon right before shatter!
      const moonApproach = clamp01((sec - tR1) / Math.max(1.2, shatterAt - tR1));
      const moonPx = gx - lerp(355, 255, easeInOutCubic(moonApproach));
      const moonPy = gy + lerp(-65, -22, easeInOutCubic(moonApproach));
      const stretch = 1 + smoothstep(tR2 - 0.3, shatterAt, sec) * 0.38;

      const earthAndRingMoons = [];
      if (dtShatter < 0.35) {
        earthAndRingMoons.push({
          orbitRx: 0,
          orbitRy: 0,
          angle: 0,
          radius: 42,
          img: images.moonTex2k,
          equirectangularShift: sec * 0.08,
          customPos: { x: (moonPx - gx) * stretch, y: moonPy - gy, z: 0.35 },
          glowColor: 'rgba(244, 63, 94, 0.45)',
        });
      }

      drawOrbitingThreeMoonsSystem(
        ctx,
        gx,
        gy,
        {
          radius: er,
          rotLonDeg: sec * 22,
          worldImg: images.worldMap,
          ringShadowBand:
            ringExpand > 0.15
              ? { tiltRad: ringTilt, alpha: ringExpand * (0.45 + 0.55 * iceFreeze) }
              : undefined,
        },
        earthAndRingMoons,
        {
          sec,
          ringProgress: ringExpand,
          ringTiltRad: ringTilt,
        }
      );

      // Tidal breakup explosion rings right at moon location!
      drawShockwaveRing(ctx, moonPx, moonPy, dtShatter, 260, TM_COLORS.coronaGold, 1.25);
      drawShockwaveRing(ctx, moonPx, moonPy, dtShatter - 0.14, 195, TM_COLORS.rocheRed, 1.0);

      // Fiery meteor streaks slashing across upper atmosphere during Ring Winter (c33_ring3)
      if (sec >= tRing3 - 0.4) {
        const mAlpha = smoothstep(tRing3 - 0.4, tRing3 + 0.5, sec);
        ctx.save();
        ctx.globalAlpha *= mAlpha;
        for (const ms of METEOR_STREAKS) {
          const p = (sec * ms.speed + ms.phase) % 1;
          const x0 = gx - 260 + ms.x * 520;
          const y0 = 215 + p * 340;
          ctx.strokeStyle = 'rgba(252, 211, 77, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 - 24, y0 - 18);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Right Stage Progressive Metrics & Callouts
      if (dtShatter < 0.5) {
        drawKineticBigNumber(
          ctx,
          1490,
          365,
          '18,000 km',
          '洛希极限（2.44 R⊕）',
          '潮汐撕拉力压倒月球自引力',
          TM_COLORS.rocheRed,
          smoothstep(tR1, tR1 + 0.7, sec),
          sec
        );
      } else {
        drawKineticBigNumber(
          ctx,
          1495,
          325,
          iceFreeze > 0.4 ? '全球骤冷' : '行星光环',
          iceFreeze > 0.4 ? '环影遮日触发冰期' : '整颗卫星碾碎成环',
          '每条美丽光环都是天体坟场',
          iceFreeze > 0.4 ? TM_COLORS.iceBlue : TM_COLORS.coronaGold,
          clamp01((dtShatter - 0.1) / 0.7),
          sec
        );

        drawCalloutPin(
          ctx,
          gx + 135,
          gy + 22,
          1275,
          535,
          '赤道千里永夜黑影带',
          '阳光遭冰岩环剧烈截留降温',
          TM_COLORS.iceBlue,
          smoothstep(tRing2 - 0.2, tRing2 + 0.6, sec),
          'left'
        );

        drawCalloutPin(
          ctx,
          gx + 215,
          gy - 45,
          1275,
          645,
          '近地轨道卫星全灭',
          '百年碎石流星雨封锁太空航线',
          TM_COLORS.rocheRed,
          smoothstep(tRing3 - 0.2, tRing3 + 0.6, sec),
          'left'
        );
      }
    }
  );
  ctx.restore();
}

export function drawAct6MinimoonsAndOurMoon(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: TMImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tReal1 = TM_CUE_TIMES.c34_real1.startSec;
  const tReal2 = TM_CUE_TIMES.c35_real2.startSec;
  const tReal3 = TM_CUE_TIMES.c36_real3.startSec;
  const tAxis = TM_CUE_TIMES.c37_axis.startSec;
  const tOut1 = TM_CUE_TIMES.c38_outro1.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  const outroFade = smoothstep(tAxis - 0.45, tAxis + 0.75, sec);

  // ===================== PHASE A: REAL EARTH MINIMOONS (2024 PT5 & KAMO'OALEWA) =====================
  if (sec < tAxis + 0.6) {
    const fadeOut = 1 - outroFade;
    ctx.save();
    ctx.globalAlpha *= fadeOut;

    applyCamera(
      ctx,
      {
        zoom: lerp(1.0, 1.05, clamp01((sec - tReal1) / 11.0)),
        panX: 0,
        panY: 0,
      },
      () => {
        const gx = 740;
        const gy = 475;

        drawOrbitingThreeMoonsSystem(
          ctx,
          gx,
          gy,
          {
            radius: 138,
            rotLonDeg: 0,
            useApolloPhoto: true,
            apolloImg: images.apolloEarth,
          },
          [
            {
              orbitRx: 285,
              orbitRy: 112,
              orbitTilt: -0.08,
              angle: sec * 0.75 + 0.6,
              radius: 36,
              img: images.moonFull,
              fullIllum: true,
              orbitStrokeColor: 'rgba(226, 232, 240, 0.42)',
              tag: '主月球 · 3,474 km',
              tagColor: TM_COLORS.lunarSilver,
            },
          ],
          { sec }
        );

        // Micro-pinpoint co-orbital satellites (2024 PT5 & Kamo'oalewa) in distinct golden loops
        const pM = smoothstep(tReal2 - 0.3, tReal2 + 0.6, sec);
        if (pM > 0.02) {
          ctx.save();
          ctx.globalAlpha *= pM;

          // Horseshoe / temporary capture arc for 2024 PT5
          ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.ellipse(gx - 35, gy - 15, 225, 165, 0.35, -0.7, 2.2);
          ctx.stroke();
          ctx.setLineDash([]);

          const ptA = lerp(-0.5, 1.8, clamp01((sec - tReal2) / 7.5));
          const ptX = gx - 35 + Math.cos(ptA) * 225;
          const ptY = gy - 15 + Math.sin(ptA) * 165;
          ctx.fillStyle = TM_COLORS.coronaGold;
          ctx.shadowColor = TM_COLORS.coronaGold;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(ptX, ptY, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          drawCalloutPin(
            ctx,
            ptX,
            ptY,
            1220,
            305,
            '2024 PT5（迷你月 · ~11 米）',
            '2024 年短暂伴飞地球两个月',
            TM_COLORS.coronaGold,
            1,
            'left'
          );

          // Quasi-satellite Kamo'oalewa dot
          const kX = gx + 195;
          const kY = gy + 150;
          ctx.fillStyle = TM_COLORS.tideCyan;
          ctx.beginPath();
          ctx.arc(kX, kY, 6.5, 0, Math.PI * 2);
          ctx.fill();

          drawCalloutPin(
            ctx,
            kX,
            kY,
            1220,
            455,
            '震荡天星 Kamoʻoalewa（天问二号目标）',
            '仅 40~100 米宽，疑似古老月球撞击碎片',
            TM_COLORS.iceBlue,
            1,
            'left'
          );
          ctx.restore();
        }

        if (sec >= tReal3 - 0.3) {
          drawFloatingPill(
            ctx,
            1465,
            610,
            '体积微乎其微 · 不扰乱地球半毫潮汐',
            TM_COLORS.starEmerald,
            'rgba(4, 15, 28, 0.92)',
            TM_COLORS.starEmerald,
            23
          );
        }
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: UNIQUE 23.4° GYRO MOON & SERENE ENDING =====================
  if (sec >= tAxis - 0.45) {
    const fin = outroFade;
    const tailProg = clamp01((sec - tOut1) / Math.max(2.0, TM_DURATION_SEC - tOut1));

    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(1.06, 0.97, easeOutCubic(tailProg)),
        panX: 0,
        panY: 0,
      },
      () => {
        const cx = 960;
        const cy = 355;
        const er = 152;
        const tilt = (23.4 * Math.PI) / 180;

        // Golden Gyroscopic 23.4-degree Earth Rotation Axis anchored by our One Moon!
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.strokeStyle = 'rgba(252, 211, 77, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(0, -er * 1.42);
        ctx.lineTo(0, er * 1.42);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        drawOrbitingThreeMoonsSystem(
          ctx,
          cx,
          cy,
          {
            radius: er,
            rotLonDeg: 0,
            useApolloPhoto: true,
            apolloImg: images.apolloEarth,
            axialTiltRad: tilt,
          },
          [
            {
              orbitRx: 355,
              orbitRy: 84,
              orbitTilt: -0.06,
              angle: -0.22 + (sec - tAxis) * 0.045,
              radius: 42,
              img: images.moonFull,
              fullIllum: true,
              orbitStrokeColor: 'rgba(226, 232, 240, 0.35)',
            },
          ],
          { sec }
        );

        // 23.4° badge floating gracefully beside polar axis
        drawFloatingPill(
          ctx,
          cx + 150,
          cy - er * 1.25,
          '黄赤交角 23.4° · 四季稳定之锚',
          TM_COLORS.coronaGold,
          'rgba(4, 7, 18, 0.88)',
          'rgba(252, 211, 77, 0.55)',
          22
        );

        // Closing Poetic Headline echoing the Title
        drawBrushRevealText(
          ctx,
          '唯一恰到好处的月亮，守住了四季与星河',
          960,
          590,
          smoothstep(tOut1 - 0.1, tOut1 + 1.5, sec),
          {
            font: '900 50px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
            fillStyle: TM_COLORS.coronaGold,
            glowTipColor: '#FFFFFF',
          }
        );

        // Clean Academic Sources & NASA Attribution (>= 22px, zero collision with y=850..1030 subtitle!)
        const refAlpha = smoothstep(tOut1 + 1.8, tOut1 + 3.4, sec);
        ctx.save();
        ctx.globalAlpha *= refAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '700 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TM_COLORS.textSub;
        ctx.fillText(
          '物理依据: 地球希尔球 (~1.5×10⁶ km) · 潮汐三次方反比 · 流体洛希极限 (2.44 R⊕) · 2024 PT5 & 震荡天星',
          960,
          682
        );

        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TM_COLORS.textMuted;
        ctx.fillText(
          '实拍图源: NASA Apollo 17 & Galileo Io/Europa (PD) · FullMoon2010 & 2017 Eclipse (CC BY-SA) · Moon2K (CC BY 4.0)',
          960,
          722
        );

        ctx.fillStyle = 'rgba(252, 211, 77, 0.78)';
        ctx.fillText(
          '三维轨道比例、海啸高度及地球行星环冷期均经天体物理推演示意缩放，非实尺度等比呈现',
          960,
          762
        );
        ctx.restore();
      }
    );

    ctx.restore();
  }

  ctx.restore();
}
