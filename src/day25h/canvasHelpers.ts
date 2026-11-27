import { drawDay25Globe } from './geoEarth25';
import {
  clamp01,
  drawAnamorphicFlare,
  drawCinematicSparks,
  drawVerticalSpotlight,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  mulberry32,
  noise2D,
  SPRING_POP,
  springCurve,
} from './motionEngine';
import {
  D25BackdropMood,
  D25_COLORS,
  D25_HEIGHT,
  D25_WIDTH,
  DEEP_TIME_MILESTONES,
} from './palette';

export interface D25ImageMap {
  apollo17Earth?: HTMLImageElement;
  moonFull?: HTMLImageElement;
  issEarthLimb?: HTMLImageElement;
  goesSatellite?: HTMLImageElement;
  nistAtomicClock?: HTMLImageElement;
}

const STAR_MOTES = (() => {
  const rng = mulberry32(20261125);
  return Array.from({ length: 145 }, (_, i) => ({
    x: rng() * (D25_WIDTH + 520) - 260,
    y: rng() * (D25_HEIGHT + 520) - 260,
    vx: 6 + rng() * 14,
    vy: (rng() - 0.5) * 9,
    r: 1.0 + rng() * 2.2,
    phase: rng() * Math.PI * 2,
    tint: i % 3 === 0 ? 'amber' : i % 3 === 1 ? 'teal' : 'cyan',
  }));
})();

export function drawDay25Backdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: D25BackdropMood = 'chrono_brake',
  bgPhoto?: HTMLImageElement,
  bgPhotoAlpha = 0.045
): void {
  const ox = -280;
  const oy = -280;
  const ow = D25_WIDTH + 560;
  const oh = D25_HEIGHT + 560;

  const bg = ctx.createRadialGradient(
    D25_WIDTH * 0.5,
    D25_HEIGHT * 0.44,
    40,
    D25_WIDTH * 0.5,
    D25_HEIGHT * 0.5,
    D25_HEIGHT * 0.74
  );

  if (mood === 'ocean_shift') {
    bg.addColorStop(0, '#092B4A');
    bg.addColorStop(0.55, '#041226');
    bg.addColorStop(1, D25_COLORS.bgDeep);
  } else if (mood === 'orbit_crash') {
    bg.addColorStop(0, '#141738');
    bg.addColorStop(0.55, '#070C1F');
    bg.addColorStop(1, D25_COLORS.bgDeep);
  } else if (mood === 'circadian_red') {
    bg.addColorStop(0, '#271022');
    bg.addColorStop(0.55, '#090C1C');
    bg.addColorStop(1, D25_COLORS.bgDeep);
  } else if (mood === 'lunar_future') {
    bg.addColorStop(0, '#082732');
    bg.addColorStop(0.56, '#051020');
    bg.addColorStop(1, D25_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, '#0A213F');
    bg.addColorStop(0.58, D25_COLORS.bgSlate);
    bg.addColorStop(1, D25_COLORS.bgDeep);
  }

  ctx.fillStyle = bg;
  ctx.fillRect(ox, oy, ow, oh);

  if (
    bgPhotoAlpha > 0.004 &&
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
      D25_WIDTH * 0.5 - dw * 0.5,
      D25_HEIGHT * 0.5 - dh * 0.5,
      dw,
      dh
    );
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle =
    mood === 'circadian_red'
      ? 'rgba(251, 113, 133, 0.08)'
      : mood === 'orbit_crash'
        ? 'rgba(245, 158, 11, 0.075)'
        : 'rgba(56, 189, 248, 0.075)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(D25_WIDTH * 0.5, 810, 325, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([10, 14]);
  ctx.save();
  ctx.translate(D25_WIDTH * 0.5, 810);
  ctx.rotate(sec * 0.032);
  ctx.beginPath();
  ctx.arc(0, 0, 495, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);
  ctx.restore();

  for (const p of STAR_MOTES) {
    const px = ((p.x + sec * p.vx + 260 + ow * 4) % ow) - 260;
    const py =
      ((p.y + Math.sin(sec * 0.8 + p.phase) * 14 + 260 + oh * 4) % oh) - 260;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.35 + p.phase));
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle =
      p.tint === 'amber'
        ? `rgba(251, 191, 36, ${(0.30 * tw).toFixed(2)})`
        : p.tint === 'teal'
          ? `rgba(45, 212, 191, ${(0.32 * tw).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.30 * tw).toFixed(2)})`;
    ctx.fill();
  }
}

export function drawVerticalPhotoFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    img?: HTMLImageElement;
    cx: number;
    cy: number;
    maxW: number;
    maxH: number;
    caption: string;
    borderColor?: string;
    alpha?: number;
  }
): { x: number; y: number; w: number; h: number } | null {
  const {
    img,
    cx,
    cy,
    maxW,
    maxH,
    caption,
    borderColor = 'rgba(56, 189, 248, 0.55)',
    alpha = 1,
  } = opts;
  if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.01) return null;

  const capH = 44;
  const pad = 10;
  const ratio = img.naturalWidth / img.naturalHeight;
  let iw = maxW - pad * 2;
  let ih = iw / ratio;
  if (ih > maxH - capH - pad * 2) {
    ih = maxH - capH - pad * 2;
    iw = ih * ratio;
  }
  const fw = iw + pad * 2;
  const fh = ih + pad * 2 + capH;
  const fx = cx - fw * 0.5;
  const fy = cy - fh * 0.5;

  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(4, 11, 24, 0.92)';
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 18);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx + pad, fy + pad, iw, ih, 10);
  ctx.clip();
  ctx.drawImage(img, fx + pad, fy + pad, iw, ih);
  ctx.restore();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 18);
  ctx.stroke();

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, cx, fy + pad + ih + capH * 0.5 + 4);
  ctx.restore();

  return { x: fx, y: fy, w: fw, h: fh };
}

export function drawCoverSlantedBadge(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    line1: string;
    line2: string;
    bgColor?: string;
    borderColor?: string;
  }
): void {
  const {
    cx,
    cy,
    line1,
    line2,
    bgColor = 'rgba(225, 29, 72, 0.96)',
    borderColor = '#FEF08A',
  } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.11);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-124, -52, 248, 104, 16);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 32px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(line1, 0, -18);
  ctx.font = '900 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FEF08A';
  ctx.fillText(line2, 0, 22);
  ctx.restore();
}

export function drawMobilePin(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    label: string;
    color: string;
    elapsedSec: number;
    dx?: number;
    dy?: number;
    fontSize?: number;
  }
): void {
  const {
    x,
    y,
    label,
    color,
    elapsedSec,
    dx = 16,
    dy = -34,
    fontSize = 28,
  } = opts;
  const pop = clamp01(springCurve(elapsedSec, SPRING_POP.k, SPRING_POP.d));
  if (pop <= 0.02) return;

  ctx.save();
  ctx.globalAlpha *= pop;
  ctx.font = `800 ${fontSize}px "Noto Sans SC", sans-serif`;
  const tw = ctx.measureText(label).width;
  const pw = tw + 28;
  const ph = fontSize + 18;

  let bx = x + dx - pw * 0.5;
  bx = Math.max(52, Math.min(954 - pw, bx));
  const by = y + dy - ph * 0.5;
  const anchorX = Math.max(bx + 12, Math.min(bx + pw - 12, x));
  const anchorY = by > y ? by : by + ph;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(anchorX, anchorY);
  ctx.stroke();

  ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, pw, ph, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + pw * 0.5, by + ph * 0.5 + 1);
  ctx.restore();
}

/**
 * v6.5 Signature Centerpiece: Concentric 3D Vector Earth locked inside a Splitting 24h->25h Astrolabe Ring!
 */
export function drawConcentricEarthClock(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    ringRadius: number;
    earthRadius: number;
    splitProgress: number; // 0 = 24h -> 1 = fractured 25th hour wedge + sparks + flare
    sec: number;
    sparkElapsedSec?: number;
    hideText?: boolean;
  }
): void {
  const {
    cx,
    cy,
    ringRadius,
    earthRadius,
    splitProgress,
    sec,
    sparkElapsedSec = -1,
    hideText = false,
  } = opts;

  const p = easeInOutCubic(clamp01(splitProgress));
  const baseAlpha = ctx.globalAlpha;

  drawVerticalSpotlight(
    ctx,
    cx,
    cy,
    ringRadius * 1.38,
    0.42,
    p > 0.35 ? '245, 158, 11' : '56, 189, 248'
  );

  // Inner spinning 3D Vector Earth
  drawDay25Globe(ctx, {
    cx,
    cy,
    radius: earthRadius,
    centerLon: 108 + sec * lerp(22, 14, p),
    centerLat: 16,
    sec,
    rimColor: p > 0.35 ? D25_COLORS.solarAmber : D25_COLORS.chronoCyan,
    centrifugalPull: 0.45 * (1 - 0.6 * p),
  });

  ctx.save();

  // Outer rotating glowing astrolabe bezel
  ctx.strokeStyle = p > 0.35 ? D25_COLORS.solarAmber : D25_COLORS.chronoCyan;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius - 36, 0, Math.PI * 2);
  ctx.stroke();

  // Fractured 25th Hour Luminous Wedge at 12-o-clock!
  const wedgeAngle = lerp(0.01, (Math.PI * 2) / 25, p);
  const wedgeStart = -Math.PI * 0.5 - wedgeAngle * 0.5;
  const wedgeEnd = wedgeStart + wedgeAngle;

  if (p > 0.02) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * (0.45 + 0.38 * p);
    ctx.fillStyle = D25_COLORS.solarAmber;
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius - 4, wedgeStart, wedgeEnd);
    ctx.arc(cx, cy, ringRadius - 44, wedgeEnd, wedgeStart, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius - 2, wedgeStart, wedgeEnd);
    ctx.stroke();
    ctx.restore();
  }

  // 24 outer hour ticks dynamically expanding to make room for +1h!
  const totalSlots = lerp(24, 25, p);
  for (let i = 0; i < 24; i++) {
    const frac = i / totalSlots;
    const ang = -Math.PI * 0.5 + wedgeAngle * 0.5 + frac * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const r0 = ringRadius - (isMajor ? 34 : 22);
    const r1 = ringRadius - 4;
    ctx.strokeStyle = isMajor ? '#FFFFFF' : 'rgba(203, 213, 225, 0.72)';
    ctx.lineWidth = isMajor ? 4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Sweeping mechanical outer pointer
  const handSpeed = lerp(1.5, 1.44, p);
  const handAng = -Math.PI * 0.5 + ((sec * handSpeed) % (Math.PI * 2));
  const hx0 = cx + Math.cos(handAng) * (earthRadius + 14);
  const hy0 = cy + Math.sin(handAng) * (earthRadius + 14);
  const hx1 = cx + Math.cos(handAng) * (ringRadius - 12);
  const hy1 = cy + Math.sin(handAng) * (ringRadius - 12);
  ctx.strokeStyle = p > 0.35 ? D25_COLORS.alertCoral : '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx0, hy0);
  ctx.lineTo(hx1, hy1);
  ctx.stroke();

  if (!hideText) {
    // Crisp digital pill tucked cleanly at bottom of concentric ring
    const dY = cy + ringRadius + 54;
    ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
    ctx.strokeStyle = p > 0.35 ? D25_COLORS.solarAmber : D25_COLORS.chronoCyan;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(cx - 175, dY - 36, 350, 72, 16);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 44px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p > 0.35 ? D25_COLORS.solarAmber : D25_COLORS.textMain;
    ctx.fillText(p > 0.35 ? '25 : 00 : 00' : '24 : 00 : 00', cx, dY + 1);

    if (p > 0.28) {
      ctx.font = '900 30px "Noto Sans SC", sans-serif';
      ctx.fillStyle = D25_COLORS.solarAmber;
      ctx.fillText('+1 小时硬插裂缝', cx, cy - ringRadius - 28);
    }
  }

  // Anamorphic Flare & Sparks on the top crack!
  if (p > 0.15) {
    const crackY = cy - ringRadius + 16;
    drawAnamorphicFlare(
      ctx,
      cx,
      crackY,
      Math.sin(p * Math.PI) * 0.95 + 0.18,
      '#FFFFFF',
      D25_COLORS.solarAmber,
      620
    );
    if (sparkElapsedSec > 0) {
      drawCinematicSparks(
        ctx,
        cx,
        crackY,
        sparkElapsedSec,
        2425,
        28,
        D25_COLORS.solarAmber,
        Math.PI * 1.4
      );
    }
  }

  ctx.restore();
}

/**
 * v6.5 Full-Width Seamless Fluid Ocean Migration Cutaway (Act 2B — zero boxy borders!)
 */
export function drawFluidOceanHorizonCutaway(
  ctx: CanvasRenderingContext2D,
  opts: {
    y: number;
    h: number;
    progress: number;
    sec: number;
  }
): void {
  const { y, h, progress, sec } = opts;
  const p = easeOutCubic(clamp01(progress));
  const plotL = 56;
  const plotR = 964;
  const midY = y + h * 0.56;
  const floorY = y + h - 48;
  const hingeX = lerp(plotL, plotR, 0.42);
  const baseAlpha = ctx.globalAlpha;

  ctx.save();

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = D25_COLORS.textSub;
  ctx.fillText('海水迁移示意图（约 35° 为涨退分界线）', 510, y + 24);

  // Subtle continental rock seabed
  ctx.fillStyle = '#132033';
  ctx.beginPath();
  ctx.moveTo(0, floorY + 24);
  ctx.lineTo(0, midY + 12);
  ctx.lineTo(plotL + 180, midY + 10);
  ctx.quadraticCurveTo(hingeX, midY + 42, plotR, midY + 18);
  ctx.lineTo(D25_WIDTH, midY + 18);
  ctx.lineTo(D25_WIDTH, floorY + 24);
  ctx.closePath();
  ctx.fill();

  // Left stranded cargo ship silhouette resting on exposed equatorial seafloor
  const shipX = plotL + 115;
  const shipY = midY + 8;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(lerp(0, -0.14, p));
  ctx.fillStyle = D25_COLORS.solarAmber;
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(48, 0);
  ctx.lineTo(36, -18);
  ctx.lineTo(-42, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-20, -34, 24, 16);
  ctx.restore();

  // Right polar city skyline silhouette getting submerged
  for (let k = 0; k < 4; k++) {
    const bx = plotR - 190 + k * 42;
    const bh = 36 + (k % 2) * 28;
    ctx.fillStyle = '#475569';
    ctx.fillRect(bx, midY + 16 - bh, 30, bh);
  }

  // Reference 24h dashed sea surface
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(plotL, midY - 18);
  ctx.lineTo(plotR, midY - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // New sloped 25h ocean body (equator -288m, poles +575m)
  const eqY = midY - 18 + lerp(0, 60, p);
  const poleY = midY - 18 - lerp(0, 78, p);
  const steps = 40;
  ctx.beginPath();
  ctx.moveTo(0, floorY + 24);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = lerp(0, D25_WIDTH, t);
    const tPlot = clamp01((px - plotL) / (plotR - plotL));
    const cos2 = Math.cos(tPlot * Math.PI * 0.5) ** 2;
    const normShift = (2 / 3 - cos2) / (2 / 3);
    const targetOffset =
      normShift < 0 ? normShift * -2 * (eqY - (midY - 18)) : normShift * (poleY - (midY - 18));
    const wave = noise2D('sea25', i * 0.24, sec * 2.5) * 4;
    ctx.lineTo(px, midY - 18 + targetOffset + wave);
  }
  ctx.lineTo(D25_WIDTH, floorY + 24);
  ctx.closePath();

  const seaGrad = ctx.createLinearGradient(plotL, poleY, plotR, eqY + 36);
  seaGrad.addColorStop(0, 'rgba(245, 158, 11, 0.34)');
  seaGrad.addColorStop(0.42, 'rgba(14, 165, 233, 0.55)');
  seaGrad.addColorStop(1, 'rgba(2, 132, 199, 0.78)');
  ctx.fillStyle = seaGrad;
  ctx.fill();

  // Underwater Tyndall sunbeams + rising bubbles on the high-latitude flood side
  ctx.save();
  ctx.clip();
  for (let r = 0; r < 4; r++) {
    const rx = lerp(hingeX + 40, plotR - 40, r / 3) + Math.sin(sec * 0.7 + r) * 18;
    const ray = ctx.createLinearGradient(rx, poleY, rx + 50, floorY);
    ray.addColorStop(0, 'rgba(186, 230, 253, 0.20)');
    ray.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(rx - 18, poleY - 10);
    ctx.lineTo(rx + 22, poleY - 10);
    ctx.lineTo(rx + 95, floorY);
    ctx.lineTo(rx + 18, floorY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Luminous wave meniscus stroke
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = lerp(0, D25_WIDTH, t);
    const tPlot = clamp01((px - plotL) / (plotR - plotL));
    const cos2 = Math.cos(tPlot * Math.PI * 0.5) ** 2;
    const normShift = (2 / 3 - cos2) / (2 / 3);
    const targetOffset =
      normShift < 0 ? normShift * -2 * (eqY - (midY - 18)) : normShift * (poleY - (midY - 18));
    const wave = noise2D('sea25', i * 0.24, sec * 2.5) * 4;
    const py = midY - 18 + targetOffset + wave;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Center hinge vertical hairline (starts below top labels so it never crosses text!)
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hingeX, y + 106);
  ctx.lineTo(hingeX, floorY - 6);
  ctx.stroke();

  // Clean floating labels strictly above waves
  ctx.font = '900 30px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = D25_COLORS.solarAmber;
  ctx.fillText('赤道退海近 300 米 · 巨轮搁浅', plotL, y + 82);

  ctx.textAlign = 'right';
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText('两极暴涨 500+ 米 · 高纬被淹', plotR, y + 82);

  ctx.textAlign = 'center';
  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textMain;
  ctx.fillText('南北纬 ~35° 零涨跌点', hingeX, floorY + 12);

  ctx.restore();
  void baseAlpha;
}

/**
 * v6.5 Mechanical Split-Flap Seconds Counter & Evaporating Physical Calendar Pages (Act 3B)
 */
export function drawFlipClockAndCalendar(
  ctx: CanvasRenderingContext2D,
  opts: {
    sec: number;
    jumpProgress: number; // 0..1 -> 86,400 to 90,000 s
    shrinkProgress: number; // 0..1 -> 365.2 to 350.6 days + 15 calendar sheets flying off!
    nistImg?: HTMLImageElement;
  }
): void {
  const { sec, jumpProgress, shrinkProgress, nistImg } = opts;
  const jp = easeInOutCubic(clamp01(jumpProgress));
  const sp = easeInOutCubic(clamp01(shrinkProgress));
  const secsVal = Math.round(lerp(86400, 90000, jp));
  const daysVal = lerp(365.2, 350.6, sp);
  const baseAlpha = ctx.globalAlpha;

  ctx.save();

  // Top Row: NIST Clock Photo on left + Sleek Borderless Digital Flip-Flap Panel on right
  drawVerticalPhotoFrame(ctx, {
    img: nistImg,
    cx: 214,
    cy: 515,
    maxW: 295,
    maxH: 410,
    caption: '现实原子钟基准',
    borderColor: 'rgba(245, 158, 11, 0.55)',
  });

  drawVerticalSpotlight(ctx, 680, 510, 320, 0.34, jp > 0.25 ? '244, 63, 94' : '56, 189, 248');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 30px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textSub;
  ctx.fillText('手机和银行电脑每天写死的秒数', 682, 365);

  // Split-flap backing tiles (no big card border!)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.strokeStyle = jp > 0.25 ? D25_COLORS.dangerRed : D25_COLORS.chronoCyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(410, 415, 535, 138, 18);
  ctx.fill();
  ctx.stroke();

  // Center horizontal split-flap hinge line
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(414, 484);
  ctx.lineTo(940, 484);
  ctx.stroke();

  ctx.font = '900 84px "JetBrains Mono", monospace';
  ctx.fillStyle = jp > 0.25 ? D25_COLORS.dangerRed : D25_COLORS.chronoCyan;
  ctx.fillText(`${secsVal.toLocaleString('en-US')} s`, 678, 486);

  if (jp > 0.25) {
    drawAnamorphicFlare(
      ctx,
      678,
      484,
      Math.sin(clamp01((jp - 0.25) / 0.75) * Math.PI) * 0.78,
      '#FFFFFF',
      D25_COLORS.dangerRed,
      540
    );
  }

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = jp > 0.25 ? D25_COLORS.alertCoral : D25_COLORS.textMain;
  ctx.fillText(
    jp > 0.25 ? '一夜多出 3,600 秒 · 全球软件集体报错!' : '每天固定 86,400 秒',
    682,
    598
  );

  // Bottom Half: Borderless Calendar Evaporation Stage (y = 770 .. 1380)
  drawVerticalSpotlight(ctx, 512, 1050, 440, 0.32, '245, 158, 11');

  ctx.font = '800 32px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textMain;
  ctx.fillText('地球绕太阳一圈时间并没变', 512, 810);

  ctx.font = '900 88px "JetBrains Mono", monospace';
  ctx.fillStyle = sp > 0.2 ? D25_COLORS.solarAmber : D25_COLORS.bioTeal;
  ctx.fillText(`${daysVal.toFixed(1)} 天 / 年`, 512, 905);

  // 15 torn calendar sheets ripping away & drifting downwards as particles!
  const sheets = 15;
  const sW = 46;
  const sH = 62;
  const gap = 8;
  const startX = 512 - ((sheets * (sW + gap) - gap) * 0.5);
  for (let i = 0; i < sheets; i++) {
    const th = i / sheets;
    const ripped = sp > th;
    const localP = ripped ? clamp01((sp - th) * 3.4) : 0;
    const sx = startX + i * (sW + gap) + localP * (i % 2 === 0 ? -18 : 22);
    const sy = 985 + localP * 115;
    const rot = localP * (i % 2 === 0 ? -0.45 : 0.45);
    const sa = 1 - localP;
    if (sa <= 0.02) continue;

    ctx.save();
    ctx.globalAlpha = baseAlpha * sa;
    ctx.translate(sx + sW * 0.5, sy + sH * 0.5);
    ctx.rotate(rot);
    ctx.fillStyle = ripped ? D25_COLORS.dangerRed : 'rgba(14, 165, 233, 0.30)';
    ctx.strokeStyle = ripped ? D25_COLORS.alertCoral : D25_COLORS.chronoCyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-sW * 0.5, -sH * 0.5, sW, sH, 8);
    ctx.fill();
    ctx.stroke();
    // Little top red calendar binding bar
    ctx.fillStyle = ripped ? '#FFFFFF' : D25_COLORS.solarAmber;
    ctx.fillRect(-sW * 0.5 + 4, -sH * 0.5 + 4, sW - 8, 9);
    ctx.restore();
  }

  ctx.font = '900 32px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText('每年蒸发 14.6 天（整整少了半个月!）', 512, 1185);
  ctx.font = '800 30px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textMain;
  ctx.fillText('如果不改日历，过十二年七月天就下大雪!', 512, 1255);
  ctx.font = '700 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textSub;
  ctx.fillText(`第 ${Math.round(lerp(1, 12, sp))} 年季节漂移模拟 · +${Math.round(sp * 175)} 天错位`, 512, 1320);

  ctx.restore();
  void sec;
}

/**
 * v6.5 Borderless Human Brain Biological Clock + Sun/Moon Sleep Drift + Drooping Crops (Act 4)
 */
export function drawHumanBrainCircadian(
  ctx: CanvasRenderingContext2D,
  opts: {
    sec: number;
    debunkProgress: number; // 0..1 smashing the "25h myth" -> showing "24小时11分"
    dayIndex: number; // 1..12 days drifting +49 min/day
    cropLossProgress: number; // 0..1 crops wilting under mismatched 25h cycle
  }
): void {
  const { sec, debunkProgress, dayIndex, cropLossProgress } = opts;
  const dp = clamp01(debunkProgress);
  const cp = easeOutCubic(clamp01(cropLossProgress));
  const driftMin = dayIndex * 49;
  const phaseFrac = (driftMin / (25 * 60)) % 1;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();

  // TOP STAGE (y = 290 .. 630): Luminous Human Brain Profile + Inner Clockwork!
  drawVerticalSpotlight(ctx, 512, 460, 360, 0.38, dp > 0.35 ? '45, 212, 191' : '251, 113, 133');

  // Left: Shattered 25h Rumor Ghost
  ctx.save();
  ctx.globalAlpha = baseAlpha * lerp(0.95, 0.42, dp);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textSub;
  ctx.fillText('早年地洞错觉传言', 250, 355);
  ctx.font = '900 72px "JetBrains Mono", monospace';
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText('25.0 h', 250, 445);
  ctx.restore();

  if (dp > 0.05) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * dp;
    ctx.strokeStyle = D25_COLORS.dangerRed;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(140, 380);
    ctx.lineTo(360, 510);
    ctx.moveTo(360, 380);
    ctx.lineTo(140, 510);
    ctx.stroke();

    ctx.translate(250, 445);
    ctx.rotate(-0.14);
    ctx.fillStyle = 'rgba(225, 29, 72, 0.96)';
    ctx.beginPath();
    ctx.roundRect(-122, -34, 244, 68, 12);
    ctx.fill();
    ctx.font = '900 30px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('1999 哈佛推翻!', 0, 2);
    ctx.restore();

    drawCinematicSparks(ctx, 250, 445, (dp - 0.05) * 1.1, 1999, 20, D25_COLORS.dangerRed);
  }

  // Right: Glowing Human Brain Silhouette + 24h 11m Inner Clock!
  const bCx = 720;
  const bCy = 445;
  ctx.save();
  ctx.strokeStyle = D25_COLORS.bioTeal;
  ctx.fillStyle = 'rgba(13, 148, 136, 0.20)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(bCx - 28, bCy - 18, 86, Math.PI * 0.72, Math.PI * 1.95);
  ctx.arc(bCx + 36, bCy - 12, 82, -Math.PI * 0.68, Math.PI * 0.45);
  ctx.quadraticCurveTo(bCx + 34, bCy + 90, bCx - 10, bCy + 76);
  ctx.quadraticCurveTo(bCx - 66, bCy + 76, bCx - 85, bCy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner luminous clock face inside the brain
  ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(bCx, bCy - 8, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bAng = -Math.PI * 0.5 + sec * 1.9;
  ctx.strokeStyle = D25_COLORS.bioTeal;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(bCx, bCy - 8);
  ctx.lineTo(bCx + Math.cos(bAng) * 30, bCy - 8 + Math.sin(bAng) * 30);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.bioTeal;
  ctx.fillText('无灯光干扰 · 大脑真实生物钟', bCx, 330);
  ctx.font = '900 48px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('24 小时 11 分', bCx, 565);

  if (dp > 0.3) {
    drawAnamorphicFlare(ctx, bCx, bCy - 8, 0.55 * dp, '#FFFFFF', D25_COLORS.bioTeal, 420);
  }

  // MIDDLE STAGE (y = 650 .. 1060): Open Circadian Wave + Sun/Night Ribbon (zero outer box!)
  const wL = 80;
  const wR = 944;
  const wW = wR - wL;
  const sunBarY = 740;
  const waveBaseY = 985;
  const waveAmp = 95;

  ctx.font = '900 32px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.textMain;
  ctx.fillText(
    `第 ${Math.max(1, Math.round(dayIndex))} 天 · 生物钟已比太阳快 ${Math.round(driftMin)} 分钟`,
    512,
    685
  );

  // Seamless Day/Night band
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(wL, sunBarY, wW, 56, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
  ctx.fillRect(wL + wW * 0.25, sunBarY + 2, wW * 0.5, 52);
  ctx.strokeStyle = D25_COLORS.solarAmber;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(wL, sunBarY, wW, 56, 12);
  ctx.stroke();

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.solarAmber;
  ctx.fillText('外面太阳的白天 (25 小时制)', 512, sunBarY + 29);

  // Axis baseline
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(wL, waveBaseY);
  ctx.lineTo(wR, waveBaseY);
  ctx.stroke();

  // Red conflict zone when melatonin sleep wave enters daytime!
  const pts = 72;
  ctx.save();
  ctx.beginPath();
  ctx.rect(wL + wW * 0.25, waveBaseY - waveAmp - 12, wW * 0.5, waveAmp + 18);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(wL, waveBaseY);
  for (let i = 0; i <= pts; i++) {
    const t = i / pts;
    const px = lerp(wL, wR, t);
    const val = Math.cos((t + phaseFrac - 0.5) * Math.PI * 2);
    ctx.lineTo(px, waveBaseY - Math.max(0, -val) * waveAmp);
  }
  ctx.lineTo(wR, waveBaseY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.48)';
  ctx.fill();
  ctx.restore();

  // Luminous Melatonin Curve
  ctx.strokeStyle = D25_COLORS.bioTeal;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const t = i / pts;
    const px = lerp(wL, wR, t);
    const val = Math.cos((t + phaseFrac - 0.5) * Math.PI * 2);
    const py = waveBaseY - Math.max(0, -val) * waveAmp;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = D25_COLORS.bioTeal;
  ctx.fillText('褪黑素犯困高峰 (24h11m)', wL, waveBaseY + 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText(dayIndex > 5 ? '天天白天犯困·夜里失眠!' : '每日往西跨1个时区', wR, waveBaseY + 38);

  // BOTTOM STAGE (y = 1090 .. 1390): Wilting Vector Crops / Sunflowers (Dodd 2005 Science visual!)
  const cropBaseY = 1355;
  ctx.textAlign = 'left';
  ctx.font = '800 30px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.chronoCyan;
  ctx.fillText('连火星 24.65h 都跟不上，庄稼也跟着减产：', 80, 1120);

  // Left: Healthy upright green sprouts (24h match)
  for (let s = 0; s < 3; s++) {
    const sx = 175 + s * 68;
    ctx.strokeStyle = D25_COLORS.bioTeal;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, cropBaseY);
    ctx.quadraticCurveTo(sx - 6, cropBaseY - 75, sx, cropBaseY - 125);
    ctx.stroke();

    ctx.fillStyle = D25_COLORS.bioTeal;
    ctx.beginPath();
    ctx.ellipse(sx - 18, cropBaseY - 76, 18, 9, -0.5, 0, Math.PI * 2);
    ctx.ellipse(sx + 18, cropBaseY - 96, 18, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = D25_COLORS.solarAmber;
    ctx.beginPath();
    ctx.arc(sx, cropBaseY - 134, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = D25_COLORS.bioTeal;
  ctx.fillText('24h 满精神', 243, cropBaseY + 28);

  // Right: Wilting drooping sprouts under 25h mismatch!
  for (let s = 0; s < 3; s++) {
    const sx = 635 + s * 68;
    const droop = cp * 52;
    ctx.strokeStyle = cp > 0.35 ? D25_COLORS.solarAmber : D25_COLORS.bioTeal;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, cropBaseY);
    ctx.quadraticCurveTo(sx + 16, cropBaseY - 82, sx + 48 * cp, cropBaseY - 122 + droop);
    ctx.stroke();

    ctx.fillStyle = cp > 0.35 ? D25_COLORS.alertCoral : D25_COLORS.solarAmber;
    ctx.beginPath();
    ctx.arc(sx + 48 * cp, cropBaseY - 128 + droop, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText('25h 昼夜错乱·收成暴跌', 705, cropBaseY + 28);

  ctx.restore();
}

/**
 * v6.5 Full-Bleed Cosmic Earth-Moon Tidal Brake & Comet Deep-Time Curve (Act 5)
 */
export function drawFullBleedTidalCosmos(
  ctx: CanvasRenderingContext2D,
  opts: {
    sec: number;
    earthImg?: HTMLImageElement;
    moonImg?: HTMLImageElement;
    timelineProgress: number; // 0..1 glowing comet tracing 14亿年前 -> 2亿年后
  }
): void {
  const { sec, earthImg, moonImg, timelineProgress } = opts;
  const tp = clamp01(timelineProgress);
  const earthX = 330;
  const earthY = 505;
  const earthR = 122;
  const moonX = 765;
  const moonY = 475;
  const moonR = 54;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();

  drawVerticalSpotlight(ctx, 512, 495, 420, 0.36, '45, 212, 191');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 32px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.bioTeal;
  ctx.fillText('真实宇宙里，月亮正用潮汐引力踩刹车', 512, 315);

  // Subtle orbital tether lines from Moon to Earth's leading ocean bulge
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(earthX + earthR * 0.72, earthY - earthR * 0.42);
  ctx.lineTo(moonX - moonR, moonY);
  ctx.moveTo(earthX + earthR * 0.72, earthY + earthR * 0.42);
  ctx.lineTo(moonX - moonR, moonY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Tidally dragged ocean ellipse rotated ahead of Earth-Moon axis
  ctx.save();
  ctx.translate(earthX, earthY);
  ctx.rotate(-0.24);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.strokeStyle = D25_COLORS.chronoCyan;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, earthR + 32, earthR + 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Real NASA Apollo 17 Earth
  if (earthImg && earthImg.complete && earthImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.clip();
    const s = earthR * 2.18;
    ctx.drawImage(earthImg, earthX - s * 0.5, earthY - s * 0.5, s, s);
    ctx.restore();
  }
  ctx.strokeStyle = D25_COLORS.chronoCyan;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
  ctx.stroke();

  // Backward red brake arc around Earth
  ctx.strokeStyle = D25_COLORS.alertCoral;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthR + 48, -0.78, 0.48);
  ctx.stroke();

  // Receding Moon trail (+3.8 cm/yr)
  const pulse = (sec * 0.8) % 1;
  ctx.strokeStyle = D25_COLORS.solarAmber;
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(moonX + moonR + 12, moonY);
  ctx.lineTo(moonX + moonR + 90, moonY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = D25_COLORS.solarAmber;
  ctx.beginPath();
  ctx.arc(moonX + moonR + 14 + pulse * 72, moonY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  if (moonImg && moonImg.complete && moonImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.clip();
    const ms = moonR * 2.14;
    ctx.drawImage(moonImg, moonX - ms * 0.5, moonY - ms * 0.5, ms, ms);
    ctx.restore();
  }
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '800 28px "Noto Sans SC", sans-serif';
  ctx.fillStyle = D25_COLORS.alertCoral;
  ctx.fillText('每100年变慢约 2 毫秒', earthX, earthY + earthR + 68);
  ctx.fillStyle = D25_COLORS.solarAmber;
  ctx.fillText('每年远离 3.8 厘米', moonX + 10, moonY + moonR + 54);

  // LOWER FULL-BLEED STAGE: Glowing Cosmic Star-Track Comet Timeline (no 2x2 grid boxes!)
  const trackY0 = 1140;
  const trackY3 = 895;
  const nodes = [
    { x: 150, y: trackY0 },
    { x: 390, y: 1035 },
    { x: 645, y: 955 },
    { x: 875, y: trackY3 },
  ];

  // Unlit dashed cosmic curve
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
  ctx.stroke();

  // Active glowing comet beam drawn smoothly up to `tp`
  const curSeg = tp * 3;
  const i0 = Math.min(2, Math.floor(curSeg));
  const f = curSeg - i0;
  const headX = lerp(nodes[i0].x, nodes[i0 + 1].x, f);
  const headY = lerp(nodes[i0].y, nodes[i0 + 1].y, f);

  if (tp > 0.01) {
    const beamGrad = ctx.createLinearGradient(nodes[0].x, nodes[0].y, headX, headY);
    beamGrad.addColorStop(0, D25_COLORS.polarIce);
    beamGrad.addColorStop(0.55, D25_COLORS.bioTeal);
    beamGrad.addColorStop(1, D25_COLORS.solarAmber);
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let k = 1; k <= i0; k++) ctx.lineTo(nodes[k].x, nodes[k].y);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    drawAnamorphicFlare(ctx, headX, headY, 0.8, '#FFFFFF', D25_COLORS.solarAmber, 220);
  }

  // Vertical light pillars & bold readable values along the comet curve!
  DEEP_TIME_MILESTONES.forEach((m, idx) => {
    const pt = nodes[idx];
    const lit = clamp01((tp * 3 - idx + 0.55) / 0.55);
    const goUp = idx % 2 === 1;
    const labelY = goUp ? pt.y - 108 : pt.y + 115;

    ctx.save();
    ctx.globalAlpha = baseAlpha * (0.3 + 0.7 * lit);

    // Stem pillar
    ctx.strokeStyle = m.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x, goUp ? pt.y - 44 : pt.y + 44);
    ctx.stroke();

    // Glowing node sphere
    ctx.fillStyle = lit > 0.4 ? '#FFFFFF' : m.accent;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, lit > 0.4 ? 11 : 7, 0, Math.PI * 2);
    ctx.fill();

    // Big dayHours hero readout + simple eraTime + yearDays
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = m.accent;
    ctx.fillText(m.eraTime, pt.x, labelY - 34);

    ctx.font = '900 44px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(m.dayHours, pt.x, labelY + 8);

    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = D25_COLORS.textSub;
    ctx.fillText(m.eraLabel, pt.x, labelY + 46);

    ctx.restore();
  });

  ctx.restore();
}
