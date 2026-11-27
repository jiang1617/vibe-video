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
import { TPBackdropMood, TP_COLORS } from './palette';

export interface TPImageMap {
  tibetModis?: HTMLImageElement;
  himalayasIss?: HTMLImageElement;
  chinaTopo?: HTMLImageElement;
  taklamakan?: HTMLImageElement;
  yangtze?: HTMLImageElement;
  tibetLakes?: HTMLImageElement;
  worldMap?: HTMLImageElement;
  apolloEarth?: HTMLImageElement;
}

const ATMOS_DUST = (() => {
  const rng = mulberry32(884819);
  return Array.from({ length: 140 }, (_, i) => ({
    x: rng() * (CANVAS_W + 640) - 320,
    y: rng() * (CANVAS_H + 360) - 180,
    vx: 8 + rng() * 22,
    vy: (rng() - 0.5) * 9,
    r: 0.9 + rng() * 2.1,
    phase: rng() * Math.PI * 2,
    tint: i % 5 === 0 ? 'gold' : i % 3 === 0 ? 'cyan' : 'white',
  }));
})();

/**
 * Overscanned Backdrop (-320..2240 x -180..1260):
 * Prevents exposed corners during Whip-Pan horizontal slides, Push-Through zooms, or tremor shakes!
 */
export function drawOverscannedBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: TPBackdropMood = 'deep_crust',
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

  if (mood === 'monsoon_emerald') {
    bg.addColorStop(0, '#072226');
    bg.addColorStop(0.55, '#04121B');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else if (mood === 'desert_amber') {
    bg.addColorStop(0, '#24140B');
    bg.addColorStop(0.58, '#100908');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else if (mood === 'arctic_ice') {
    bg.addColorStop(0, '#0A1C38');
    bg.addColorStop(0.58, '#050C1B');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else if (mood === 'water_tower') {
    bg.addColorStop(0, '#082032');
    bg.addColorStop(0.58, '#050F1E');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else if (mood === 'geopolitics_steel') {
    bg.addColorStop(0, '#141728');
    bg.addColorStop(0.6, '#080B16');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else if (mood === 'alpine_dawn') {
    bg.addColorStop(0, '#1B1510');
    bg.addColorStop(0.58, '#090B16');
    bg.addColorStop(1, TP_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, TP_COLORS.bgSlate);
    bg.addColorStop(1, TP_COLORS.bgDeep);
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

  // Subtle contour astrolabe orbits
  ctx.save();
  ctx.strokeStyle =
    mood === 'desert_amber'
      ? 'rgba(251, 146, 60, 0.07)'
      : 'rgba(56, 189, 248, 0.06)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.47, 360, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, CANVAS_H * 0.47, 540, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Flowing atmospheric particles
  for (const p of ATMOS_DUST) {
    const px = ((p.x + sec * p.vx + 320 + ow * 4) % ow) - 320;
    const py =
      ((p.y + Math.sin(sec * 0.9 + p.phase) * 14 + 180 + oh * 4) % oh) - 180;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.5 + p.phase));
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle =
      p.tint === 'gold'
        ? `rgba(252, 211, 77, ${(0.34 * tw).toFixed(2)})`
        : p.tint === 'cyan'
          ? `rgba(56, 189, 248, ${(0.30 * tw).toFixed(2)})`
          : `rgba(248, 250, 252, ${(0.22 * tw).toFixed(2)})`;
    ctx.fill();
  }
}

export interface SatellitePlateOpts {
  img?: HTMLImageElement;
  cx: number;
  cy: number;
  maxW: number;
  maxH: number;
  caption: string;
  elapsedSec: number; // time since entrance for physical spring!
  sec: number;
  spotlightPhase?: number;
  loupe?: { xNorm: number; yNorm: number; r: number; label: string; mag?: number };
  borderAccent?: string;
}

/**
 * NASA / Wikimedia Satellite Showcase Plate with Closed-Form Spring Entry,
 * Spotlight Gallery Sweep, and Interactive Optical Loupe.
 */
export function drawSatelliteShowcaseFrame(
  ctx: CanvasRenderingContext2D,
  opts: SatellitePlateOpts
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
    spotlightPhase = 0.35,
    loupe,
    borderAccent = 'rgba(56, 189, 248, 0.62)',
  } = opts;

  if (!img || !img.complete || img.naturalWidth <= 0 || elapsedSec <= 0) return;

  const sp = springCurve(elapsedSec, 185, 25);
  const alpha = clamp01(elapsedSec / 0.28);
  const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  const captionW = ctx.measureText(caption).width;
  const frameW = Math.max(dw + 24, captionW + 40);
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

  const innerZoom = 1.0 + clamp01(sec * 0.008) * 0.05;
  ctx.drawImage(
    img,
    (-dw * innerZoom) * 0.5,
    (-dh * innerZoom) * 0.5,
    dw * innerZoom,
    dh * innerZoom
  );

  // Dynamic optical sweep highlight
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

  // Caption bar cleanly inside bottom margin
  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = TP_COLORS.glacierIce;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, 0, dh * 0.5 + 22);

  // Moving Magnifying Optical Loupe
  if (loupe) {
    const lx = (loupe.xNorm - 0.5) * dw;
    const ly = (loupe.yNorm - 0.5) * dh;
    const mag = loupe.mag ?? 1.85;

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

    ctx.strokeStyle = TP_COLORS.imperialAmber;
    ctx.shadowColor = TP_COLORS.plateauGold;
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
      ctx.strokeStyle = TP_COLORS.imperialAmber;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(lx - lw * 0.5, pillY - 17, lw, 34, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = TP_COLORS.imperialAmber;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(loupe.label, lx, pillY);
    }
  }

  ctx.restore();
}

/**
 * Spring-driven HUD Callout Pin (never snaps linearly!)
 */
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
    ctx.fillStyle = TP_COLORS.textSub;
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
  ctx.fillStyle = TP_COLORS.textMain;
  ctx.fillText(title, 0, 52);

  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = TP_COLORS.textSub;
  ctx.fillText(sub, 0, 88);
  ctx.restore();
}

export function drawGlowingPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  color = TP_COLORS.imperialAmber,
  bgColor = 'rgba(7, 12, 24, 0.90)',
  borderColor = color,
  fontSize = 23,
  elapsedSec = 10
): void {
  if (elapsedSec <= 0) return;
  const sp = springCurve(elapsedSec, SPRING_UI.k, SPRING_UI.d);
  const alpha = clamp01(elapsedSec / 0.20);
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

/**
 * Photoreal 3D Globe centered near Cairo -> Jiangnan along 30°N belt
 */
export function drawPhotorealEarth30N(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  centerLonDeg: number,
  worldImg: HTMLImageElement | undefined,
  show30NBelt: number,
  jiangnanOasisAlpha: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Atmospheric Rayleigh Fresnel halo
  const halo = ctx.createRadialGradient(0, 0, radius * 0.85, 0, 0, radius * 1.28);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  halo.addColorStop(0.55, 'rgba(14, 165, 233, 0.14)');
  halo.addColorStop(1, 'rgba(4, 7, 17, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#041736';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  if (worldImg && worldImg.complete && worldImg.naturalWidth > 0) {
    // Equirectangular texture shifted cleanly so longitude centerLonDeg rests at x = 0!
    // world_map centered at lon=0 -> mapW * 0.5. Positive east shifts map left.
    const mapW = radius * 3.8;
    const mapH = radius * 2.12;
    const shiftX = -(centerLonDeg / 360) * mapW;
    for (let k = -1; k <= 1; k++) {
      ctx.drawImage(
        worldImg,
        shiftX + k * mapW - mapW * 0.5,
        -mapH * 0.44,
        mapW,
        mapH
      );
    }
  }

  // Glowing 30°N Planetary Desert Latitude Band (Cairo 31E -> Riyadh 46E -> Jiangnan 120E)
  if (show30NBelt > 0.02) {
    const beltY = -radius * 0.36;
    ctx.save();
    ctx.globalAlpha *= show30NBelt;
    const desertGrad = ctx.createLinearGradient(-radius, beltY, radius, beltY);
    desertGrad.addColorStop(0, 'rgba(251, 146, 60, 0.0)');
    desertGrad.addColorStop(0.32, 'rgba(251, 146, 60, 0.46)');
    desertGrad.addColorStop(0.68, 'rgba(244, 63, 94, 0.48)');
    desertGrad.addColorStop(1, 'rgba(251, 146, 60, 0.0)');
    ctx.fillStyle = desertGrad;
    ctx.fillRect(-radius, beltY - 18, radius * 2, 36);

    ctx.strokeStyle = TP_COLORS.desertOchre;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(-radius, beltY);
    ctx.lineTo(radius, beltY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cairo / Riyadh sand markers vs Emerald Jiangnan marker on 30°N belt
    const lonToX = (lonDeg: number) =>
      ((lonDeg - centerLonDeg) / 180) * radius * 1.9;

    const cities = [
      { label: '开罗 30°N (沙漠)', lon: 31, col: TP_COLORS.desertOchre, dy: -38 },
      { label: '利雅得 25°N (沙漠)', lon: 47, col: TP_COLORS.desertRed, dy: 34 },
      {
        label: '江南 30°N (唯一绿洲)',
        lon: 118,
        col: TP_COLORS.emeraldGreen,
        dy: 86,
        highlight: true,
      },
    ];

    for (const c of cities) {
      const mx = lonToX(c.lon);
      if (Math.abs(mx) > radius * 0.88) continue;
      const my = beltY + (c.lon < 60 ? 6 : 0);
      const isOasis = Boolean(c.highlight);
      const a = isOasis ? jiangnanOasisAlpha : 1;
      if (a <= 0.05) continue;

      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = c.col;
      ctx.shadowColor = c.col;
      ctx.shadowBlur = isOasis ? 18 : 10;
      ctx.beginPath();
      ctx.arc(mx, my, isOasis ? 10 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      const lw = ctx.measureText(c.label).width + 24;
      const pillY = my + c.dy;
      const maxSpan = radius * (c.dy > 50 ? 0.92 : c.dy > 0 ? 0.86 : 0.80);
      const clampedX = Math.max(-maxSpan + lw * 0.5, Math.min(maxSpan - lw * 0.5, mx));

      if (Math.abs(c.dy) > 28) {
        ctx.strokeStyle = c.col;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(mx, my + (c.dy > 0 ? 10 : -10));
        ctx.lineTo(clampedX, pillY + (c.dy > 0 ? -16 : 16));
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(4, 7, 17, 0.94)';
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(clampedX - lw * 0.5, pillY - 16, lw, 32, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.label, clampedX, pillY);
      ctx.restore();
    }
    ctx.restore();
  }

  // Spherical lighting + terminator shadow
  const shade = ctx.createRadialGradient(
    -radius * 0.35,
    -radius * 0.38,
    radius * 0.14,
    radius * 0.25,
    radius * 0.28,
    radius * 1.25
  );
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  shade.addColorStop(0.55, 'rgba(4, 10, 26, 0.25)');
  shade.addColorStop(1, 'rgba(2, 5, 14, 0.84)');
  ctx.fillStyle = shade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  // Fresnel cyan rim
  const limb = ctx.createRadialGradient(0, 0, radius * 0.78, 0, 0, radius);
  limb.addColorStop(0, 'rgba(56, 189, 248, 0)');
  limb.addColorStop(1, 'rgba(56, 189, 248, 0.42)');
  ctx.fillStyle = limb;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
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
  size = 118
): void {
  const dt = sec - slamAt;
  if (dt < 0) return;

  const p = clamp01(dt / 0.28);
  const sp = springCurve(dt, 280, 15);
  const scale = dt < 0.38 ? lerp(2.1, 1.0, sp) : 1.0;
  const alpha = clamp01(dt / 0.08);
  const jolt = dampedWave(dt, 24, 5.2) * 0.06;

  drawShockwavePulse(ctx, cx, cy, dt, size * 1.6, TP_COLORS.desertRed, 0.65);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(tilt + jolt);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(159, 18, 57, 0.28)';
  ctx.strokeStyle = TP_COLORS.desertRed;
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(244, 63, 94, 0.65)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(-size * 0.5, -size * 0.5, size, size, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(251, 113, 133, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-size * 0.42, -size * 0.42, size * 0.84, size * 0.84);

  ctx.font = '900 34px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = '#FFE4E6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 0, -20);
  ctx.fillText(bottomText, 0, 22);
  ctx.restore();
}
