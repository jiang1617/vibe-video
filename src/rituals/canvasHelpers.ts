import { RITUAL_COLORS, RITUAL_HEIGHT, RITUAL_WIDTH } from './constants';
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

interface StarParticle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
}

const STARS: StarParticle[] = (() => {
  const rng = mulberry32(8842);
  const arr: StarParticle[] = [];
  for (let i = 0; i < 110; i++) {
    arr.push({
      x: rng() * RITUAL_WIDTH,
      y: rng() * RITUAL_HEIGHT,
      r: 0.7 + rng() * 1.45,
      phase: rng() * Math.PI * 2,
      speed: 0.5 + rng() * 1.4,
      driftX: (rng() - 0.5) * 4.5,
      driftY: -1.6 - rng() * 3.8,
    });
  }
  return arr;
})();

export function drawRitualBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  const bg = ctx.createRadialGradient(
    RITUAL_WIDTH * 0.5,
    RITUAL_HEIGHT * 0.42,
    80,
    RITUAL_WIDTH * 0.5,
    RITUAL_HEIGHT * 0.5,
    RITUAL_WIDTH * 0.72
  );
  bg.addColorStop(0, RITUAL_COLORS.bgCenter);
  bg.addColorStop(1, RITUAL_COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, RITUAL_WIDTH, RITUAL_HEIGHT);

  // Subtle concentric astronomical astrolabe rings behind main stage
  ctx.save();
  ctx.translate(RITUAL_WIDTH * 0.5, 430);
  for (const rad of [210, 340, 480]) {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.045)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Gentle dot matrix across hero work zone
  const spacing = 60;
  const cx = RITUAL_WIDTH * 0.5;
  const cy = 430;
  for (let gx = spacing; gx < RITUAL_WIDTH; gx += spacing) {
    for (let gy = 115; gy < 735; gy += spacing) {
      const dist = Math.hypot(gx - cx, gy - cy);
      const mask = Math.max(0, 1 - dist / 850);
      if (mask <= 0.03) continue;
      ctx.fillStyle = `rgba(148, 163, 184, ${(0.07 * mask).toFixed(3)})`;
      ctx.fillRect(gx - 1, gy - 1, 2, 2);
    }
  }

  // Slow ambient cosmic embers
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    const sx = (s.x + s.driftX * sec + RITUAL_WIDTH) % RITUAL_WIDTH;
    const sy = (s.y + s.driftY * sec + RITUAL_HEIGHT) % RITUAL_HEIGHT;
    const twinkle =
      0.28 + 0.72 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(229, 184, 91, ${(0.22 * twinkle).toFixed(3)})`
        : `rgba(203, 213, 225, ${(0.17 * twinkle).toFixed(3)})`;
    ctx.fill();
  }
}

export function drawGlowingCandle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  sec: number,
  alpha = 1,
  flameColor = RITUAL_COLORS.goldBright
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const flicker = Math.sin(sec * 7.5) * 2.2 + Math.cos(sec * 12.1) * 1.1;

  // Ambient flame halo
  const halo = ctx.createRadialGradient(flicker * 0.4, -56, 4, 0, -52, 76);
  halo.addColorStop(0, 'rgba(252, 211, 77, 0.48)');
  halo.addColorStop(0.45, 'rgba(217, 83, 56, 0.16)');
  halo.addColorStop(1, 'rgba(217, 83, 56, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -52, 76, 0, Math.PI * 2);
  ctx.fill();

  // Candle wax cylinder with subtle bevel
  const bodyGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  bodyGrad.addColorStop(0, '#B9B2A2');
  bodyGrad.addColorStop(0.35, '#EDE4D3');
  bodyGrad.addColorStop(1, '#78716C');
  ctx.beginPath();
  ctx.roundRect(-14, -22, 28, 72, 4);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Melted wax lip
  ctx.beginPath();
  ctx.ellipse(0, -22, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F5EFE2';
  ctx.fill();

  // Wick
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(flicker * 0.25, -34);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Outer flame teardrop
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.quadraticCurveTo(-13, -48, flicker, -74);
  ctx.quadraticCurveTo(13, -48, 0, -33);
  ctx.fillStyle = flameColor;
  ctx.shadowColor = RITUAL_COLORS.goldBright;
  ctx.shadowBlur = 18;
  ctx.fill();

  // Inner bright core
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.quadraticCurveTo(-5, -46, flicker * 0.65, -58);
  ctx.quadraticCurveTo(5, -46, 0, -36);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();

  ctx.restore();
}

export interface PaperDocOptions {
  cx: number;
  cy: number;
  width: number;
  height: number;
  enterProgress: number;
  stampProgress: number;
  header: string;
  titleLatinOrEn: string;
  authorLine: string;
  quoteLines: string[];
  sealText: string;
  footnote: string;
  tiltRad?: number;
  alpha?: number;
}

export function drawArchivalPaperCard(
  ctx: CanvasRenderingContext2D,
  opts: PaperDocOptions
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
    tiltRad = -0.022,
    alpha = 1,
  } = opts;

  if (enterProgress <= 0.01 || alpha <= 0.01) return;

  const p = easeOutCubic(enterProgress);
  const slideY = (1 - p) * 34;
  const stampHit =
    stampProgress > 0.72 && stampProgress < 0.96
      ? Math.sin((stampProgress - 0.72) * 85) *
        3.2 *
        (1 - (stampProgress - 0.72) / 0.24)
      : 0;

  ctx.save();
  ctx.globalAlpha = alpha * p;
  ctx.translate(cx + stampHit, cy + slideY - stampHit * 0.5);
  ctx.rotate(tiltRad * p);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 6);
  ctx.fillStyle = RITUAL_COLORS.paper;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(130, 108, 78, 0.45)';
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-width / 2 + 14, -height / 2 + 14, width - 28, height - 28, 3);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(130, 108, 78, 0.25)';
  ctx.stroke();

  // Horizontal ink ruled lines
  for (let y = -height / 2 + 206; y < height / 2 - 64; y += 38) {
    ctx.beginPath();
    ctx.moveTo(-width / 2 + 34, y);
    ctx.lineTo(width / 2 - 34, y);
    ctx.strokeStyle = 'rgba(30, 36, 51, 0.06)';
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#7C5E3C';
  ctx.fillText(header, -width / 2 + 34, -height / 2 + 28);

  ctx.beginPath();
  ctx.moveTo(-width / 2 + 34, -height / 2 + 58);
  ctx.lineTo(width / 2 - 34, -height / 2 + 58);
  ctx.strokeStyle = 'rgba(124, 94, 60, 0.35)';
  ctx.stroke();

  // Wrap title
  ctx.font = 'italic 700 30px Georgia, "Times New Roman", serif';
  ctx.fillStyle = RITUAL_COLORS.paperInk;
  const words = titleLatinOrEn.split(' ');
  let line = '';
  let ty = -height / 2 + 76;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > width - 74) {
      ctx.fillText(line, -width / 2 + 34, ty);
      ty += 37;
      line = w;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, -width / 2 + 34, ty);

  ctx.font = '600 21px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#5B4631';
  ctx.fillText(authorLine, -width / 2 + 34, ty + 42);

  ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#1E2433';
  let qy = ty + 90;
  for (const q of quoteLines) {
    ctx.fillText(q, -width / 2 + 34, qy);
    qy += 38;
  }

  ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#4B5563';
  ctx.fillText(footnote, -width / 2 + 34, height / 2 - 40);

  // Red Stamp Seal
  if (stampProgress > 0.01) {
    const sp = easeOutCubic(stampProgress);
    const scale = lerp(1.75, 1.0, sp);
    ctx.save();
    ctx.translate(width / 2 - 118, height / 2 - 76);
    ctx.rotate(-0.08);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha * p * Math.min(1, stampProgress * 2.2);

    ctx.beginPath();
    ctx.roundRect(-78, -26, 156, 52, 5);
    ctx.fillStyle = 'rgba(181, 58, 47, 0.12)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = RITUAL_COLORS.sealRed;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 24px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillStyle = RITUAL_COLORS.sealRed;
    ctx.fillText(sealText, 0, 1);
    ctx.restore();
  }

  ctx.restore();
}

export function drawPanelFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor = 'rgba(229, 184, 91, 0.28)',
  bgColor = 'rgba(10, 15, 34, 0.82)'
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.restore();
}
