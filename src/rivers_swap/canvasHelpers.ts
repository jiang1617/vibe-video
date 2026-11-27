import {
  clamp01,
  dampedWave,
  easeOutCubic,
  lerp,
  mulberry32,
  noise2D,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from './motionEngine';
import {
  projectLonLatToDemPx,
  RsDemRegionMeta,
  RS_DEM_REGIONS,
} from './demRegions';
import { RSBackdropMood, RS_COLORS, RS_HEIGHT, RS_WIDTH } from './palette';

export interface RSImageMap {
  yellowRiverDelta?: HTMLImageElement;
  yangtzeShanghai?: HTMLImageElement;
  threeGorges?: HTMLImageElement;
  yellowSeaSediment?: HTMLImageElement;
  xiaolangdi?: HTMLImageElement;
  demChinaDualBase?: HTMLImageElement;
  demYangtzeFloodBase?: HTMLImageElement;
  demYangtzeFloodLowland?: HTMLImageElement;
  demYangtzeFloodSaline?: HTMLImageElement;
  demNorthPlainBase?: HTMLImageElement;
  demNorthPlainFull?: HTMLImageElement;
}

const HYDRO_MOTES = (() => {
  const rng = mulberry32(20260916);
  return Array.from({ length: 120 }, (_, i) => ({
    x: rng() * (RS_WIDTH + 480) - 240,
    y: rng() * (RS_HEIGHT + 480) - 240,
    vx: 8 + rng() * 16,
    vy: (rng() - 0.5) * 10,
    r: 1.0 + rng() * 2.2,
    phase: rng() * Math.PI * 2,
    tint: i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'teal' : 'cyan',
  }));
})();

export function drawVerticalBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: RSBackdropMood = 'dual_hydro',
  bgPhoto?: HTMLImageElement,
  bgPhotoAlpha = 0.05
): void {
  const ox = -260;
  const oy = -260;
  const ow = RS_WIDTH + 520;
  const oh = RS_HEIGHT + 520;

  const bg = ctx.createRadialGradient(
    RS_WIDTH * 0.5,
    RS_HEIGHT * 0.44,
    40,
    RS_WIDTH * 0.5,
    RS_HEIGHT * 0.5,
    RS_HEIGHT * 0.72
  );

  if (mood === 'monsoon_breach') {
    bg.addColorStop(0, '#0C1E38');
    bg.addColorStop(0.55, '#070E20');
    bg.addColorStop(1, RS_COLORS.bgDeep);
  } else if (mood === 'geomorph_amber') {
    bg.addColorStop(0, '#1B160C');
    bg.addColorStop(0.55, '#07111F');
    bg.addColorStop(1, RS_COLORS.bgDeep);
  } else if (mood === 'winter_freeze') {
    bg.addColorStop(0, '#08223A');
    bg.addColorStop(0.55, '#051022');
    bg.addColorStop(1, RS_COLORS.bgDeep);
  } else if (mood === 'engineering_teal') {
    bg.addColorStop(0, '#062630');
    bg.addColorStop(0.56, '#051020');
    bg.addColorStop(1, RS_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, '#071B33');
    bg.addColorStop(0.58, RS_COLORS.bgSlate);
    bg.addColorStop(1, RS_COLORS.bgDeep);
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
      RS_WIDTH * 0.5 - dw * 0.5,
      RS_HEIGHT * 0.5 - dh * 0.5,
      dw,
      dh
    );
    ctx.restore();
  }

  // Subtle concentric hydro sonar rings centered in the theater zone
  ctx.save();
  ctx.strokeStyle =
    mood === 'monsoon_breach'
      ? 'rgba(251, 113, 133, 0.06)'
      : mood === 'geomorph_amber'
        ? 'rgba(245, 158, 11, 0.065)'
        : 'rgba(56, 189, 248, 0.065)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(RS_WIDTH * 0.5, 830, 310, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(RS_WIDTH * 0.5, 830, 480, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Floating river motes (gold silt + cyan water particles)
  for (const p of HYDRO_MOTES) {
    const px = ((p.x + sec * p.vx + 240 + ow * 4) % ow) - 240;
    const py =
      ((p.y + Math.sin(sec * 0.85 + p.phase) * 14 + 240 + oh * 4) % oh) - 240;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * 1.4 + p.phase));
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fillStyle =
      p.tint === 'gold'
        ? `rgba(251, 191, 36, ${(0.28 * tw).toFixed(2)})`
        : p.tint === 'teal'
          ? `rgba(45, 212, 191, ${(0.30 * tw).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.28 * tw).toFixed(2)})`;
    ctx.fill();
  }
}

export interface RiverDemDrawBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function fitDemBox(
  region: RsDemRegionMeta,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number
): RiverDemDrawBox {
  const aspect = region.width / region.height;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return {
    x: cx - w * 0.5,
    y: cy - h * 0.5,
    w,
    h,
  };
}

export function drawDemCardFrame(
  ctx: CanvasRenderingContext2D,
  opts: {
    regionId: keyof typeof RS_DEM_REGIONS;
    baseImg?: HTMLImageElement;
    overlayImg?: HTMLImageElement;
    overlayAlpha?: number;
    secondaryImg?: HTMLImageElement;
    secondaryAlpha?: number;
    cx: number;
    cy: number;
    maxW: number;
    maxH: number;
    caption?: string;
    borderColor?: string;
  }
): RiverDemDrawBox | null {
  const {
    regionId,
    baseImg,
    overlayImg,
    overlayAlpha = 1,
    secondaryImg,
    secondaryAlpha = 1,
    cx,
    cy,
    maxW,
    maxH,
    caption,
    borderColor = 'rgba(56, 189, 248, 0.45)',
  } = opts;
  const region = RS_DEM_REGIONS[regionId];
  if (!region) return null;

  const box = fitDemBox(region, cx, cy, maxW, maxH);
  const pad = 12;
  const capH = caption ? 42 : 0;
  const fx = box.x - pad;
  const fy = box.y - pad;
  const fw = box.w + pad * 2;
  const fh = box.h + pad * 2 + capH;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(5, 13, 28, 0.94)';
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 18);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.clip();

  if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
    ctx.drawImage(baseImg, box.x, box.y, box.w, box.h);
  }
  if (
    overlayAlpha > 0.01 &&
    overlayImg &&
    overlayImg.complete &&
    overlayImg.naturalWidth > 0
  ) {
    ctx.save();
    ctx.globalAlpha *= clamp01(overlayAlpha);
    ctx.drawImage(overlayImg, box.x, box.y, box.w, box.h);
    ctx.restore();
  }
  if (
    secondaryAlpha > 0.01 &&
    secondaryImg &&
    secondaryImg.complete &&
    secondaryImg.naturalWidth > 0
  ) {
    ctx.save();
    ctx.globalAlpha *= clamp01(secondaryAlpha);
    ctx.drawImage(secondaryImg, box.x, box.y, box.w, box.h);
    ctx.restore();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 18);
  ctx.stroke();

  if (caption) {
    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = RS_COLORS.textSub;
    ctx.fillText(caption, cx, box.y + box.h + capH * 0.5 + 4);
  }
  ctx.restore();

  return box;
}

/**
 * Draw real geographic river polyline on top of a Terrarium DEM draw box,
 * supporting optional vertical translation (for the river-bed swap animation!) + animated flow pulses.
 */
export function drawGeoRiverPath(
  ctx: CanvasRenderingContext2D,
  regionId: keyof typeof RS_DEM_REGIONS,
  box: RiverDemDrawBox,
  lonLatPts: Array<[number, number]>,
  opts: {
    color: string;
    glowColor?: string;
    lineWidth?: number;
    revealFrac?: number;
    offsetX?: number;
    offsetY?: number;
    dashed?: boolean;
    flowSec?: number;
    alpha?: number;
    pulseEnd?: boolean;
  }
): { lastPt: { x: number; y: number } } {
  const region = RS_DEM_REGIONS[regionId];
  const {
    color,
    glowColor = color,
    lineWidth = 5.5,
    revealFrac = 1,
    offsetX = 0,
    offsetY = 0,
    dashed = false,
    flowSec,
    alpha = 1,
    pulseEnd = false,
  } = opts;

  const pxPts = lonLatPts.map(([lon, lat]) => {
    const p = projectLonLatToDemPx(region, lon, lat, box);
    return { x: p.x + offsetX, y: p.y + offsetY };
  });

  if (pxPts.length < 2 || alpha <= 0.01) {
    return { lastPt: pxPts[0] ?? { x: box.x, y: box.y } };
  }

  // Subsample smoothly along total segments by revealFrac
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 1; i < pxPts.length; i++) {
    const len = Math.hypot(pxPts[i].x - pxPts[i - 1].x, pxPts[i].y - pxPts[i - 1].y);
    segLens.push(len);
    totalLen += len;
  }
  const targetLen = totalLen * clamp01(revealFrac);
  const drawn: Array<{ x: number; y: number }> = [pxPts[0]];
  let accum = 0;
  for (let i = 0; i < segLens.length; i++) {
    const l = segLens[i];
    if (accum + l <= targetLen) {
      drawn.push(pxPts[i + 1]);
      accum += l;
    } else {
      const rem = Math.max(0, targetLen - accum) / Math.max(1e-4, l);
      drawn.push({
        x: lerp(pxPts[i].x, pxPts[i + 1].x, rem),
        y: lerp(pxPts[i].y, pxPts[i + 1].y, rem),
      });
      break;
    }
  }

  const baseAlpha = ctx.globalAlpha * clamp01(alpha);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const tracePath = () => {
    ctx.beginPath();
    ctx.moveTo(drawn[0].x, drawn[0].y);
    for (let i = 1; i < drawn.length; i++) {
      ctx.lineTo(drawn[i].x, drawn[i].y);
    }
  };

  if (dashed) {
    ctx.setLineDash([12, 8]);
  }
  // Soft outer glow halo (preserves inherited pose opacity!)
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = lineWidth + 7;
  ctx.globalAlpha = baseAlpha * 0.32;
  tracePath();
  ctx.stroke();

  // Core crisp river stroke
  ctx.globalAlpha = baseAlpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  tracePath();
  ctx.stroke();

  // Animated flowing water pulse highlights
  if (flowSec !== undefined && !dashed) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, lineWidth * 0.45);
    ctx.setLineDash([16, 26]);
    ctx.lineDashOffset = -flowSec * 64;
    ctx.globalAlpha = baseAlpha * 0.72;
    tracePath();
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const lastPt = drawn[drawn.length - 1];
  if (pulseEnd && revealFrac > 0.05) {
    ctx.globalAlpha = baseAlpha;
    const rad = 7 + (flowSec !== undefined ? Math.sin(flowSec * 6) * 2 : 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(lastPt.x, lastPt.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return { lastPt };
}

/**
 * Mobile-Safe Map Callout Pin (font strictly 28px+ bold, automatically clamped into [54, 945]!).
 */
export function drawMobileMapPin(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    label: string;
    color: string;
    elapsedSec: number;
    dx?: number;
    dy?: number;
    minX?: number;
    maxX?: number;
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
    minX = 52,
    maxX = 955,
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

  // Compute ideal center & strictly clamp horizontal span inside safe vertical corridor!
  let bx = x + dx - pw * 0.5;
  bx = Math.max(minX, Math.min(maxX - pw, bx));
  const by = y + dy - ph * 0.5;
  const anchorX = Math.max(bx + 12, Math.min(bx + pw - 12, x));
  const anchorY = by > y ? by : by + ph;

  // Dot beacon
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(anchorX, anchorY);
  ctx.stroke();

  ctx.fillStyle = 'rgba(4, 10, 22, 0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, pw, ph, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + pw * 0.5, by + ph * 0.5 + 1);
  ctx.restore();
}

export function drawVerticalArchiveFrame(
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
  ctx.fillStyle = 'rgba(5, 13, 28, 0.94)';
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
  ctx.fillStyle = RS_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, cx, fy + pad + ih + capH * 0.5 + 4);
  ctx.restore();

  return { x: fx, y: fy, w: fw, h: fh };
}

/**
 * Physical Riverbed Cross-Section Theater (Hero Mechanism for Act 2 & Act 3)
 * Renders true hydraulic geometry:
 *  - 'suspended_breach': +10m raised Yellow levee bed flooded by 16x Yangtze torrent -> levee breach cascade!
 *  - 'deep_silt': Wide deep Yangtze bedrock trench starved by 1/16 flow -> heavy yellow silt accumulation!
 *  - 'dual_evolution': 0 yr -> +1000 yr side-by-side restoration of both channels by climate mold!
 */
export function drawRiverbedCutaway(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    mode: 'suspended_breach' | 'deep_silt' | 'dual_evolution';
    progress: number; // 0..1 hydraulic progression
    sec: number;
    title: string;
  }
): void {
  const { x, y, w, h, mode, progress, sec, title } = opts;
  const p = clamp01(progress);

  ctx.save();
  ctx.fillStyle = 'rgba(5, 13, 28, 0.94)';
  ctx.strokeStyle =
    mode === 'suspended_breach'
      ? 'rgba(251, 113, 133, 0.58)'
      : 'rgba(245, 158, 11, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
  ctx.clip();

  // Header strip inside box
  ctx.font = '900 30px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle =
    mode === 'suspended_breach' ? RS_COLORS.alertCoral : RS_COLORS.yellowAmber;
  ctx.fillText(title, x + w * 0.5, y + 34);

  if (mode === 'suspended_breach') {
    const baseY = y + h - 52;
    const groundY = baseY - 110;
    const bedY = groundY - 96; // +10m elevated suspended bed!
    const crestY = bedY - 38;
    const cx = x + w * 0.5;
    const chanHalfW = 148;

    // Surrounding low plain terrain (green/teal flat alluvial soil)
    ctx.fillStyle = '#0F272E';
    ctx.fillRect(x, groundY, w, baseY - groundY + 52);

    // Subtle tiny city/farm roofs sitting DOWN on the low plain!
    for (const rx of [x + 68, x + 126, x + w - 160, x + w - 98]) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(rx, groundY - 26, 40, 26);
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(rx + 8, groundY - 19, 9, 8);
      ctx.fillRect(rx + 23, groundY - 19, 9, 8);
    }

    // Ground elevation dashed line (+0m)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(x + 24, groundY);
    ctx.lineTo(x + w - 24, groundY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Raised silt pedestal & artificial levees (yellow earth fill)
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 260, groundY);
    ctx.lineTo(cx - chanHalfW - 44, crestY);
    ctx.lineTo(cx - chanHalfW - 8, crestY);
    ctx.lineTo(cx - chanHalfW + 18, bedY);
    ctx.lineTo(cx + chanHalfW - 18, bedY);
    ctx.lineTo(cx + chanHalfW + 8, crestY);
    ctx.lineTo(cx + chanHalfW + 44, crestY);
    ctx.lineTo(cx + 260, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Surging 16x Yangtze flood inside elevated trough
    const surgeH = lerp(6, 56, easeOutCubic(Math.min(1, p * 1.35)));
    const waterTopY = bedY - surgeH;
    const wavePts = 28;
    ctx.beginPath();
    ctx.moveTo(cx - chanHalfW - 6, bedY + 2);
    for (let i = 0; i <= wavePts; i++) {
      const t = i / wavePts;
      const wx = lerp(cx - chanHalfW - 6, cx + chanHalfW + 6, t);
      const wy = waterTopY + noise2D('sus', i * 0.28, sec * 3.8) * 5;
      ctx.lineTo(wx, wy);
    }
    ctx.lineTo(cx + chanHalfW + 6, bedY + 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.85)';
    ctx.fill();

    // Breach waterfall cascades pouring down both flanks once p > 0.35
    const breachFrac = clamp01((p - 0.32) / 0.45);
    if (breachFrac > 0.02) {
      const pourGrad = ctx.createLinearGradient(0, crestY, 0, groundY);
      pourGrad.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
      pourGrad.addColorStop(1, 'rgba(2, 132, 199, 0.72)');
      ctx.fillStyle = pourGrad;

      // Left cascade over embankment -> plain flood pool
      ctx.beginPath();
      ctx.moveTo(cx - chanHalfW - 22, crestY - 4);
      ctx.quadraticCurveTo(
        cx - chanHalfW - 75,
        crestY + 38,
        cx - chanHalfW - 140 * breachFrac - 30,
        groundY + 4
      );
      ctx.lineTo(cx - 255, groundY + 4);
      ctx.lineTo(cx - chanHalfW - 10, crestY + 12);
      ctx.closePath();
      ctx.fill();

      // Right cascade
      ctx.beginPath();
      ctx.moveTo(cx + chanHalfW + 22, crestY - 4);
      ctx.quadraticCurveTo(
        cx + chanHalfW + 75,
        crestY + 38,
        cx + chanHalfW + 140 * breachFrac + 30,
        groundY + 4
      );
      ctx.lineTo(cx + 255, groundY + 4);
      ctx.lineTo(cx + chanHalfW + 10, crestY + 12);
      ctx.closePath();
      ctx.fill();

      // Inundated plain flood sheet rising over groundY
      const floodDepth = 42 * breachFrac;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.56)';
      ctx.fillRect(x, groundY - floodDepth, w, floodDepth + 8);
    }

    // Crisp vertical 10m elevation arrow positioned outside right waterfall
    const arrX = cx + 225;
    ctx.strokeStyle = RS_COLORS.alertCoral;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(arrX, groundY);
    ctx.lineTo(arrX, bedY);
    ctx.moveTo(arrX - 7, groundY - 8);
    ctx.lineTo(arrX, groundY);
    ctx.lineTo(arrX + 7, groundY - 8);
    ctx.moveTo(arrX - 7, bedY + 8);
    ctx.lineTo(arrX, bedY);
    ctx.lineTo(arrX + 7, bedY + 8);
    ctx.stroke();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = RS_COLORS.textMain;
    ctx.fillText('16× 洪峰高空倾泻', cx, crestY - 30);
    ctx.textAlign = 'left';
    ctx.fillStyle = RS_COLORS.yellowAmber;
    ctx.fillText('高出地面 +10m', arrX + 14, (groundY + bedY) * 0.5 - 12);
    ctx.fillStyle = RS_COLORS.yangtzeCyan;
    ctx.fillText('江汉与江南低地 (0m)', x + 170, groundY + 28);
  } else if (mode === 'deep_silt') {
    const cx = x + w * 0.5;
    const bankY = y + 120;
    const trenchBottomY = y + h - 84;
    const trenchHalfW = 290;

    // Deep canyon earth wall flanking huge Yangtze trough
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x, bankY, w, h - 120);

    // Carve massive wide U-shaped Yangtze channel filled with background dark blue sky
    ctx.fillStyle = '#050C1B';
    ctx.beginPath();
    ctx.moveTo(cx - trenchHalfW - 55, bankY - 2);
    ctx.lineTo(cx - trenchHalfW + 40, trenchBottomY);
    ctx.lineTo(cx + trenchHalfW - 40, trenchBottomY);
    ctx.lineTo(cx + trenchHalfW + 55, bankY - 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Growing heavy yellow Loess sediment blanket choking bottom
    const siltH = lerp(12, 88, easeOutCubic(p));
    const siltY = trenchBottomY - siltH;
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(cx - trenchHalfW + 46, trenchBottomY);
    ctx.lineTo(cx - trenchHalfW + 64, siltY + 8);
    ctx.quadraticCurveTo(cx, siltY - 10, cx + trenchHalfW - 64, siltY + 8);
    ctx.lineTo(cx + trenchHalfW - 46, trenchBottomY);
    ctx.closePath();
    ctx.fill();

    // Tiny shallow Yellow trickle skimming on top of thick silt
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.beginPath();
    ctx.roundRect(cx - 115, siltY - 12, 230, 14, 7);
    ctx.fill();

    // Animated falling silt grains
    const rng = mulberry32(8842);
    for (let i = 0; i < 42; i++) {
      const gx = cx - 220 + rng() * 440;
      const fallT = ((sec * (0.4 + rng() * 0.5) + rng()) % 1);
      const gy = lerp(bankY + 35, siltY, fallT);
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.85 * Math.sin(fallT * Math.PI)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 3 + rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = RS_COLORS.textSub;
    ctx.fillText('原长江宽深巨槽', cx, bankY - 24);
    ctx.fillStyle = RS_COLORS.yellowAmber;
    ctx.fillText('1/16 微弱来水无力冲沙', cx, siltY - 40);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillText('泥沙狂淤成大沙沟', cx, trenchBottomY + 26);
  } else {
    // 'dual_evolution': Top = North New Suspended River; Bottom = South New Yangtze!
    const halfW = (w - 54) * 0.5;
    const lx = x + 18;
    const rx = x + 36 + halfW;
    const midY = y + 210;

    // LEFT: North Trench filling up into new suspended river over 1000 yrs
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.48)';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(12, 18, 34, 0.85)';
    ctx.beginPath();
    ctx.roundRect(lx, y + 66, halfW, h - 84, 14);
    ctx.fill();
    ctx.stroke();

    const siltRise = lerp(0, 118, easeOutCubic(p));
    ctx.fillStyle = '#334155';
    ctx.fillRect(lx + 18, midY + 40, halfW - 36, 95);
    // Excavated trench filled with yellow sand
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(lx + 85, midY + 115);
    ctx.lineTo(lx + halfW - 85, midY + 115);
    ctx.lineTo(lx + halfW - 65, midY + 40 - Math.max(0, siltRise - 68));
    ctx.lineTo(lx + 65, midY + 40 - Math.max(0, siltRise - 68));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(
      lx + 100,
      midY + 40 - Math.max(0, siltRise - 68) - 16,
      halfW - 200,
      14
    );

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = RS_COLORS.yellowAmber;
    ctx.fillText('北方 · 淤出新悬河', lx + halfW * 0.5, y + 98);
    ctx.fillStyle = RS_COLORS.textSub;
    ctx.fillText(
      `+${Math.round(p * 1000)} 年`,
      lx + halfW * 0.5,
      y + h - 42
    );

    // RIGHT: South Levee breached & scoured down into deep New Yangtze
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
    ctx.fillStyle = 'rgba(12, 18, 34, 0.85)';
    ctx.beginPath();
    ctx.roundRect(rx, y + 66, halfW, h - 84, 14);
    ctx.fill();
    ctx.stroke();

    const scourDepth = lerp(0, 108, easeOutCubic(p));
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(rx + 18, midY + 20, halfW - 36, 115);
    // Scoured wide deep bedrock channel carving downward
    ctx.fillStyle = 'rgba(14, 165, 233, 0.82)';
    ctx.beginPath();
    ctx.moveTo(rx + 75, midY + 20);
    ctx.lineTo(rx + 108, midY + 20 + scourDepth);
    ctx.lineTo(rx + halfW - 108, midY + 20 + scourDepth);
    ctx.lineTo(rx + halfW - 75, midY + 20);
    ctx.closePath();
    ctx.fill();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = RS_COLORS.yangtzeCyan;
    ctx.fillText('南方 · 切出新长江', rx + halfW * 0.5, y + 98);
    ctx.fillStyle = RS_COLORS.textSub;
    ctx.fillText(
      `+${Math.round(p * 1000)} 年`,
      rx + halfW * 0.5,
      y + h - 42
    );
  }

  ctx.restore();
}

export function drawCoverSlantedBadge(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    line1: string;
    line2: string;
    color?: string;
    angle?: number;
  }
): void {
  const { cx, cy, line1, line2, color = RS_COLORS.dangerRed, angle = -0.14 } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(20, 6, 12, 0.90)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(-86, -54, 172, 108, 16);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-78, -46, 156, 92, 10);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 36px "Noto Sans SC", sans-serif';
  ctx.fillText(line1, 0, -18);
  ctx.fillStyle = '#FDA4AF';
  ctx.fillText(line2, 0, 22);
  ctx.restore();
}
