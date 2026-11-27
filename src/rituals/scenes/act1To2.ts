import {
  drawGlowingCandle,
  drawPanelFrame,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { RITUAL_COLORS, RITUAL_WIDTH } from '../constants';
import { PYRAMID_BLOCKS } from '../simulation';

// ============================================================================
// ACT 1: 隔海撞车 (0 - 22s)
//   0 - 6.6s: Modern glowing candle vignette expands into 100,000-yr lineage
//   6.8 - 15.8s: Geodesic Earth meridian arc with 3 distant Solar Observatories
//   16.0 - 22.0s: Pure Golden Title Card 《普世仪式》 (no subtitles)
// ============================================================================
export function drawAct1HookAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 1A (0 - 6.8s): Candle wish + ancient ochre lineage
  const pCandle = smoothstep(0.0, 0.8, sec) * (1 - smoothstep(6.2, 7.2, sec));
  if (pCandle > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pCandle;

    // Warm circular vigil table light
    const glow = ctx.createRadialGradient(960, 420, 20, 960, 420, 320);
    glow.addColorStop(0, 'rgba(252, 211, 77, 0.22)');
    glow.addColorStop(0.5, 'rgba(217, 83, 56, 0.08)');
    glow.addColorStop(1, 'rgba(5, 5, 16, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(960, 420, 320, 0, Math.PI * 2);
    ctx.fill();

    // Central birthday candle transforming visually via timeline echo ring
    drawGlowingCandle(ctx, 960, 455, 2.0, sec, 1);

    // Lineage rings appearing at 3.7s: "100,000 YEARS AGO" echo
    const echoIn = easeOutCubic(smoothstep(3.6, 5.0, sec));
    if (echoIn > 0.01) {
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(960, 415, 110 + i * 58 * echoIn, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(217, 83, 56, ${(0.34 / i) * echoIn})`;
        ctx.setLineDash([6, 8]);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Left ancestral ochre tag & Right modern candle tag positioned cleanly outside outer ring
      ctx.textAlign = 'right';
      ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.ochre;
      ctx.fillText('~100,000 BP · 篝火与红赭石', 665, 420);

      ctx.textAlign = 'left';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText('NOW · 熄灯烛光与许愿', 1255, 420);

      // Subtle inner tick brackets around candle core (never crossing text)
      ctx.beginPath();
      ctx.moveTo(695, 420);
      ctx.lineTo(860, 420);
      ctx.moveTo(1060, 420);
      ctx.lineTo(1225, 420);
      ctx.strokeStyle = 'rgba(229, 184, 91, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  // Phase 1B (6.6 - 16.0s): World Hemisphere Geodesic Arc + 3 Non-Contact Monuments
  const pWorld = smoothstep(6.4, 7.6, sec) * (1 - smoothstep(15.3, 16.2, sec));
  if (pWorld > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pWorld;

    const earthCx = 960;
    const earthCy = 795;
    const earthR = 540;

    // Stylized curvature dome of Earth + faint latitude arcs
    const domeGrad = ctx.createRadialGradient(
      earthCx,
      earthCy - 200,
      40,
      earthCx,
      earthCy,
      earthR
    );
    domeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    domeGrad.addColorStop(0.75, 'rgba(13, 18, 41, 0.55)');
    domeGrad.addColorStop(1, 'rgba(5, 5, 16, 0.95)');

    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, Math.PI * 1.07, Math.PI * 1.93);
    ctx.fillStyle = domeGrad;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.stroke();

    // Subtle longitude lines
    for (const dx of [-280, -140, 0, 140, 280]) {
      ctx.beginPath();
      ctx.moveTo(earthCx + dx * 0.4, earthCy - earthR + Math.abs(dx) * 0.35);
      ctx.quadraticCurveTo(earthCx + dx * 0.95, earthCy - 210, earthCx + dx * 1.15, earthCy - 90);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Three isolated ancient sites rising along the rim
    const sites = [
      {
        x: 560,
        y: 430,
        delay: 7.4,
        label: '爱尔兰 · 纽格兰奇',
        sub: '3200 BCE · 冬至光道',
        icon: 'mound',
      },
      {
        x: 960,
        y: 345,
        delay: 8.6,
        label: '中国山西 · 陶寺观象台',
        sub: '2100 BCE · 十三柱十二缝',
        icon: 'slits',
      },
      {
        x: 1360,
        y: 430,
        delay: 9.8,
        label: '秘鲁 · 昌基罗十三塔',
        sub: '250 BCE · 山脊太阳齿',
        icon: 'towers',
      },
    ] as const;

    // Cross-ocean dashed barrier badges ("ZERO CONTACT")
    const crossIn = easeOutCubic(smoothstep(10.8, 12.2, sec));
    if (crossIn > 0.01) {
      for (const [x1, y1, x2, y2] of [
        [595, 420, 925, 355],
        [995, 355, 1325, 420],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 75, x2, y2);
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = `rgba(229, 184, 91, ${0.42 * crossIn})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.textAlign = 'center';
      ctx.font = '700 24px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.crimson;
      ctx.fillText('✕ ZERO SEA CONTACT · Δ > 10,000 KM', 960, 192);
    }

    // Draw each monument icon + card
    sites.forEach((s) => {
      const sp = easeOutCubic(smoothstep(s.delay, s.delay + 1.0, sec));
      if (sp <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * pWorld * sp;
      const lift = (1 - sp) * 26;

      drawPanelFrame(
        ctx,
        s.x - 175,
        s.y - 116 + lift,
        350,
        204,
        'rgba(229, 184, 91, 0.52)',
        'rgba(12, 17, 38, 0.92)'
      );

      // Draw crisp gold icon glyph
      ctx.strokeStyle = RITUAL_COLORS.goldBright;
      ctx.fillStyle = 'rgba(229, 184, 91, 0.16)';
      ctx.lineWidth = 2.2;
      const gy = s.y - 52 + lift;
      if (s.icon === 'mound') {
        ctx.beginPath();
        ctx.arc(s.x, gy + 24, 40, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Solstice sun ray entering roof box
        ctx.beginPath();
        ctx.moveTo(s.x + 58, gy - 20);
        ctx.lineTo(s.x, gy + 18);
        ctx.strokeStyle = RITUAL_COLORS.goldBright;
        ctx.stroke();
      } else if (s.icon === 'slits') {
        for (let k = -3; k <= 3; k++) {
          ctx.fillRect(s.x + k * 15 - 4, gy - 12, 8, 36);
        }
        ctx.beginPath();
        ctx.moveTo(s.x - 16, gy - 32);
        ctx.lineTo(s.x, gy + 26);
        ctx.stroke();
      } else {
        for (let k = -3; k <= 3; k++) {
          const h = 24 + (3 - Math.abs(k)) * 5;
          ctx.strokeRect(s.x + k * 16 - 5, gy + 24 - h, 10, h);
        }
      }

      ctx.textAlign = 'center';
      ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(s.label, s.x, s.y + 12 + lift);

      ctx.font = '600 20px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText(s.sub, s.x, s.y + 48 + lift);

      ctx.restore();
    });

    // Big question mark floating before Title Card
    const qIn = smoothstep(13.2, 14.3, sec);
    if (qIn > 0.01) {
      ctx.textAlign = 'center';
      ctx.font = '700 36px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = `rgba(252, 211, 77, ${qIn * (0.78 + 0.22 * Math.sin(sec * 5))})`;
      ctx.fillText('相同坐标 · 隔海万里 · 为何同写一套剧本？', 960, 636);
    }

    ctx.restore();
  }

  // Phase 1C (16.0 - 22.0s): Juno-Style Serif Title Card (silent breathing break)
  const pTitle = smoothstep(15.7, 16.5, sec) * (1 - smoothstep(21.4, 22.1, sec));
  if (pTitle > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pTitle;

    // Symmetrical center-expanding hairline divider (clean fade, no edge fragments)
    const ruleHalfW = lerp(40, 560, easeInOutCubic(smoothstep(16.1, 18.2, sec)));
    const ruleGrad = ctx.createLinearGradient(
      960 - ruleHalfW,
      0,
      960 + ruleHalfW,
      0
    );
    ruleGrad.addColorStop(0, 'rgba(229, 184, 91, 0)');
    ruleGrad.addColorStop(0.5, 'rgba(252, 211, 77, 0.55)');
    ruleGrad.addColorStop(1, 'rgba(229, 184, 91, 0)');
    ctx.fillStyle = ruleGrad;
    ctx.fillRect(960 - ruleHalfW, 444, ruleHalfW * 2, 2.2);

    ctx.textAlign = 'center';
    ctx.font = '600 24px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = RITUAL_COLORS.gold;
    ctx.fillText('V I B E  知  识  大  赏   ·   A N T H R O P O L O G Y', 960, 268);

    const rise = (1 - easeOutCubic(smoothstep(16.2, 17.5, sec))) * 18;
    ctx.font = '900 116px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.shadowColor = 'rgba(229, 184, 91, 0.45)';
    ctx.shadowBlur = 32;
    ctx.fillText('《普 世 仪 式》', 960, 386 + rise);
    ctx.shadowBlur = 0;

    const subIn = easeOutCubic(smoothstep(17.1, 18.3, sec));
    ctx.globalAlpha = env * pTitle * subIn;
    ctx.font = '600 38px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.textMain;
    ctx.fillText('相隔万里的古文明，为什么诞生几乎相同的仪式？', 960, 510);

    ctx.font = 'italic 500 28px Georgia, "Times New Roman", serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('Universal Rituals: Why Isolated Civilizations Wrote the Same Script', 960, 566);

    ctx.restore();
  }
}

// ============================================================================
// ACT 2: 同一颗太阳 (22 - 56s)
//   22 - 44.6s: 23.4° Earth Tilt + Animated Solstice Sunbeam through Taosi 12 Slits
//   44.8 - 56s: Physical 240-Block Avalanche -> 34.5° Slope + 3-Continent Pyramids
// ============================================================================
export function drawAct2SunAndGravity(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 2A (22 - 44.7s): Astronomical Convergence
  const pSun = smoothstep(22.0, 22.8, sec) * (1 - smoothstep(44.2, 45.0, sec));
  if (pSun > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pSun;

    // Left Card: 23.4° Axial Tilt Earth & Moving Sun
    drawPanelFrame(ctx, 90, 150, 640, 550, 'rgba(56, 189, 248, 0.35)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.cyanBright;
    ctx.fillText('物理坐标 ① · 同一颗 23.4° 倾斜地球', 128, 196);

    const eCx = 390;
    const eCy = 385;
    const tiltRad = (23.44 * Math.PI) / 180;

    // Annual solar ray vertical sweep: oscillates from Winter Solstice (-23.4°) to Equinox (0) to Summer Solstice (+23.4°)
    const cyclePhase = smoothstep(25.0, 41.0, sec);
    const solarAngle =
      cyclePhase < 0.35
        ? lerp(-tiltRad, 0, cyclePhase / 0.35)
        : cyclePhase < 0.72
          ? lerp(0, tiltRad, (cyclePhase - 0.35) / 0.37)
          : lerp(tiltRad, -tiltRad * 0.65, (cyclePhase - 0.72) / 0.28);

    // Sun rays coming from right edge of Earth card
    const sunX = 635;
    const sunY = eCy - Math.sin(solarAngle) * 165;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.shadowColor = RITUAL_COLORS.goldBright;
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Rays hitting Earth
    for (const dy of [-45, 0, 45]) {
      ctx.beginPath();
      ctx.moveTo(sunX - 28, sunY + dy * 0.45);
      ctx.lineTo(eCx + 96, eCy + dy * 0.45 + (sunY - eCy) * 0.3);
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.38)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Tilted Earth Sphere
    ctx.save();
    ctx.translate(eCx, eCy);
    ctx.rotate(tiltRad);

    const earthFill = ctx.createRadialGradient(-30, -30, 12, 0, 0, 108);
    earthFill.addColorStop(0, '#1D4ED8');
    earthFill.addColorStop(1, '#0F172A');
    ctx.beginPath();
    ctx.arc(0, 0, 98, 0, Math.PI * 2);
    ctx.fillStyle = earthFill;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = RITUAL_COLORS.cyan;
    ctx.stroke();

    // Equator + Tropics
    ctx.beginPath();
    ctx.ellipse(0, 0, 98, 22, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Axis pole line
    ctx.beginPath();
    ctx.moveTo(0, -134);
    ctx.lineTo(0, 134);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = RITUAL_COLORS.textMain;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = '700 36px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('AXIAL TILT = 23.44°', eCx, 574);
    ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('无论欧洲、黄土高原还是安第斯', eCx, 622);
    ctx.fillText('冬夏至极点完全相同', eCx, 656);

    // Right Card: Taosi 13-Pillar / 12-Slit Solar Projection Live Sweep
    drawPanelFrame(ctx, 760, 150, 1070, 550, 'rgba(229, 184, 91, 0.4)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('陶寺古观象台 · 十三柱十二缝日影扫瞄 (c. 2100 BCE 示意)', 798, 196);

    const obsX = 1295;
    const obsY = 540; // Observer point
    const arcR = 265;
    const activeAzimuth = solarAngle / tiltRad; // -1..+1 across 12 slits

    // Horizon semicircle of 13 rammed earth pillars forming 12 slits
    const numSlits = 12;
    const spanAngle = Math.PI * 0.72; // arc centered upwards (-PI/2)
    for (let pIdx = 0; pIdx <= numSlits; pIdx++) {
      const a0 = -Math.PI / 2 - spanAngle / 2 + (pIdx / numSlits) * spanAngle;
      const px = obsX + Math.cos(a0) * arcR;
      const py = obsY + Math.sin(a0) * arcR * 0.78;
      ctx.beginPath();
      ctx.roundRect(px - 10, py - 22, 20, 44, 3);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 184, 91, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Highlight exact key slits: #2 Winter Solstice, #6.5 Equinox, #11 Summer Solstice
    const targetTheta = -Math.PI / 2 + activeAzimuth * (spanAngle * 0.44);
    const sunArcX = obsX + Math.cos(targetTheta) * (arcR + 65);
    const sunArcY = obsY + Math.sin(targetTheta) * (arcR + 65) * 0.78;

    // Golden solar beam passing slit straight down to observer platform
    const slitPassX = obsX + Math.cos(targetTheta) * arcR;
    const slitPassY = obsY + Math.sin(targetTheta) * arcR * 0.78;

    const beamGrad = ctx.createLinearGradient(sunArcX, sunArcY, obsX, obsY);
    beamGrad.addColorStop(0, 'rgba(252, 211, 77, 0.92)');
    beamGrad.addColorStop(1, 'rgba(252, 211, 77, 0.35)');
    ctx.beginPath();
    ctx.moveTo(sunArcX, sunArcY);
    ctx.lineTo(obsX, obsY);
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 8;
    ctx.shadowColor = RITUAL_COLORS.goldBright;
    ctx.shadowBlur = 20;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Orbiting sun disc outside pillars
    ctx.beginPath();
    ctx.arc(sunArcX, sunArcY, 18, 0, Math.PI * 2);
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fill();

    // Observer platform disc
    ctx.beginPath();
    ctx.arc(obsX, obsY, 15, 0, Math.PI * 2);
    ctx.fillStyle = RITUAL_COLORS.cyan;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
    const seasonLabel =
      activeAzimuth < -0.55
        ? 'WINTER SOLSTICE · 冬至日出缝'
        : Math.abs(activeAzimuth) < 0.25
          ? 'EQUINOX · 春秋分中缝'
          : activeAzimuth > 0.55
            ? 'SUMMER SOLSTICE · 夏至日出缝'
            : 'SOLAR TRANSIT · 节气扫瞄中';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText(seasonLabel, obsX, 600);

    // Spacious comparison callouts with mobile-safe font size
    ctx.font = '600 21px "JetBrains Mono", "PingFang SC", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.textAlign = 'left';
    ctx.fillText('← 爱尔兰 Newgrange 17min 冬至光束', 798, 654);
    ctx.textAlign = 'right';
    ctx.fillText('秘鲁 Chankillo 13 塔太阳刻度 →', 1792, 654);

    // Subtle ray dot highlight where beam intersects pillars
    ctx.beginPath();
    ctx.arc(slitPassX, slitPassY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFBEB';
    ctx.fill();

    ctx.restore();
  }

  // Phase 2B (44.8 - 56.0s): Physical 240-Block Collapse (~34.5°) -> 3-Continent Pyramids
  const pGrav = smoothstep(44.5, 45.4, sec) * (1 - smoothstep(55.4, 56.2, sec));
  if (pGrav > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pGrav;

    // Left Zone: Real-Time Sandpile Block Avalanche Physics
    drawPanelFrame(ctx, 110, 150, 880, 550, 'rgba(229, 184, 91, 0.35)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('物理坐标 ② · 无钢架拱券下的重力收敛角', 148, 196);

    const pBaseX = 550;
    const pBaseY = 615;
    const dropProgress = smoothstep(45.2, 52.6, sec);

    // Draw 35° slope tangent guide lines once heap forms
    const slopeAlpha = smoothstep(48.8, 51.0, sec);
    if (slopeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = env * pGrav * slopeAlpha;
      ctx.beginPath();
      ctx.moveTo(pBaseX - 310, pBaseY);
      ctx.lineTo(pBaseX, pBaseY - 216);
      ctx.lineTo(pBaseX + 310, pBaseY);
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = RITUAL_COLORS.goldBright;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.textAlign = 'center';
      ctx.font = '700 29px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText('ANGLE OF REPOSE ≈ 34.5°', pBaseX, 242);
      ctx.restore();
    }

    // Draw all dropped sandstone blocks from simulated PYRAMID_BLOCKS
    const blockW = 19;
    const blockH = 14;
    for (let i = 0; i < PYRAMID_BLOCKS.length; i++) {
      const b = PYRAMID_BLOCKS[i];
      if (dropProgress < b.dropOrder) continue;
      const localDrop = clamp01((dropProgress - b.dropOrder) * 14);
      const easeFall = easeOutCubic(localDrop);

      const targetX = pBaseX + (b.col - 18) * (blockW * 0.94);
      const targetY = pBaseY - (b.yStack + 1) * blockH;
      const startY = 272;
      const curY = lerp(startY, targetY, easeFall);

      const tone = Math.round(lerp(135, 195, b.hueShift));
      ctx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.78)}, ${Math.round(tone * 0.44)})`;
      ctx.fillRect(targetX - blockW / 2, curY, blockW - 1.5, blockH - 1.5);
    }

    ctx.textAlign = 'center';
    ctx.font = '600 23px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('240 块离散石料顺重力逐级坍塌 —— 自动收拢成金字塔斜边', pBaseX, 666);

    // Right Zone: Three Continents Independent Pyramids (Axis Mundi)
    drawPanelFrame(ctx, 1025, 150, 785, 550, 'rgba(56, 189, 248, 0.32)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.cyanBright;
    ctx.fillText('三大洲「人造圣山」独立趋同 · Axis Mundi', 1065, 196);

    const monuments = [
      { y: 295, delay: 47.0, name: '吉萨 · 埃及', era: 'c. 2560 BCE', steps: 1 },
      { y: 425, delay: 48.2, name: '乌尔塔庙 · 两河', era: 'c. 2100 BCE', steps: 3 },
      { y: 555, delay: 49.4, name: '奇琴伊察 · 玛雅', era: 'c. 800 CE', steps: 5 },
    ];

    monuments.forEach((m) => {
      const mp = easeOutCubic(smoothstep(m.delay, m.delay + 1.0, sec));
      if (mp <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * pGrav * mp;
      const mx = 1205;
      const baseY = m.y + 42;

      if (m.steps === 1) {
        ctx.beginPath();
        ctx.moveTo(mx - 95, baseY);
        ctx.lineTo(mx, baseY - 72);
        ctx.lineTo(mx + 95, baseY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(229, 184, 91, 0.22)';
        ctx.fill();
        ctx.strokeStyle = RITUAL_COLORS.goldBright;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        for (let st = 0; st < m.steps; st++) {
          const w = 190 - st * (110 / m.steps);
          const h = 72 / m.steps;
          const sy = baseY - (st + 1) * h;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.fillRect(mx - w / 2, sy, w, h - 1);
          ctx.strokeStyle = RITUAL_COLORS.cyanBright;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(mx - w / 2, sy, w, h - 1);
        }
      }

      ctx.textAlign = 'left';
      ctx.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(m.name, 1345, m.y - 8);

      ctx.font = '600 22px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText(`${m.era} · 坡角 ≈ 35°–51°`, 1345, m.y + 28);
      ctx.restore();
    });

    ctx.restore();
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}
