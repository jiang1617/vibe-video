import {
  clamp01,
  drawHistoricalDocument,
  drawSpinningCoin,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { ERGO_COLORS, ERGO_WIDTH } from '../constants';
import {
  kellyGrowthRatePercent,
  simulateCrowdForFraction,
} from '../simulation';

// Precompute discrete slider fractions for buttery smooth zero-GC Kelly sweeping
const KELLY_CACHE = new Map<number, ReturnType<typeof simulateCrowdForFraction>>();
function getCachedKellyCrowd(f: number) {
  const key = Math.round(f * 100);
  let res = KELLY_CACHE.get(key);
  if (!res) {
    res = simulateCrowdForFraction(key / 100);
    KELLY_CACHE.set(key, res);
  }
  return res;
}

export function drawAct6KellyLab(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 136.0; // 0..44s

  // First 12s (local 0..12): 1956 Bell Labs Document Card + transition to Kelly Slider Lab
  const docFadeOut = 1 - smoothstep(10.5, 12.8, local);
  if (docFadeOut > 0.01) {
    drawHistoricalDocument(ctx, {
      cx: 500,
      cy: 435,
      width: 560,
      height: 465,
      enterProgress: (local - 0.3) / 1.0,
      stampProgress: (local - 4.2) / 0.55,
      header: 'JULY 1956 · BELL SYSTEM TECHNICAL JOURNAL',
      titleLatinOrEn: 'A New Interpretation of Information Rate',
      authorLine: 'John L. Kelly Jr. (1923–1965)',
      quoteLines: [
        '“为了使长期资本增长率达到最大，',
        '每一局的最优下注比例 f*，恰好等于',
        '信息传输速率——绝非全仓冒险。”',
      ],
      sealText: '凯利判据',
      footnote: 'Bell System Technical Journal, Vol. 35, No. 4 (1956)',
      alpha: alpha * docFadeOut,
    });
  }

  // Right / Full Lab enters smoothly from local 4.0s
  const labEnter = easeOutCubic((local - 4.0) / 1.2);
  const leftChartExpand = smoothstep(11.5, 13.5, local);

  // Synchronize bet fraction f tightly with subtitles:
  // local 12..22s (sec 148..158): f sweeps 1.00 -> 0.50
  // local 22..29.5s (sec 158..165.5): holds 0.50 right during "在 50% 仓位处，游戏恰好不亏不赚"
  // local 29.5..33.5s (sec 165.5..169.5): sweeps 0.50 -> 0.25 right during "而在 25% 处，复合增长率达到巅峰"
  // local 33.5..37.5s (sec 169.5..173.5): holds 0.25 (74/100 win)
  // local 37.5..41.2s (sec 173.5..177.2): sweeps 0.25 -> 0.72 right during "可一旦贪心超过 50%"
  // local 41.2..44s (sec 177.2..180): returns smoothly to 0.25
  let activeF = 1.0;
  if (local >= 12.0 && local < 22.0) {
    activeF = lerp(1.0, 0.5, easeInOutCubic((local - 12.0) / 10.0));
  } else if (local >= 22.0 && local < 29.5) {
    activeF = 0.5;
  } else if (local >= 29.5 && local < 33.5) {
    activeF = lerp(0.5, 0.25, easeInOutCubic((local - 29.5) / 4.0));
  } else if (local >= 33.5 && local < 37.5) {
    activeF = 0.25;
  } else if (local >= 37.5 && local < 41.2) {
    activeF = lerp(0.25, 0.72, easeInOutCubic((local - 37.5) / 3.7));
  } else if (local >= 41.2) {
    activeF = lerp(0.72, 0.25, easeInOutCubic((local - 41.2) / 2.6));
  }

  const crowd = getCachedKellyCrowd(activeF);
  const growthPct = kellyGrowthRatePercent(activeF);

  if (labEnter > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * labEnter;

    // Left Panel: Fan Simulation (only expands cleanly once doc fades out)
    if (leftChartExpand > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha * leftChartExpand;
      const lx = 120;
      const ly = 165;
      const lw = 820;
      const lh = 545;

      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 16);
      ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle =
        Math.abs(activeF - 0.25) < 0.04
          ? 'rgba(52, 211, 153, 0.45)'
          : 'rgba(148, 163, 184, 0.16)';
      ctx.stroke();

      // Header + Bet Fraction Slider Bar
      ctx.textAlign = 'left';
      ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textMuted;
      ctx.fillText('BET FRACTION LAB (80 ROUNDS · 100 TIMELINES)', lx + 28, ly + 32);

      // Interactive slider track
      const sx = lx + 28;
      const sw = lw - 56;
      const sy = ly + 66;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, 8, 4);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.fill();

      // Kelly 25% marker
      const kx = sx + 0.25 * sw;
      ctx.beginPath();
      ctx.arc(kx, sy + 4, 5, 0, Math.PI * 2);
      ctx.fillStyle = ERGO_COLORS.gold;
      ctx.fill();

      // Active slider thumb
      const thumbX = sx + activeF * sw;
      ctx.beginPath();
      ctx.roundRect(sx, sy, thumbX - sx, 8, 4);
      ctx.fillStyle =
        activeF > 0.5
          ? ERGO_COLORS.crimson
          : Math.abs(activeF - 0.25) < 0.04
            ? ERGO_COLORS.emerald
            : ERGO_COLORS.cyanBright;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(thumbX, sy + 4, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textPrimary;
      ctx.fillText(
        `STAKE f = ${Math.round(activeF * 100)}%`,
        lx + 28,
        ly + 105
      );
      ctx.textAlign = 'right';
      ctx.fillStyle =
        crowd.median[80] >= 1.2
          ? ERGO_COLORS.emerald
          : crowd.median[80] >= 0.95
            ? ERGO_COLORS.cyanBright
            : ERGO_COLORS.crimson;
      ctx.fillText(
        `MEDIAN: ${crowd.median[80].toFixed(2)}×  (${crowd.winnersCount}/100 WIN)`,
        lx + lw - 28,
        ly + 105
      );

      // Plot fan chart (log scale 0.05x .. 15x)
      const ox = lx + 72;
      const oy = ly + 495;
      const pw = lw - 108;
      const ph = 335;
      const lMin = Math.log10(0.05);
      const lMax = Math.log10(16);
      const mX = (r: number) => ox + (r / 80) * pw;
      const mY = (v: number) =>
        oy - clamp01((Math.log10(Math.max(0.05, v)) - lMin) / (lMax - lMin)) * ph;

      // 1.0x reference line
      const y1 = mY(1.0);
      ctx.beginPath();
      ctx.setLineDash([6, 6]);
      ctx.moveTo(ox, y1);
      ctx.lineTo(ox + pw, y1);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'right';
      ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textMuted;
      ctx.fillText('1.0×', ox - 10, y1 + 4);
      ctx.fillText('10×', ox - 10, mY(10) + 4);
      ctx.fillText('0.1×', ox - 10, mY(0.1) + 4);

      // 25th-75th Interquartile Shaded Ribbon
      ctx.beginPath();
      for (let r = 0; r <= 80; r++) {
        const px = mX(r);
        const py = mY(crowd.q75[r]);
        if (r === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let r = 80; r >= 0; r--) {
        ctx.lineTo(mX(r), mY(crowd.q25[r]));
      }
      ctx.closePath();
      ctx.fillStyle =
        activeF > 0.52
          ? 'rgba(244, 63, 94, 0.16)'
          : 'rgba(52, 211, 153, 0.18)';
      ctx.fill();

      // Sample 24 paths cleanly
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        for (let r = 0; r <= 80; r++) {
          const px = mX(r);
          const py = mY(crowd.paths[i * 4][r]);
          if (r === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle =
          crowd.paths[i * 4][80] >= 1.0
            ? 'rgba(56, 189, 248, 0.32)'
            : 'rgba(244, 63, 94, 0.26)';
        ctx.stroke();
      }

      // Median Line
      ctx.beginPath();
      for (let r = 0; r <= 80; r++) {
        const px = mX(r);
        const py = mY(crowd.median[r]);
        if (r === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.lineWidth = 3.8;
      ctx.strokeStyle =
        activeF > 0.52 ? ERGO_COLORS.crimson : ERGO_COLORS.emerald;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    // Right Panel: Kelly Growth Parabola (slides cleanly from x=900..1760 -> x=980..1800)
    const rx = lerp(890, 980, leftChartExpand);
    const ry = 165;
    const rw = 820;
    const rh = 545;

    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 16);
    ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.3)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText('KELLY COMPOUND GROWTH PARABOLA', rx + 30, ry + 34);

    const kOx = rx + 76;
    const kOy = ry + 470;
    const kW = rw - 116;
    const kH = 370;

    // Map f in [0, 1] and growth g in [-6.0%, +1.2%]
    const kX = (f: number) => kOx + f * kW;
    const kY = (gPct: number) =>
      kOy - ((gPct - -6.0) / (1.2 - -6.0)) * kH;

    // 0% break-even line & Overbetting red shading
    const yZero = kY(0);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
    ctx.fillRect(kX(0.5), yZero, kW * 0.5, kOy - yZero);

    ctx.beginPath();
    ctx.moveTo(kOx, yZero);
    ctx.lineTo(kOx + kW, yZero);
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'right';
    ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.textMuted;
    ctx.fillText('0.0%', kOx - 10, yZero + 4);
    ctx.fillText('+0.6%', kOx - 10, kY(0.6) + 4);
    ctx.fillText('-5.1%', kOx - 10, kY(-5.1) + 4);

    // Draw parabola smoothly up to curveProgress
    const curveDraw = easeOutCubic((local - 6.0) / 4.5);
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const f = (i / 80) * curveDraw;
      const g = kellyGrowthRatePercent(f);
      if (i === 0) ctx.moveTo(kX(f), kY(g));
      else ctx.lineTo(kX(f), kY(g));
    }
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = ERGO_COLORS.gold;
    ctx.shadowColor = ERGO_COLORS.gold;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Peak marker at f* = 25%
    if (curveDraw > 0.4) {
      const px25 = kX(0.25);
      const py25 = kY(kellyGrowthRatePercent(0.25));
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(px25, yZero);
      ctx.lineTo(px25, py25);
      ctx.strokeStyle = 'rgba(229, 184, 91, 0.55)';
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(px25, py25, 6, 0, Math.PI * 2);
      ctx.fillStyle = ERGO_COLORS.goldBright;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.goldBright;
      ctx.fillText('KELLY PEAK f* = 25%', px25, py25 - 18);
    }

    // Break-even f = 50% marker
    if (curveDraw > 0.6) {
      ctx.textAlign = 'left';
      ctx.font = '600 12px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.cyanBright;
      ctx.fillText('BREAK-EVEN (50%)', kX(0.5) + 12, yZero - 14);
      ctx.textAlign = 'center';
      ctx.fillStyle = ERGO_COLORS.crimson;
      ctx.fillText('OVERBETTING RUIN ZONE', kX(0.77), yZero + 28);
    }

    // Active dot moving along parabola as slider sweeps
    if (leftChartExpand > 0.05) {
      const ax = kX(activeF);
      const ay = kY(growthPct);
      ctx.beginPath();
      ctx.arc(ax, ay, 8.5, 0, Math.PI * 2);
      ctx.fillStyle =
        growthPct >= 0 ? ERGO_COLORS.emerald : ERGO_COLORS.crimson;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.textAlign = 'left';
      ctx.font = '700 22px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle =
        growthPct >= 0 ? ERGO_COLORS.emerald : ERGO_COLORS.crimson;
      const sign = growthPct >= 0 ? '+' : '';
      ctx.fillText(
        `GROWTH: ${sign}${growthPct.toFixed(2)}% / 轮`,
        rx + 30,
        ry + 74
      );
    }

    ctx.restore();
  }
}

export function drawAct7RealityAndClosing(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 180.0; // 0..40s

  // Sub-phase 1 (0..16.8s): 2019 Nature Physics + Absorbing Barrier + 3 Reality Cards
  const p1Fade = 1 - smoothstep(15.6, 16.8, local);
  if (p1Fade > 0.01) {
    drawHistoricalDocument(ctx, {
      cx: 410,
      cy: 430,
      width: 500,
      height: 440,
      enterProgress: (local - 0.3) / 1.0,
      stampProgress: (local - 3.0) / 0.5,
      header: 'DECEMBER 2019 · NATURE PHYSICS',
      titleLatinOrEn: 'The ergodicity problem in economics',
      authorLine: 'Ole Peters (London Mathematical Lab)',
      quoteLines: [
        '“经济学长期把群体横向期望，',
        '误当作个体纵向的时间演变——',
        '忽视时间与吸收壁垒，是一切误判的根源。”',
      ],
      sealText: '遍历性经济学',
      footnote: 'Nature Physics, Vol. 15, pp. 1216–1221 (2019)',
      tiltRad: -0.018,
      alpha: alpha * p1Fade,
    });

    // Right: Absorbing Barrier + 3 Equal-Format Reality Cards
    const rightIn = easeOutCubic((local - 3.5) / 1.0);
    if (rightIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha * p1Fade * rightIn;

      const rx = 720;
      const ry = 185;
      const rw = 1040;
      const rh = 490;

      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, 16);
      ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.stroke();

      // 3 parallel cards
      const cards = [
        { title: '全仓杠杆', en: 'FULL LEVERAGE', sub: '一次爆仓 = 彻底出局' },
        { title: '极限冒进', en: 'TAIL RISK', sub: '1% 事故 × 100 次' },
        { title: '透支健康', en: 'BURNOUT', sub: '不可逆的身体崩溃' },
      ];
      for (let i = 0; i < 3; i++) {
        const cIn = easeOutCubic((local - (4.2 + i * 1.1)) / 0.8);
        if (cIn <= 0.01) continue;
        const cxCard = rx + 42 + i * 326;
        ctx.save();
        ctx.globalAlpha = alpha * p1Fade * cIn;
        ctx.beginPath();
        ctx.roundRect(cxCard, ry + 36, 300, 145, 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '600 12px "JetBrains Mono", Consolas, monospace';
        ctx.fillStyle = ERGO_COLORS.crimson;
        ctx.fillText(cards[i].en, cxCard + 150, ry + 64);
        ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = ERGO_COLORS.textPrimary;
        ctx.fillText(cards[i].title, cxCard + 150, ry + 104);
        ctx.font = '400 15px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = ERGO_COLORS.textMuted;
        ctx.fillText(cards[i].sub, cxCard + 150, ry + 144);
        ctx.restore();
      }

      // Trajectory hitting the Red Absorbing Barrier floor
      const barrierY = ry + 415;
      ctx.beginPath();
      ctx.moveTo(rx + 48, barrierY);
      ctx.lineTo(rx + rw - 48, barrierY);
      ctx.lineWidth = 3;
      ctx.strokeStyle = ERGO_COLORS.crimson;
      ctx.shadowColor = ERGO_COLORS.crimson;
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.textAlign = 'left';
      ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.crimson;
      ctx.fillText(
        'ABSORBING BARRIER (0% — GAME OVER · PERMANENT EXIT)',
        rx + 48,
        barrierY + 26
      );

      // Animated single life line dropping & flatlining on barrier
      const lineProg = easeInOutCubic((local - 6.5) / 5.5);
      const pts = [
        [0, 0.55],
        [0.14, 0.72],
        [0.28, 0.62],
        [0.42, 0.85],
        [0.54, 0.35],
        [0.64, 0.0],
        [1.0, 0.0],
      ];
      ctx.beginPath();
      for (let s = 0; s <= 60; s++) {
        const u = (s / 60) * lineProg;
        let yNorm = 0;
        for (let k = 0; k < pts.length - 1; k++) {
          if (u >= pts[k][0] && u <= pts[k + 1][0]) {
            const frac = (u - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
            yNorm = lerp(pts[k][1], pts[k + 1][1], frac);
            break;
          }
        }
        const px = rx + 56 + u * (rw - 112);
        const py = barrierY - yNorm * 165;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = lineProg > 0.64 ? ERGO_COLORS.crimson : ERGO_COLORS.cyanBright;
      ctx.stroke();

      ctx.restore();
    }
  }

  // Sub-phase 2 (16.8..25.8s): Callback to Act 1 Coin & ¥10,000 sliced cleanly into 25% Play + 75% Moat
  const p2In =
    smoothstep(16.6, 17.6, local) * (1 - smoothstep(25.2, 26.2, local));
  if (p2In > 0.01) {
    const splitAnim = easeOutCubic((local - 17.5) / 1.5);
    ctx.save();
    ctx.globalAlpha = alpha * p2In;

    drawSpinningCoin(
      ctx,
      460,
      415,
      104,
      local * 1.8,
      'head',
      alpha * p2In
    );

    // ¥10,000 stack cleanly split into 25% active + 75% safety moat
    const barX = 720;
    const barY = 345;
    const totalW = 860;
    const gap = 36 * splitAnim;

    // 25% Playable Stack
    const w25 = totalW * 0.25;
    ctx.beginPath();
    ctx.roundRect(barX, barY, w25, 110, 12);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ERGO_COLORS.emerald;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.emerald;
    ctx.fillText('¥2,500', barX + w25 * 0.5, barY + 46);
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('25% KELLY PLAY', barX + w25 * 0.5, barY + 80);

    // 75% Protected Moat
    const w75 = totalW * 0.75;
    ctx.beginPath();
    ctx.roundRect(barX + w25 + gap, barY, w75 - gap, 110, 12);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ERGO_COLORS.cyanBright;
    ctx.stroke();

    ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.cyanBright;
    ctx.fillText('¥7,500', barX + w25 + gap + (w75 - gap) * 0.5, barY + 46);
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('75% SURVIVAL MOAT · UNTOUCHED', barX + w25 + gap + (w75 - gap) * 0.5, barY + 80);

    ctx.textAlign = 'left';
    ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = ERGO_COLORS.textPrimary;
    ctx.fillText('永远不暴露在一次性清零的风险里', barX, barY + 175);

    ctx.restore();
  }

  // Sub-phase 3 (26.0..40.0s): Academic Citations & Disclaimer Card
  const p3In = smoothstep(26.0, 27.5, local);
  if (p3In > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * p3In;
    const cx = ERGO_WIDTH * 0.5;

    ctx.textAlign = 'center';
    ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText('ACADEMIC REFERENCES & METHODOLOGY', cx, 195);

    ctx.font = '700 40px "Noto Serif SC", "Songti SC", serif';
    ctx.fillStyle = ERGO_COLORS.textPrimary;
    ctx.fillText('时间的裂痕 · 遍历性破缺与凯利判据', cx, 248);

    // 3 verified citation cards
    const refs = [
      '1. Daniel Bernoulli (1738) · "Specimen Theoriae Novae de Mensura Sortis", Commentarii Acad. Sci. Imp. Petropolitanae, Vol. V.',
      '2. John L. Kelly Jr. (1956) · "A New Interpretation of Information Rate", Bell System Technical Journal, Vol. 35, No. 4.',
      '3. Ole Peters (2019) · "The ergodicity problem in economics", Nature Physics, Vol. 15, pp. 1216–1221.',
    ];

    ctx.beginPath();
    ctx.roundRect(cx - 630, 305, 1260, 225, 14);
    ctx.fillStyle = 'rgba(10, 14, 30, 0.85)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.28)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = '400 15.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.textPrimary;
    for (let i = 0; i < refs.length; i++) {
      ctx.fillText(refs[i], cx - 585, 360 + i * 56);
    }

    // Disclaimer Box
    ctx.beginPath();
    ctx.roundRect(cx - 630, 565, 1260, 108, 12);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = '500 18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = ERGO_COLORS.textMuted;
    ctx.fillText(
      '声明：本片所有轨迹均为基于数学模型的确定性模拟示意，不构成任何投资或财务建议。',
      cx,
      606
    );
    ctx.font = '500 15px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText(
      '@VibePlay 出品 · 代码逐帧生成 · STAY IN THE GAME',
      cx,
      646
    );

    ctx.restore();
  }
}
