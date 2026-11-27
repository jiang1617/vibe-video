import {
  applyPoseCamera,
  clamp01,
  dampedWave,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  SceneCameraPose,
  smoothstep,
  SPRING_POP,
  springCurve,
} from '../motionEngine';
import {
  drawBrushRevealTitle,
  drawGlowingPill,
  drawKineticMetricHero,
  drawSatelliteShowcaseFrame,
  drawSpringCalloutPin,
  TPImageMap,
} from '../canvasHelpers';
import { TP_COLORS, TP_CUE_TIMES, TP_DURATION_SEC } from '../constants';

export function drawAct4AsianWaterTowerCollapse(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const t1 = TP_CUE_TIMES.c21_tower1.startSec;
  const t2 = TP_CUE_TIMES.c22_tower2.startSec;
  const t3 = TP_CUE_TIMES.c23_tower3.startSec;
  const t4 = TP_CUE_TIMES.c24_tower4.startSec;
  const t5 = TP_CUE_TIMES.c25_tower5.startSec;

  const dryP = easeInOutCubic(smoothstep(t2 - 0.1, t4 + 0.8, sec));
  const riverPulse = smoothstep(t1, t1 + 1.0, sec);
  const subTremor = sec >= t4 && sec < t4 + 1.0 ? dampedWave(sec - t4, 20, 4.4) * 7 : 0;

  applyPoseCamera(ctx, pose, 0, 0, subTremor * 0.3, subTremor, () => {
    const cx = 605;
    const cy = 435;
    const rad = 180;

    // 1. Central "Asian Water Tower" Circular Glacial Medallion (drains blue -> dry silt ochre)
    const popS = springCurve(sec - t1 + 0.25, SPRING_POP.k, SPRING_POP.d);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(Math.max(0.65, popS), Math.max(0.65, popS));

    const aura = ctx.createRadialGradient(0, 0, rad * 0.7, 0, 0, rad * 1.48);
    aura.addColorStop(
      0,
      dryP > 0.45 ? 'rgba(251, 146, 60, 0.32)' : 'rgba(56, 189, 248, 0.42)'
    );
    aura.addColorStop(1, 'rgba(4, 7, 17, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.clip();

    if (images.tibetLakes && images.tibetLakes.complete) {
      const iw = images.tibetLakes.naturalWidth;
      const ih = images.tibetLakes.naturalHeight;
      const sc = Math.max((rad * 2.15) / iw, (rad * 2.15) / ih);
      ctx.drawImage(images.tibetLakes, -iw * sc * 0.5, -ih * sc * 0.5, iw * sc, ih * sc);
    } else {
      ctx.fillStyle = '#0B243D';
      ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
    }

    // Dry sediment & amber drought tint creeping upward inside medallion
    ctx.fillStyle = `rgba(180, 83, 9, ${(dryP * 0.52).toFixed(2)})`;
    ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
    ctx.restore();

    ctx.strokeStyle = dryP > 0.45 ? TP_COLORS.desertOchre : TP_COLORS.glacierIce;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Medallion top & bottom readout tags (cleanly separated from rivers)
    ctx.font = '800 23px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const centerTag = dryP > 0.5 ? '冰川融尽 · 储水归零' : '青藏高原 · 亚洲水塔';
    const ctw = ctx.measureText(centerTag).width + 28;
    ctx.fillStyle = 'rgba(4, 9, 20, 0.90)';
    ctx.strokeStyle = dryP > 0.5 ? TP_COLORS.desertRed : TP_COLORS.glacierIce;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-ctw * 0.5, -18, ctw, 36, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dryP > 0.5 ? TP_COLORS.desertOchre : '#FFFFFF';
    ctx.fillText(centerTag, 0, 0);
    ctx.restore();

    // 2. Five Great Radiating River Networks (strictly inside x=140..1030, y=200..665)
    const rivers = [
      {
        name: '黄河 → 华北平原',
        sx: cx + 140,
        sy: cy - 95,
        mx: 785,
        my: 245,
        ex: 955,
        ey: 280,
        align: 'center' as const,
      },
      {
        name: '长江 → 东海入海',
        sx: cx + 185,
        sy: cy - 10,
        mx: 840,
        my: 445,
        ex: 995,
        ey: 425,
        align: 'center' as const,
      },
      {
        name: '澜沧江-湄公河',
        sx: cx + 130,
        sy: cy + 125,
        mx: 750,
        my: 585,
        ex: 880,
        ey: 642,
        align: 'center' as const,
      },
      {
        name: '恒河 → 孟加拉湾',
        sx: cx - 75,
        sy: cy + 165,
        mx: 435,
        my: 610,
        ex: 350,
        ey: 650,
        align: 'center' as const,
      },
      {
        name: '印度河 → 阿拉伯海',
        sx: cx - 170,
        sy: cy + 40,
        mx: 335,
        my: 495,
        ex: 295,
        ey: 575,
        align: 'center' as const,
      },
    ];

    for (let i = 0; i < rivers.length; i++) {
      const r = rivers[i];
      const rp = clamp01(riverPulse * 1.4 - i * 0.12);
      if (rp <= 0.02) continue;

      const curDry = clamp01(dryP * 1.25 - i * 0.08);
      ctx.save();
      ctx.globalAlpha *= rp;

      // River channel trace
      ctx.strokeStyle =
        curDry > 0.55
          ? 'rgba(244, 63, 94, 0.72)'
          : 'rgba(56, 189, 248, 0.88)';
      ctx.lineWidth = lerp(5.5, 2.2, curDry);
      if (curDry > 0.45) ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(r.sx, r.sy);
      ctx.quadraticCurveTo(
        r.mx,
        r.my,
        lerp(r.sx, r.ex, easeOutCubic(rp)),
        lerp(r.sy, r.ey, easeOutCubic(rp))
      );
      ctx.stroke();
      ctx.setLineDash([]);

      // Flowing water bead (slows & fades cleanly as glaciers vanish!)
      if (curDry < 0.88) {
        const u = (sec * 0.55 + i * 0.19) % 1;
        const mu = 1 - u;
        const bx = mu * mu * r.sx + 2 * mu * u * r.mx + u * u * r.ex;
        const by = mu * mu * r.sy + 2 * mu * u * r.my + u * u * r.ey;
        ctx.globalAlpha *= 1 - curDry;
        ctx.fillStyle = '#E0F2FE';
        ctx.shadowColor = TP_COLORS.monsoonCyan;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (rp > 0.75) {
        ctx.globalAlpha = rp;
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = curDry > 0.55 ? TP_COLORS.desertOchre : TP_COLORS.glacierIce;
        ctx.textAlign = r.align;
        ctx.fillText(
          r.name,
          r.ex,
          r.ey + (r.ey < cy ? -20 : 24)
        );
      }
      ctx.restore();
    }

    // 3. Right Stage: Hydrological Crisis Metrics & Consequences
    drawKineticMetricHero(
      ctx,
      1445,
      300,
      dryP > 0.45 ? '近 20 亿人' : '5 大水系',
      dryP > 0.45 ? '失去稳定冰川与季风双重补给' : '冰川冻土湖泊随海拔同步归零',
      dryP > 0.45
        ? '旱季河床干涸龟裂 · 大河退化为内流季节河'
        : '4,500m 固态水库塌陷，枯水期再无融雪缓冲',
      dryP > 0.45 ? TP_COLORS.desertRed : TP_COLORS.monsoonCyan,
      sec - t1,
      sec
    );

    drawSpringCalloutPin(
      ctx,
      955,
      425,
      1180,
      515,
      '从泛滥大河到季节性断流',
      '华北、长江与恒河冲积农业区同时丧失灌溉底座',
      TP_COLORS.imperialAmber,
      sec - t5 + 0.4,
      'left'
    );

    drawGlowingPill(
      ctx,
      1445,
      610,
      '水危机权重远超地表工程便利',
      TP_COLORS.desertRed,
      'rgba(24, 9, 16, 0.92)',
      TP_COLORS.desertRed,
      22,
      sec - t3
    );
  });
}

export function drawAct5CorridorsAndGeopolitics(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const tG1 = TP_CUE_TIMES.c26_geo1.startSec;
  const tG2 = TP_CUE_TIMES.c27_geo2.startSec;
  const tG3 = TP_CUE_TIMES.c28_geo3.startSec;
  const tG4 = TP_CUE_TIMES.c29_geo4.startSec;
  const tG5 = TP_CUE_TIMES.c30_geo5.startSec;

  const railP = smoothstep(tG1, tG2 + 0.8, sec);
  const paradoxOn = smoothstep(tG3 - 0.35, tG3 + 0.4, sec);
  const tremor = sec >= tG3 && sec < tG3 + 1.0 ? dampedWave(sec - tG3, 20, 4.5) * 7 : 0;

  applyPoseCamera(ctx, pose, 0, 0, tremor * 0.3, tremor, () => {
    // Left Hero: Holographic China Relief Map with High-Speed Rail Corridor + Hu Line & Border Collapse
    drawSatelliteShowcaseFrame(ctx, {
      img: images.chinaTopo,
      cx: 625,
      cy: 432,
      maxW: 810,
      maxH: 455,
      caption: '交通工程通道极简 vs 华夏水土底座与八千米天堑同时归零',
      elapsedSec: sec - tG1 + 0.45,
      sec,
      spotlightPhase: clamp01((sec - tG1) / 14.0),
      borderAccent: paradoxOn > 0.4 ? 'rgba(245, 158, 11, 0.72)' : 'rgba(45, 212, 191, 0.70)',
    });

    // Subtle indigo holographic contrast wash over relief plate
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 26, 0.32)';
    ctx.beginPath();
    ctx.roundRect(225, 206, 800, 444, 10);
    ctx.fill();
    ctx.restore();

    // 1. Trans-Eurasian High-Speed Rail Line (Chengdu -> Lhasa -> Kashgar -> Central Asia)
    if (railP > 0.02) {
      const pts: Array<[number, number, string]> = [
        [635, 455, '成都'],
        [495, 465, '拉萨'],
        [325, 390, '喀什'],
        [245, 355, '中亚'],
      ];
      ctx.save();
      ctx.globalAlpha *= railP * (paradoxOn > 0.6 ? 0.55 : 1.0);
      ctx.strokeStyle = TP_COLORS.monsoonTeal;
      ctx.shadowColor = TP_COLORS.monsoonTeal;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Express Rail Light Pulse shooting West -> East
      const trainIdx = ((sec * 0.65) % 1) * (pts.length - 1);
      const segIdx = Math.min(pts.length - 2, Math.floor(trainIdx));
      const frac = trainIdx - segIdx;
      const tx = lerp(pts[segIdx][0], pts[segIdx + 1][0], frac);
      const ty = lerp(pts[segIdx][1], pts[segIdx + 1][1], frac);
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = TP_COLORS.imperialAmber;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(tx, ty, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      for (const [px, py, lbl] of pts) {
        ctx.fillStyle = TP_COLORS.monsoonTeal;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.fillText(lbl, px, py - 20);
      }
      ctx.restore();
    }

    // 2. River Cradle Dimming + Hu Huanyong Line Fracturing + Border Shield Vanishing (c28..c30)
    if (paradoxOn > 0.02) {
      const huAlpha = smoothstep(tG4 - 0.3, tG4 + 0.5, sec);
      const borderAlpha = smoothstep(tG5 - 0.3, tG5 + 0.5, sec);

      ctx.save();
      ctx.globalAlpha *= paradoxOn;

      // Yellow/Yangtze Agrarian Core dimming warning circle (crisp dark pill badge avoids pin overlap!)
      ctx.strokeStyle = TP_COLORS.desertRed;
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(765, 445, 78, 68, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      drawGlowingPill(
        ctx,
        765,
        445,
        '两河摇篮萎缩',
        '#FFE4E6',
        'rgba(24, 9, 16, 0.92)',
        TP_COLORS.desertRed,
        20,
        sec - tG3 + 0.3
      );

      // Hu Huanyong Line snapping diagonally (Heihe 845,255 -> Tengchong 600,565)
      if (huAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha *= huAlpha;
        ctx.strokeStyle = TP_COLORS.imperialAmber;
        ctx.lineWidth = 3.2;
        ctx.setLineDash([9, 7]);
        ctx.beginPath();
        ctx.moveTo(845, 255);
        ctx.lineTo(605, 565);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = TP_COLORS.imperialAmber;
        ctx.fillText('胡焕庸线重绘', 755, 290);
        ctx.restore();
      }

      // Southern Border Exposure Zone (Himalayan frontline opened flat)
      if (borderAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha *= borderAlpha;
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(355, 515);
        ctx.quadraticCurveTo(470, 550, 590, 515);
        ctx.stroke();
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#FFE4E6';
        ctx.fillText('八千米天堑归零 · 无险可守', 475, 575);
        ctx.restore();
      }

      ctx.restore();
    }

    // 3. Right Stage: Three Crisp Progressive Staggered Insights (y = 265, 405, 545 -> zero overlap!)
    drawSpringCalloutPin(
      ctx,
      635,
      455,
      1155,
      265,
      '工程通道极简 · 零高原反应',
      '成都直通拉萨与中亚仅数小时车程',
      TP_COLORS.monsoonTeal,
      sec - tG1,
      'left'
    );

    drawSpringCalloutPin(
      ctx,
      852,
      445,
      1155,
      405,
      '华夏旱农水田双摇篮提前蒸发',
      '人口中心无法留在东部，胡焕庸线彻底重写',
      TP_COLORS.imperialAmber,
      sec - tG3 + 0.15,
      'left'
    );

    drawSpringCalloutPin(
      ctx,
      585,
      525,
      1155,
      545,
      '中印边界丧失天然雪山屏障',
      '两大气侯与人口板块在平地上直面摩擦博弈',
      TP_COLORS.desertRed,
      sec - tG5 + 0.35,
      'left'
    );
  });
}

export function drawAct6AlpineShieldOutro(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const t1 = TP_CUE_TIMES.c31_end1.startSec;
  const t2 = TP_CUE_TIMES.c32_end2.startSec;
  const t3 = TP_CUE_TIMES.c33_end3.startSec;
  const tOut = TP_CUE_TIMES.c34_outro.startSec;

  const toCitations = smoothstep(tOut - 0.35, tOut + 0.65, sec);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // ===================== PHASE A: NASA ISS HIMALAYAS + THREE SHIELD PILLARS =====================
    if (toCitations < 0.96) {
      ctx.save();
      ctx.globalAlpha *= 1 - toCitations;

      drawSatelliteShowcaseFrame(ctx, {
        img: images.himalayasIss,
        cx: 960,
        cy: 345,
        maxW: 760,
        maxH: 350,
        caption: 'NASA 国际空间站实拍 · 地球第三极正在替亚洲抵御严寒与干旱',
        elapsedSec: sec - t1 + 0.45,
        sec,
        spotlightPhase: clamp01((sec - t1) / 11.0),
        borderAccent: 'rgba(252, 211, 77, 0.68)',
      });

      const shields = [
        {
          text: '夏季热泵 · 换来江南烟雨',
          col: TP_COLORS.emeraldGreen,
          at: t1 + 0.2,
          x: 455,
        },
        {
          text: '八千米寒盾 · 挡住西伯利亚',
          col: TP_COLORS.arcticBlue,
          at: t2 + 0.2,
          x: 960,
        },
        {
          text: '亚洲水塔 · 滋养二十亿生灵',
          col: TP_COLORS.monsoonCyan,
          at: t3 + 0.2,
          x: 1465,
        },
      ];

      for (const s of shields) {
        drawGlowingPill(
          ctx,
          s.x,
          632,
          s.text,
          s.col,
          'rgba(4, 10, 22, 0.92)',
          s.col,
          23,
          sec - s.at
        );
      }

      ctx.restore();
    }

    // ===================== PHASE B: POETIC ECHO & ACADEMIC CITATION PLATE =====================
    if (toCitations > 0.03) {
      ctx.save();
      ctx.globalAlpha *= toCitations;

      drawSatelliteShowcaseFrame(ctx, {
        img: images.himalayasIss,
        cx: 960,
        cy: 295,
        maxW: 540,
        maxH: 265,
        caption: '青藏高原 · 地球最慷慨也最冷峻的生态屏障',
        elapsedSec: 5.0,
        sec,
        spotlightPhase: clamp01((sec - tOut) / Math.max(2.0, TP_DURATION_SEC - tOut)),
        borderAccent: 'rgba(252, 211, 77, 0.65)',
      });

      drawBrushRevealTitle(
        ctx,
        '每一场江南春雨，都先在雪山顶上写好了答案',
        960,
        525,
        smoothstep(tOut - 0.1, tOut + 1.3, sec),
        {
          font: '900 48px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
          fillStyle: TP_COLORS.imperialAmber,
          glowTipColor: '#FFFFFF',
        }
      );

      const refAlpha = smoothstep(tOut + 0.8, tOut + 2.2, sec);
      ctx.save();
      ctx.globalAlpha *= refAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = TP_COLORS.textSub;
      ctx.fillText(
        '科学依据：中科院青藏高原研究所（丁林团队）· 吴国雄等青藏热泵模拟 · 第二次青藏科考公报',
        960,
        618
      );

      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = TP_COLORS.textMuted;
      ctx.fillText(
        '卫星实拍图源：NASA MODIS (Tibetan Plateau / Yangtze / Taklimakan) · NASA ISS & SRTM (Public Domain)',
        960,
        662
      );

      ctx.fillStyle = 'rgba(252, 211, 77, 0.80)';
      ctx.fillText(
        '历史与地球物理推演基于古高度重建及数值气候模型规律，仅供科学思考与视野拓展',
        960,
        706
      );
      ctx.restore();

      ctx.restore();
    }
  });
}
