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
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';
import {
  drawArchiveFrame,
  drawBalanceScale,
  drawBrassGear,
  drawBrushRevealTitle,
  drawGlowingPill,
  drawKineticMetricHero,
  drawShockwavePulse,
  drawSpringCalloutPin,
  drawVerticalStrikeStamp,
  QOImageMap,
} from '../canvasHelpers';
import {
  QO_COLORS,
  QO_CUE_TIMES,
  QO_TITLE_CARD_WINDOW,
} from '../constants';

const SILVER_FLOW = (() => {
  const rng = mulberry32(179320);
  return Array.from({ length: 120 }, (_, i) => ({
    lane: i % 3,
    phase: rng(),
    speed: 0.25 + rng() * 0.24,
    spread: (rng() - 0.5) * 28,
    size: 2.2 + rng() * 2.4,
  }));
})();

const STEAMSHIP_FLOW = (() => {
  const rng = mulberry32(183055);
  return Array.from({ length: 130 }, (_, i) => ({
    route: i % 5,
    phase: rng(),
    speed: 0.24 + rng() * 0.24,
    spread: (rng() - 0.5) * 14,
    size: 2.2 + rng() * 2.2,
  }));
})();

/**
 * ACT 1: 1757 Canton System -> 1793 Title Card -> 1820 Global GDP 32.9% & Silver Influx
 */
export function drawAct1CantonCrossroads(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: QOImageMap,
  actEndSec: number
): void {
  if (sec > actEndSec + 0.35) return;

  const hookEnd = QO_TITLE_CARD_WINDOW.startSec;
  const titleStart = QO_TITLE_CARD_WINDOW.startSec;
  const titleEnd = QO_TITLE_CARD_WINDOW.endSec;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 1A: 0.0 -> 12.1s Hook (Thirteen Factories + 5-Port Unlock Chain + Macartney Engine Node)
    if (sec < titleStart + 0.3) {
      const a1 =
        sec <= hookEnd - 0.3
          ? 1
          : 1 - smoothstep(hookEnd - 0.3, titleStart + 0.25, sec);

      if (a1 > 0.01) {
        ctx.save();
        ctx.globalAlpha *= a1;

        const loupeX = 0.25 + clamp01(sec / 11.0) * 0.52;
        drawArchiveFrame(ctx, {
          img: imgs.cantonFactories,
          cx: 545,
          cy: 435,
          maxW: 790,
          maxH: 430,
          caption: '广州十三行全景（Public Domain）· 1757 起大清唯一对外通商海口',
          elapsedSec: sec + 0.6,
          sec,
          spotlightPhase: 0.3 + clamp01(sec / 10) * 0.45,
          borderAccent: 'rgba(245, 185, 66, 0.72)',
          loupe: {
            xNorm: loupeX,
            yNorm: 0.56,
            r: 72,
            label: '粤海关商船泊位',
            mag: 1.8,
          },
        });

        // Right Zone: Coastal Port Padlock Ladder (c01 closed -> c02 unlock cascade -> c03 steam)
        const ports = [
          { name: '广州 · 一口通商', y: 230, unlockedByDef: true },
          { name: '厦门 · 解锁开埠', y: 318, unlockedByDef: false },
          { name: '福州 · 解锁开埠', y: 406, unlockedByDef: false },
          { name: '宁波 · 解锁开埠', y: 494, unlockedByDef: false },
          { name: '上海 · 解锁开埠', y: 582, unlockedByDef: false },
        ];

        const unlockStart = QO_CUE_TIMES.c02_hook2.startSec;
        drawGlowingPill(
          ctx,
          1390,
          168,
          sec < unlockStart ? '1757 乾隆海禁锁链' : '推演：提前四十年解除一口通商',
          sec < unlockStart ? QO_COLORS.cinnabarRed : QO_COLORS.emeraldGreen,
          'rgba(6, 10, 22, 0.92)',
          sec < unlockStart ? QO_COLORS.cinnabarRed : QO_COLORS.emeraldGreen,
          23,
          sec + 0.4
        );

        ports.forEach((p, idx) => {
          const itemElapsed = sec - (0.3 + idx * 0.14);
          if (itemElapsed <= 0) return;
          const sp = springCurve(itemElapsed, SPRING_UI.k, SPRING_UI.d);
          const unlockDt = sec - (unlockStart + idx * 0.28);
          const isOpen = p.unlockedByDef || unlockDt > 0;
          const col = isOpen ? QO_COLORS.emeraldGreen : QO_COLORS.cinnabarRed;
          const px = 1235 + (1 - sp) * 40;

          if (unlockDt > 0 && unlockDt < 0.65 && !p.unlockedByDef) {
            drawShockwavePulse(ctx, px, p.y, unlockDt, 65, QO_COLORS.emeraldGreen, 0.6);
          }

          ctx.save();
          ctx.fillStyle = 'rgba(7, 13, 28, 0.88)';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(px - 22, p.y - 26, 330, 52, 12);
          ctx.fill();
          ctx.stroke();

          // Vector padlock / open beacon icon (zero Emoji!)
          ctx.strokeStyle = col;
          ctx.fillStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          if (isOpen) {
            ctx.arc(px + 10, p.y, 8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rect(px + 2, p.y - 3, 16, 13);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(px + 10, p.y - 4, 6, Math.PI, 0);
            ctx.stroke();
          }

          ctx.font = '800 24px "Noto Sans SC", sans-serif';
          ctx.fillStyle = isOpen ? QO_COLORS.textMain : '#FCA5A5';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            p.unlockedByDef || !isOpen ? p.name : p.name.replace('解锁', '开放'),
            px + 34,
            p.y + 1
          );
          ctx.restore();
        });

        // Rotating 1793 Steam Engine Gear at c03
        const dtGear = sec - QO_CUE_TIMES.c03_hook3.startSec;
        if (dtGear > 0) {
          drawBrassGear(
            ctx,
            1395,
            708,
            56,
            12,
            sec * 0.9,
            QO_COLORS.brightGold,
            '1793 马戛尔尼科技礼单',
            '天体仪 · 蒸汽机 · 近代火炮样本',
            dtGear,
            'right'
          );
          // Override right text overflow by nudging gear slightly left if needed? Wait let's check: 1395 + 56 + 18 + 260 = 1729 < 1920! Safe!
        }

        ctx.restore();
      }
    }

    // 1B: 6.2s Pure Cinematic Title Card [12.107 .. 18.307] over faded Macartney sketch
    if (sec >= titleStart - 0.25 && sec <= titleEnd + 0.35) {
      const fin = smoothstep(titleStart - 0.15, titleStart + 0.45, sec);
      const fout = 1 - smoothstep(titleEnd - 0.38, titleEnd + 0.22, sec);
      const tAlpha = fin * fout;
      if (tAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= tAlpha;

        // Atmospheric archival sketch behind title card with slow Ken Burns push
        if (imgs.macartney1793 && imgs.macartney1793.complete) {
          ctx.save();
          ctx.globalAlpha *= 0.20;
          const kb = 1.04 + clamp01((sec - titleStart) / 6.2) * 0.06;
          const dw = 1920 * kb;
          const dh = (imgs.macartney1793.naturalHeight / imgs.macartney1793.naturalWidth) * dw;
          ctx.drawImage(imgs.macartney1793, 960 - dw * 0.5, 540 - dh * 0.5, dw, dh);
          ctx.restore();
        }

        const rg = ctx.createRadialGradient(960, 465, 30, 960, 465, 580);
        rg.addColorStop(0, 'rgba(245, 185, 66, 0.20)');
        rg.addColorStop(0.58, 'rgba(56, 189, 248, 0.07)');
        rg.addColorStop(1, 'rgba(5, 8, 20, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, 1920, 1080);

        // Header badge with clean symmetrical side rules
        const badgeLabel = 'VIBE 知识大赏  ·  历史反事实沙盘推演';
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        const bw = ctx.measureText(badgeLabel).width + 36;
        ctx.fillStyle = QO_COLORS.imperialGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, 960, 326);

        ctx.strokeStyle = 'rgba(245, 185, 66, 0.48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(960 - bw * 0.5 - 220, 326);
        ctx.lineTo(960 - bw * 0.5 - 16, 326);
        ctx.moveTo(960 + bw * 0.5 + 16, 326);
        ctx.lineTo(960 + bw * 0.5 + 220, 326);
        ctx.stroke();

        const revealP = clamp01((sec - titleStart - 0.12) / 1.4);
        drawBrushRevealTitle(ctx, '假如清朝后期没有闭关锁国', 960, 435, revealP, {
          font: '900 92px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
          fillStyle: '#FFFFFF',
          glowTipColor: '#FDE68A',
        });

        const subP = smoothstep(titleStart + 0.9, titleStart + 1.9, sec);
        if (subP > 0.01) {
          ctx.save();
          ctx.globalAlpha *= subP;
          ctx.font = '600 31px "Noto Serif SC", serif';
          ctx.fillStyle = QO_COLORS.brightGold;
          ctx.textAlign = 'center';
          ctx.fillText(
            '一七九三历史分叉下的早产工业化、高水平陷阱与东亚新秩序',
            960,
            542
          );

          ctx.font = 'italic 25px "Georgia", serif';
          ctx.fillStyle = QO_COLORS.silverWhite;
          ctx.fillText(
            'What If Late-Qing China Had Never Closed Its Maritime Doors?',
            960,
            596
          );
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 1C: 18.307s -> end (1820 Global GDP 32.9% Bars + Silver Flow)
    if (sec >= titleEnd - 0.15) {
      const a3 = smoothstep(titleEnd - 0.1, titleEnd + 0.42, sec);
      const localDt = Math.max(0, sec - QO_CUE_TIMES.c05_gdp1.startSec);

      ctx.save();
      ctx.globalAlpha *= a3;

      drawGlowingPill(
        ctx,
        590,
        165,
        '安格斯·麦迪森估算 · 1820 年全球 GDP 占比 (%)',
        QO_COLORS.brightGold,
        'rgba(7, 12, 24, 0.92)',
        QO_COLORS.imperialGold,
        24,
        localDt + 0.3
      );

      const gdpData = [
        { name: '大清帝国', pct: 32.9, col: QO_COLORS.brightGold, highlight: true },
        { name: '西欧总和', pct: 23.0, col: QO_COLORS.porcelainCyan, highlight: false },
        { name: '印度地区', pct: 16.0, col: QO_COLORS.jadeTeal, highlight: false },
        { name: '沙皇俄国', pct: 5.4, col: '#94A3B8', highlight: false },
        { name: '美国 (1820)', pct: 1.8, col: '#64748B', highlight: false },
      ];

      const barMaxW = 620;
      const startX = 335;
      gdpData.forEach((d, i) => {
        const dt = sec - (QO_CUE_TIMES.c05_gdp1.startSec + 0.25 + i * 0.22);
        if (dt <= 0) return;
        const sp = springCurve(dt, 145, 22);
        const y = 265 + i * 96;
        const w = (d.pct / 36.0) * barMaxW * sp;

        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = d.highlight
          ? '900 28px "Noto Sans SC", sans-serif'
          : '700 24px "Noto Sans SC", sans-serif';
        ctx.fillStyle = d.highlight ? QO_COLORS.brightGold : QO_COLORS.textMain;
        ctx.fillText(d.name, startX - 24, y);

        // Background track
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(startX, y - 22, barMaxW, 44, 10);
        ctx.fill();

        // Animated fill bar
        ctx.fillStyle = d.col;
        if (d.highlight) {
          ctx.shadowColor = QO_COLORS.imperialGold;
          ctx.shadowBlur = 18;
        }
        ctx.beginPath();
        ctx.roundRect(startX, y - 22, Math.max(16, w), 44, 10);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Kinetic percent readout directly beside bar tip
        ctx.textAlign = 'left';
        ctx.font = d.highlight
          ? '900 32px "JetBrains Mono", monospace'
          : '700 24px "JetBrains Mono", monospace';
        ctx.fillStyle = d.highlight ? QO_COLORS.brightGold : QO_COLORS.textSub;
        ctx.fillText(`${(d.pct * clamp01(sp)).toFixed(1)}%`, startX + Math.max(16, w) + 18, y);
      });

      // Right Side: Silver Influx -> "Zero Steam Industry" Contrast
      const gx = 1435;
      const gy = 325;
      const showHero = sec - QO_CUE_TIMES.c06_gdp2.startSec;
      if (showHero > 0) {
        drawKineticMetricHero(
          ctx,
          gx,
          270,
          '32.9%',
          '一八二零世界第一经济体',
          '茶丝瓷器换入全球海量白银',
          QO_COLORS.brightGold,
          showHero,
          sec
        );
      }

      // Silver Particle Flow Channels pouring into Canton Reservoir
      const targetX = 1435;
      const targetY = 585;
      ctx.save();
      for (const p of SILVER_FLOW) {
        const t = (sec * p.speed + p.phase) % 1;
        const srcY = 475 + (p.lane - 1) * 86;
        const x = lerp(1110, targetX, t);
        const y = lerp(srcY, targetY, t * t) + p.spread * (1 - t);
        ctx.globalAlpha *= Math.sin(t * Math.PI) * 0.85;
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const dtWarn = sec - QO_CUE_TIMES.c07_gdp3.startSec;
      drawGlowingPill(
        ctx,
        1435,
        585,
        dtWarn > 0.3 ? '海量白银沉睡  ×  0 现代蒸汽工业' : '世界白银黑洞 · 贸易顺差狂潮',
        dtWarn > 0.3 ? QO_COLORS.cinnabarRed : QO_COLORS.silverWhite,
        'rgba(8, 12, 24, 0.94)',
        dtWarn > 0.3 ? QO_COLORS.cinnabarRed : QO_COLORS.silverWhite,
        24,
        localDt + 0.3
      );

      if (dtWarn > 0.35) {
        drawVerticalStrikeStamp(
          ctx,
          1695,
          665,
          '缺乏',
          '工业',
          sec,
          QO_CUE_TIMES.c07_gdp3.startSec + 0.35,
          -0.12,
          104,
          QO_COLORS.cinnabarRed
        );
      }

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.brightGold, sec);
}

/**
 * ACT 2: Five Early Treaty-Free Ports & Same-Frame SplitCompareSlider (1841 Nemesis vs Open-Port Arsenal)
 */
export function drawAct2EarlyOpenPorts(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: QOImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  const compCut = QO_CUE_TIMES.c12_comp1.startSec;
  const inMapPhase = sec < compCut + 0.35;
  const inComparePhase = sec >= compCut - 0.25;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 2A: China Coast Hologram Map + 5 Open Ports + Import Machinery Flow
    if (inMapPhase) {
      const fadeOut =
        sec < compCut - 0.1
          ? 1
          : 1 - smoothstep(compCut - 0.1, compCut + 0.32, sec);

      if (fadeOut > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fadeOut;

        // Holographic China Topography Frame on left/center
        const mx = 615;
        const my = 445;
        const mw = 860;
        const mh = 540;
        const x0 = mx - mw * 0.5;
        const y0 = my - mh * 0.5;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x0, y0, mw, mh, 20);
        ctx.clip();

        ctx.fillStyle = '#061326';
        ctx.fillRect(x0, y0, mw, mh);

        if (imgs.chinaTopo && imgs.chinaTopo.complete) {
          ctx.save();
          ctx.globalAlpha *= 0.62;
          const sc = Math.max(
            mw / imgs.chinaTopo.naturalWidth,
            mh / imgs.chinaTopo.naturalHeight
          );
          const dw = imgs.chinaTopo.naturalWidth * sc;
          const dh = imgs.chinaTopo.naturalHeight * sc;
          ctx.drawImage(imgs.chinaTopo, mx - dw * 0.5 - 35, my - dh * 0.5, dw, dh);
          ctx.restore();
        }

        // Cool cyber-maritime tint
        const tint = ctx.createLinearGradient(x0, y0, x0 + mw, y0 + mh);
        tint.addColorStop(0, 'rgba(6, 18, 36, 0.50)');
        tint.addColorStop(1, 'rgba(13, 148, 136, 0.24)');
        ctx.fillStyle = tint;
        ctx.fillRect(x0, y0, mw, mh);

        // 5 Coastal Ports along China Eastern Coast (pixel calibrated on China topo frame)
        const ports = [
          { label: '广州港', x: 755, y: 635, delay: 0.2 },
          { label: '厦门港', x: 830, y: 602, delay: 0.45 },
          { label: '福州船政', x: 855, y: 562, delay: 0.7 },
          { label: '宁波港', x: 882, y: 500, delay: 0.95 },
          { label: '上海港', x: 896, y: 458, delay: 1.2 },
        ];

        // Incoming Steamship Trade Arcs from Western Pacific / South China Sea into ports
        for (const p of STEAMSHIP_FLOW) {
          const port = ports[p.route];
          const t = (sec * p.speed + p.phase) % 1;
          const sx = 1040;
          const sy = port.y + 85;
          const cxCtrl = (sx + port.x) * 0.5 + 35;
          const cyCtrl = port.y - 25;
          const u = 1 - t;
          const px = u * u * sx + 2 * u * t * cxCtrl + t * t * port.x + p.spread;
          const py = u * u * sy + 2 * u * t * cyCtrl + t * t * port.y + p.spread * 0.4;

          ctx.save();
          ctx.globalAlpha *= Math.sin(t * Math.PI) * 0.9;
          ctx.fillStyle = p.route % 2 === 0 ? QO_COLORS.brightGold : QO_COLORS.porcelainCyan;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Glow coastal beacons + horizontal pills staggered cleanly right into open sea
        ports.forEach((pt, idx) => {
          const dt = sec - (actStartSec + pt.delay);
          if (dt <= 0) return;
          const sp = springCurve(dt, SPRING_POP.k, SPRING_POP.d);
          ctx.fillStyle = QO_COLORS.brightGold;
          ctx.shadowColor = QO_COLORS.imperialGold;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7 * Math.max(0.4, sp), 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          const labelX = pt.x + 22;
          const labelY = pt.y + (idx === 4 ? -12 : idx === 3 ? 6 : 0);
          ctx.font = '800 22px "Noto Sans SC", sans-serif';
          const tw = ctx.measureText(pt.label).width + 20;
          ctx.fillStyle = 'rgba(4, 9, 20, 0.92)';
          ctx.strokeStyle = QO_COLORS.porcelainCyan;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(labelX, labelY - 15, tw, 30, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = QO_COLORS.porcelainCyan;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(pt.label, labelX + 10, labelY + 1);
        });

        ctx.restore();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x0, y0, mw, mh, 20);
        ctx.stroke();

        // Bottom caption inside safe area (y = 752 < 825)
        drawGlowingPill(
          ctx,
          615,
          752,
          '推演 1793–1830s · 东南五口提前四十年自主开放通商',
          QO_COLORS.porcelainCyan,
          'rgba(5, 10, 22, 0.92)',
          QO_COLORS.porcelainCyan,
          23,
          sec - actStartSec + 0.3
        );

        // Right Open Space: Three Sequential Rotating Technical Gears / Imports (Zero PPT Cards!)
        const gear1Dt = sec - QO_CUE_TIMES.c09_open2.startSec;
        if (gear1Dt > 0) {
          drawBrassGear(
            ctx,
            1225,
            275,
            52,
            12,
            sec * 0.75,
            QO_COLORS.emeraldGreen,
            '粤闽江南海商资本',
            '茶丝巨额顺差转化为投资本金',
            gear1Dt,
            'right'
          );
        }
        const gear2Dt = sec - QO_CUE_TIMES.c10_open3.startSec;
        if (gear2Dt > 0) {
          drawBrassGear(
            ctx,
            1225,
            455,
            52,
            12,
            -sec * 0.75,
            QO_COLORS.brightGold,
            '整船引进车床与锻钢',
            '跳过鸦片输入直接采购工业母机',
            gear2Dt,
            'right'
          );
        }
        const gear3Dt = sec - QO_CUE_TIMES.c11_open4.startSec;
        if (gear3Dt > 0) {
          drawBrassGear(
            ctx,
            1225,
            635,
            52,
            12,
            sec * 0.75,
            QO_COLORS.porcelainCyan,
            '高压蒸汽锅炉与测绘',
            '现代航海仪与近代工业火种生根',
            gear3Dt,
            'right'
          );
        }

        ctx.restore();
      }
    }

    // 2B: Same-Frame Pixel-Locked SplitCompareSlider (1841 HMS Nemesis vs 1830s Foochow Arsenal)
    if (inComparePhase) {
      const fadeIn = smoothstep(compCut - 0.2, compCut + 0.3, sec);
      const sliderElapsed = Math.max(0, sec - compCut);
      const sweepP = smoothstep(compCut + 0.9, QO_CUE_TIMES.c14_comp3.midSec, sec);
      const dividerFrac = lerp(0.84, 0.2, easeInOutCubic(sweepP));

      const w = 1320;
      const h = 568;
      const cx = 960;
      const cy = 448;
      const x0 = cx - w * 0.5;
      const y0 = cy - h * 0.5;

      ctx.save();
      ctx.globalAlpha *= fadeIn;

      const drawFramedCoverPhoto = (
        img: HTMLImageElement | undefined,
        cropBottomRatio: number,
        tintColor: string
      ) => {
        if (img && img.complete && img.naturalWidth > 0) {
          const srcH = img.naturalHeight * cropBottomRatio;
          const sc = Math.max(w / img.naturalWidth, h / srcH);
          const dw = img.naturalWidth * sc;
          const dh = srcH * sc;
          ctx.drawImage(
            img,
            0,
            0,
            img.naturalWidth,
            srcH,
            cx - dw * 0.5,
            cy - dh * 0.5,
            dw,
            dh
          );
        }
        ctx.fillStyle = tintColor;
        ctx.fillRect(x0, y0, w, h);
      };

      drawSplitCompareSlider(ctx, {
        cx,
        cy,
        w,
        h,
        dividerFrac,
        labelBefore: '现实 1841 · 复仇女神号铁甲碾压',
        labelAfter: '推演 1830s · 早产福州船政船坞',
        borderAccent: 'rgba(245, 185, 66, 0.72)',
        drawBefore: () =>
          drawFramedCoverPhoto(
            imgs.nemesisSteamship,
            0.86, // Crop off lower antique engraving text margin cleanly!
            'rgba(127, 29, 29, 0.24)'
          ),
        drawAfter: () =>
          drawFramedCoverPhoto(
            imgs.foochowArsenal,
            1.0,
            'rgba(15, 23, 42, 0.20)'
          ),
      });

      // Single crisp HUD pill cleanly centered directly below slider (y = 770 < 825!)
      drawGlowingPill(
        ctx,
        960,
        772,
        '同构图对比滑窗 · 从木帆挨打割地到自主蒸汽船政对等抗衡',
        QO_COLORS.brightGold,
        'rgba(6, 10, 22, 0.94)',
        QO_COLORS.brightGold,
        23,
        sliderElapsed + 0.3
      );

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.porcelainCyan, sec);
}

/**
 * ACT 3: High-Level Equilibrium Trap Balance + Institutional 3-Gear Lock
 */
export function drawAct3EquilibriumTrap(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: QOImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  const lockPhaseStart = QO_CUE_TIMES.c18_trap4.startSec;
  const inScalePhase = sec < lockPhaseStart + 0.35;
  const inLockPhase = sec >= lockPhaseStart - 0.25;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    // 3A: Mechanical Balance Scale (Cheap Ultra-Dense Labor Crushes Expensive Coal Steam)
    if (inScalePhase) {
      const fadeOut =
        sec < lockPhaseStart - 0.1
          ? 1
          : 1 - smoothstep(lockPhaseStart - 0.1, lockPhaseStart + 0.32, sec);
      const localDt = Math.max(0, sec - actStartSec);

      if (fadeOut > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fadeOut;

        const tipStart = QO_CUE_TIMES.c16_trap2.startSec;
        const tipDt = Math.max(0, sec - tipStart);
        const tiltBase =
          sec < tipStart
            ? Math.sin(sec * 1.8) * 0.03
            : lerp(0.02, 0.27, springCurve(tipDt, 160, 14)) +
              dampedWave(tipDt, 12, 2.2) * 0.04;

        drawBalanceScale(
          ctx,
          620,
          395,
          tiltBase,
          '极廉价手工业人力',
          '人口充沛 · 边际成本接近零',
          '高价煤炭 + 蒸汽机',
          '初期购置昂贵 · 回本遥遥无期',
          localDt + 0.35
        );

        // Right Open Space: Kinetic Hero + Callout Pins pointing cleanly toward pans
        const trapDt = sec - QO_CUE_TIMES.c16_trap2.startSec;
        if (trapDt > 0) {
          drawKineticMetricHero(
            ctx,
            1420,
            295,
            '陷阱',
            '伊懋可「高水平均衡陷阱」',
            '手工密织成本低于机器，利润反而锁死技术创新',
            QO_COLORS.steamAmber,
            trapDt,
            sec
          );
        }

        const pinDt = sec - QO_CUE_TIMES.c17_trap3.startSec;
        if (pinDt > 0) {
          drawSpringCalloutPin(
            ctx,
            875,
            345,
            1175,
            560,
            '资本理性的冰冷选择',
            '雇十名织工比烧一台锅炉更赚钱',
            QO_COLORS.cinnabarRed,
            pinDt,
            'left'
          );
        }

        ctx.restore();
      }
    }

    // 3B: Qianlong Portrait + Three Interlocking Institutional Iron Gears
    if (inLockPhase) {
      const fadeIn = smoothstep(lockPhaseStart - 0.2, lockPhaseStart + 0.3, sec);
      ctx.save();
      ctx.globalAlpha *= fadeIn;

      drawArchiveFrame(ctx, {
        img: imgs.qianlongArmour,
        cx: 485,
        cy: 440,
        maxW: 440,
        maxH: 525,
        caption: '《乾隆大阅图》（Public Domain）· 旧帝国制度惯性',
        elapsedSec: sec - lockPhaseStart + 0.45,
        sec,
        spotlightPhase: 0.4 + Math.sin(sec * 0.7) * 0.2,
        borderAccent: 'rgba(244, 63, 94, 0.72)',
      });

      const gears = [
        {
          dt: sec - QO_CUE_TIMES.c18_trap4.startSec,
          cx: 1020,
          cy: 235,
          title: '第一道铁锁：八股科举',
          sub: '全社会顶尖智力锁定在背书取士，工程实学边缘化',
          dir: 1,
          col: QO_COLORS.brightGold,
        },
        {
          dt: sec - QO_CUE_TIMES.c19_trap5.startSec,
          cx: 1110,
          cy: 440,
          title: '第二道铁锁：官督商办',
          sub: '民商规模一旦做大，官府任意摊派报效、抽空利润',
          dir: -1,
          col: QO_COLORS.steamAmber,
        },
        {
          dt: sec - QO_CUE_TIMES.c20_trap6.startSec,
          cx: 1020,
          cy: 645,
          title: '第三道铁锁：产权国债真空',
          sub: '缺乏现代专利法与公债市场，盈余资本只能流回买田',
          dir: 1,
          col: QO_COLORS.cinnabarRed,
        },
      ];

      gears.forEach((g) => {
        if (g.dt <= 0) return;
        // Gears spin dynamically at first then jam/lock tightly at ~1.5s!
        const spinStop = clamp01(g.dt / 1.4);
        const angle = g.dir * easeOutCubic(spinStop) * 1.15;
        drawBrassGear(
          ctx,
          g.cx,
          g.cy,
          64,
          12,
          angle,
          g.col,
          g.title,
          g.sub,
          g.dt,
          'right'
        );
      });

      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.cinnabarRed, sec);
}
