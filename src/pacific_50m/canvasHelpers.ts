import {
  CANVAS_H,
  CANVAS_W,
  clamp01,
  dampedWave,
  easeOutCubic,
  lerp,
  mulberry32,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from './motionEngine';
import { DemRegionMeta, PF_DEM_REGIONS, projectLonLatToDemPx } from './demRegions';
import { PFBackdropMood, PF_COLORS } from './palette';

export interface PFImageMap {
  tuvaluAtoll?: HTMLImageElement;
  antarcticaIce?: HTMLImageElement;
  shanghaiIss?: HTMLImageElement;
  tokyoIss?: HTMLImageElement;
  mekongNasa?: HTMLImageElement;
  sfBayIss?: HTMLImageElement;
  demChinaBase?: HTMLImageElement;
  demChinaF10?: HTMLImageElement;
  demChinaF30?: HTMLImageElement;
  demChinaF50?: HTMLImageElement;
  demChina50m?: HTMLImageElement;
  demJapanBase?: HTMLImageElement;
  demJapan50m?: HTMLImageElement;
  demSeaBase?: HTMLImageElement;
  demSeaF10?: HTMLImageElement;
  demSeaF30?: HTMLImageElement;
  demSeaF50?: HTMLImageElement;
  demSea50m?: HTMLImageElement;
  demCaliBase?: HTMLImageElement;
  demCaliF10?: HTMLImageElement;
  demCaliF30?: HTMLImageElement;
  demCaliF50?: HTMLImageElement;
  demCali50m?: HTMLImageElement;
}

const OCEAN_MOTES = (() => {
  const rng = mulberry32(505019);
  return Array.from({ length: 140 }, (_, i) => ({
    x: rng() * (CANVAS_W + 640) - 320,
    y: rng() * (CANVAS_H + 360) - 180,
    vx: 10 + rng() * 20,
    vy: (rng() - 0.5) * 9,
    r: 0.9 + rng() * 2.1,
    phase: rng() * Math.PI * 2,
    tint: i % 5 === 0 ? 'gold' : i % 3 === 0 ? 'teal' : 'cyan',
  }));
})();

export function drawOverscannedBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: PFBackdropMood = 'abyss_navy',
  bgPhoto?: HTMLImageElement,
  bgPhotoAlpha = 0.06
): void {
  const ox = -340;
  const oy = -220;
  const ow = CANVAS_W + 680;
  const oh = CANVAS_H + 440;

  const bg = ctx.createRadialGradient(
    CANVAS_W * 0.5,
    CANVAS_H * 0.45,
    40,
    CANVAS_W * 0.5,
    CANVAS_H * 0.5,
    CANVAS_W * 0.95
  );

  if (mood === 'glacial_ice') {
    bg.addColorStop(0, '#0A223B');
    bg.addColorStop(0.56, '#041224');
    bg.addColorStop(1, PF_COLORS.bgDeep);
  } else if (mood === 'coastal_cyan') {
    bg.addColorStop(0, '#06263A');
    bg.addColorStop(0.58, '#041122');
    bg.addColorStop(1, PF_COLORS.bgDeep);
  } else if (mood === 'surge_alert') {
    bg.addColorStop(0, '#1B142B');
    bg.addColorStop(0.56, '#071122');
    bg.addColorStop(1, PF_COLORS.bgDeep);
  } else if (mood === 'chokepoint_amber') {
    bg.addColorStop(0, '#1C1612');
    bg.addColorStop(0.58, '#070E1D');
    bg.addColorStop(1, PF_COLORS.bgDeep);
  } else if (mood === 'horizon_teal') {
    bg.addColorStop(0, '#08232E');
    bg.addColorStop(0.58, '#050D1C');
    bg.addColorStop(1, PF_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, PF_COLORS.bgSlate);
    bg.addColorStop(1, PF_COLORS.bgDeep);
  }

  ctx.fillStyle = bg;
  ctx.fillRect(ox, oy, ow, oh);

  if (
    bgPhotoAlpha > 0.005 &&
    bgPhoto &&
    bgPhoto.complete &&
    bgPhoto.naturalWidth > 0
  ) {
    ctx.save();
    ctx.globalAlpha *= bgPhotoAlpha;
    const scale = Math.max(ow / bgPhoto.naturalWidth, oh / bgPhoto.naturalHeight);
    const dw = bgPhoto.naturalWidth * scale;
    const dh = bgPhoto.naturalHeight * scale;
    ctx.drawImage(
      bgPhoto,
      CANVAS_W * 0.5 - dw * 0.5,
      CANVAS_H * 0.5 - dh * 0.5,
      dw,
      dh
    );
    ctx.restore();
  }

  // Bathymetric sonar contour rings
  ctx.save();
  ctx.strokeStyle =
    mood === 'surge_alert'
      ? 'rgba(251, 113, 133, 0.065)'
      : 'rgba(56, 189, 248, 0.065)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.46, 355, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.46, 540, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Bioluminescent abyss motes
  for (const p of OCEAN_MOTES) {
    const px = ((p.x + sec * p.vx + 320 + ow * 4) % ow) - 320;
    const py =
      ((p.y + Math.sin(sec * 0.9 + p.phase) * 14 + 180 + oh * 4) % oh) - 180;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.5 + p.phase));
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle =
      p.tint === 'gold'
        ? `rgba(252, 211, 77, ${(0.30 * tw).toFixed(2)})`
        : p.tint === 'teal'
          ? `rgba(45, 212, 191, ${(0.32 * tw).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.28 * tw).toFixed(2)})`;
    ctx.fill();
  }
}

export interface DemMarkerSpec {
  lon: number;
  lat: number;
  label: string;
  sub?: string;
  col: string;
  dx: number;
  dy: number;
  align?: 'left' | 'right' | 'center';
  revealAtRise?: number;
}

export interface ProgressiveDemPlateOpts {
  regionKey: 'china' | 'japan' | 'sea' | 'cali';
  baseImg?: HTMLImageElement;
  f10Img?: HTMLImageElement;
  f30Img?: HTMLImageElement;
  f50Img?: HTMLImageElement;
  cx: number;
  cy: number;
  maxW: number;
  maxH: number;
  riseMeters: number; // smooth 0..50
  caption: string;
  elapsedSec: number;
  sec: number;
  markers?: DemMarkerSpec[];
  borderAccent?: string;
  showMeterBadge?: boolean;
}

/**
 * Progressive Terrarium DEM Inundation Plate:
 * Renders real 0m sculpted hillshade relief + layered 0-10m / 10-30m / 30-50m flood overlays
 * plus calibrated Mercator city callouts and optional live meter gauge!
 */
export function drawProgressiveDemFloodPlate(
  ctx: CanvasRenderingContext2D,
  opts: ProgressiveDemPlateOpts
): void {
  const {
    regionKey,
    baseImg,
    f10Img,
    f30Img,
    f50Img,
    cx,
    cy,
    maxW,
    maxH,
    riseMeters,
    caption,
    elapsedSec,
    sec,
    markers = [],
    borderAccent = 'rgba(56, 189, 248, 0.72)',
    showMeterBadge = true,
  } = opts;

  const reg: DemRegionMeta = PF_DEM_REGIONS[regionKey];
  if (!reg || !baseImg || !baseImg.complete || baseImg.naturalWidth <= 0 || elapsedSec <= 0) {
    return;
  }

  const sp = springCurve(elapsedSec, 185, 25);
  const alpha = clamp01(elapsedSec / 0.28);
  const scale = Math.min(maxW / baseImg.naturalWidth, maxH / baseImg.naturalHeight);
  const dw = baseImg.naturalWidth * scale;
  const dh = baseImg.naturalHeight * scale;
  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  const captionW = ctx.measureText(caption).width;
  const frameW = Math.max(dw + 24, captionW + 44);
  const padY = 44;
  const totalH = dh + padY;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy + (1 - sp) * 24);
  ctx.scale(lerp(0.93, 1.0, sp), lerp(0.93, 1.0, sp));

  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#050C1B';
  ctx.beginPath();
  ctx.roundRect(-frameW * 0.5, -dh * 0.5 - 10, frameW, totalH + 14, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Clip strictly inside map aperture (-dw/2, -dh/2, dw, dh) so tile seam never leaks
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-dw * 0.5 + 1.5, -dh * 0.5 + 1.5, dw - 3, dh - 3, 10);
  ctx.clip();

  ctx.drawImage(baseImg, -dw * 0.5, -dh * 0.5, dw, dh);

  const a10 = clamp01(riseMeters / 10);
  const a30 = clamp01((riseMeters - 10) / 20);
  const a50 = clamp01((riseMeters - 30) / 20);

  if (a10 > 0.01 && f10Img && f10Img.complete) {
    ctx.save();
    ctx.globalAlpha *= a10;
    ctx.drawImage(f10Img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }
  if (a30 > 0.01 && f30Img && f30Img.complete) {
    ctx.save();
    ctx.globalAlpha *= a30;
    ctx.drawImage(f30Img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }
  if (a50 > 0.01 && f50Img && f50Img.complete) {
    ctx.save();
    ctx.globalAlpha *= a50;
    ctx.drawImage(f50Img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  // Subtle living ocean glint pulse when flooded
  if (riseMeters > 2) {
    const sy = lerp(-dh * 0.5, dh * 0.5, (sec * 0.22) % 1);
    const waveShimmer = ctx.createLinearGradient(0, sy - 60, 0, sy + 60);
    waveShimmer.addColorStop(0, 'rgba(56, 189, 248, 0)');
    waveShimmer.addColorStop(0.5, 'rgba(186, 230, 253, 0.09)');
    waveShimmer.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = waveShimmer;
    ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
  }

  // Exact Mercator geo pins projected onto local draw box
  const imgBox = { x: -dw * 0.5, y: -dh * 0.5, w: dw, h: dh };
  for (const m of markers) {
    const minRise = m.revealAtRise ?? 0;
    if (riseMeters < minRise - 1.5) continue;
    const appear = clamp01((riseMeters - (minRise - 1.5)) / 4.5);
    const pt = projectLonLatToDemPx(reg, m.lon, m.lat, imgBox);

    ctx.save();
    ctx.globalAlpha *= appear;

    const pulse = 1 + 0.16 * Math.sin(sec * 4.5 + m.lon);
    ctx.strokeStyle = m.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 11 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = m.col;
    ctx.shadowColor = m.col;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const lx = pt.x + m.dx;
    const ly = pt.y + m.dy;
    ctx.strokeStyle = m.col;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    const text = m.sub ? `${m.label} · ${m.sub}` : m.label;
    const tw = ctx.measureText(text).width + 22;
    const bx =
      m.align === 'left'
        ? lx
        : m.align === 'right'
          ? lx - tw
          : lx - tw * 0.5;
    // Clamp horizontal box strictly inside clipped image region so pill never slices!
    const clampedBx = Math.max(-dw * 0.5 + 10, Math.min(dw * 0.5 - tw - 10, bx));

    ctx.fillStyle = 'rgba(3, 9, 22, 0.92)';
    ctx.strokeStyle = m.col;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(clampedBx, ly - 17, tw, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = m.col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, clampedBx + tw * 0.5, ly + 1);

    ctx.restore();
  }

  // Live rise readout badge cleanly pinned at top-left of DEM plate
  if (showMeterBadge) {
    const tag = `水位 +${riseMeters.toFixed(1)} m`;
    ctx.font = '900 23px "JetBrains Mono", monospace';
    const tw = ctx.measureText(tag).width + 28;
    ctx.fillStyle = 'rgba(3, 9, 22, 0.90)';
    ctx.strokeStyle = riseMeters >= 30 ? PF_COLORS.alertCoral : PF_COLORS.oceanCyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-dw * 0.5 + 14, -dh * 0.5 + 14, tw, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = riseMeters >= 30 ? PF_COLORS.alertCoral : PF_COLORS.oceanCyan;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, -dw * 0.5 + 14 + tw * 0.5, -dh * 0.5 + 34);
  }

  ctx.restore();

  // Crisp outer frame
  ctx.strokeStyle = borderAccent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-frameW * 0.5, -dh * 0.5 - 10, frameW, totalH + 14, 16);
  ctx.stroke();

  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = PF_COLORS.iceWhite;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, 0, dh * 0.5 + 22);

  ctx.restore();
}

export interface ArchivePlateOpts {
  img?: HTMLImageElement;
  cx: number;
  cy: number;
  maxW: number;
  maxH: number;
  caption: string;
  elapsedSec: number;
  sec: number;
  spotlightPhase?: number;
  loupe?: { xNorm: number; yNorm: number; r: number; label: string; mag?: number };
  borderAccent?: string;
}

export function drawArchiveFrame(
  ctx: CanvasRenderingContext2D,
  opts: ArchivePlateOpts
): void {
  const {
    img,
    cx,
    cy,
    maxW,
    maxH,
    caption,
    elapsedSec,
    sec,
    spotlightPhase = 0.38,
    loupe,
    borderAccent = 'rgba(56, 189, 248, 0.68)',
  } = opts;

  if (!img || !img.complete || img.naturalWidth <= 0 || elapsedSec <= 0) return;

  const sp = springCurve(elapsedSec, 185, 25);
  const alpha = clamp01(elapsedSec / 0.28);
  const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  const captionW = ctx.measureText(caption).width;
  const frameW = Math.max(dw + 24, captionW + 44);
  const padY = 44;
  const totalH = dh + padY;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy + (1 - sp) * 26);
  ctx.scale(lerp(0.92, 1.0, sp), lerp(0.92, 1.0, sp));

  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#050C1B';
  ctx.beginPath();
  ctx.roundRect(-frameW * 0.5, -dh * 0.5 - 10, frameW, totalH + 14, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 10);
  ctx.clip();

  const innerZoom = 1.0 + clamp01(sec * 0.007) * 0.05;
  ctx.drawImage(
    img,
    (-dw * innerZoom) * 0.5,
    (-dh * innerZoom) * 0.5,
    dw * innerZoom,
    dh * innerZoom
  );

  const sx = lerp(-dw * 0.58, dw * 0.58, spotlightPhase);
  const sweep = ctx.createLinearGradient(sx - 130, -dh * 0.5, sx + 130, dh * 0.5);
  sweep.addColorStop(0, 'rgba(56, 189, 248, 0)');
  sweep.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  sweep.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sweep;
  ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();

  ctx.strokeStyle = borderAccent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-frameW * 0.5, -dh * 0.5 - 10, frameW, totalH + 14, 16);
  ctx.stroke();

  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = PF_COLORS.iceWhite;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, 0, dh * 0.5 + 22);

  if (loupe) {
    const lx = (loupe.xNorm - 0.5) * dw;
    const ly = (loupe.yNorm - 0.5) * dh;
    const mag = loupe.mag ?? 1.8;

    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, loupe.r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#040812';
    ctx.fillRect(lx - loupe.r, ly - loupe.r, loupe.r * 2, loupe.r * 2);

    const imgX = loupe.xNorm * img.naturalWidth;
    const imgY = loupe.yNorm * img.naturalHeight;
    const srcSpanW = (loupe.r * 2) / (scale * mag);
    const srcSpanH = (loupe.r * 2) / (scale * mag);
    ctx.drawImage(
      img,
      Math.max(0, imgX - srcSpanW * 0.5),
      Math.max(0, imgY - srcSpanH * 0.5),
      Math.min(img.naturalWidth, srcSpanW),
      Math.min(img.naturalHeight, srcSpanH),
      lx - loupe.r,
      ly - loupe.r,
      loupe.r * 2,
      loupe.r * 2
    );
    ctx.restore();

    ctx.strokeStyle = PF_COLORS.amberGold;
    ctx.shadowColor = PF_COLORS.warmAmber;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(lx, ly, loupe.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (loupe.label) {
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      const lw = ctx.measureText(loupe.label).width + 26;
      const pillY = ly + loupe.r + 24;
      ctx.fillStyle = 'rgba(4, 8, 18, 0.92)';
      ctx.strokeStyle = PF_COLORS.amberGold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, pillY - 17, lw, 34, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PF_COLORS.amberGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(loupe.label, lx, pillY);
    }
  }

  ctx.restore();
}

export function drawSpringCalloutPin(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  title: string,
  sub: string,
  color: string,
  elapsedSec: number,
  align: 'left' | 'right' = 'left'
): void {
  if (elapsedSec <= 0) return;
  const sp = springCurve(elapsedSec, SPRING_UI.k, SPRING_UI.d);
  const alpha = clamp01(elapsedSec / 0.22);

  ctx.save();
  ctx.globalAlpha *= alpha;

  const dotScale = springCurve(elapsedSec, SPRING_POP.k, SPRING_POP.d);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(ax, ay, 6 * Math.max(0.4, dotScale), 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, 12 * Math.max(0.4, dotScale), 0, Math.PI * 2);
  ctx.stroke();

  const elbowX = lerp(ax, tx, 0.45);
  const lineP = clamp01(sp * 1.1);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  if (lineP < 0.5) {
    const t2 = lineP * 2;
    ctx.lineTo(lerp(ax, elbowX, t2), lerp(ay, ty, t2));
  } else {
    ctx.lineTo(elbowX, ty);
    ctx.lineTo(lerp(elbowX, tx, (lineP - 0.5) * 2), ty);
  }
  ctx.stroke();

  if (elapsedSec > 0.12) {
    const tAlpha = clamp01((elapsedSec - 0.12) / 0.24);
    const slide = (1 - sp) * (align === 'left' ? 18 : -18);
    ctx.save();
    ctx.globalAlpha *= tAlpha;
    const textX = tx + (align === 'left' ? 14 : -14) + slide;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    ctx.font = '800 25px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(title, textX, ty - 14);

    ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = PF_COLORS.textSub;
    ctx.fillText(sub, textX, ty + 18);
    ctx.restore();
  }

  ctx.restore();
}

export function drawKineticMetricHero(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bigNum: string,
  title: string,
  sub: string,
  color: string,
  elapsedSec: number,
  sec: number
): void {
  if (elapsedSec <= 0) return;
  const pop = springCurve(elapsedSec, SPRING_POP.k, SPRING_POP.d);
  const alpha = clamp01(elapsedSec / 0.24);
  const breathe = 1 + 0.014 * Math.sin(sec * 2.2);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy + (1 - pop) * 24);
  ctx.scale(Math.max(0.5, pop) * breathe, Math.max(0.5, pop) * breathe);

  const glow = ctx.createRadialGradient(0, -10, 10, 0, -10, 210);
  glow.addColorStop(0, color + '36');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '900 84px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bigNum, 0, -16);
  ctx.shadowBlur = 0;

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = PF_COLORS.textMain;
  ctx.fillText(title, 0, 52);

  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = PF_COLORS.textSub;
  ctx.fillText(sub, 0, 88);
  ctx.restore();
}

export function drawGlowingPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  color = PF_COLORS.oceanCyan,
  bgColor = 'rgba(4, 10, 22, 0.90)',
  borderColor = color,
  fontSize = 23,
  elapsedSec = 10
): void {
  if (elapsedSec <= 0) return;
  const sp = springCurve(elapsedSec, SPRING_UI.k, SPRING_UI.d);
  const alpha = clamp01(elapsedSec / 0.2);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy + (1 - sp) * 14);
  ctx.scale(lerp(0.92, 1.0, sp), lerp(0.92, 1.0, sp));

  ctx.font = `800 ${fontSize}px "Noto Sans SC", sans-serif`;
  const w = ctx.measureText(text).width + 38;
  const h = fontSize + 20;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

export function drawBrushRevealTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  progress: number,
  opts: {
    font: string;
    fillStyle: string;
    glowTipColor?: string;
  }
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.font = opts.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const metrics = ctx.measureText(text);
  const tw = metrics.width + 60;
  const left = cx - tw * 0.5;
  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, cy - 90, revealW, 180);
  ctx.clip();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = opts.fillStyle;
  ctx.fillText(text, cx, cy);
  ctx.restore();

  if (p > 0.03 && p < 0.98 && opts.glowTipColor) {
    const tipX = left + revealW;
    const g = ctx.createRadialGradient(tipX, cy, 2, tipX, cy, 34);
    g.addColorStop(0, opts.glowTipColor);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tipX, cy, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawShockwavePulse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  elapsedSec: number,
  maxRadius: number,
  color: string,
  maxDuration = 0.85
): void {
  if (elapsedSec <= 0 || elapsedSec >= maxDuration) return;
  const p = clamp01(elapsedSec / maxDuration);
  const r = maxRadius * easeOutCubic(p);
  const a = (1 - p) * (1 - p) * 0.85;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, 6 * (1 - p));
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawVerticalStrikeStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  topText: string,
  bottomText: string,
  sec: number,
  slamAt: number,
  tilt = -0.1,
  size = 118,
  tintColor = PF_COLORS.dangerRed
): void {
  const dt = sec - slamAt;
  if (dt < 0) return;

  const sp = springCurve(dt, 280, 15);
  const scale = dt < 0.38 ? lerp(2.1, 1.0, sp) : 1.0;
  const alpha = clamp01(dt / 0.08);
  const jolt = dampedWave(dt, 24, 5.2) * 0.06;

  drawShockwavePulse(ctx, cx, cy, dt, size * 1.6, tintColor, 0.65);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(tilt + jolt);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(159, 18, 57, 0.32)';
  ctx.strokeStyle = tintColor;
  ctx.lineWidth = 5;
  ctx.shadowColor = tintColor;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(-size * 0.5, -size * 0.5, size, size, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-size * 0.42, -size * 0.42, size * 0.84, size * 0.84);

  ctx.font = '900 34px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = '#FFF1F2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 0, -20);
  ctx.fillText(bottomText, 0, 22);
  ctx.restore();
}
