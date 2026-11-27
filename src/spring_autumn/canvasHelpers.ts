import { SA_COLORS, SA_HEIGHT, SA_WIDTH } from './constants';

export interface SAImageMap {
  daKeDing?: HTMLImageElement;
  bianzhong?: HTMLImageElement;
  goujianSword?: HTMLImageElement;
  terracottaArmy?: HTMLImageElement;
  artOfWarSlips?: HTMLImageElement;
  warringSlips?: HTMLImageElement;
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

/**
 * Crisp physical spring overshoot for seals, badges & dropping stamps
 */
export function easeOutBack(t: number, overshoot = 1.65): number {
  const c = clamp01(t) - 1;
  return 1 + (overshoot + 1) * c * c * c + overshoot * c * c;
}

/**
 * Damped harmonic oscillation for shield hits & bar tremors
 */
export function dampedWave(t: number, freq = 10, decay = 4.5): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LanternSpark {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
}

const COSMOS_LANTERNS: LanternSpark[] = (() => {
  const rng = mulberry32(770221);
  const arr: LanternSpark[] = [];
  for (let i = 0; i < 85; i++) {
    arr.push({
      x: rng() * SA_WIDTH,
      y: rng() * SA_HEIGHT,
      r: 0.9 + rng() * 1.6,
      phase: rng() * Math.PI * 2,
      speed: 0.45 + rng() * 1.1,
      vx: (rng() - 0.5) * 4,
      vy: -2.2 - rng() * 3.5,
    });
  }
  return arr;
})();

const FEUDAL_MICRO_STATES: Array<{ u: number; v: number; ph: number }> = (() => {
  const rng = mulberry32(475403);
  const pts: Array<{ u: number; v: number; ph: number }> = [];
  for (let i = 0; i < 58; i++) {
    pts.push({
      u: 0.16 + rng() * 0.72,
      v: 0.16 + rng() * 0.68,
      ph: rng() * Math.PI * 2,
    });
  }
  return pts;
})();

export function drawHistoryBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  const bg = ctx.createRadialGradient(
    SA_WIDTH * 0.5,
    SA_HEIGHT * 0.42,
    90,
    SA_WIDTH * 0.5,
    SA_HEIGHT * 0.5,
    SA_WIDTH * 0.78
  );
  bg.addColorStop(0, SA_COLORS.bgCenter);
  bg.addColorStop(1, SA_COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SA_WIDTH, SA_HEIGHT);

  // Subtle bronze astronomical armillary rings behind main stage
  ctx.save();
  ctx.translate(SA_WIDTH * 0.5, SA_HEIGHT * 0.43);
  ctx.rotate(sec * 0.015);
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.045)';
  ctx.lineWidth = 1.5;
  for (const r of [240, 380, 520]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 225, Math.sin(a) * 225);
    ctx.lineTo(Math.cos(a) * 255, Math.sin(a) * 255);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle floating amber dust & night stars
  for (let i = 0; i < COSMOS_LANTERNS.length; i++) {
    const s = COSMOS_LANTERNS[i];
    const sx = (s.x + s.vx * sec + SA_WIDTH) % SA_WIDTH;
    const sy = (s.y + s.vy * sec + SA_HEIGHT) % SA_HEIGHT;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(252, 211, 77, ${(0.28 * tw).toFixed(3)})`
        : `rgba(186, 230, 253, ${(0.16 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

export function drawLacquerCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor = 'rgba(229, 184, 91, 0.34)',
  fillColor = 'rgba(11, 16, 36, 0.88)',
  radius = 22
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Subtle corner fret brackets (回纹折角) on larger panel cards only
  if (Math.min(w, h) >= 88) {
    const m = 10;
    const len = 14;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha *= 0.65;
    const corners: Array<[number, number, number, number]> = [
      [x + m, y + m, 1, 1],
      [x + w - m, y + m, -1, 1],
      [x + m, y + h - m, 1, -1],
      [x + w - m, y + h - m, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * len, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * len);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCapsuleBadge(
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
  ctx.font = `700 ${fontSize}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  const m = ctx.measureText(text);
  const bw = m.width + 40;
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

/**
 * Expanding radial shockwave ring for stamp impacts / shield shattering / conquest strikes
 */
export function drawShockwaveRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ageSec: number,
  maxRadius = 110,
  color: string = SA_COLORS.crimson,
  duration = 0.65
): void {
  if (ageSec <= 0 || ageSec >= duration) return;
  const p = clamp01(ageSec / duration);
  const r = lerp(14, maxRadius, easeOutCubic(p));
  ctx.save();
  ctx.globalAlpha *= (1 - p) * 0.82;
  ctx.strokeStyle = color;
  ctx.lineWidth = lerp(5.5, 1, p);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Progressive Ink / Brush Stroke Reveal without character-width jitter:
 * Clips text left-to-right cleanly and illuminates the leading brush nib.
 */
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
  const tw = metrics.width + 18;
  const startX =
    ctx.textAlign === 'center'
      ? x - tw * 0.5
      : ctx.textAlign === 'right'
        ? x - tw
        : x - 6;

  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX - 4, y - 52, revealW + 8, 104);
  ctx.clip();
  ctx.fillStyle = opts.fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();

  if (p > 0.04 && p < 0.96 && opts.glowTipColor) {
    const tipX = startX + revealW;
    const tipGlow = ctx.createRadialGradient(tipX, y, 1, tipX, y, 22);
    tipGlow.addColorStop(0, opts.glowTipColor);
    tipGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(tipX, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Animated Slamming Seal Stamp (印章重砸 + 回弹 + 径向冲击波)
 */
export function drawSlamStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  label: string,
  sec: number,
  slamAtSec: number,
  opts?: {
    color?: string;
    angle?: number;
    fontSize?: number;
    bgFill?: string;
  }
): void {
  const dt = sec - slamAtSec;
  if (dt < 0) return;

  const color = opts?.color ?? SA_COLORS.sealRed;
  const bgFill = opts?.bgFill ?? 'rgba(181, 58, 47, 0.16)';
  const fontSize = opts?.fontSize ?? 22;
  const angle = opts?.angle ?? -0.06;

  const slamProg = clamp01(dt / 0.28);
  const scale = dt < 0.28 ? lerp(2.1, 1.0, easeOutBack(slamProg, 1.1)) : 1.0;
  const alpha = clamp01(dt / 0.12);

  drawShockwaveRing(ctx, cx, cy, dt - 0.1, 95, color, 0.55);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.font = `900 ${fontSize}px "Noto Serif SC", "Songti SC", serif`;
  const w = Math.max(122, ctx.measureText(label).width + 32);
  const h = fontSize + 20;

  ctx.strokeStyle = color;
  ctx.fillStyle = bgFill;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);

  ctx.restore();
}

/**
 * Animated vector connector stroke with glowing leading spark orb
 */
export function drawInkArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  color: string = SA_COLORS.goldBright,
  lineWidth = 4,
  dashed = false
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;
  const cx = lerp(x1, x2, p);
  const cy = lerp(y1, y2, p);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, lineWidth + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Museum Artifact / Relic Showcase Plate with smooth Ken Burns zoom/pan
 */
export function drawMuseumPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    caption: string;
    tag?: string;
    zoom?: number;
    panX?: number;
    panY?: number;
    borderColor?: string;
  }
): void {
  const {
    x,
    y,
    w,
    h,
    caption,
    tag,
    zoom = 1.04,
    panX = 0,
    panY = 0,
    borderColor = SA_COLORS.goldBright,
  } = opts;

  ctx.save();
  drawLacquerCard(ctx, x, y, w, h, borderColor, 'rgba(13, 18, 38, 0.94)', 18);

  const pad = 12;
  const footerH = 48;
  const ix = x + pad;
  const iy = y + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2 - footerH;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, 12);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = iw / ih;
    let drawW = iw * zoom;
    let drawH = ih * zoom;
    if (imgAspect > boxAspect) {
      drawH = ih * zoom;
      drawW = drawH * imgAspect;
    } else {
      drawW = iw * zoom;
      drawH = drawW / imgAspect;
    }
    const dx = ix + (iw - drawW) * (0.5 + panX * 0.35);
    const dy = iy + (ih - drawH) * (0.5 + panY * 0.35);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    const vig = ctx.createRadialGradient(
      ix + iw * 0.5,
      iy + ih * 0.5,
      Math.min(iw, ih) * 0.32,
      ix + iw * 0.5,
      iy + ih * 0.5,
      Math.max(iw, ih) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,7,18,0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(ix, iy, iw, ih);
  } else {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ix, iy, iw, ih);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, 12);
  ctx.stroke();

  if (tag) {
    ctx.save();
    ctx.font = '700 20px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    const bw = ctx.measureText(tag).width + 40;
    ctx.restore();
    drawCapsuleBadge(
      ctx,
      ix + 16 + bw * 0.5,
      iy + 28,
      tag,
      '#FFFFFF',
      'rgba(181, 58, 47, 0.92)',
      '#FCD34D',
      20
    );
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = SA_COLORS.goldBright;
  ctx.fillText(caption, x + w * 0.5, y + h - footerH * 0.5 - 2);

  ctx.restore();
}

/**
 * Interactive Brass Magnifying Loupe scanning across a museum relic photograph
 */
export function drawMagnifierLoupe(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  opts: {
    lensX: number;
    lensY: number;
    radius: number;
    srcNormX: number;
    srcNormY: number;
    srcRadiusNorm?: number;
    label?: string;
    borderColor?: string;
  }
): void {
  const {
    lensX,
    lensY,
    radius,
    srcNormX,
    srcNormY,
    srcRadiusNorm = 0.14,
    label,
    borderColor = SA_COLORS.goldBright,
  } = opts;

  ctx.save();

  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lensX + radius * 0.68, lensY + radius * 0.68);
  ctx.lineTo(lensX + radius * 1.18, lensY + radius * 1.18);
  ctx.stroke();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lensX + radius * 0.68, lensY + radius * 0.68);
  ctx.lineTo(lensX + radius * 1.18, lensY + radius * 1.18);
  ctx.stroke();

  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(lensX, lensY, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.beginPath();
  ctx.arc(lensX, lensY, radius - 4, 0, Math.PI * 2);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const sw = img.naturalWidth * srcRadiusNorm * 2;
    const sh = img.naturalHeight * srcRadiusNorm * 2;
    const sx = clamp01(srcNormX - srcRadiusNorm) * img.naturalWidth;
    const sy = clamp01(srcNormY - srcRadiusNorm) * img.naturalHeight;
    ctx.drawImage(
      img,
      sx,
      sy,
      sw,
      sh,
      lensX - radius,
      lensY - radius,
      radius * 2,
      radius * 2
    );
  }
  const glass = ctx.createLinearGradient(
    lensX - radius,
    lensY - radius,
    lensX + radius,
    lensY + radius
  );
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  glass.addColorStop(0.35, 'rgba(255, 255, 255, 0.0)');
  glass.addColorStop(1, 'rgba(252, 211, 77, 0.14)');
  ctx.fillStyle = glass;
  ctx.fillRect(lensX - radius, lensY - radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lensX, lensY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(lensX, lensY, radius - 6, 0, Math.PI * 2);
  ctx.stroke();

  if (label) {
    drawCapsuleBadge(
      ctx,
      lensX,
      lensY + radius + 28,
      label,
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      21
    );
  }

  ctx.restore();
}

/**
 * Animated Bamboo-Slip Classical Quote Card:
 * Unrolls bidirectionally from center rollers, brush-writes the classical quote
 * character-by-character, fades in vernacular explanation, and slams red seal!
 */
export function drawBambooQuoteCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bookName: string,
  quoteLine: string,
  plainExplain: string,
  sealLabel: string,
  anim?: { sec: number; appearAt: number }
): void {
  const sec = anim ? anim.sec : 9999;
  const appearAt = anim ? anim.appearAt : 0;
  const localT = sec - appearAt;
  if (localT < -0.05) return;

  const unrollProg = anim ? easeOutCubic(clamp01(localT / 0.65)) : 1;
  const writeProg = anim ? clamp01((localT - 0.55) / 1.75) : 1;
  const transProg = anim ? smoothstep(1.85, 2.55, localT) : 1;

  ctx.save();
  ctx.globalAlpha *= clamp01(localT / 0.25);

  const curW = lerp(108, w, unrollProg);
  const curX = x + (w - curW) * 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(curX, y, curW, h, 18);
  ctx.clip();

  // Warm parchment-bamboo fill
  const pGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  pGrad.addColorStop(0, '#F6ECD4');
  pGrad.addColorStop(0.5, '#EADBBC');
  pGrad.addColorStop(1, '#DFCCAA');
  ctx.fillStyle = pGrad;
  ctx.fillRect(curX, y, curW, h);

  // Vertical bamboo slat rulings
  ctx.strokeStyle = 'rgba(30, 36, 51, 0.11)';
  ctx.lineWidth = 1.5;
  for (let bx = x + 36; bx < x + w - 24; bx += 34) {
    ctx.beginPath();
    ctx.moveTo(bx, y + 12);
    ctx.lineTo(bx, y + h - 12);
    ctx.stroke();
  }

  // Crimson binding cord horizontal bands top/bottom
  ctx.fillStyle = 'rgba(181, 58, 47, 0.28)';
  ctx.fillRect(x + 14, y + 18, w - 28, 3);
  ctx.fillRect(x + 14, y + h - 22, w - 28, 3);

  // Auto-positioned source badge on top left
  if (unrollProg > 0.58) {
    ctx.save();
    ctx.font = '700 21px "Noto Sans SC", sans-serif';
    const srcW = ctx.measureText(bookName).width + 42;
    ctx.restore();
    drawCapsuleBadge(
      ctx,
      x + Math.max(115, 22 + srcW * 0.5),
      y + 42,
      bookName,
      '#FFFFFF',
      SA_COLORS.bambooInk,
      SA_COLORS.gold,
      21
    );
  }

  // Progressive Brush-Stroke Quote
  const quoteFontSize =
    quoteLine.length > 18 || w < 740 ? 25 : 30;
  drawBrushRevealText(ctx, quoteLine, x + w * 0.5, y + h * 0.52, writeProg, {
    font: `900 ${quoteFontSize}px "Noto Serif SC", "Songti SC", serif`,
    fillStyle: '#0F172A',
    glowTipColor: 'rgba(181, 58, 47, 0.55)',
  });

  // Vernacular plain explain
  if (transProg > 0.02) {
    ctx.save();
    ctx.globalAlpha *= transProg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(plainExplain, x + w * 0.5, y + h - 40);
    ctx.restore();
  }

  ctx.restore(); // end clip

  // Outer rim matching current unroll width
  ctx.strokeStyle = SA_COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(curX, y, curW, h, 18);
  ctx.stroke();

  // Left & Right wooden roller endcaps if animated
  if (anim) {
    ctx.fillStyle = '#5C2D16';
    ctx.strokeStyle = SA_COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(curX - 6, y + 6, 12, h - 12, 6);
    ctx.roundRect(curX + curW - 6, y + 6, 12, h - 12, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Slamming Red Seal on top right!
  const sealW = Math.max(116, sealLabel.length * 21 + 26);
  drawSlamStamp(
    ctx,
    x + w - sealW * 0.5 - 26,
    y + 44,
    sealLabel,
    sec,
    anim ? appearAt + 2.1 : -10,
    {
      color: SA_COLORS.sealRed,
      fontSize: 20,
      angle: -0.05,
      bgFill: 'rgba(181, 58, 47, 0.14)',
    }
  );

  ctx.restore();
}

export function drawZhouTripodDing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  powerPct: number,
  isCracked = false,
  crackProg = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const glowAlpha = lerp(0.15, 0.95, powerPct);
  const strokeCol =
    powerPct > 0.5
      ? SA_COLORS.goldBright
      : `rgba(229, 184, 91, ${glowAlpha.toFixed(2)})`;
  const fillCol =
    powerPct > 0.5
      ? 'rgba(229, 184, 91, 0.28)'
      : 'rgba(148, 163, 184, 0.08)';

  if (powerPct > 0.35) {
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
    aura.addColorStop(0, `rgba(252, 211, 77, ${(powerPct * 0.32).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(252, 211, 77, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-44, -22, 12, Math.PI * 0.2, Math.PI * 1.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(44, -22, 12, -Math.PI * 0.3, Math.PI * 0.8);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-40, -18);
  ctx.lineTo(40, -18);
  ctx.quadraticCurveTo(42, 26, 0, 30);
  ctx.quadraticCurveTo(-42, 26, -40, -18);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-26, 22);
  ctx.lineTo(-32, 52);
  ctx.moveTo(0, 29);
  ctx.lineTo(0, 54);
  ctx.moveTo(26, 22);
  ctx.lineTo(32, 52);
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Dynamic Crack fracture
  if (isCracked && crackProg > 0.02) {
    const cp = clamp01(crackProg);
    ctx.strokeStyle = SA_COLORS.crimson;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    if (cp > 0.33) ctx.lineTo(5, -2);
    if (cp > 0.66) ctx.lineTo(-5, 12);
    ctx.lineTo(lerp(-6, 9, cp), lerp(-16, 27, cp));
    ctx.stroke();

    // Secondary fracture hairline
    if (cp > 0.55) {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.lineTo(lerp(4, 19, (cp - 0.55) / 0.45), lerp(-2, 6, (cp - 0.55) / 0.45));
      ctx.stroke();
    }
  }

  ctx.restore();
}

export interface DynastyMapConfig {
  x: number;
  y: number;
  w: number;
  h: number;
  sec: number;
  era:
    | 'hundred_states'
    | 'five_hegemons'
    | 'split_jin'
    | 'seven_states'
    | 'diplomacy_hezong'
    | 'diplomacy_lianheng'
    | 'qin_sweep';
  highlightState?: string;
  splitProgress?: number;
  unifyStep?: number;
  compact?: boolean;
  /** Progress 0..1 for special era animations (retreat vector, hezong forging, lianheng snap, etc.) */
  actionProgress?: number;
}

export function drawDynastyRiverMap(
  ctx: CanvasRenderingContext2D,
  cfg: DynastyMapConfig
): void {
  const {
    x,
    y,
    w,
    h,
    sec,
    era,
    highlightState,
    splitProgress = 0,
    unifyStep = 0,
    compact = false,
    actionProgress = 1,
  } = cfg;

  const px = (u: number) => x + u * w;
  const py = (v: number) => y + v * h;

  ctx.save();

  // Coastline
  ctx.beginPath();
  ctx.moveTo(px(0.84), py(0.08));
  ctx.quadraticCurveTo(px(0.95), py(0.32), px(0.88), py(0.54));
  ctx.quadraticCurveTo(px(0.92), py(0.76), px(0.78), py(0.94));
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Yellow River ("黄河几字弯")
  ctx.beginPath();
  ctx.moveTo(px(0.12), py(0.36));
  ctx.bezierCurveTo(px(0.24), py(0.14), px(0.42), py(0.12), px(0.44), py(0.38));
  ctx.bezierCurveTo(px(0.46), py(0.49), px(0.62), py(0.44), px(0.82), py(0.29));
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
  ctx.lineWidth = compact ? 4.5 : 6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Yangtze River ("长江")
  ctx.beginPath();
  ctx.moveTo(px(0.18), py(0.69));
  ctx.bezierCurveTo(px(0.40), py(0.81), px(0.66), py(0.62), px(0.89), py(0.66));
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.46)';
  ctx.lineWidth = compact ? 4.5 : 6;
  ctx.stroke();

  if (!compact) {
    ctx.font = '600 18px "Noto Sans SC", sans-serif';
    ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.textAlign = 'left';
    ctx.fillText('黄河', px(0.13), py(0.30));
    ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.fillText('长江', px(0.20), py(0.76));
  }

  // 1. Hundred feudal micro-states with gradual consolidation gravitational pull
  if (era === 'hundred_states') {
    const mergePull = clamp01((actionProgress - 0.35) / 0.65);
    const hubs = [
      { u: 0.45, v: 0.28 },
      { u: 0.77, v: 0.34 },
      { u: 0.48, v: 0.72 },
      { u: 0.22, v: 0.47 },
    ];
    for (let i = 0; i < FEUDAL_MICRO_STATES.length; i++) {
      const st = FEUDAL_MICRO_STATES[i];
      const hub = hubs[i % hubs.length];
      const cu = lerp(st.u, hub.u, mergePull * 0.45);
      const cv = lerp(st.v, hub.v, mergePull * 0.45);
      const pulse = 0.55 + 0.45 * Math.sin(sec * 3.0 + st.ph);
      ctx.beginPath();
      ctx.arc(px(cu), py(cv), compact ? 4 : 5.5 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(252, 211, 77, ${(0.88 * pulse).toFixed(2)})`
          : `rgba(52, 211, 153, ${(0.78 * pulse).toFixed(2)})`;
      ctx.fill();
    }
    drawNodeDisc(
      ctx,
      px(0.48),
      py(0.46),
      compact ? 16 : 22,
      '周',
      SA_COLORS.goldBright,
      'rgba(252, 211, 77, 0.26)',
      compact
    );
    ctx.restore();
    return;
  }

  // 2. Five Hegemons map (Spring & Autumn)
  if (era === 'five_hegemons') {
    const hegemons = [
      { id: '晋', u: 0.45, v: 0.28, col: SA_COLORS.cyanBright },
      { id: '齐', u: 0.77, v: 0.34, col: SA_COLORS.emerald },
      { id: '楚', u: 0.48, v: 0.72, col: SA_COLORS.orange },
      { id: '吴', u: 0.81, v: 0.61, col: SA_COLORS.goldBright },
      { id: '越', u: 0.82, v: 0.79, col: SA_COLORS.jade },
    ];

    // Special animated 90-li retreat + flanking counterattack arc when 晋 is spotlighted!
    if (highlightState === '晋' && !compact) {
      const retP = clamp01(actionProgress * 1.8);
      const atkP = clamp01((actionProgress - 0.45) / 0.55);
      // Retreat curve north-eastward from Chu front
      drawInkArrow(
        ctx,
        px(0.46),
        py(0.54),
        px(0.45),
        py(0.32),
        retP,
        SA_COLORS.cyanBright,
        3.5,
        true
      );
      if (atkP > 0.02) {
        drawInkArrow(
          ctx,
          px(0.45),
          py(0.32),
          px(0.48),
          py(0.68),
          atkP,
          SA_COLORS.goldBright,
          4.5,
          false
        );
      }
    }

    drawNodeDisc(
      ctx,
      px(0.49),
      py(0.47),
      compact ? 14 : 18,
      '周',
      'rgba(229, 184, 91, 0.5)',
      'rgba(229, 184, 91, 0.1)',
      compact
    );

    for (const hState of hegemons) {
      const active = highlightState === hState.id;
      const rad = active ? (compact ? 25 : 35) : compact ? 18 : 26;
      if (active) {
        ctx.beginPath();
        ctx.arc(
          px(hState.u),
          py(hState.v),
          rad + 11 + Math.sin(sec * 5.2) * 3.5,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = hState.col;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      drawNodeDisc(
        ctx,
        px(hState.u),
        py(hState.v),
        rad,
        hState.id,
        hState.col,
        active ? 'rgba(252, 211, 77, 0.30)' : 'rgba(15, 23, 42, 0.92)',
        compact
      );
    }
    ctx.restore();
    return;
  }

  // 3. Split Jin transition OR Seven Warring States
  const states: Array<{
    id: string;
    u: number;
    v: number;
    order: number;
    baseCol: string;
  }> = [
    { id: '秦', u: 0.22, v: 0.47, order: 0, baseCol: SA_COLORS.crimson },
    { id: '赵', u: 0.49, v: 0.22, order: 2, baseCol: SA_COLORS.cyanBright },
    { id: '燕', u: 0.73, v: 0.16, order: 5, baseCol: SA_COLORS.violet },
    { id: '魏', u: 0.50, v: 0.39, order: 3, baseCol: SA_COLORS.emerald },
    { id: '韩', u: 0.47, v: 0.53, order: 1, baseCol: SA_COLORS.orange },
    { id: '齐', u: 0.79, v: 0.35, order: 6, baseCol: SA_COLORS.goldBright },
    { id: '楚', u: 0.55, v: 0.74, order: 4, baseCol: SA_COLORS.jade },
  ];

  // Diplomacy chains: Hezong progressive link-forging vs Lianheng chain-snapping!
  if (era === 'diplomacy_hezong') {
    const chain = ['燕', '赵', '魏', '韩', '楚', '齐'].map((id) =>
      states.find((s) => s.id === id)!
    );
    const forge = clamp01(actionProgress);
    const pulse = 0.80 + 0.20 * Math.sin(sec * 5.0);
    for (let i = 0; i < chain.length - 1; i++) {
      const segP = clamp01(forge * 5 - i);
      if (segP > 0.01) {
        drawInkArrow(
          ctx,
          px(chain[i].u),
          py(chain[i].v),
          px(chain[i + 1].u),
          py(chain[i + 1].v),
          segP,
          `rgba(252, 211, 77, ${(0.95 * pulse).toFixed(2)})`,
          compact ? 4 : 6.5,
          false
        );
      }
    }

    // Animated protective golden wall facing West Qin
    if (forge > 0.55) {
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = SA_COLORS.goldBright;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px(0.35), py(0.15));
      ctx.lineTo(px(0.35), py(0.84));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  } else if (era === 'diplomacy_lianheng') {
    const qin = states[0];
    const snapP = clamp01(actionProgress);
    // Faint snapping gold remnants recoiling
    if (snapP < 0.85) {
      const chain = ['燕', '赵', '魏', '韩', '楚', '齐'].map((id) =>
        states.find((s) => s.id === id)!
      );
      ctx.save();
      ctx.globalAlpha *= (1 - snapP) * 0.65;
      ctx.strokeStyle = SA_COLORS.goldBright;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 16]);
      for (let i = 0; i < chain.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(px(chain[i].u), py(chain[i].v));
        ctx.lineTo(px(chain[i + 1].u), py(chain[i + 1].v));
        ctx.stroke();
      }
      ctx.restore();
    }

    const targets = ['韩', '魏', '齐', '楚'];
    const animProg = (sec * 0.65) % 1;
    for (let i = 0; i < targets.length; i++) {
      const target = states.find((s) => s.id === targets[i])!;
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.78)';
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(px(qin.u), py(qin.v));
      ctx.lineTo(px(target.u), py(target.v));
      ctx.stroke();
      ctx.setLineDash([]);

      const bx = lerp(px(qin.u), px(target.u), (animProg + i * 0.22) % 1);
      const by = lerp(py(qin.v), py(target.v), (animProg + i * 0.22) % 1);
      ctx.beginPath();
      ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = SA_COLORS.redBright;
      ctx.fill();
      ctx.restore();
    }
  }

  // Three Families Splitting Jin animation + shockwave ring
  if (era === 'split_jin') {
    const jinU = 0.49;
    const jinV = 0.36;
    const jinFade = 1 - smoothstep(0.15, 0.55, splitProgress);
    if (splitProgress > 0.14 && splitProgress < 0.7) {
      drawShockwaveRing(
        ctx,
        px(jinU),
        py(jinV),
        (splitProgress - 0.14) * 1.1,
        110,
        SA_COLORS.orange,
        0.7
      );
    }
    if (jinFade > 0.05) {
      ctx.save();
      ctx.globalAlpha *= jinFade;
      drawNodeDisc(
        ctx,
        px(jinU),
        py(jinV),
        44,
        '老晋',
        SA_COLORS.cyanBright,
        'rgba(56, 189, 248, 0.24)',
        compact
      );
      ctx.restore();
    }
    const trio = [
      { id: '赵', targetU: 0.49, targetV: 0.21, col: SA_COLORS.cyanBright },
      { id: '魏', targetU: 0.52, targetV: 0.39, col: SA_COLORS.emerald },
      { id: '韩', targetU: 0.47, targetV: 0.54, col: SA_COLORS.orange },
    ];
    for (const tr of trio) {
      const cu = lerp(jinU, tr.targetU, easeOutCubic(splitProgress));
      const cv = lerp(jinV, tr.targetV, easeOutCubic(splitProgress));
      drawNodeDisc(
        ctx,
        px(cu),
        py(cv),
        28,
        tr.id,
        tr.col,
        'rgba(15, 23, 42, 0.92)',
        compact
      );
    }
    for (const s of states.filter((st) => !['韩', '赵', '魏'].includes(st.id))) {
      drawNodeDisc(
        ctx,
        px(s.u),
        py(s.v),
        24,
        s.id,
        s.baseCol,
        'rgba(15, 23, 42, 0.85)',
        compact
      );
    }
    ctx.restore();
    return;
  }

  // Seven Warring States / Qin Sweep render
  const qin = states[0];
  if (era === 'qin_sweep') {
    // Expanding radar ring pulsing out from Qin capital Xianyang
    const radar = ((sec * 0.7) % 1) * 190 + 20;
    ctx.save();
    ctx.globalAlpha *= (1 - (sec * 0.7) % 1) * 0.48;
    ctx.strokeStyle = SA_COLORS.crimson;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px(qin.u), py(qin.v), radar, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const s of states) {
    const isConqueredByQin =
      era === 'qin_sweep' && s.order > 0 && unifyStep >= s.order;
    const isHighlight = highlightState === s.id;
    const col = isConqueredByQin ? SA_COLORS.crimson : s.baseCol;
    const rad =
      s.id === '秦' && era === 'qin_sweep'
        ? compact
          ? 27
          : 36
        : isHighlight
          ? compact
            ? 24
            : 33
          : compact
            ? 20
            : 27;

    if (isConqueredByQin) {
      drawInkArrow(
        ctx,
        px(qin.u),
        py(qin.v),
        px(s.u),
        py(s.v),
        1,
        'rgba(225, 29, 72, 0.65)',
        3,
        false
      );
    } else if (isHighlight) {
      ctx.beginPath();
      ctx.arc(px(s.u), py(s.v), rad + 9 + Math.sin(sec * 5) * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    drawNodeDisc(
      ctx,
      px(s.u),
      py(s.v),
      rad,
      s.id,
      col,
      isConqueredByQin
        ? 'rgba(225, 29, 72, 0.35)'
        : isHighlight
          ? 'rgba(252, 211, 77, 0.22)'
          : 'rgba(13, 18, 38, 0.94)',
      compact
    );
  }

  ctx.restore();
}

function drawNodeDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  label: string,
  borderCol: string,
  fillCol: string,
  compact: boolean
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.lineWidth = compact ? 3 : 3.5;
  ctx.strokeStyle = borderCol;
  ctx.stroke();

  ctx.font = `900 ${Math.round(r * 0.92)}px "Noto Sans SC", "PingFang SC", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 1);
  ctx.restore();
}
