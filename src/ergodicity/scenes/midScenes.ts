import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { ERGO_COLORS } from '../constants';
import { ALL_IN_CROWD } from '../simulation';

export function drawAct5ParallelWorlds(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const local = sec - 88.0; // 0..48s

  const chartX = 120;
  const chartY = 165;
  const chartW = 1160;
  const chartH = 545;

  // Rounds animate from 0 to 80 across 2.0s .. 22.0s (sec 90..110)
  const simProgress = easeInOutCubic((local - 2.0) / 20.0);
  const currentRound = Math.min(80, Math.round(simProgress * 80));

  // Outlier spotlight phase: 26s..34s (sec 114..122)
  const outlierFocus =
    smoothstep(26.0, 27.2, local) * (1 - smoothstep(35.0, 37.0, local));

  ctx.save();
  ctx.globalAlpha = alpha;

  // Left Chart Container
  ctx.beginPath();
  ctx.roundRect(chartX, chartY, chartW, chartH, 16);
  ctx.fillStyle = 'rgba(8, 12, 26, 0.82)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.stroke();

  const padL = 88;
  const padR = 44;
  const padT = 58;
  const padB = 54;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const ox = chartX + padL;
  const oy = chartY + padT + plotH;

  // Log-scale Y mapping from 0.005x up to 12000x (zero ceiling clipping)
  const logMin = Math.log10(0.005);
  const logMax = Math.log10(12000);
  const mapX = (r: number) => ox + (r / 80) * plotW;
  const mapLogY = (val: number) => {
    const lv = Math.log10(Math.max(0.005, val));
    const t = clamp01((lv - logMin) / (logMax - logMin));
    return oy - t * plotH;
  };

  // Horizontal log grid ticks: 0.01x, 0.1x, 1x (Break-even), 10x, 100x, 1000x, 10000x
  const ticks = [
    { val: 0.01, label: '0.01×' },
    { val: 0.1, label: '0.1×' },
    { val: 1.0, label: '1.0× (本金)', highlight: true },
    { val: 10, label: '10×' },
    { val: 100, label: '100×' },
    { val: 1000, label: '1,000×' },
    { val: 10000, label: '10,000×' },
  ];

  ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
  for (const tk of ticks) {
    const ty = mapLogY(tk.val);
    ctx.beginPath();
    ctx.moveTo(ox, ty);
    ctx.lineTo(ox + plotW, ty);
    ctx.setLineDash(tk.highlight ? [6, 6] : [2, 6]);
    ctx.strokeStyle = tk.highlight
      ? 'rgba(56, 189, 248, 0.5)'
      : 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = tk.highlight ? 1.5 : 1;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'right';
    ctx.fillStyle = tk.highlight ? ERGO_COLORS.cyanBright : ERGO_COLORS.textMuted;
    ctx.fillText(tk.label, ox - 12, ty + 4);
  }

  // Draw all 100 individual trajectories
  const topSet = new Set(ALL_IN_CROWD.topIndices);
  for (let p = 0; p < 100; p++) {
    const isTop = topSet.has(p);
    const path = ALL_IN_CROWD.paths[p];
    const endVal = path[currentRound];
    const isLoser = endVal < 1.0;

    ctx.beginPath();
    for (let r = 0; r <= currentRound; r++) {
      const px = mapX(r);
      const py = mapLogY(path[r]);
      if (r === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    if (isTop && outlierFocus > 0.05) {
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = ERGO_COLORS.goldBright;
      ctx.globalAlpha = alpha * (0.45 + 0.55 * outlierFocus);
      ctx.shadowColor = ERGO_COLORS.gold;
      ctx.shadowBlur = 14;
    } else {
      const dimDuringSpotlight = outlierFocus > 0.05 ? 1 - outlierFocus * 0.65 : 1;
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = isLoser
        ? 'rgba(244, 63, 94, 0.42)'
        : 'rgba(56, 189, 248, 0.55)';
      ctx.globalAlpha = alpha * dimDuringSpotlight;
      ctx.shadowBlur = 0;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Bold Gold Sample Ensemble Average Line
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let r = 0; r <= currentRound; r++) {
    const px = mapX(r);
    const py = mapLogY(ALL_IN_CROWD.sampleMean[r]);
    if (r === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = ERGO_COLORS.gold;
  ctx.shadowColor = ERGO_COLORS.gold;
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Ensemble mean callout dot
  const meanTipX = mapX(currentRound);
  const meanTipY = mapLogY(ALL_IN_CROWD.sampleMean[currentRound]);
  ctx.beginPath();
  ctx.arc(meanTipX, meanTipY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Sample Mean Pill Label (dark backdrop prevents overlap with lines)
  const meanVal = ALL_IN_CROWD.sampleMean[currentRound];
  const meanText = `ENSEMBLE MEAN: ${meanVal.toFixed(1)}×`;
  ctx.font = '700 14px "JetBrains Mono", Consolas, monospace';
  const mtw = ctx.measureText(meanText).width;
  const mlx = Math.min(meanTipX - mtw - 14, ox + plotW - mtw - 24);
  const mly = Math.max(chartY + 26, meanTipY - 40);
  ctx.beginPath();
  ctx.roundRect(mlx - 10, mly - 13, mtw + 20, 26, 6);
  ctx.fillStyle = 'rgba(8, 12, 26, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.55)';
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = ERGO_COLORS.gold;
  ctx.fillText(meanText, mlx, mly + 5);

  // Outlier callout tags when spotlighted
  if (outlierFocus > 0.05) {
    ctx.globalAlpha = alpha * outlierFocus;
    const top1 = ALL_IN_CROWD.paths[ALL_IN_CROWD.topIndices[0]][currentRound];
    const y1 = mapLogY(top1);
    const oText = `LUCKY OUTLIER #1 (${Math.round(top1).toLocaleString()}×)`;
    ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
    const otw = ctx.measureText(oText).width;
    const olx = ox + plotW - otw - 24;
    const oly = Math.max(chartY + 24, y1 - 24);
    ctx.beginPath();
    ctx.roundRect(olx - 10, oly - 12, otw + 20, 24, 6);
    ctx.fillStyle = 'rgba(8, 12, 26, 0.92)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.5)';
    ctx.stroke();
    ctx.fillStyle = ERGO_COLORS.goldBright;
    ctx.textAlign = 'left';
    ctx.fillText(oText, olx, oly + 4);
  }

  // Right Panel: 10x10 Survival Lattice + Live Stats
  ctx.globalAlpha = alpha;
  const rx = 1320;
  const ry = 165;
  const rw = 480;
  const rh = 545;

  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 16);
  ctx.fillStyle = 'rgba(8, 12, 26, 0.86)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText(`100 PARALLEL TIMELINES · ROUND ${String(currentRound).padStart(2, '0')}/80`, rx + 28, ry + 34);

  // 10x10 Grid
  let winnersNow = 0;
  let ruinedNow = 0;
  const valsNow: number[] = [];

  for (let i = 0; i < 100; i++) {
    const val = ALL_IN_CROWD.paths[i][currentRound];
    valsNow.push(val);
    if (val >= 1.0) winnersNow++;
    if (val < 0.2) ruinedNow++;

    const col = i % 10;
    const row = Math.floor(i / 10);
    const tx = rx + 36 + col * 41;
    const ty = ry + 64 + row * 31;

    const isTop = topSet.has(i);
    ctx.beginPath();
    ctx.roundRect(tx, ty, 32, 22, 4);
    if (isTop && val > 5) {
      ctx.fillStyle = ERGO_COLORS.gold;
    } else if (val >= 1.0) {
      ctx.fillStyle = ERGO_COLORS.cyan;
    } else if (val >= 0.2) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
    }
    ctx.fill();
  }

  valsNow.sort((a, b) => a - b);
  const medNow = (valsNow[49] + valsNow[50]) * 0.5;

  // Live metrics below grid
  const statY = ry + 402;
  ctx.beginPath();
  ctx.moveTo(rx + 28, statY - 14);
  ctx.lineTo(rx + rw - 28, statY - 14);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.stroke();

  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText('IN PROFIT (≥ 1.0×)', rx + 28, statY + 12);
  ctx.fillText('RUINED (< 0.2×)', rx + 250, statY + 12);

  ctx.font = '700 34px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = winnersNow > 30 ? ERGO_COLORS.cyanBright : ERGO_COLORS.crimson;
  ctx.fillText(`${winnersNow} / 100`, rx + 28, statY + 52);

  ctx.fillStyle = ERGO_COLORS.crimson;
  ctx.fillText(`${ruinedNow}%`, rx + 250, statY + 52);

  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.textMuted;
  ctx.fillText('ENSEMBLE MEAN', rx + 28, statY + 96);
  ctx.fillText('TIME MEDIAN', rx + 250, statY + 96);

  ctx.font = '700 24px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ERGO_COLORS.gold;
  ctx.fillText(`${meanVal.toFixed(1)}×`, rx + 28, statY + 126);
  ctx.fillStyle = ERGO_COLORS.crimson;
  ctx.fillText(`${medNow.toFixed(2)}×`, rx + 250, statY + 126);

  ctx.restore();
}
