import {
  applyPoseCamera,
  clamp01,
  dampedWave,
  drawSplitCompareSlider,
  drawTransitionOverlays,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  mulberry32,
  SceneCameraPose,
  smoothstep,
  SPRING_CAMERA,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';
import {
  drawBrushRevealTitle,
  drawGlowingPill,
  drawKineticMetricHero,
  drawPhotorealEarth30N,
  drawSatelliteShowcaseFrame,
  drawShockwavePulse,
  drawSpringCalloutPin,
  drawVerticalStrikeStamp,
  TPImageMap,
} from '../canvasHelpers';
import {
  TP_COLORS,
  TP_CUE_TIMES,
  TP_TITLE_CARD_WINDOW,
} from '../constants';

const MONSOON_FLOW = (() => {
  const rng = mulberry32(20261123);
  return Array.from({ length: 190 }, (_, i) => ({
    lane: i % 3, // 0 = Bay of Bengal SW branch, 1 = South China Sea SE branch, 2 = Westerly jet split
    phase: rng(),
    speed: 0.24 + rng() * 0.22,
    spread: (rng() - 0.5) * 34,
    size: 2.2 + rng() * 2.4,
  }));
})();

const WESTERLY_PARTICLES = (() => {
  const rng = mulberry32(314159);
  return Array.from({ length: 140 }, () => ({
    phase: rng(),
    laneY: (rng() - 0.5) * 150,
    speed: 0.28 + rng() * 0.25,
    r: 2.0 + rng() * 2.4,
  }));
})();

const ARCTIC_PARTICLES = (() => {
  const rng = mulberry32(778899);
  return Array.from({ length: 120 }, () => ({
    phase: rng(),
    laneX: (rng() - 0.5) * 140,
    speed: 0.32 + rng() * 0.26,
    r: 2.2 + rng() * 2.6,
  }));
})();

export function drawAct1WorldRoofCollapse(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const tcStart = TP_TITLE_CARD_WINDOW.startSec;
  const tcEnd = TP_TITLE_CARD_WINDOW.endSec;
  const tHook2 = TP_CUE_TIMES.c02_hook2.startSec;
  const tHook3 = TP_CUE_TIMES.c03_hook3.startSec;
  const tHook4 = TP_CUE_TIMES.c04_hook4.startSec;
  const tSlab1 = TP_CUE_TIMES.c05_slab1.startSec;
  const tSlab2 = TP_CUE_TIMES.c06_slab2.startSec;
  const tSlab3 = TP_CUE_TIMES.c07_slab3.startSec;

  const collapseT = smoothstep(tHook2 + 0.15, tHook3 + 1.8, sec);
  const stampAt = tHook4 + 1.15;
  const dtStamp = sec - stampAt;
  const dtCrater = sec - (tHook2 + 0.35);
  const shakeY =
    (dtCrater > 0 && dtCrater < 1.6 ? dampedWave(dtCrater, 18, 3.6) * 10 : 0) +
    (dtStamp > 0 && dtStamp < 1.4 ? dampedWave(dtStamp, 24, 4.4) * 13 : 0);

  applyPoseCamera(ctx, pose, 0, 0, shakeY * 0.35, shakeY, () => {
    // ===================== PHASE A: PLATEAU FLATTENING SIMULATOR (0 .. tcStart) =====================
    if (sec < tcStart + 0.35) {
      const uiIn = smoothstep(0.28, 0.58, sec);
      const fout = (1 - smoothstep(tcStart - 0.35, tcStart + 0.25, sec)) * uiIn;
      ctx.save();
      ctx.globalAlpha *= fout;

      // Left Stage: NASA SRTM China Topography framed inside dark showcase + interactive flattening relief band!
      drawSatelliteShowcaseFrame(ctx, {
        img: images.chinaTopo,
        cx: 635,
        cy: 430,
        maxW: 790,
        maxH: 455,
        caption: 'NASA SRTM 中国阶梯地形图 · 抹平世界屋脊推演区 (Public Domain)',
        elapsedSec: sec - 0.22,
        sec,
        spotlightPhase: clamp01((sec - 0.8) / 8.5),
        borderAccent: collapseT > 0.35 ? 'rgba(244, 63, 94, 0.72)' : 'rgba(245, 158, 11, 0.65)',
      });

      // Tectonic subsidence zone glowing pulse over the Tibetan Plateau on china_topo (approx lower-left center of image!)
      const platX = 475;
      const platY = 465;
      const platW = 285;
      const platH = 145;
      ctx.save();
      ctx.strokeStyle = collapseT > 0.4 ? TP_COLORS.desertRed : TP_COLORS.plateauGold;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(platX, platY, platW * 0.5, platH * 0.5, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Collapsing height fill effect inside Tibetan ellipse
      ctx.fillStyle =
        collapseT > 0.35
          ? `rgba(244, 63, 94, ${(0.28 * collapseT).toFixed(2)})`
          : 'rgba(245, 158, 11, 0.16)';
      ctx.beginPath();
      ctx.ellipse(platX, platY, platW * 0.5, platH * 0.5, -0.1, 0, Math.PI * 2);
      ctx.fill();

      drawShockwavePulse(ctx, platX, platY, dtCrater, 260, TP_COLORS.plateauGold, 1.3);
      drawShockwavePulse(ctx, platX, platY, dtStamp, 300, TP_COLORS.desertRed, 1.1);
      ctx.restore();

      // Right Stage: Real-time Spring-driven Altitude Collapse Bar & Hero Metric (shifted left cleanly for stamp!)
      const altMeters = Math.round(lerp(4500, 220, easeInOutCubic(collapseT)));
      const pressureKpa = Math.round(lerp(58, 101, easeInOutCubic(collapseT)));

      drawKineticMetricHero(
        ctx,
        1395,
        295,
        `${altMeters.toLocaleString()} m`,
        '青藏平均海拔正在归零',
        `250 万平方公里台地夷平 · 大气压 ${pressureKpa} kPa`,
        collapseT > 0.45 ? TP_COLORS.desertRed : TP_COLORS.imperialAmber,
        sec - 0.30,
        sec
      );

      // Animated elevation collapse cross-bar graphic
      const barX = 1185;
      const barY = 470;
      const barW = 420;
      const barFrac = clamp01(altMeters / 4500);
      ctx.save();
      ctx.fillStyle = 'rgba(8, 16, 34, 0.86)';
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 24, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = collapseT > 0.45 ? TP_COLORS.desertRed : TP_COLORS.plateauGold;
      ctx.beginPath();
      ctx.roundRect(barX + 4, barY + 4, Math.max(18, (barW - 8) * barFrac), 16, 999);
      ctx.fill();

      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = TP_COLORS.textSub;
      ctx.textAlign = 'center';
      ctx.fillText(
        collapseT > 0.65 ? '热力总开关失效 · 亚洲气候重排即将触发' : '世界第三极地壳高度模拟坍塌中',
        barX + barW * 0.5,
        barY + 52
      );
      ctx.restore();

      drawSpringCalloutPin(
        ctx,
        620,
        465,
        1185,
        595,
        '失去四千米立体高墙',
        '中国东部与印度河恒河将直面行星风系重组',
        TP_COLORS.monsoonCyan,
        sec - tHook3,
        'left'
      );

      drawVerticalStrikeStamp(
        ctx,
        1695,
        245,
        '海拔',
        '归零',
        sec,
        stampAt,
        -0.09,
        110
      );

      ctx.restore();
    }

    // ===================== PHASE B: NASA HIMALAYAS OBSIDIAN TITLE CARD =====================
    if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
      const fin = smoothstep(tcStart - 0.15, tcStart + 0.6, sec);
      const fout = 1 - smoothstep(tcEnd - 0.5, tcEnd + 0.25, sec);
      ctx.save();
      ctx.globalAlpha *= fin * fout;

      const halo = ctx.createRadialGradient(960, 470, 30, 960, 470, 460);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
      halo.addColorStop(0.5, 'rgba(245, 158, 11, 0.12)');
      halo.addColorStop(1, 'rgba(4, 7, 17, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 1920, 1080);

      const pTag = springCurve(sec - (tcStart + 0.2), SPRING_UI.k, SPRING_UI.d);
      ctx.save();
      ctx.globalAlpha *= clamp01(pTag);
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(500, 332);
      ctx.lineTo(735, 332);
      ctx.moveTo(1185, 332);
      ctx.lineTo(1420, 332);
      ctx.stroke();

      ctx.font = '800 26px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = TP_COLORS.imperialAmber;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VIBE 知识大赏 · 地球物理沙盘', 960, 332);
      ctx.restore();

      const pTitle = clamp01((sec - (tcStart + 0.55)) / 1.4);
      drawBrushRevealTitle(ctx, '假如青藏高原变成平原', 960, 456, pTitle, {
        font: '900 100px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
        fillStyle: '#FFFFFF',
        glowTipColor: TP_COLORS.imperialAmber,
      });

      const pSub = smoothstep(tcStart + 1.65, tcStart + 2.55, sec);
      ctx.save();
      ctx.globalAlpha *= pSub;
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = TP_COLORS.glacierIce;
      ctx.fillText(
        '两百五十万平方公里屋脊归零下的江南旱漠、印度寒潮与亚洲水塔危机',
        960,
        564
      );
      ctx.font = 'italic 600 26px "Georgia", serif';
      ctx.fillStyle = TP_COLORS.textSub;
      ctx.fillText(
        'What If the Tibetan Plateau Turned Into a Flat Plain?',
        960,
        618
      );
      ctx.restore();

      ctx.restore();
    }

    // ===================== PHASE C: 30°N TOPOGRAPHIC CROSS-SECTION + MODIS LOUPE =====================
    if (sec >= tcEnd - 0.3) {
      const fin = smoothstep(tcEnd - 0.25, tcEnd + 0.45, sec);
      ctx.save();
      ctx.globalAlpha *= fin;

      // Left Stage: Dynamic 30°N Topographic Elevation Slab (India -> Himalayas 8848m -> Tibet 4500m -> Yangtze -> Sea)
      const slabX0 = 175;
      const slabBaseY = 615;
      const slabW = 795;
      const revealP = springCurve(sec - (tSlab1 - 0.15), SPRING_CAMERA.k, SPRING_CAMERA.d);

      const profilePts: Array<[number, number, string?]> = [
        [0.03, 18, '印度恒河平原'],
        [0.14, 24],
        [0.24, 235, '喜马拉雅 8,848m'],
        [0.34, 178],
        [0.54, 186, '青藏台地 4,500m'],
        [0.64, 165],
        [0.73, 45, '四川盆地'],
        [0.86, 20, '江南平原'],
        [0.98, 0, '太平洋'],
      ];

      ctx.save();
      // Subtle elevation reference lines
      for (const hFrac of [0.25, 0.5, 0.75, 1.0]) {
        const ly = slabBaseY - hFrac * 240;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(slabX0, ly);
        ctx.lineTo(slabX0 + slabW, ly);
        ctx.stroke();
      }

      // Clip progressive left-to-right cross-section draw
      ctx.save();
      ctx.beginPath();
      ctx.rect(slabX0 - 20, slabBaseY - 320, (slabW + 40) * revealP, 420);
      ctx.clip();

      const gradFill = ctx.createLinearGradient(0, slabBaseY - 240, 0, slabBaseY);
      gradFill.addColorStop(0, 'rgba(245, 158, 11, 0.78)');
      gradFill.addColorStop(0.45, 'rgba(180, 83, 9, 0.56)');
      gradFill.addColorStop(1, 'rgba(30, 41, 59, 0.85)');
      ctx.fillStyle = gradFill;
      ctx.beginPath();
      ctx.moveTo(slabX0, slabBaseY);
      for (const [fx, h] of profilePts) {
        ctx.lineTo(slabX0 + fx * slabW, slabBaseY - h);
      }
      ctx.lineTo(slabX0 + slabW, slabBaseY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = TP_COLORS.imperialAmber;
      ctx.lineWidth = 4;
      ctx.beginPath();
      profilePts.forEach(([fx, h], idx) => {
        const px = slabX0 + fx * slabW;
        const py = slabBaseY - h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Thermal glow rising off the 4500m plateau core during c06_slab2
      const heatAlpha = smoothstep(tSlab2 - 0.2, tSlab2 + 0.9, sec);
      if (heatAlpha > 0.02) {
        const hx = slabX0 + slabW * 0.44;
        const hy = slabBaseY - 195;
        const hg = ctx.createRadialGradient(hx, hy, 10, hx, hy, 160);
        hg.addColorStop(0, `rgba(251, 146, 60, ${(0.55 * heatAlpha).toFixed(2)})`);
        hg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(hx, hy, 160, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Labels along profile once revealed
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      for (const [fx, h, lbl] of profilePts) {
        if (!lbl || revealP < fx + 0.06) continue;
        const px = slabX0 + fx * slabW;
        const py = slabBaseY - h - (h > 100 ? 28 : -26);
        ctx.fillStyle = h > 100 ? TP_COLORS.imperialAmber : TP_COLORS.monsoonCyan;
        ctx.fillText(lbl, px, py);
      }

      drawGlowingPill(
        ctx,
        slabX0 + slabW * 0.5,
        245,
        '北纬 30° 亚洲地球物理实测断面 · 海拔差 4,500 米',
        TP_COLORS.imperialAmber,
        'rgba(4, 9, 22, 0.90)',
        TP_COLORS.plateauGold,
        22,
        sec - tcEnd
      );
      ctx.restore();

      // Right Stage: Real NASA MODIS Tibetan Plateau + Himalayan Escarpment w/ Optical Magnifying Loupe
      drawSatelliteShowcaseFrame(ctx, {
        img: images.tibetModis,
        cx: 1445,
        cy: 435,
        maxW: 650,
        maxH: 445,
        caption: 'NASA MODIS 实拍 · 喜马拉雅雪脊阻隔恒河平原与青藏高原',
        elapsedSec: sec - tcEnd,
        sec,
        spotlightPhase: clamp01((sec - tcEnd) / 9.5),
        loupe: {
          xNorm: lerp(0.28, 0.72, clamp01((sec - tSlab2) / 6.5)),
          yNorm: 0.44,
          r: 68,
          label: '8,848m 地形急壁 · 气候总开关',
          mag: 1.9,
        },
        borderAccent: 'rgba(56, 189, 248, 0.68)',
      });

      ctx.restore();
    }
  });
}

export function drawAct2MonsoonAndDesert(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const tP1 = TP_CUE_TIMES.c08_pump1.startSec;
  const tP2 = TP_CUE_TIMES.c09_pump2.startSec;
  const t30_1 = TP_CUE_TIMES.c10_30n1.startSec;
  const t30_2 = TP_CUE_TIMES.c11_30n2.startSec;
  const t30_3 = TP_CUE_TIMES.c12_30n3.startSec;
  const t30_4 = TP_CUE_TIMES.c13_30n4.startSec;
  const tEnd2 = TP_CUE_TIMES.c14_30n5.endSec;

  const toEarthStage = smoothstep(t30_1 - 0.4, t30_1 + 0.35, sec);
  const toSplitCompare = smoothstep(t30_4 - 0.45, t30_4 + 0.3, sec);
  const tremor =
    sec >= t30_4 && sec < t30_4 + 1.1
      ? dampedWave(sec - t30_4, 22, 4.6) * 8
      : 0;

  applyPoseCamera(ctx, pose, 0, 0, tremor * 0.3, tremor, () => {
    // ===================== SUB-STAGE A: SUMMER THERMAL HEAT PUMP & MONSOON VACUUM =====================
    if (toEarthStage < 0.96) {
      ctx.save();
      ctx.globalAlpha *= 1 - toEarthStage;

      drawSatelliteShowcaseFrame(ctx, {
        img: images.chinaTopo,
        cx: 645,
        cy: 432,
        maxW: 810,
        maxH: 455,
        caption: 'NASA SRTM 高清地形 · 青藏热泵强力抽引海洋水汽进驻东部',
        elapsedSec: sec - tP1 + 0.45,
        sec,
        spotlightPhase: clamp01((sec - tP1) / 8.0),
        borderAccent: 'rgba(45, 212, 191, 0.65)',
      });

      // Glowing Thermal Furnace over Tibetan highland (x=475, y=460)
      const pumpPulse = 1 + 0.08 * Math.sin(sec * 3.2);
      const pg = ctx.createRadialGradient(475, 455, 8, 475, 455, 115 * pumpPulse);
      pg.addColorStop(0, 'rgba(251, 146, 60, 0.72)');
      pg.addColorStop(0.55, 'rgba(245, 158, 11, 0.28)');
      pg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(475, 455, 115 * pumpPulse, 0, Math.PI * 2);
      ctx.fill();

      // 190 Curved Fluid Streamline Particles (Bay of Bengal + South China Sea Monsoon -> Jiangnan + Divided Westerly Jets)
      for (const m of MONSOON_FLOW) {
        const u = (m.phase + sec * m.speed) % 1;
        let mx = 0;
        let my = 0;
        let col = TP_COLORS.monsoonTeal;
        if (m.lane === 0) {
          // Bay of Bengal curving northeast into SW & East China
          mx = lerp(520, 820, u) + m.spread * 0.4;
          my = lerp(610, 415, u) - Math.sin(u * Math.PI) * 55 + m.spread * 0.35;
          col = TP_COLORS.monsoonCyan;
        } else if (m.lane === 1) {
          // South China Sea moisture jet rushing straight up across Jiangnan & Yangtze Delta
          mx = lerp(805, 865, u) + m.spread * 0.6;
          my = lerp(620, 345, u) - Math.sin(u * Math.PI) * 28;
          col = TP_COLORS.emeraldGreen;
        } else {
          // High Westerly Jet bifurcating gently above the Tibetan northern flank
          mx = lerp(265, 920, u);
          my = 345 - Math.sin(u * Math.PI) * 42 + m.spread * 0.3;
          col = TP_COLORS.imperialAmber;
        }
        const a = Math.sin(u * Math.PI);
        ctx.fillStyle = col;
        ctx.globalAlpha = a * 0.85 * (1 - toEarthStage);
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1 - toEarthStage;

      drawKineticMetricHero(
        ctx,
        1450,
        295,
        '+12°C 热泵',
        '高空感热强力抽水机',
        '南亚高压与双支西风协同把雨水灌进江南',
        TP_COLORS.monsoonTeal,
        sec - tP1 + 0.1,
        sec
      );

      drawSpringCalloutPin(
        ctx,
        825,
        445,
        1185,
        480,
        '东亚夏季风黄金传送带',
        '把太平洋与印度洋水汽泵送至北纬 30°–40°',
        TP_COLORS.emeraldGreen,
        sec - tP2 + 0.25,
        'left'
      );

      ctx.restore();
    }

    // ===================== SUB-STAGE B: 30°N PLANETARY DESERT BELT VS EMERALD JIANGNAN =====================
    if (toEarthStage > 0.04 && toSplitCompare < 0.96) {
      const bAlpha = toEarthStage * (1 - toSplitCompare);
      ctx.save();
      ctx.globalAlpha *= bAlpha;

      const lonSpin = lerp(56, 94, easeInOutCubic(clamp01((sec - t30_1) / 9.2)));
      drawPhotorealEarth30N(
        ctx,
        595,
        435,
        245,
        lonSpin,
        images.worldMap,
        smoothstep(t30_1 + 0.2, t30_2 + 0.6, sec),
        smoothstep(t30_3 - 0.4, t30_3 + 0.4, sec)
      );

      drawKineticMetricHero(
        ctx,
        1425,
        300,
        '北纬 30°',
        '全球同纬度唯一水乡奇迹',
        '开罗 · 利雅得皆受控于行星副热带高压荒漠带',
        TP_COLORS.desertOchre,
        sec - t30_1,
        sec
      );

      drawSpringCalloutPin(
        ctx,
        740,
        360,
        1160,
        485,
        '副热带高压行星沉降宿命',
        '若无青藏打破纬向环流，东亚必随同纬度沙化',
        TP_COLORS.imperialAmber,
        sec - t30_2,
        'left'
      );

      drawGlowingPill(
        ctx,
        1425,
        595,
        '江南的烟雨，实为青藏地形打破行星规律的例外红利',
        TP_COLORS.emeraldGreen,
        'rgba(6, 20, 32, 0.92)',
        TP_COLORS.monsoonTeal,
        22,
        sec - t30_3
      );

      ctx.restore();
    }

    // ===================== SUB-STAGE C: SAME-FRAME SPLIT-COMPARE WIPE SLIDER (JIANGNAN VS SAHARA) =====================
    if (toSplitCompare > 0.03) {
      ctx.save();
      ctx.globalAlpha *= toSplitCompare;

      // Exact video-talkcraft 4-beat slider sweep: 1.0 -> 0.50 -> hold -> 0.39 nudge -> 0.12 full desert -> 0.52!
      const lt = sec - t30_4;
      const tot = Math.max(4.5, tEnd2 - t30_4);
      let divP = 1.0;
      if (lt < 1.3) {
        divP = lerp(1.0, 0.50, easeInOutCubic(lt / 1.3));
      } else if (lt < 2.6) {
        divP = 0.50;
      } else if (lt < 3.4) {
        divP = lerp(0.50, 0.39, easeInOutCubic((lt - 2.6) / 0.8));
      } else if (lt < 5.0) {
        divP = lerp(0.39, 0.11, easeInOutCubic((lt - 3.4) / 1.6));
      } else if (lt < tot - 1.2) {
        divP = 0.11;
      } else {
        divP = lerp(0.11, 0.50, easeInOutCubic((lt - (tot - 1.2)) / 1.2));
      }

      const sw = 1140;
      const sh = 468;
      const scx = 960;
      const scy = 432;
      const sx0 = scx - sw * 0.5;
      const sy0 = scy - sh * 0.5;

      drawSplitCompareSlider(ctx, {
        cx: scx,
        cy: scy,
        w: sw,
        h: sh,
        dividerFrac: divP,
        labelBefore: '现实地球 · 青藏热泵护佑「烟雨江南 30°N」',
        labelAfter: '抹平高原 · 副高锁死退化「北纬30°戈壁荒漠」',
        drawBefore: () => {
          if (images.yangtze && images.yangtze.complete) {
            const k = Math.max(sw / images.yangtze.naturalWidth, sh / images.yangtze.naturalHeight) * 1.04;
            const iw = images.yangtze.naturalWidth * k;
            const ih = images.yangtze.naturalHeight * k;
            ctx.drawImage(images.yangtze, scx - iw * 0.5, scy - ih * 0.5, iw, ih);
          }
          // Subtle monsoon emerald shower tint + falling rain lines
          ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
          ctx.fillRect(sx0, sy0, sw, sh);
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
          ctx.lineWidth = 1.6;
          for (let r = 0; r < 24; r++) {
            const rx = sx0 + ((r * 57 + sec * 35) % sw);
            const ry = sy0 + ((r * 83 + sec * 260) % sh);
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 8, ry + 24);
            ctx.stroke();
          }
        },
        drawAfter: () => {
          if (images.taklamakan && images.taklamakan.complete) {
            const k = Math.max(sw / images.taklamakan.naturalWidth, sh / images.taklamakan.naturalHeight) * 1.04;
            const iw = images.taklamakan.naturalWidth * k;
            const ih = images.taklamakan.naturalHeight * k;
            ctx.drawImage(images.taklamakan, scx - iw * 0.5, scy - ih * 0.5, iw, ih);
          }
          ctx.fillStyle = 'rgba(234, 88, 12, 0.16)';
          ctx.fillRect(sx0, sy0, sw, sh);
        },
      });

      ctx.restore();
    }
  });
}

export function drawAct3WesterliesAndArctic(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  images: TPImageMap
): void {
  if (pose.alpha <= 0.01) return;

  const tN1 = TP_CUE_TIMES.c15_north1.startSec;
  const tW1 = TP_CUE_TIMES.c16_west1.startSec;
  const tW2 = TP_CUE_TIMES.c17_west2.startSec;
  const tI1 = TP_CUE_TIMES.c18_india1.startSec;
  const tI2 = TP_CUE_TIMES.c19_india2.startSec;
  const tI3 = TP_CUE_TIMES.c20_india3.startSec;

  const arcticOn = smoothstep(tI1 - 0.35, tI2 + 0.6, sec);
  const westerliesOn = smoothstep(tW1 - 0.35, tW2 + 0.4, sec);

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // Left Hero: Eurasia Relief Plate with live Westerly Moisture Penetration (Northwest) vs Arctic Cold Plunge (India)
    drawSatelliteShowcaseFrame(ctx, {
      img: images.chinaTopo,
      cx: 635,
      cy: 432,
      maxW: 810,
      maxH: 455,
      caption: '欧亚大陆气流重排模拟器 · 西北西风带东扩 vs 西伯利亚寒潮直扑印度',
      elapsedSec: sec - tN1 + 0.45,
      sec,
      spotlightPhase: clamp01((sec - tN1) / 14.0),
      borderAccent:
        arcticOn > 0.45 ? 'rgba(147, 197, 253, 0.72)' : 'rgba(56, 189, 248, 0.65)',
    });

    // Darken contrast wash over left topo plate so particles gleam cleanly
    ctx.save();
    ctx.fillStyle = `rgba(5, 10, 24, ${(0.24 + arcticOn * 0.14).toFixed(2)})`;
    ctx.beginPath();
    ctx.roundRect(235, 206, 800, 444, 10);
    ctx.fill();
    ctx.restore();

    // Missing Himalayan Shield Dashed Ghost Line
    ctx.save();
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(335, 495);
    ctx.quadraticCurveTo(465, 535, 620, 490);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // FLOW 1: Atlantic Westerlies slipping east across unblocked Tarim Basin (cyan/emerald streams)
    if (westerliesOn > 0.02) {
      ctx.save();
      ctx.globalAlpha *= westerliesOn * (arcticOn > 0.7 ? 0.55 : 0.92);
      // Tarim greening steppe tint
      ctx.fillStyle = `rgba(52, 211, 153, ${(0.24 * smoothstep(tW2 - 0.2, tW2 + 0.8, sec)).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(425, 365, 110, 45, -0.1, 0, Math.PI * 2);
      ctx.fill();

      for (const w of WESTERLY_PARTICLES) {
        const u = (w.phase + sec * w.speed) % 1;
        const wx = lerp(245, 635, u);
        const wy = 365 + w.laneY * 0.38 + Math.sin(u * 4 + sec * 2) * 10;
        const a = Math.sin(u * Math.PI);
        ctx.fillStyle = u > 0.5 ? TP_COLORS.emeraldGreen : TP_COLORS.monsoonCyan;
        ctx.globalAlpha = a * 0.9 * westerliesOn;
        ctx.beginPath();
        ctx.arc(wx, wy, w.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // FLOW 2: Siberian Cold Snap Plunging across Missing Himalayas straight down into North India!
    if (arcticOn > 0.02) {
      ctx.save();
      ctx.globalAlpha *= arcticOn;
      // Frosted Ganges Plain tint in India (lower-left quadrant of topo image)
      ctx.fillStyle = `rgba(147, 197, 253, ${(0.34 * arcticOn).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(420, 560, 145, 70, 0.15, 0, Math.PI * 2);
      ctx.fill();

      for (const aP of ARCTIC_PARTICLES) {
        const u = (aP.phase + sec * aP.speed) % 1;
        const ax = 470 + aP.laneX * 0.75 - u * 45;
        const ay = lerp(245, 605, u);
        const al = Math.sin(u * Math.PI);
        ctx.fillStyle = '#E0F2FE';
        ctx.shadowColor = TP_COLORS.arcticBlue;
        ctx.shadowBlur = 8;
        ctx.globalAlpha = al * 0.92 * arcticOn;
        ctx.beginPath();
        ctx.arc(ax, ay, aP.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // North India Frost label badge
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#E0F2FE';
      ctx.textAlign = 'center';
      ctx.fillText('新德里 / 恒河平原：寒潮直袭结霜', 435, 595);
      ctx.restore();
    }

    // Right Stage Metrics (Progressive Reveal synced tightly with Narration!)
    if (arcticOn < 0.45) {
      drawKineticMetricHero(
        ctx,
        1445,
        305,
        '西风长驱直入',
        '中国大西北意外转向微润草甸',
        '不再受帕米尔-昆仑高墙强阻挡，大西洋潮湿西风深入内陆',
        TP_COLORS.emeraldGreen,
        sec - tW1,
        sec
      );

      drawSpringCalloutPin(
        ctx,
        555,
        365,
        1175,
        525,
        '旱涝版图东西大洗牌',
        '江南缺雨退为旱漠，塔里木与河西反获更多季节性降水',
        TP_COLORS.monsoonCyan,
        sec - tW2,
        'left'
      );
    } else {
      const indiaTemp = Math.round(lerp(18, -2, easeInOutCubic(smoothstep(tI2 - 0.2, tI3 + 0.5, sec))));
      drawKineticMetricHero(
        ctx,
        1445,
        300,
        `${indiaTemp}°C`,
        '印度恒河平原冬季遭遇寒潮霜冻',
        '失去八千米喜马拉雅北风盾牌，北亚冷空气毫无阻碍直下',
        TP_COLORS.arcticBlue,
        sec - tI1,
        sec
      );

      drawSpringCalloutPin(
        ctx,
        465,
        535,
        1175,
        515,
        '印度夏季风同步萎缩',
        '高空南亚热力暖心消失，季风驱动力断崖式衰减',
        TP_COLORS.imperialAmber,
        sec - tI3 + 0.35,
        'left'
      );
    }
  });
}
