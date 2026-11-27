import {
  CANVAS_H,
  CANVAS_W,
  clamp01,
  dampedWave,
  easeOutCubic,
  lerp,
  mulberry32,
  SPRING_HEAVY,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from './motionEngine';
import { QOBackdropMood, QO_COLORS } from './palette';

export interface QOImageMap {
  cantonFactories?: HTMLImageElement;
  macartney1793?: HTMLImageElement;
  nemesisSteamship?: HTMLImageElement;
  foochowArsenal?: HTMLImageElement;
  shanghaiBund?: HTMLImageElement;
  qianlongArmour?: HTMLImageElement;
  chinaTopo?: HTMLImageElement;
  worldMap?: HTMLImageElement;
}

const SEA_MOTES = (() => {
  const rng = mulberry32(179308);
  return Array.from({ length: 140 }, (_, i) => ({
    x: rng() * (CANVAS_W + 640) - 320,
    y: rng() * (CANVAS_H + 360) - 180,
    vx: 10 + rng() * 20,
    vy: (rng() - 0.5) * 8,
    r: 0.9 + rng() * 2.1,
    phase: rng() * Math.PI * 2,
    tint: i % 5 === 0 ? 'gold' : i % 3 === 0 ? 'cyan' : 'white',
  }));
})();

export function drawOverscannedBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: QOBackdropMood = 'canton_night',
  bgPhoto?: HTMLImageElement,
  bgPhotoAlpha = 0.08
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

  if (mood === 'gold_gdp') {
    bg.addColorStop(0, '#201809');
    bg.addColorStop(0.55, '#0C0F1D');
    bg.addColorStop(1, QO_COLORS.bgDeep);
  } else if (mood === 'maritime_cyan') {
    bg.addColorStop(0, '#062030');
    bg.addColorStop(0.56, '#05101F');
    bg.addColorStop(1, QO_COLORS.bgDeep);
  } else if (mood === 'iron_trap') {
    bg.addColorStop(0, '#221016');
    bg.addColorStop(0.56, '#0B0B17');
    bg.addColorStop(1, QO_COLORS.bgDeep);
  } else if (mood === 'fork_prism') {
    bg.addColorStop(0, '#0C1B2E');
    bg.addColorStop(0.58, '#060B18');
    bg.addColorStop(1, QO_COLORS.bgDeep);
  } else if (mood === 'pacific_dawn') {
    bg.addColorStop(0, '#1B160C');
    bg.addColorStop(0.58, '#070C19');
    bg.addColorStop(1, QO_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, QO_COLORS.bgSlate);
    bg.addColorStop(1, QO_COLORS.bgDeep);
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

  // Nautical astrolabe compass orbits
  ctx.save();
  ctx.strokeStyle =
    mood === 'iron_trap'
      ? 'rgba(244, 63, 94, 0.07)'
      : 'rgba(245, 185, 66, 0.065)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.46, 355, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.46, 540, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Flowing maritime gold/cyan motes
  for (const p of SEA_MOTES) {
    const px = ((p.x + sec * p.vx + 320 + ow * 4) % ow) - 320;
    const py =
      ((p.y + Math.sin(sec * 0.9 + p.phase) * 14 + 180 + oh * 4) % oh) - 180;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.5 + p.phase));
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle =
      p.tint === 'gold'
        ? `rgba(245, 185, 66, ${(0.34 * tw).toFixed(2)})`
        : p.tint === 'cyan'
          ? `rgba(56, 189, 248, ${(0.28 * tw).toFixed(2)})`
          : `rgba(248, 250, 252, ${(0.22 * tw).toFixed(2)})`;
    ctx.fill();
  }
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

/**
 * Museum Archival Frame with Brass Corner Brackets, Dynamic Caption Sizing,
 * Closed-Form Spring Entry, Optical Sweep, and Optional Loupe.
 */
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
    borderAccent = 'rgba(245, 185, 66, 0.68)',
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
  ctx.fillStyle = '#070C17';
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

  // Optical museum gallery sweep
  const sx = lerp(-dw * 0.58, dw * 0.58, spotlightPhase);
  const sweep = ctx.createLinearGradient(sx - 130, -dh * 0.5, sx + 130, dh * 0.5);
  sweep.addColorStop(0, 'rgba(245, 185, 66, 0)');
  sweep.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  sweep.addColorStop(1, 'rgba(245, 185, 66, 0)');
  ctx.fillStyle = sweep;
  ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();

  ctx.strokeStyle = borderAccent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-frameW * 0.5, -dh * 0.5 - 10, frameW, totalH + 14, 16);
  ctx.stroke();

  // Four subtle brass corner accents
  const fx0 = -frameW * 0.5;
  const fx1 = frameW * 0.5;
  const fy0 = -dh * 0.5 - 10;
  const fy1 = fy0 + totalH + 14;
  const cLen = 16;
  ctx.strokeStyle = QO_COLORS.brightGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(fx0 + 4, fy0 + cLen);
  ctx.lineTo(fx0 + 4, fy0 + 4);
  ctx.lineTo(fx0 + cLen, fy0 + 4);
  ctx.moveTo(fx1 - cLen, fy0 + 4);
  ctx.lineTo(fx1 - 4, fy0 + 4);
  ctx.lineTo(fx1 - 4, fy0 + cLen);
  ctx.moveTo(fx0 + 4, fy1 - cLen);
  ctx.lineTo(fx0 + 4, fy1 - 4);
  ctx.lineTo(fx0 + cLen, fy1 - 4);
  ctx.moveTo(fx1 - cLen, fy1 - 4);
  ctx.lineTo(fx1 - 4, fy1 - 4);
  ctx.lineTo(fx1 - 4, fy1 - cLen);
  ctx.stroke();

  // Caption cleanly seated inside lower frame margin
  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QO_COLORS.silverWhite;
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

    ctx.strokeStyle = QO_COLORS.brightGold;
    ctx.shadowColor = QO_COLORS.imperialGold;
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
      ctx.strokeStyle = QO_COLORS.brightGold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, pillY - 17, lw, 34, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = QO_COLORS.brightGold;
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
    ctx.fillStyle = QO_COLORS.textSub;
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

  ctx.font = '900 88px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bigNum, 0, -16);
  ctx.shadowBlur = 0;

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QO_COLORS.textMain;
  ctx.fillText(title, 0, 52);

  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QO_COLORS.textSub;
  ctx.fillText(sub, 0, 88);
  ctx.restore();
}

export function drawGlowingPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  color = QO_COLORS.brightGold,
  bgColor = 'rgba(7, 12, 24, 0.90)',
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
  tintColor = QO_COLORS.cinnabarRed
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

  ctx.fillStyle =
    tintColor === QO_COLORS.cinnabarRed
      ? 'rgba(159, 18, 57, 0.30)'
      : 'rgba(13, 148, 136, 0.28)';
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

/**
 * Vector Institutional Brass Gear (with crisp locking catch vibration + label badge)
 */
export function drawBrassGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  teeth: number,
  angle: number,
  color: string,
  title: string,
  sub: string,
  elapsedSec: number,
  labelSide: 'right' | 'left' = 'right'
): void {
  if (elapsedSec <= 0) return;
  const sp = springCurve(elapsedSec, SPRING_HEAVY.k, SPRING_HEAVY.d);
  const alpha = clamp01(elapsedSec / 0.22);
  const innerR = outerR * 0.78;
  const rimR = outerR * 0.54;
  const jolt = dampedWave(elapsedSec, 22, 5.5) * 0.14;

  drawShockwavePulse(ctx, cx, cy, elapsedSec, outerR * 1.9, color, 0.55);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);

  ctx.save();
  ctx.rotate(angle + jolt);
  ctx.scale(lerp(1.45, 1.0, sp), lerp(1.45, 1.0, sp));

  ctx.fillStyle = 'rgba(8, 13, 28, 0.92)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;

  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner spokes & hub
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, rimR, 0, Math.PI * 2);
  ctx.stroke();

  for (let k = 0; k < 4; k++) {
    const sa = k * (Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * 14, Math.sin(sa) * 14);
    ctx.lineTo(Math.cos(sa) * rimR, Math.sin(sa) * rimR);
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Horizontal label beside the gear (zero overlap!)
  const dir = labelSide === 'right' ? 1 : -1;
  const anchorX = dir * (outerR + 18);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dir * (outerR + 2), 0);
  ctx.lineTo(anchorX, 0);
  ctx.stroke();

  ctx.textAlign = labelSide === 'right' ? 'left' : 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '800 25px "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(title, anchorX + dir * 8, -14);

  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QO_COLORS.textSub;
  ctx.fillText(sub, anchorX + dir * 8, 18);

  ctx.restore();
}

/**
 * Physical Fulcrum Balance Scale for Act 3 High-Level Equilibrium Trap
 * Positive `leftDownRad` tips the LEFT side downward (heavier).
 */
export function drawBalanceScale(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  leftDownRad: number,
  leftLabel: string,
  leftSub: string,
  rightLabel: string,
  rightSub: string,
  elapsedSec: number
): void {
  if (elapsedSec <= 0) return;
  const sp = springCurve(elapsedSec, SPRING_UI.k, SPRING_UI.d);
  const alpha = clamp01(elapsedSec / 0.25);
  const arm = 240;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy + (1 - sp) * 24);

  // Fulcrum brass base & vertical pillar
  ctx.strokeStyle = QO_COLORS.imperialGold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-95, 195);
  ctx.lineTo(95, 195);
  ctx.moveTo(0, 195);
  ctx.lineTo(0, 0);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 185, 66, 0.22)';
  ctx.beginPath();
  ctx.moveTo(-48, 195);
  ctx.lineTo(0, 138);
  ctx.lineTo(48, 195);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crossbeam rotated so +leftDownRad pushes left DOWN (+y) and right UP (-y)
  const lx = -Math.cos(leftDownRad) * arm;
  const ly = Math.sin(leftDownRad) * arm;
  const rx = Math.cos(leftDownRad) * arm;
  const ry = -Math.sin(leftDownRad) * arm;

  ctx.strokeStyle = QO_COLORS.brightGold;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.fillStyle = QO_COLORS.brightGold;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();

  const drawPan = (
    px: number,
    py: number,
    title: string,
    sub: string,
    col: string,
    massBlocks: number
  ) => {
    const drop = 115;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 62, py + drop);
    ctx.moveTo(px, py);
    ctx.lineTo(px + 62, py + drop);
    ctx.stroke();

    // Scale dish
    ctx.fillStyle = 'rgba(7, 12, 25, 0.92)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - 88, py + drop, 176, 22, 10);
    ctx.fill();
    ctx.stroke();

    // Physical weight blocks seated on the pan
    for (let i = 0; i < massBlocks; i++) {
      const bw = 44;
      const bh = 24;
      const bx = px - (massBlocks * 48) * 0.5 + i * 48 + 2;
      const by = py + drop - bh - 3;
      ctx.fillStyle = col + '35';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();
    }

    // Pan labels directly beneath dish
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = col;
    ctx.fillText(title, px, py + drop + 48);

    ctx.font = '600 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QO_COLORS.textSub;
    ctx.fillText(sub, px, py + drop + 80);
  };

  drawPan(lx, ly, leftLabel, leftSub, QO_COLORS.imperialGold, 3);
  drawPan(rx, ry, rightLabel, rightSub, QO_COLORS.cinnabarRed, 1);

  ctx.restore();
}
