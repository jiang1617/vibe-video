import {
  clamp01,
  drawHistoricalDocument,
  drawSpinningCoin,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { ERGO_COLORS, ERGO_HEIGHT, ERGO_WIDTH } from '../constants';
import { SOLO_DATA } from '../simulation';

export function drawAct1CoinHook(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;

  // Spinning coin on left
  const enter = easeOutCubic(sec / 0.9);
  const spinAngle = sec * 2.7;
  const forceFace = sec < 4.0 ? 'auto' : sec < 5.7 ? 'head' : sec < 7.4 ? 'tail' : 'auto';
  drawSpinningCoin(
    ctx,
    400,
    415 + (1 - enter) * 28,
    112,
    spinAngle,
    forceFace,
    alpha * enter
  );

  // Starting stack tag below coin
  ctx.save();
  ctx.globalAlpha = alpha * enter;
  ctx.textAlign = 'center';
  ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText('INITIAL CAPITAL', 400, 578);
  ctx.font = '700 32px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textPrimary;
  ctx.fillText('¥10,000', 400, 614);
  ctx.restore();

  // Center Rule Cards (enter staggered after 2.2s)
  const card1In = easeOutCubic((sec - 2.2) / 0.7);
  const card2In = easeOutCubic((sec - 4.4) / 0.7);

  const drawRule = (
    y: number,
    p: number,
    badge: string,
    title: string,
    sub: string,
    accent: string
  ) => {
    if (p <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha * p;
    const x = 635 + (1 - p) * 28;
    ctx.beginPath();
    ctx.roundRect(x, y, 470, 142, 14);
    ctx.fillStyle = 'rgba(11, 16, 36, 0.86)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Left accent bar
    ctx.beginPath();
    ctx.roundRect(x + 18, y + 24, 5, 94, 3);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = accent;
    ctx.fillText(badge, x + 42, y + 26);

    ctx.font = '700 34px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.textPrimary;
    ctx.fillText(title, x + 42, y + 54);

    ctx.font = '400 16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = ERGO_COLORS.textMuted;
    ctx.fillText(sub, x + 42, y + 100);
    ctx.restore();
  };

  drawRule(
    260,
    card1In,
    '50% PROBABILITY · HEADS',
    '+50%  (× 1.50)',
    '正面朝上：总资产瞬间增值一半',
    ERGO_COLORS.gold
  );
  drawRule(
    430,
    card2In,
    '50% PROBABILITY · TAILS',
    '-40%  (× 0.60)',
    '反面朝上：总资产缩水十分之四',
    ERGO_COLORS.crimson
  );

  // Right: Arithmetic Balance Scale (enters at 7.4s)
  const scaleIn = easeOutCubic((sec - 7.4) / 0.9);
  if (scaleIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * scaleIn;
    const bx = 1435;
    const by = 415;

    ctx.beginPath();
    ctx.roundRect(bx - 210, by - 175, 420, 350, 16);
    ctx.fillStyle = 'rgba(11, 16, 36, 0.82)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.35)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.textMuted;
    ctx.fillText('ARITHMETIC EXPECTATION', bx, by - 138);

    // Tilting balance beam
    const tilt = lerp(0, 0.14, easeInOutCubic((sec - 7.8) / 1.2));
    ctx.save();
    ctx.translate(bx, by - 36);
    ctx.rotate(tilt);

    ctx.beginPath();
    ctx.moveTo(-125, 0);
    ctx.lineTo(125, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = ERGO_COLORS.textPrimary;
    ctx.stroke();

    // Left weight (-40%) & right weight (+50%)
    ctx.font = '700 20px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.crimson;
    ctx.fillText('-40%', -105, -24);
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText('+50%', 105, -24);
    ctx.restore();

    // Pivot triangle
    ctx.beginPath();
    ctx.moveTo(bx, by - 32);
    ctx.lineTo(bx - 16, by - 4);
    ctx.lineTo(bx + 16, by - 4);
    ctx.closePath();
    ctx.fillStyle = ERGO_COLORS.textMuted;
    ctx.fill();

    // Expected readout
    ctx.font = '700 48px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText('+5.0% / 轮', bx, by + 68);

    // Suspense badge at 11.4s..17.5s
    const qIn = smoothstep(11.4, 12.2, sec);
    if (qIn > 0.01) {
      const pulse = 0.88 + 0.12 * Math.sin((sec - 11.4) * 4);
      ctx.globalAlpha = alpha * scaleIn * qIn * pulse;
      ctx.beginPath();
      ctx.roundRect(bx - 150, by + 102, 300, 46, 23);
      ctx.fillStyle = 'rgba(229, 184, 91, 0.16)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = ERGO_COLORS.gold;
      ctx.stroke();
      ctx.font = '600 17px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.goldBright;
      ctx.fillText('PLAY 100 ROUNDS  →  ?', bx, by + 131);
    }
    ctx.restore();
  }
}

export function drawAct2TitleCard(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 17.5;
  const p = easeOutCubic(local / 1.1);
  const subP = easeOutCubic((local - 0.7) / 1.0);

  ctx.save();
  ctx.globalAlpha = alpha * p;
  const cx = ERGO_WIDTH * 0.5;
  const cy = ERGO_HEIGHT * 0.46;

  // Subtle horizontal golden light sweep across center
  const sweepX = lerp(cx - 500, cx + 500, smoothstep(0.2, 3.8, local));
  const sweepGrad = ctx.createRadialGradient(sweepX, cy, 10, sweepX, cy, 420);
  sweepGrad.addColorStop(0, 'rgba(229, 184, 91, 0.14)');
  sweepGrad.addColorStop(1, 'rgba(229, 184, 91, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(0, 140, ERGO_WIDTH, 600);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Upper label
  ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = 'rgba(229, 184, 91, 0.85)';
  ctx.fillText('V I B E   K N O W L E D G E   ·   E R G O D I C I T Y', cx, cy - 115);

  // Main Gold Serif Title
  ctx.font = '900 84px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
  ctx.fillStyle = ERGO_COLORS.gold;
  ctx.shadowColor = 'rgba(229, 184, 91, 0.35)';
  ctx.shadowBlur = 28;
  ctx.fillText('《 时间的裂痕 》', cx, cy - 20 + (1 - p) * 14);
  ctx.shadowBlur = 0;

  // Hairline rule
  const lineW = 240 * easeOutCubic((local - 0.4) / 0.8);
  ctx.beginPath();
  ctx.moveTo(cx - lineW, cy + 48);
  ctx.lineTo(cx + lineW, cy + 48);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.45)';
  ctx.stroke();

  // Subtitles
  ctx.globalAlpha = alpha * subP;
  ctx.font = '500 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = ERGO_COLORS.textPrimary;
  ctx.fillText('为什么平均赢钱的赌局，95%的人会破产？', cx, cy + 96);

  ctx.font = 'italic 400 20px Georgia, "Times New Roman", serif';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText(
    'The Crack in Time: Why Positive Averages Still Lead to Ruin',
    cx,
    cy + 140
  );

  ctx.restore();
}

export function drawAct3SoloAndArea(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 24.0;

  // Phase A (24..42s): Solo 40-flip run; Phase B (41..56s): Area contraction proof
  const splitFade = smoothstep(16.8, 18.2, local); // 0 in solo, 1 in area proof
  const soloAlpha = alpha * (1 - splitFade * 0.25);

  // Round progression: rounds 0..8 slowly (24.5..31.5s), then 8..40 briskly (31.5..41.2s)
  let roundFloat = 0;
  if (local >= 0.5 && local < 7.5) {
    roundFloat = lerp(0, 8, (local - 0.5) / 7.0);
  } else if (local >= 7.5) {
    roundFloat = lerp(8, 40, clamp01((local - 7.5) / 9.8));
  }
  const currentRound = Math.min(40, Math.floor(roundFloat));
  const currentWealth = SOLO_DATA.wealth[currentRound];

  // Left Control Card: Coin + Balance Counter
  const leftW = lerp(350, 290, splitFade);
  ctx.save();
  ctx.globalAlpha = soloAlpha;
  ctx.beginPath();
  ctx.roundRect(140, 175, leftW, 520, 16);
  ctx.fillStyle = 'rgba(10, 14, 30, 0.86)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle =
    currentWealth >= 10000
      ? 'rgba(56, 189, 248, 0.35)'
      : 'rgba(244, 63, 94, 0.4)';
  ctx.stroke();

  const coinCx = 140 + leftW * 0.5;
  const lastFlipHead =
    currentRound === 0 ? true : SOLO_DATA.flips[currentRound - 1];
  const coinAngle = roundFloat < 40 ? roundFloat * Math.PI * 2 : 0;
  drawSpinningCoin(
    ctx,
    coinCx,
    285,
    58,
    coinAngle,
    roundFloat >= 40 ? (lastFlipHead ? 'head' : 'tail') : 'auto',
    soloAlpha
  );

  ctx.textAlign = 'center';
  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText(`ROUND  ${String(currentRound).padStart(2, '0')} / 40`, coinCx, 390);

  ctx.font = '700 40px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle =
    currentWealth >= 15000
      ? ERGO_COLORS.gold
      : currentWealth >= 10000
        ? ERGO_COLORS.cyanBright
        : ERGO_COLORS.crimson;
  ctx.fillText(`¥${Math.round(currentWealth).toLocaleString()}`, coinCx, 444);

  // Flip history matrix (4 rows × 10 cols)
  const dotStartX = coinCx - 99;
  const dotStartY = 500;
  for (let i = 0; i < 40; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const dx = dotStartX + col * 22;
    const dy = dotStartY + row * 24;
    const played = i < currentRound;
    const isH = SOLO_DATA.flips[i];
    ctx.beginPath();
    ctx.arc(dx, dy, played ? 5.5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = !played
      ? 'rgba(148, 163, 184, 0.16)'
      : isH
        ? ERGO_COLORS.gold
        : ERGO_COLORS.crimson;
    ctx.fill();
  }

  ctx.font = '500 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  const headsSoFar = SOLO_DATA.flips
    .slice(0, currentRound)
    .filter(Boolean).length;
  ctx.fillText(
    `HEADS: ${headsSoFar}  ·  TAILS: ${currentRound - headsSoFar}`,
    coinCx,
    635
  );
  ctx.restore();

  // Center-Right Chart (shrinks gracefully when Area Proof enters)
  const chartX = lerp(540, 470, splitFade);
  const chartW = lerp(1210, 620, splitFade);
  const chartY = 175;
  const chartH = 520;

  ctx.save();
  ctx.globalAlpha = soloAlpha;
  ctx.beginPath();
  ctx.roundRect(chartX, chartY, chartW, chartH, 16);
  ctx.fillStyle = 'rgba(10, 14, 30, 0.72)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.stroke();

  const padL = 72;
  const padR = 36;
  const padT = 56;
  const padB = 56;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const originX = chartX + padL;
  const originY = chartY + padT + plotH;

  // Map wealth 0..36000 linearly without clamping ceiling; clip inside plot rect
  const mapY = (w: number) => originY - (w / 36000) * plotH;
  const mapX = (r: number) => originX + (r / 40) * plotW;

  // Starting ¥10,000 baseline
  const baseLineY = mapY(10000);
  ctx.beginPath();
  ctx.setLineDash([6, 6]);
  ctx.moveTo(originX, baseLineY);
  ctx.lineTo(originX + plotW, baseLineY);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.textAlign = 'right';
  ctx.fillText('¥10k', originX - 10, baseLineY + 4);
  ctx.fillText('¥35k', originX - 10, mapY(35000) + 4);
  ctx.fillText('¥0', originX - 10, originY + 4);

  // Clip curves cleanly inside chart plot area
  ctx.save();
  ctx.beginPath();
  ctx.rect(originX, chartY + padT, plotW + 12, plotH + 8);
  ctx.clip();

  // Gold Arithmetic Expectation Curve (cleanly exits top edge)
  ctx.beginPath();
  for (let r = 0; r <= currentRound; r++) {
    const px = mapX(r);
    const py = mapY(SOLO_DATA.arithmeticCurve[r]);
    if (r === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.78)';
  ctx.stroke();
  ctx.setLineDash([]);

  // Actual Solo Reality Curve
  ctx.beginPath();
  for (let r = 0; r <= currentRound; r++) {
    const px = mapX(r);
    const py = mapY(SOLO_DATA.wealth[r]);
    if (r === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.lineWidth = 3.5;
  ctx.strokeStyle =
    currentWealth >= 10000 ? ERGO_COLORS.cyanBright : ERGO_COLORS.crimson;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Leading dot
  const tipX = mapX(currentRound);
  const tipY = mapY(currentWealth);
  ctx.beginPath();
  ctx.arc(tipX, tipY, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Chart legends
  ctx.textAlign = 'left';
  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.gold;
  ctx.fillText('--- ARITHMETIC ILLUSION (+5%/FLIP)', originX + 12, chartY + 26);
  ctx.fillStyle = ERGO_COLORS.crimson;
  ctx.fillText('——— ACTUAL SOLO TIMELINE', originX + 350, chartY + 26);
  ctx.restore();

  // Phase B Right Panel: Geometric Area Contraction Proof (41.5..56s)
  if (splitFade > 0.02) {
    const pArea = splitFade;
    const areaSec = local - 17.5; // 0..14.5s inside area proof
    const stretchP = easeInOutCubic((areaSec - 1.2) / 1.8);
    const sliceP = easeInOutCubic((areaSec - 3.6) / 1.8);
    const repeatCycle = clamp01((areaSec - 6.8) / 5.5);

    ctx.save();
    ctx.globalAlpha = alpha * pArea;
    ctx.beginPath();
    ctx.roundRect(1130, 175, 640, 520, 16);
    ctx.fillStyle = 'rgba(10, 14, 30, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.4)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.gold;
    ctx.fillText('GEOMETRIC MULTIPLICATION PROOF', 1450, 214);

    // Base square 200x200 -> stretches width x1.5 (300) -> cuts height x0.6 (120)
    const boxX = 1280;
    const boxY = 260;
    const baseSize = 200;
    const curW = lerp(baseSize, baseSize * 1.5, stretchP);
    const curH = lerp(baseSize, baseSize * 0.6, sliceP);

    // Ghost reference original 200x200
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, boxY, baseSize, baseSize);
    ctx.setLineDash([]);

    // Active transformed rectangle
    ctx.fillStyle =
      sliceP > 0.2
        ? 'rgba(244, 63, 94, 0.28)'
        : 'rgba(229, 184, 91, 0.24)';
    ctx.fillRect(boxX, boxY, curW, curH);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle =
      sliceP > 0.2 ? ERGO_COLORS.crimson : ERGO_COLORS.gold;
    ctx.strokeRect(boxX, boxY, curW, curH);

    // Area percentage inside rectangle
    const areaVal = lerp(100, 150, stretchP) * lerp(1, 0.6, sliceP);
    ctx.font = '700 32px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.textPrimary;
    ctx.fillText(
      `${areaVal.toFixed(0)}%`,
      boxX + curW * 0.5,
      boxY + curH * 0.5 + 10
    );

    // Equation & decay cascade below
    ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.goldBright;
    ctx.fillText('1.50  ×  0.60  =  0.90', 1450, 520);

    // Decay cascade bars: 1.00 -> 0.90 -> 0.81 -> 0.729 -> 0.656
    const steps = [1.0, 0.9, 0.81, 0.729, 0.656];
    for (let k = 0; k < steps.length; k++) {
      const barAlpha = smoothstep(k * 0.18, k * 0.18 + 0.18, repeatCycle);
      if (barAlpha <= 0.01) continue;
      const bx = 1215 + k * 98;
      const bw = 72;
      const bh = 82 * steps[k];
      ctx.globalAlpha = alpha * pArea * barAlpha;
      ctx.fillStyle = k === 0 ? ERGO_COLORS.cyan : ERGO_COLORS.crimson;
      ctx.fillRect(bx, 646 - bh, bw, bh);
      ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textPrimary;
      ctx.fillText(`${Math.round(steps[k] * 100)}%`, bx + bw / 2, 666);
    }

    ctx.restore();
  }
}

export function drawAct4BernoulliAndLog(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 56.0;

  // Left: 1738 St. Petersburg Historical Literature Card
  drawHistoricalDocument(ctx, {
    cx: 470,
    cy: 435,
    width: 550,
    height: 465,
    enterProgress: (local - 0.3) / 1.1,
    stampProgress: (local - 3.6) / 0.55,
    header: '1738 · ST. PETERSBURG ACADEMY OF SCIENCES',
    titleLatinOrEn: 'Specimen Theoriae Novae de Mensura Sortis',
    authorLine: 'Daniel Bernoulli (1700–1782)',
    quoteLines: [
      '“任何微小的财富增量所带来的效用，',
      '与一个人已经拥有的财富总量成反比。”',
      '  — 边际效用递减 · 对数效用律',
    ],
    sealText: '圣彼得堡悖论',
    footnote: 'Commentarii Acad. Sci. Imp. Petropolitanae, Vol. V',
    alpha,
  });

  // Right: Log Utility Curve + Asymmetric Bar Comparison (enters at 63.5s -> local 7.5s)
  const curveIn = easeOutCubic((local - 7.5) / 1.2);
  if (curveIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * curveIn;

    const px = 830;
    const py = 175;
    const pw = 930;
    const ph = 520;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 16);
    ctx.fillStyle = 'rgba(10, 14, 30, 0.82)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = ERGO_COLORS.cyanBright;
    ctx.fillText('LOGARITHMIC UTILITY   U(W) = ln(W)', px + 38, py + 34);

    // Draw log curve from x = 0.25 to x = 2.0
    const ox = px + 90;
    const oy = py + 370;
    const plotW = 460;
    const plotH = 270;

    // Axes
    ctx.beginPath();
    ctx.moveTo(ox, py + 75);
    ctx.lineTo(ox, oy + 70);
    ctx.moveTo(ox, oy - 75);
    ctx.lineTo(ox + plotW, oy - 75);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const mapWx = (w: number) => ox + ((w - 0.2) / 1.8) * plotW;
    const mapUy = (u: number) => oy - 75 - (u / 0.85) * (plotH * 0.48);

    const drawT = easeOutCubic((local - 8.2) / 2.2);
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const frac = (i / steps) * drawT;
      const w = lerp(0.3, 1.9, frac);
      const u = Math.log(w);
      const cx = mapWx(w);
      const cy = mapUy(u);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = ERGO_COLORS.cyanBright;
    ctx.shadowColor = ERGO_COLORS.cyan;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Highlight W=1.0, W=1.5 (+0.405), W=0.6 (-0.511)
    const compP = smoothstep(11.0, 13.5, local);
    if (compP > 0.01) {
      const x10 = mapWx(1.0);
      const y10 = mapUy(0);
      const x15 = mapWx(1.5);
      const y15 = mapUy(Math.log(1.5));
      const x06 = mapWx(0.6);
      const y06 = mapUy(Math.log(0.6));

      ctx.globalAlpha = alpha * curveIn * compP;

      // Positive jump bar
      ctx.fillStyle = 'rgba(229, 184, 91, 0.88)';
      ctx.fillRect(x15 - 10, y15, 20, y10 - y15);
      ctx.font = '700 15px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.gold;
      ctx.textAlign = 'center';
      ctx.fillText('ln(1.5) = +0.405', x15 - 10, y15 - 28);

      // Negative drop bar (visibly taller!)
      ctx.fillStyle = 'rgba(244, 63, 94, 0.9)';
      ctx.fillRect(x06 - 10, y10, 20, y06 - y10);
      ctx.fillStyle = ERGO_COLORS.crimson;
      ctx.textAlign = 'left';
      ctx.fillText('ln(0.6) = -0.511', x06 + 18, y06 + 6);
    }

    // Right-side summary column inside panel (enters at 17s -> sec 73s)
    const sumP = smoothstep(17.0, 18.8, local);
    if (sumP > 0.01) {
      ctx.globalAlpha = alpha * curveIn * sumP;
      const sx = px + 615;
      ctx.beginPath();
      ctx.roundRect(sx, py + 86, 275, 360, 12);
      ctx.fillStyle = 'rgba(5, 8, 20, 0.9)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textMuted;
      ctx.fillText('LOG GROWTH PER FLIP', sx + 24, py + 116);

      ctx.font = '700 22px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.gold;
      ctx.fillText('+ 0.405  (50%)', sx + 24, py + 162);
      ctx.fillStyle = ERGO_COLORS.crimson;
      ctx.fillText('- 0.511  (50%)', sx + 24, py + 198);

      ctx.beginPath();
      ctx.moveTo(sx + 24, py + 234);
      ctx.lineTo(sx + 250, py + 234);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.stroke();

      ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.textMuted;
      ctx.fillText('TRUE TIME GROWTH', sx + 24, py + 266);

      ctx.font = '700 44px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = ERGO_COLORS.crimson;
      ctx.fillText('-5.1% / 轮', sx + 24, py + 312);

      ctx.font = '400 14px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = ERGO_COLORS.textMuted;
      ctx.fillText('vs 虚假算术期望: +5.0%', sx + 24, py + 382);
    }

    ctx.restore();
  }
}
