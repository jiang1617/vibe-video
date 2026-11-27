import { KEJU_COLORS, KEJU_HEIGHT, KEJU_WIDTH } from './constants';

export interface KejuImageMap {
  songPalace?: HTMLImageElement;
  qiuYingPassList?: HTMLImageElement;
  xuYangHall?: HTMLImageElement;
  nanjingCells?: HTMLImageElement;
  beijingCells?: HTMLImageElement;
  zhuangyuanScroll?: HTMLImageElement;
  cheatingGarment?: HTMLImageElement;
  cellWoodblock?: HTMLImageElement;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Crisp physical spring overshoot for seals, badges & descending objects
 */
export function easeOutBack(t: number, overshoot = 1.65): number {
  const c = clamp01(t) - 1;
  return 1 + (overshoot + 1) * c * c * c + overshoot * c * c;
}

/**
 * Damped harmonic oscillation for physical impacts & swinging balance beams
 */
export function dampedWave(t: number, freq = 10, decay = 4.5): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Imperial Examination Backdrop:
 * Deep midnight blue-black with subtle vermilion vertical rulings (朱丝栏),
 * warm breathing palace lantern glow, rotating astrolabe lines, and rising golden embers.
 */
export function drawKejuBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, KEJU_HEIGHT);
  grad.addColorStop(0, '#050814');
  grad.addColorStop(0.52, '#0B1124');
  grad.addColorStop(1, '#070916');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, KEJU_WIDTH, KEJU_HEIGHT);

  // Warm breathing palace lantern radial glow at center
  const pulse = 0.055 + 0.015 * Math.sin(sec * 1.4);
  const glow = ctx.createRadialGradient(
    KEJU_WIDTH * 0.5,
    KEJU_HEIGHT * 0.45,
    40,
    KEJU_WIDTH * 0.5,
    KEJU_HEIGHT * 0.45,
    820
  );
  glow.addColorStop(0, `rgba(252, 211, 77, ${pulse})`);
  glow.addColorStop(0.55, 'rgba(225, 29, 72, 0.032)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, KEJU_WIDTH, KEJU_HEIGHT);

  // Subtle vertical "朱丝栏" exam-paper rulings across background
  ctx.save();
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.036)';
  ctx.lineWidth = 1;
  for (let x = 120; x < KEJU_WIDTH - 80; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 90);
    ctx.lineTo(x, KEJU_HEIGHT - 90);
    ctx.stroke();
  }
  ctx.restore();

  // Concentric seal rings gently counter-rotating
  ctx.save();
  ctx.translate(KEJU_WIDTH * 0.5, KEJU_HEIGHT * 0.46);
  ctx.rotate(sec * 0.02);
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.048)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([12, 18]);
  for (const r of [260, 410, 560]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Drifting golden embers/dust motes
  const rand = seededRandom(6051905);
  ctx.save();
  for (let i = 0; i < 48; i++) {
    const bx = rand() * KEJU_WIDTH;
    const by = rand() * KEJU_HEIGHT;
    const sp = 8 + rand() * 18;
    const sway = Math.sin(sec * (0.6 + rand()) + i) * 14;
    const sz = 1.2 + rand() * 2.4;
    const y = (by - sec * sp + KEJU_HEIGHT * 4) % KEJU_HEIGHT;
    const tw = 0.25 + 0.45 * Math.sin(sec * (1.4 + rand()) + i);
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(251, 146, 60, ${tw * 0.48})`
        : `rgba(252, 211, 77, ${tw * 0.50})`;
    ctx.beginPath();
    ctx.arc(bx + sway, y, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Palace Card with classical Chinese corner fret brackets (回纹折角)
 */
export function drawPalaceCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor = 'rgba(252, 211, 77, 0.45)',
  bgFill = 'rgba(11, 17, 36, 0.90)',
  radius = 18
): void {
  ctx.save();
  ctx.fillStyle = bgFill;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  const m = 10;
  const len = 18;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.65;
  const corners = [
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
  ctx.restore();
}

/**
 * Expanding radial shockwave ring for stamp impacts / wall shattering / lock snaps
 */
export function drawShockwaveRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ageSec: number,
  maxRadius = 110,
  color = KEJU_COLORS.vermilion,
  duration = 0.65
): void {
  if (ageSec <= 0 || ageSec >= duration) return;
  const p = clamp01(ageSec / duration);
  const r = lerp(16, maxRadius, easeOutCubic(p));
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.78;
  ctx.strokeStyle = color;
  ctx.lineWidth = lerp(5, 1, p);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Progressive Ink / Brush Stroke Reveal for centered or left-aligned text:
 * Clips text cleanly from left to right without glyph jitter, with optional glowing brush nib!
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
  const tw = metrics.width + 16;
  const startX =
    ctx.textAlign === 'center'
      ? x - tw * 0.5
      : ctx.textAlign === 'right'
        ? x - tw
        : x - 6;

  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX - 4, y - 46, revealW + 8, 92);
  ctx.clip();
  ctx.fillStyle = opts.fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();

  // Leading brush nib glow during reveal
  if (p > 0.04 && p < 0.96 && opts.glowTipColor) {
    const tipX = startX + revealW;
    const tipGlow = ctx.createRadialGradient(tipX, y, 1, tipX, y, 20);
    tipGlow.addColorStop(0, opts.glowTipColor);
    tipGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(tipX, y, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Animated Slamming Seal Stamp (印章砸下 + 弹性回弹 + 冲击波)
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

  const color = opts?.color ?? '#B91C1C';
  const bgFill = opts?.bgFill ?? 'rgba(185, 28, 28, 0.14)';
  const fontSize = opts?.fontSize ?? 22;
  const angle = opts?.angle ?? -0.06;

  const slamProg = clamp01(dt / 0.28);
  const scale = dt < 0.28 ? lerp(2.1, 1.0, easeOutBack(slamProg, 1.1)) : 1.0;
  const alpha = clamp01(dt / 0.12);

  drawShockwaveRing(ctx, cx, cy, dt - 0.12, 95, color, 0.55);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.font = `900 ${fontSize}px "Noto Serif SC", "Songti SC", serif`;
  const w = Math.max(120, ctx.measureText(label).width + 32);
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
 * High-contrast capsule badge (zero emoji, pure typography)
 */
export function drawKejuBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  textColor = '#0F172A',
  bgFill = KEJU_COLORS.imperialGold,
  borderColor = '#FFFFFF',
  fontSize = 23,
  padX = 24,
  padY = 11
): void {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
  const m = ctx.measureText(text);
  const w = m.width + padX * 2;
  const h = fontSize + padY * 2;
  ctx.fillStyle = bgFill;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/**
 * Animated Classical Silk/Xuan-Paper Scroll Quote Card:
 * Unrolls smoothly from center, brush-writes the classical quote word-by-word,
 * fades in the plain vernacular translation, and SLAMS the carved red seal!
 */
export function drawScrollQuoteCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sourceTitle: string,
  classicalQuote: string,
  vernacularText: string,
  sealLabel = '史料原声',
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
  ctx.globalAlpha = clamp01(localT / 0.25);

  const curW = lerp(110, w, unrollProg);
  const curX = x + (w - curW) * 0.5;

  // Clip interior to currently unrolled scroll span
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(curX, y, curW, h, 16);
  ctx.clip();

  // Warm Xuan-paper body
  const pGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  pGrad.addColorStop(0, '#F7EFE0');
  pGrad.addColorStop(0.5, '#EFE2C8');
  pGrad.addColorStop(1, '#E5D3B3');
  ctx.fillStyle = pGrad;
  ctx.fillRect(curX, y, curW, h);

  // Subtle vertical 朱丝栏 lines inside scroll
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.12)';
  ctx.lineWidth = 1;
  for (let gx = x + 36; gx < x + w - 24; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 14);
    ctx.lineTo(gx, y + h - 14);
    ctx.stroke();
  }

  // Top source pill (auto-positioned so left edge always stays cleanly inside scroll margins)
  if (unrollProg > 0.6) {
    ctx.save();
    ctx.font = '800 21px "Noto Sans SC", "PingFang SC", sans-serif';
    const srcW = ctx.measureText(sourceTitle).width + 40;
    ctx.restore();
    drawKejuBadge(
      ctx,
      x + Math.max(178, 22 + srcW * 0.5),
      y + 34,
      sourceTitle,
      '#FCD34D',
      '#1E1B18',
      '#D97706',
      21,
      20,
      8
    );
  }

  // Main Classical Quote written progressively with glowing brush nib
  const quoteFontSize =
    classicalQuote.length > 20 || w < 740 ? 25 : 31;
  drawBrushRevealText(ctx, classicalQuote, x + w * 0.5, y + h * 0.52, writeProg, {
    font: `900 ${quoteFontSize}px "Noto Serif SC", "Songti SC", serif`,
    fillStyle: '#1C1917',
    glowTipColor: 'rgba(185, 28, 28, 0.55)',
  });

  // Divider + Plain Vernacular Explanation
  if (transProg > 0.02) {
    ctx.save();
    ctx.globalAlpha *= transProg;
    ctx.strokeStyle = 'rgba(185, 28, 28, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 36, y + h - 58);
    ctx.lineTo(x + w - 36, y + h - 58);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = '#7C2D12';
    ctx.fillText(vernacularText, x + w * 0.5, y + h - 29);
    ctx.restore();
  }

  ctx.restore(); // end clip

  // Outer frame border matching currently unrolled width
  ctx.strokeStyle = '#C59B57';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(curX, y, curW, h, 16);
  ctx.stroke();

  // Left & Right wooden scroll roller bars sliding outward smoothly!
  ctx.fillStyle = '#5C2D16';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(curX - 6, y + 6, 12, h - 12, 6);
  ctx.roundRect(curX + curW - 6, y + 6, 12, h - 12, 6);
  ctx.fill();
  ctx.stroke();

  // Carved Red Seal slams down right after quote finishes writing!
  const sealW = Math.max(116, sealLabel.length * 21 + 26);
  drawSlamStamp(
    ctx,
    x + w - sealW * 0.5 - 32,
    y + 40,
    sealLabel,
    sec,
    anim ? appearAt + 2.15 : -10,
    {
      color: '#B91C1C',
      fontSize: 20,
      angle: -0.06,
      bgFill: 'rgba(185, 28, 28, 0.12)',
    }
  );

  ctx.restore();
}

/**
 * Museum Artifact / Classical Painting Showcase Frame
 * Features smooth entrance scale, slow Ken Burns pan/zoom, brocade corners, and plaque caption.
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
    borderColor = KEJU_COLORS.imperialGold,
  } = opts;

  ctx.save();
  drawPalaceCard(ctx, x, y, w, h, borderColor, '#13182B', 18);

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
    vig.addColorStop(1, 'rgba(4,7,18,0.34)');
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
    drawKejuBadge(
      ctx,
      ix + 118,
      iy + 28,
      tag,
      '#FFFFFF',
      'rgba(185, 28, 28, 0.92)',
      '#FCD34D',
      20,
      16,
      7
    );
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = KEJU_COLORS.imperialGold;
  ctx.fillText(caption, x + w * 0.5, y + h - footerH * 0.5 - 2);

  ctx.restore();
}

/**
 * Interactive Golden Magnifying Loupe over an artifact image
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
    borderColor = KEJU_COLORS.imperialGold,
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
  glass.addColorStop(1, 'rgba(252, 211, 77, 0.12)');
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
    drawKejuBadge(
      ctx,
      lensX,
      lensY + radius + 28,
      label,
      '#0F172A',
      KEJU_COLORS.imperialGold,
      '#FFFFFF',
      21,
      18,
      8
    );
  }

  ctx.restore();
}

/**
 * Animated Ink Connecting Stroke with glowing leading spark
 */
export function drawInkArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  color = KEJU_COLORS.imperialGold,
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

  // Leading spark orb
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, lineWidth + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
