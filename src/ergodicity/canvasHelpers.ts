import { ERGO_COLORS, ERGO_HEIGHT, ERGO_WIDTH } from './constants';
import { mulberry32 } from './simulation';

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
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

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
}

const STARS: StarDot[] = (() => {
  const rng = mulberry32(9901);
  const arr: StarDot[] = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      x: rng() * ERGO_WIDTH,
      y: rng() * ERGO_HEIGHT,
      r: 0.7 + rng() * 1.4,
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 1.3,
      driftX: (rng() - 0.5) * 4,
      driftY: -2 - rng() * 4,
    });
  }
  return arr;
})();

export function drawBackdrop(ctx: CanvasRenderingContext2D, sec: number): void {
  const bg = ctx.createRadialGradient(
    ERGO_WIDTH * 0.5,
    ERGO_HEIGHT * 0.43,
    90,
    ERGO_WIDTH * 0.5,
    ERGO_HEIGHT * 0.5,
    ERGO_WIDTH * 0.7
  );
  bg.addColorStop(0, ERGO_COLORS.bgCenter);
  bg.addColorStop(1, ERGO_COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ERGO_WIDTH, ERGO_HEIGHT);

  // Faint geometric dot matrix in main visual zone
  const spacing = 56;
  const cx = ERGO_WIDTH * 0.5;
  const cy = ERGO_HEIGHT * 0.44;
  for (let gx = spacing; gx < ERGO_WIDTH; gx += spacing) {
    for (let gy = 112; gy < 760; gy += spacing) {
      const dist = Math.hypot(gx - cx, gy - cy);
      const mask = Math.max(0, 1 - dist / 820);
      if (mask <= 0.03) continue;
      ctx.fillStyle = `rgba(148, 163, 184, ${(0.08 * mask).toFixed(3)})`;
      ctx.fillRect(gx - 1, gy - 1, 2, 2);
    }
  }

  // Slow ambient dust / star twinkle so screen never feels dead
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    const sx = (s.x + s.driftX * sec + ERGO_WIDTH) % ERGO_WIDTH;
    const sy = (s.y + s.driftY * sec + ERGO_HEIGHT) % ERGO_HEIGHT;
    const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(203, 213, 225, ${(0.18 * twinkle).toFixed(3)})`;
    ctx.fill();
  }
}

export function drawSpinningCoin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  flipAngle: number,
  forceFace: 'head' | 'tail' | 'auto',
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  const cos = Math.cos(flipAngle);
  const scaleX = Math.max(0.08, Math.abs(cos));
  const isHead =
    forceFace === 'head' ? true : forceFace === 'tail' ? false : cos >= 0;

  const mainColor = isHead ? ERGO_COLORS.gold : ERGO_COLORS.crimson;
  const rimLight = isHead ? '#FEF3C7' : '#FECDD3';
  const fillDark = isHead ? '#241B08' : '#260911';

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ambient floor shadow beneath coin
  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy + radius + 24,
    radius * (0.65 + 0.25 * scaleX),
    9,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fill();

  ctx.translate(cx, cy);
  ctx.scale(scaleX, 1);

  // Outer aura
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = fillDark;
  ctx.shadowColor = mainColor;
  ctx.shadowBlur = 28;
  ctx.fill();

  // Metallic rim
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = mainColor;
  ctx.stroke();

  // Inner engraved ring
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = rimLight;
  ctx.globalAlpha = alpha * 0.55;
  ctx.stroke();

  // Diagonal shimmer reflection
  ctx.globalAlpha = alpha;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
  ctx.clip();
  const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(255,255,255,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();

  // Face typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(radius * 0.46)}px "JetBrains Mono", Consolas, monospace`;
  ctx.fillStyle = rimLight;
  ctx.fillText(isHead ? '+50%' : '-40%', 0, -6);

  ctx.font = `600 ${Math.round(radius * 0.19)}px "JetBrains Mono", Consolas, monospace`;
  ctx.fillStyle = mainColor;
  ctx.fillText(isHead ? 'HEADS · ×1.5' : 'TAILS · ×0.6', 0, radius * 0.36);

  ctx.restore();
}

export interface DocumentCardOptions {
  cx: number;
  cy: number;
  width: number;
  height: number;
  enterProgress: number; // 0..1
  stampProgress: number; // 0..1 (red Chinese seal slam)
  header: string;
  titleLatinOrEn: string;
  authorLine: string;
  quoteLines: string[];
  sealText: string;
  footnote: string;
  tiltRad?: number;
  alpha?: number;
}

export function drawHistoricalDocument(
  ctx: CanvasRenderingContext2D,
  opts: DocumentCardOptions
): void {
  const {
    cx,
    cy,
    width,
    height,
    enterProgress,
    stampProgress,
    header,
    titleLatinOrEn,
    authorLine,
    quoteLines,
    sealText,
    footnote,
    tiltRad = -0.026,
    alpha = 1,
  } = opts;

  if (enterProgress <= 0.01 || alpha <= 0.01) return;

  const p = easeOutCubic(enterProgress);
  const slideY = (1 - p) * 38;
  // Micro-shake right when red seal lands
  const stampHit = stampProgress > 0.72 && stampProgress < 0.95
    ? Math.sin((stampProgress - 0.72) * 80) * 3 * (1 - (stampProgress - 0.72) / 0.23)
    : 0;

  ctx.save();
  ctx.globalAlpha = alpha * p;
  ctx.translate(cx + stampHit, cy + slideY - stampHit * 0.6);
  ctx.rotate(tiltRad * p);

  // Drop shadow + antique parchment card
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 6);
  ctx.fillStyle = ERGO_COLORS.paper;
  ctx.fill();

  // Subtle parchment border & inner frame
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(130, 108, 78, 0.45)';
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-width / 2 + 16, -height / 2 + 16, width - 32, height - 32, 3);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(130, 108, 78, 0.25)';
  ctx.stroke();

  // Faint historical paper ruling lines
  for (let y = -height / 2 + 170; y < height / 2 - 55; y += 34) {
    ctx.beginPath();
    ctx.moveTo(-width / 2 + 38, y);
    ctx.lineTo(width / 2 - 38, y);
    ctx.strokeStyle = 'rgba(30, 36, 51, 0.06)';
    ctx.stroke();
  }

  // Header metadata line
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#7C5E3C';
  ctx.fillText(header, -width / 2 + 38, -height / 2 + 36);

  // Divider hairline
  ctx.beginPath();
  ctx.moveTo(-width / 2 + 38, -height / 2 + 62);
  ctx.lineTo(width / 2 - 38, -height / 2 + 62);
  ctx.strokeStyle = 'rgba(124, 94, 60, 0.35)';
  ctx.stroke();

  // Paper Title (serif italic style)
  ctx.font = 'italic 700 26px Georgia, "Times New Roman", serif';
  ctx.fillStyle = ERGO_COLORS.paperInk;
  const words = titleLatinOrEn.split(' ');
  let line = '';
  let ty = -height / 2 + 80;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > width - 80) {
      ctx.fillText(line, -width / 2 + 38, ty);
      ty += 34;
      line = w;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, -width / 2 + 38, ty);

  // Author line
  ctx.font = '600 16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#5B4631';
  ctx.fillText(authorLine, -width / 2 + 38, ty + 42);

  // Body excerpt lines
  ctx.font = '500 17px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#2B3347';
  let qy = ty + 88;
  for (const q of quoteLines) {
    ctx.fillText(q, -width / 2 + 38, qy);
    qy += 32;
  }

  // Bottom archival footnote
  ctx.font = '500 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#6B7280';
  ctx.fillText(footnote, -width / 2 + 38, height / 2 - 42);

  // Red Chinese Stamp Seal slamming in bottom-right
  if (stampProgress > 0.01) {
    const sp = easeOutCubic(stampProgress);
    const scale = lerp(1.75, 1.0, sp);
    const sealX = width / 2 - 110;
    const sealY = height / 2 - 72;

    ctx.save();
    ctx.translate(sealX, sealY);
    ctx.rotate(-0.08);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha * p * Math.min(1, stampProgress * 2.2);

    ctx.beginPath();
    ctx.roundRect(-64, -22, 128, 44, 4);
    ctx.fillStyle = 'rgba(181, 58, 47, 0.1)';
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = ERGO_COLORS.sealRed;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 18px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillStyle = ERGO_COLORS.sealRed;
    ctx.fillText(sealText, 0, 1);
    ctx.restore();
  }

  ctx.restore();
}
