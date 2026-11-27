import { QNBackdropMood, QN_COLORS, QN_HEIGHT, QN_WIDTH } from './palette';

export interface QNImageMap {
  terracotta?: HTMLImageElement;
  chariot?: HTMLImageElement;
  banliang?: HTMLImageElement;
  weight?: HTMLImageElement;
  shuihudi?: HTMLImageElement;
  liye?: HTMLImageElement;
  greatWall?: HTMLImageElement;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number, overshoot = 1.55): number {
  const c = clamp01(t) - 1;
  return 1 + (overshoot + 1) * c * c * c + overshoot * c * c;
}

export function dampedWave(t: number, freq = 18, decay = 4.4): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
  shakeX?: number;
  shakeY?: number;
}

export function applyCamera(
  ctx: CanvasRenderingContext2D,
  cam: CameraState,
  fn: () => void
): void {
  ctx.save();
  ctx.translate(
    QN_WIDTH * 0.5 + cam.panX + (cam.shakeX ?? 0),
    QN_HEIGHT * 0.5 + cam.panY + (cam.shakeY ?? 0)
  );
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-QN_WIDTH * 0.5, -QN_HEIGHT * 0.5);
  fn();
  ctx.restore();
}

const GOLD_EMBERS = (() => {
  const rng = mulberry32(221007);
  return Array.from({ length: 120 }, (_, i) => ({
    x: rng() * QN_WIDTH,
    y: rng() * QN_HEIGHT,
    speedY: 7 + rng() * 16,
    speedX: (rng() - 0.5) * 6,
    r: 0.9 + rng() * 2.1,
    phase: rng() * Math.PI * 2,
    redTint: i % 6 === 0,
  }));
})();

/**
 * Obsidian & Gilded Qin Lacquer Backdrop with floating amber embers and faint geometric clouds.
 */
export function drawQinLacquerBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: QNBackdropMood = 'obsidian_gold',
  terracottaSilhouette?: HTMLImageElement,
  silhouetteAlpha = 0.04
): void {
  const bg = ctx.createRadialGradient(
    QN_WIDTH * 0.5,
    QN_HEIGHT * 0.44,
    40,
    QN_WIDTH * 0.5,
    QN_HEIGHT * 0.5,
    QN_WIDTH * 0.85
  );
  if (mood === 'crimson_fork') {
    bg.addColorStop(0, '#220E14');
    bg.addColorStop(0.55, '#110A10');
    bg.addColorStop(1, QN_COLORS.bgDeep);
  } else if (mood === 'market_amber') {
    bg.addColorStop(0, '#1D150D');
    bg.addColorStop(0.58, '#0D0B12');
    bg.addColorStop(1, QN_COLORS.bgDeep);
  } else if (mood === 'jade_balance') {
    bg.addColorStop(0, '#0C1A1C');
    bg.addColorStop(0.58, '#090D14');
    bg.addColorStop(1, QN_COLORS.bgDeep);
  } else if (mood === 'silk_horizon') {
    bg.addColorStop(0, '#18141E');
    bg.addColorStop(0.58, '#0B0B14');
    bg.addColorStop(1, QN_COLORS.bgDeep);
  } else if (mood === 'imperial_legacy') {
    bg.addColorStop(0, '#1B150E');
    bg.addColorStop(0.62, '#0B090F');
    bg.addColorStop(1, QN_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, QN_COLORS.bgLacquer);
    bg.addColorStop(1, QN_COLORS.bgDeep);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, QN_WIDTH, QN_HEIGHT);

  if (
    silhouetteAlpha > 0.005 &&
    terracottaSilhouette &&
    terracottaSilhouette.complete &&
    terracottaSilhouette.naturalWidth > 0
  ) {
    ctx.save();
    ctx.globalAlpha = silhouetteAlpha;
    const sw = QN_WIDTH * 0.85;
    const sh =
      (sw * terracottaSilhouette.naturalHeight) /
      terracottaSilhouette.naturalWidth;
    ctx.drawImage(
      terracottaSilhouette,
      (QN_WIDTH - sw) * 0.5,
      (QN_HEIGHT - sh) * 0.5,
      sw,
      sh
    );
    ctx.restore();
  }

  // Subtle bronze square fret pattern border hints in mid-void
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.055)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(QN_WIDTH * 0.5, QN_HEIGHT * 0.47, 340, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(QN_WIDTH * 0.5, QN_HEIGHT * 0.47, 510, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Rising warm gold embers / lacquer dust
  for (const e of GOLD_EMBERS) {
    const ey = (e.y - sec * e.speedY + QN_HEIGHT * 5) % QN_HEIGHT;
    const ex = (e.x + sec * e.speedX + Math.sin(sec + e.phase) * 18 + QN_WIDTH * 4) % QN_WIDTH;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.4 + e.phase));
    ctx.beginPath();
    ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
    ctx.fillStyle = e.redTint
      ? `rgba(244, 63, 94, ${(0.28 * tw).toFixed(2)})`
      : `rgba(252, 211, 77, ${(0.34 * tw).toFixed(2)})`;
    ctx.fill();
  }
}

export interface MuseumRelicOpts {
  img?: HTMLImageElement;
  cx: number;
  cy: number;
  maxW: number;
  maxH: number;
  caption: string;
  progress: number;
  sec: number;
  spotlightPhase?: number; // dynamic museum gallery sweep highlight across artifact!
  loupe?: { xNorm: number; yNorm: number; r: number; label: string; mag?: number };
  borderAccent?: string;
}

/**
 * High-craft Museum Relic Showcase Frame with Optical Spotlight Sweep + Optional Magnifying Loupe.
 */
export function drawMuseumRelicPlate(
  ctx: CanvasRenderingContext2D,
  opts: MuseumRelicOpts
): void {
  const p = clamp01(opts.progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(opts.cx, opts.cy);
  const scale = lerp(0.93, 1.0, easeOutCubic(p));
  ctx.scale(scale, scale);

  const iw = opts.img && opts.img.naturalWidth > 0 ? opts.img.naturalWidth : 1280;
  const ih = opts.img && opts.img.naturalHeight > 0 ? opts.img.naturalHeight : 800;
  const fit = Math.min(opts.maxW / iw, opts.maxH / ih);
  const dw = iw * fit;
  const dh = ih * fit;

  // Obsidian lacquer museum backing plaque
  ctx.shadowColor = 'rgba(0,0,0,0.82)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#0D0B14';
  ctx.beginPath();
  ctx.roundRect(-dw * 0.5 - 14, -dh * 0.5 - 14, dw + 28, dh + 58, 12);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = opts.borderAccent ?? 'rgba(252, 211, 77, 0.58)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (opts.img && opts.img.complete && opts.img.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 6);
    ctx.clip();
    ctx.drawImage(opts.img, -dw * 0.5, -dh * 0.5, dw, dh);

    // Subtle moving museum spotlight sheen across the artifact surface
    if (opts.spotlightPhase !== undefined) {
      const sx = lerp(-dw * 0.7, dw * 0.7, clamp01(opts.spotlightPhase));
      const beam = ctx.createLinearGradient(sx - 120, -dh * 0.5, sx + 120, dh * 0.5);
      beam.addColorStop(0, 'rgba(252, 211, 77, 0)');
      beam.addColorStop(0.5, 'rgba(252, 211, 77, 0.16)');
      beam.addColorStop(1, 'rgba(252, 211, 77, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    }

    // Optical Loupe highlighting inscriptions or mint marks
    if (opts.loupe) {
      const lx = -dw * 0.5 + opts.loupe.xNorm * dw;
      const ly = -dh * 0.5 + opts.loupe.yNorm * dh;
      const lr = opts.loupe.r;
      const mag = opts.loupe.mag ?? 1.75;

      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        opts.img,
        -dw * 0.5 - lx * (mag - 1),
        -dh * 0.5 - ly * (mag - 1),
        dw * mag,
        dh * mag
      );
      ctx.restore();

      ctx.strokeStyle = QN_COLORS.imperialGold;
      ctx.lineWidth = 3.8;
      ctx.shadowColor = QN_COLORS.imperialGold;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      const tw = ctx.measureText(opts.loupe.label).width + 24;
      ctx.fillStyle = 'rgba(7, 6, 11, 0.92)';
      ctx.beginPath();
      ctx.roundRect(lx - tw * 0.5, ly + lr + 10, tw, 34, 17);
      ctx.fill();
      ctx.strokeStyle = QN_COLORS.imperialGold;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = QN_COLORS.imperialGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.loupe.label, lx, ly + lr + 27);
    }
    ctx.restore();
  }

  ctx.font = '700 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QN_COLORS.textSub;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.caption, 0, dh * 0.5 + 22);

  ctx.restore();
}

/**
 * Disney Anticipation -> Impact -> Recoil Vermilion Square Imperial Seal
 */
export function drawImperialSealSlam(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  topText: string,
  bottomText: string,
  sec: number,
  slamAtSec: number,
  tiltRad = -0.09,
  size = 128
): void {
  const dt = sec - slamAtSec;
  if (dt < 0) return;

  const p = clamp01(dt / 0.28);
  const scale = dt < 0.28 ? lerp(2.25, 1.0, easeOutBack(p, 1.15)) : 1.0;
  const alpha = clamp01(dt / 0.10);

  drawShockwaveRing(ctx, cx, cy, dt - 0.08, size * 1.45, QN_COLORS.sealCrimson, 0.72);
  drawShockwaveRing(ctx, cx, cy, dt - 0.16, size * 1.15, QN_COLORS.imperialGold, 0.62);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.scale(scale, scale);

  // Carved vermilion seal stamp box
  ctx.fillStyle = 'rgba(159, 18, 57, 0.26)';
  ctx.strokeStyle = QN_COLORS.sealCrimson;
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(225, 29, 72, 0.55)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(-size * 0.5, -size * 0.5, size, size, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-size * 0.42, -size * 0.42, size * 0.84, size * 0.84);

  ctx.font = '900 34px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = '#FECDD3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 0, -20);
  ctx.fillText(bottomText, 0, 22);

  ctx.restore();
}

/**
 * Unrolling Ancient Bamboo Slip Citation Scroll (never drops whole box at once!)
 */
export function drawBambooSlipQuote(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  quote: string,
  translation: string,
  source: string,
  progress: number
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  const slipCount = 12;
  const slipW = width / slipCount;
  const unrollSlips = Math.ceil(slipCount * easeOutCubic(p));

  ctx.save();
  ctx.translate(cx - width * 0.5, cy - height * 0.5);

  for (let i = 0; i < slipCount; i++) {
    // Unrolls smoothly right-to-left like authentic Qin-Han slips
    const idx = slipCount - 1 - i;
    if (i >= unrollSlips) continue;
    const localP = clamp01(p * slipCount - i);
    const sx = idx * slipW;

    ctx.save();
    ctx.globalAlpha *= localP;
    ctx.fillStyle = idx % 2 === 0 ? '#241B12' : '#1E160F';
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(sx + 2, 0, slipW - 4, height, 4);
    ctx.fill();
    ctx.stroke();

    // Binding twine cords across top & bottom
    ctx.fillStyle = '#B45309';
    ctx.fillRect(sx + 1, 22, slipW - 2, 4);
    ctx.fillRect(sx + 1, height - 26, slipW - 2, 4);
    ctx.restore();
  }

  // Reveal quote text once majority of slips unrolled
  const txtAlpha = smoothstep(0.35, 0.85, p);
  if (txtAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= txtAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '900 32px "Noto Serif SC", "Songti SC", serif';
    ctx.fillStyle = QN_COLORS.imperialGold;
    ctx.fillText(quote, width * 0.5, height * 0.36);

    ctx.font = '600 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QN_COLORS.bambooCream;
    ctx.fillText(translation, width * 0.5, height * 0.61);

    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QN_COLORS.textMuted;
    ctx.fillText(source, width * 0.5, height * 0.81);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Interlocking Precision Bronze Gear for Bureaucratic Machinery (Act 3)
 */
export function drawBronzeGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  label: string,
  color: string = QN_COLORS.bronzeGold,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);

  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(20, 17, 28, 0.88)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  const rIn = radius * 0.86;
  const rOut = radius * 1.02;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner spoke ring
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.strokeStyle = `${color}77`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.font = '800 24px "Noto Sans SC", sans-serif';
  ctx.fillStyle = QN_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 0);

  ctx.restore();
}

/**
 * Dynamic Gilded Bronze Scale (Act 5: Legalist Wartime Engine -> Confucian-Legalist Equilibrium)
 */
export function drawBronzeBalanceScale(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tiltRad: number,
  leftTitle: string,
  rightTitle: string,
  leftColor: string,
  rightColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Fulcrum pillar
  ctx.strokeStyle = QN_COLORS.bronzeGold;
  ctx.fillStyle = '#1E1826';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-48, 130);
  ctx.lineTo(48, 130);
  ctx.lineTo(10, -85);
  ctx.lineTo(-10, -85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tilting beam
  const armLen = 205;
  const lx = -Math.cos(tiltRad) * armLen;
  const ly = -85 - Math.sin(tiltRad) * armLen;
  const rx = Math.cos(tiltRad) * armLen;
  const ry = -85 + Math.sin(tiltRad) * armLen;

  ctx.strokeStyle = QN_COLORS.imperialGold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  // Pivot gem
  ctx.fillStyle = QN_COLORS.imperialGold;
  ctx.beginPath();
  ctx.arc(0, -85, 11, 0, Math.PI * 2);
  ctx.fill();

  // Hanging bronze scale pans
  const pans = [
    { x: lx, y: ly, label: leftTitle, col: leftColor },
    { x: rx, y: ry, label: rightTitle, col: rightColor },
  ];
  for (const p of pans) {
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    const panW = Math.max(200, Math.ceil(ctx.measureText(p.label).width + 38));

    ctx.strokeStyle = 'rgba(252, 211, 77, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 46, p.y + 78);
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 46, p.y + 78);
    ctx.stroke();

    ctx.fillStyle = 'rgba(18, 16, 26, 0.94)';
    ctx.strokeStyle = p.col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(p.x - panW * 0.5, p.y + 78, panW, 50, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, p.x, p.y + 103);
  }

  ctx.restore();
}

export function drawCalloutPin(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  title: string,
  sub: string,
  color: string = QN_COLORS.imperialGold,
  progress = 1,
  align: 'left' | 'right' = 'left'
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= p;

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(ax, ay, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, 11, 0, Math.PI * 2);
  ctx.stroke();

  const elbowX = lerp(ax, tx, 0.45);
  const lineP = clamp01(p * 1.45);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  if (lineP < 0.5) {
    const sp = lineP * 2;
    ctx.lineTo(lerp(ax, elbowX, sp), lerp(ay, ty, sp));
  } else {
    const sp = (lineP - 0.5) * 2;
    ctx.lineTo(elbowX, ty);
    ctx.lineTo(lerp(elbowX, tx, sp), ty);
  }
  ctx.stroke();

  const textFade = smoothstep(0.32, 0.85, p);
  if (textFade > 0.01) {
    const padX = align === 'left' ? tx + 14 : tx - 14;
    ctx.globalAlpha *= textFade;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 12;

    ctx.font = '800 28px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(title, padX, ty - 14);

    if (sub) {
      ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = QN_COLORS.textMain;
      ctx.fillText(sub, padX, ty + 20);
    }
  }
  ctx.restore();
}

export function drawKineticBigNumber(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  numberText: string,
  unit: string,
  label: string,
  color: string = QN_COLORS.imperialGold,
  progress = 1,
  sec = 0
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  const sc = lerp(0.84, 1.0, easeOutBack(p, 1.1));
  const pulse = 18 + Math.sin(sec * 3) * 6;

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = color;
  ctx.shadowBlur = pulse;
  ctx.font = '900 96px "JetBrains Mono", "Noto Serif SC", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(numberText, 0, -14);
  ctx.shadowBlur = 0;

  if (unit) {
    ctx.font = '800 32px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QN_COLORS.textMain;
    ctx.fillText(unit, 0, 52);
  }
  if (label) {
    ctx.font = '700 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QN_COLORS.textSub;
    ctx.fillText(label, 0, 90);
  }
  ctx.restore();
}

export function drawShockwaveRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ageSec: number,
  maxRadius = 240,
  color: string = QN_COLORS.sealCrimson,
  duration = 0.85
): void {
  if (ageSec <= 0 || ageSec >= duration) return;
  const p = clamp01(ageSec / duration);
  const r = lerp(24, maxRadius, easeOutCubic(p));
  ctx.save();
  ctx.globalAlpha *= (1 - p) * 0.85;
  ctx.strokeStyle = color;
  ctx.lineWidth = lerp(7, 1.2, p);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawBrushRevealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  progress: number,
  opts: {
    font: string;
    fillStyle: string;
    align?: CanvasTextAlign;
    glowTipColor?: string;
  }
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.font = opts.font;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = 'middle';
  const metrics = ctx.measureText(text);
  const tw = metrics.width + 26;
  const startX =
    ctx.textAlign === 'center'
      ? x - tw * 0.5
      : ctx.textAlign === 'right'
        ? x - tw
        : x - 6;

  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX - 4, y - 62, revealW + 8, 124);
  ctx.clip();
  ctx.fillStyle = opts.fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();

  if (p > 0.04 && p < 0.96 && opts.glowTipColor) {
    const tipX = startX + revealW;
    const tipGlow = ctx.createRadialGradient(tipX, y, 1, tipX, y, 26);
    tipGlow.addColorStop(0, opts.glowTipColor);
    tipGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(tipX, y, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFloatingPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  textColor: string,
  bgColor: string,
  borderColor: string,
  fontSize = 24
): void {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
  const bw = ctx.measureText(text).width + 44;
  const bh = fontSize + 18;
  ctx.beginPath();
  ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, bh * 0.5);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}
