import { TMBackdropMood, TM_COLORS, TM_HEIGHT, TM_WIDTH } from './palette';

export interface TMImageMap {
  worldMap?: HTMLImageElement;
  apolloEarth?: HTMLImageElement;
  moonFull?: HTMLImageElement;
  moonTex2k?: HTMLImageElement;
  ioVolcanic?: HTMLImageElement;
  europaIcy?: HTMLImageElement;
  solarEclipse?: HTMLImageElement;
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

export function dampedWave(t: number, freq = 18, decay = 4.2): number {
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
    TM_WIDTH * 0.5 + cam.panX + (cam.shakeX ?? 0),
    TM_HEIGHT * 0.5 + cam.panY + (cam.shakeY ?? 0)
  );
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-TM_WIDTH * 0.5, -TM_HEIGHT * 0.5);
  fn();
  ctx.restore();
}

const DEEP_STARS = (() => {
  const rng = mulberry32(384400);
  return Array.from({ length: 190 }, (_, i) => ({
    x: rng() * TM_WIDTH,
    y: rng() * TM_HEIGHT,
    depth: 0.25 + rng() * 0.95,
    r: 0.65 + rng() * 1.75,
    phase: rng() * Math.PI * 2,
    speed: 0.4 + rng() * 1.4,
    tint: i % 9 === 0 ? 'gold' : i % 7 === 0 ? 'cyan' : 'white',
  }));
})();

export function drawDeepSpaceBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: TMBackdropMood = 'cosmic_navy',
  starDimFactor = 1.0 // drops near 0.12 when bright moons wash out the Milky Way!
): void {
  const bg = ctx.createRadialGradient(
    TM_WIDTH * 0.5,
    TM_HEIGHT * 0.46,
    60,
    TM_WIDTH * 0.5,
    TM_HEIGHT * 0.5,
    TM_WIDTH * 0.85
  );
  if (mood === 'tide_cyan') {
    bg.addColorStop(0, '#092042');
    bg.addColorStop(0.55, '#051128');
    bg.addColorStop(1, TM_COLORS.bgDeep);
  } else if (mood === 'eclipse_twilight') {
    bg.addColorStop(0, '#13162D');
    bg.addColorStop(0.6, '#070A1A');
    bg.addColorStop(1, '#02040B');
  } else if (mood === 'magma_red') {
    bg.addColorStop(0, '#240E16');
    bg.addColorStop(0.55, '#110918');
    bg.addColorStop(1, TM_COLORS.bgDeep);
  } else if (mood === 'chaos_crimson') {
    bg.addColorStop(0, '#1F0C1B');
    bg.addColorStop(0.58, '#0B0819');
    bg.addColorStop(1, TM_COLORS.bgDeep);
  } else if (mood === 'ring_aurora') {
    bg.addColorStop(0, '#0C1E3E');
    bg.addColorStop(0.55, '#070F26');
    bg.addColorStop(1, TM_COLORS.bgDeep);
  } else if (mood === 'serene_gold') {
    bg.addColorStop(0, '#101A36');
    bg.addColorStop(0.65, '#070C1D');
    bg.addColorStop(1, TM_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, TM_COLORS.bgSpace);
    bg.addColorStop(1, TM_COLORS.bgDeep);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, TM_WIDTH, TM_HEIGHT);

  // Diagonal subtle cosmic Milky Way nebula band (bright when starDimFactor ~ 1)
  if (starDimFactor > 0.15) {
    ctx.save();
    ctx.globalAlpha = 0.18 * clamp01(starDimFactor);
    ctx.translate(TM_WIDTH * 0.5, TM_HEIGHT * 0.45);
    ctx.rotate(-0.34);
    const mw = ctx.createLinearGradient(0, -180, 0, 180);
    mw.addColorStop(0, 'rgba(56, 189, 248, 0)');
    mw.addColorStop(0.5, 'rgba(147, 197, 253, 0.42)');
    mw.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = mw;
    ctx.fillRect(-1200, -180, 2400, 360);
    ctx.restore();
  }

  // Parallax twinkling stars
  for (const s of DEEP_STARS) {
    const sx = (s.x - sec * 2.8 * s.depth + TM_WIDTH * 4) % TM_WIDTH;
    const tw = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase))) * starDimFactor;
    if (tw < 0.03) continue;
    ctx.beginPath();
    ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      s.tint === 'gold'
        ? `rgba(252, 211, 77, ${(0.55 * tw).toFixed(3)})`
        : s.tint === 'cyan'
          ? `rgba(125, 211, 252, ${(0.45 * tw).toFixed(3)})`
          : `rgba(241, 245, 249, ${(0.45 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

export interface PhotorealEarthCfg {
  cx: number;
  cy: number;
  radius: number;
  rotLonDeg: number;
  worldImg?: HTMLImageElement;
  apolloImg?: HTMLImageElement;
  useApolloPhoto?: boolean;
  sunDirAngle?: number; // direction from which sunlight arrives (radians, 0 = right, PI = left)
  axialTiltRad?: number;
  tidalBulgeMag?: number; // 0..1 translucent ocean tidal ellipsoid stretch
  tidalBulgeAngle?: number;
  eclipseSpot?: { dxNorm: number; dyNorm: number; alpha: number }; // total solar eclipse umbra on globe!
  volcanicCrustGlow?: number; // 0..1 glowing magma seams under solid-earth tides
  ringShadowBand?: { tiltRad: number; alpha: number }; // equatorial ring shadow cut across planet!
  sec?: number;
}

/**
 * Photorealistic 3D-shaded Earth Renderer using real NASA Blue Marble / Apollo 17 imagery,
 * Rayleigh Fresnel atmosphere, dynamic tidal ocean ellipsoid, eclipse umbra, and magma faults.
 */
export function drawPhotorealEarth(
  ctx: CanvasRenderingContext2D,
  cfg: PhotorealEarthCfg
): void {
  const {
    cx,
    cy,
    radius,
    rotLonDeg,
    worldImg,
    apolloImg,
    useApolloPhoto = false,
    sunDirAngle = -Math.PI * 0.72,
    axialTiltRad = 0,
    tidalBulgeMag = 0,
    tidalBulgeAngle = 0,
    eclipseSpot,
    volcanicCrustGlow = 0,
    ringShadowBand,
    sec = 0,
  } = cfg;

  ctx.save();
  ctx.translate(cx, cy);
  if (axialTiltRad !== 0) ctx.rotate(axialTiltRad);

  // 1. Dynamic Glowing Ocean Tidal Bulge Ellipsoid behind/around Earth
  if (tidalBulgeMag > 0.02) {
    ctx.save();
    ctx.rotate(tidalBulgeAngle - axialTiltRad);
    const stretch = 1.0 + tidalBulgeMag * 0.42;
    const squeeze = 1.0 - tidalBulgeMag * 0.08;
    const g = ctx.createRadialGradient(0, 0, radius * 0.72, 0, 0, radius * 1.38);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
    g.addColorStop(0.68, `rgba(14, 165, 233, ${(tidalBulgeMag * 0.48).toFixed(2)})`);
    g.addColorStop(0.88, `rgba(125, 211, 252, ${(tidalBulgeMag * 0.72).toFixed(2)})`);
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * stretch, radius * squeeze, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing tidal wave outline
    ctx.strokeStyle = `rgba(125, 211, 252, ${(tidalBulgeMag * 0.78).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * stretch * 0.94, radius * squeeze * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Rayleigh Atmospheric Halo
  const halo = ctx.createRadialGradient(0, 0, radius * 0.85, 0, 0, radius * 1.26);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
  halo.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.26, 0, Math.PI * 2);
  ctx.fill();

  // 3. Clipped Planet Sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#041A3B';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  if (useApolloPhoto && apolloImg && apolloImg.complete && apolloImg.naturalWidth > 0) {
    ctx.drawImage(
      apolloImg,
      -radius * 1.12,
      -radius * 1.12,
      radius * 2.24,
      radius * 2.24
    );
  } else if (worldImg && worldImg.complete && worldImg.naturalWidth > 0) {
    const mapW = radius * 3.8;
    const mapH = radius * 2.12;
    const normShift = (((rotLonDeg % 360) + 360) % 360) / 360;
    const shiftX = normShift * mapW;
    for (let k = -1; k <= 1; k++) {
      ctx.drawImage(worldImg, shiftX + k * mapW - mapW * 0.5, -mapH * 0.5, mapW, mapH);
    }
  }

  // Subtle drifting translucent cloud wisps across troposphere
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#F8FAFC';
  for (let c = 0; c < 6; c++) {
    const cxW = (((sec * 9 + c * 95) % (radius * 2.4)) - radius * 1.2);
    const cyW = ((c % 3) - 1) * radius * 0.42;
    ctx.beginPath();
    ctx.ellipse(cxW, cyW, radius * 0.42, radius * 0.08, 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Solid-Earth Tidal Magma Fault Glow (Act 3)
  if (volcanicCrustGlow > 0.02) {
    const vg = clamp01(volcanicCrustGlow);
    ctx.save();
    ctx.globalAlpha = vg;
    ctx.strokeStyle = TM_COLORS.magmaOrange;
    ctx.shadowColor = TM_COLORS.rocheRed;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3.2;
    const fissures: Array<Array<[number, number]>> = [
      [[-0.45, -0.30], [-0.18, -0.05], [0.12, 0.14], [0.46, 0.32]],
      [[0.22, -0.58], [0.10, -0.18], [0.34, 0.10]],
      [[-0.62, 0.22], [-0.26, 0.28], [-0.08, 0.54]],
    ];
    for (const f of fissures) {
      ctx.beginPath();
      f.forEach(([fx, fy], i) => {
        if (i === 0) ctx.moveTo(fx * radius, fy * radius);
        else ctx.lineTo(fx * radius, fy * radius);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ring Shadow Band Cast on Earth's Equator (Act 5: triggers ice-age cooling!)
  if (ringShadowBand && ringShadowBand.alpha > 0.01) {
    ctx.save();
    ctx.rotate(ringShadowBand.tiltRad - axialTiltRad);
    ctx.fillStyle = `rgba(2, 6, 23, ${(ringShadowBand.alpha * 0.88).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.14, radius * 1.15, radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Total Solar Eclipse Dark Umbra Shadow sweeping across globe
  if (eclipseSpot && eclipseSpot.alpha > 0.02) {
    const ex = eclipseSpot.dxNorm * radius;
    const ey = eclipseSpot.dyNorm * radius;
    const eg = ctx.createRadialGradient(ex, ey, radius * 0.05, ex, ey, radius * 0.34);
    eg.addColorStop(0, `rgba(2, 4, 10, ${(eclipseSpot.alpha * 0.96).toFixed(2)})`);
    eg.addColorStop(0.45, `rgba(15, 23, 42, ${(eclipseSpot.alpha * 0.72).toFixed(2)})`);
    eg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3D Spherical Day/Night Illumination Gradient
  const lx = Math.cos(sunDirAngle) * radius * 0.45;
  const ly = Math.sin(sunDirAngle) * radius * 0.45;
  const shade = ctx.createRadialGradient(lx, ly, radius * 0.12, -lx * 0.5, -ly * 0.5, radius * 1.25);
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  shade.addColorStop(0.55, 'rgba(4, 12, 32, 0.22)');
  shade.addColorStop(1, 'rgba(2, 5, 14, 0.82)');
  ctx.fillStyle = shade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  // Edge limb Fresnel cyan rim
  const limb = ctx.createRadialGradient(0, 0, radius * 0.78, 0, 0, radius);
  limb.addColorStop(0, 'rgba(56, 189, 248, 0)');
  limb.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
  ctx.fillStyle = limb;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  ctx.restore(); // end sphere clip

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export interface PhotorealMoonCfg {
  cx: number;
  cy: number;
  radius: number;
  img?: HTMLImageElement;
  equirectangularShift?: number; // 0..1 when using moonTex2k equirectangular map
  phaseAngleRad?: number; // controls direction of subtle crescent twilight rim
  fullIllum?: boolean; // keeps 90%+ disc brightly lit (e.g. full moon glare / cover)
  glowColor?: string;
  tintOverlay?: string;
}

/**
 * Photorealistic Moon / Alien Satellite Renderer using tightly-cropped NASA imagery
 * with rich 3D spherical lighting (keeps craters, sulfur volcanoes, and ice fissures vivid!).
 */
export function drawPhotorealMoon(
  ctx: CanvasRenderingContext2D,
  cfg: PhotorealMoonCfg
): void {
  const {
    cx,
    cy,
    radius,
    img,
    equirectangularShift,
    phaseAngleRad = 0.25,
    fullIllum = false,
    glowColor = 'rgba(226, 232, 240, 0.28)',
    tintOverlay,
  } = cfg;

  if (radius <= 1) return;

  ctx.save();
  ctx.translate(cx, cy);

  // Subtle moonlight corona glow
  const halo = ctx.createRadialGradient(0, 0, radius * 0.82, 0, 0, radius * 1.48);
  halo.addColorStop(0, glowColor);
  halo.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  if (img && img.complete && img.naturalWidth > 0) {
    if (equirectangularShift !== undefined) {
      const mw = radius * 3.6;
      const mh = radius * 2.04;
      const sx = (((equirectangularShift % 1) + 1) % 1) * mw;
      for (let k = -1; k <= 1; k++) {
        ctx.drawImage(img, sx + k * mw - mw * 0.5, -mh * 0.5, mw, mh);
      }
    } else {
      ctx.drawImage(img, -radius * 1.01, -radius * 1.01, radius * 2.02, radius * 2.02);
    }
  }

  if (tintOverlay) {
    ctx.fillStyle = tintOverlay;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  }

  // Luminous 3D spherical light -> keeps surface photography vibrant over 75-92% of the disc
  const lx = -Math.cos(phaseAngleRad) * radius * (fullIllum ? 0.12 : 0.34);
  const ly = -Math.sin(phaseAngleRad) * radius * (fullIllum ? 0.08 : 0.24);
  const shade = ctx.createRadialGradient(lx, ly, radius * 0.14, 0, 0, radius * 1.08);
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  shade.addColorStop(fullIllum ? 0.72 : 0.56, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(fullIllum ? 0.90 : 0.80, fullIllum ? 'rgba(3, 6, 18, 0.22)' : 'rgba(3, 6, 18, 0.36)');
  shade.addColorStop(1, fullIllum ? 'rgba(2, 4, 12, 0.56)' : 'rgba(2, 4, 12, 0.74)');
  ctx.fillStyle = shade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  ctx.restore(); // end clip
  ctx.restore();
}

const RING_PARTICLES = (() => {
  const rng = mulberry32(18000);
  return Array.from({ length: 340 }, (_, i) => ({
    angle0: rng() * Math.PI * 2,
    rFrac: 1.42 + rng() * 0.96,
    size: 1.1 + rng() * 2.8,
    speed: 0.25 + (1 - rng() * 0.5) * 0.45,
    hue: i % 5 === 0 ? '#FCD34D' : i % 3 === 0 ? '#E2E8F0' : '#93C5FD',
    alpha: 0.35 + rng() * 0.6,
  }));
})();

/**
 * True 3D Z-Sorted Planetary Ring Band (must call layer='back' BEFORE Earth, layer='front' AFTER Earth!)
 */
export function drawEarthRingSystem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  earthR: number,
  tiltRad: number,
  sec: number,
  progress: number,
  layer: 'back' | 'front'
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.globalAlpha *= p;

  const yScale = 0.28; // tilted 3D ellipse perspective
  const startA = layer === 'back' ? Math.PI : 0;
  const endA = layer === 'back' ? Math.PI * 2 : Math.PI;

  // Translucent nested ice/silicate ring ribbons
  const bands = [
    { r: 1.52, w: earthR * 0.14, col: 'rgba(148, 163, 184, 0.34)' },
    { r: 1.76, w: earthR * 0.22, col: 'rgba(226, 232, 240, 0.52)' },
    { r: 2.02, w: earthR * 0.16, col: 'rgba(252, 211, 77, 0.36)' },
    { r: 2.24, w: earthR * 0.10, col: 'rgba(125, 211, 252, 0.42)' },
  ];

  for (const b of bands) {
    const r = earthR * b.r * lerp(0.85, 1.0, p);
    ctx.strokeStyle = b.col;
    ctx.lineWidth = b.w;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * yScale, 0, startA, endA);
    ctx.stroke();
  }

  // Orbiting rocky moonlet fragments in respective Z half-plane
  for (const pt of RING_PARTICLES) {
    const a = (pt.angle0 + sec * pt.speed) % (Math.PI * 2);
    const isFront = Math.sin(a) >= 0;
    if ((layer === 'front') !== isFront) continue;

    const r = earthR * pt.rFrac * lerp(0.88, 1.0, p);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * yScale;
    ctx.fillStyle = pt.hue;
    ctx.globalAlpha = p * pt.alpha;
    ctx.beginPath();
    ctx.arc(px, py, pt.size, 0, Math.PI * 2);
    ctx.fill();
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
  color: string = TM_COLORS.coronaGold,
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
      ctx.fillStyle = TM_COLORS.textMain;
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
  color: string = TM_COLORS.coronaGold,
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
  ctx.font = '900 100px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(numberText, 0, -14);
  ctx.shadowBlur = 0;

  if (unit) {
    ctx.font = '800 32px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = TM_COLORS.textMain;
    ctx.fillText(unit, 0, 52);
  }
  if (label) {
    ctx.font = '700 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = TM_COLORS.textSub;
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
  color: string = TM_COLORS.rocheRed,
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

export interface OrbitMoonItem {
  orbitRx: number;
  orbitRy: number;
  angle: number;
  orbitTilt?: number;
  radius: number;
  img?: HTMLImageElement;
  equirectangularShift?: number;
  phaseAngleRad?: number;
  fullIllum?: boolean;
  glowColor?: string;
  tintOverlay?: string;
  orbitStrokeColor?: string;
  tag?: string;
  tagColor?: string;
  customPos?: { x: number; y: number; z: number };
}

/**
 * True 3D Z-Sorted Multi-Moon + Earth + Optional Ring System Renderer.
 * Behind-Earth moons render before Earth (true occultation); Front moons render in front!
 */
export function drawOrbitingThreeMoonsSystem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  earthCfg: Omit<PhotorealEarthCfg, 'cx' | 'cy'>,
  moons: OrbitMoonItem[],
  opts?: {
    sec?: number;
    ringProgress?: number;
    ringTiltRad?: number;
    drawGravityBeams?: boolean;
  }
): void {
  const sec = opts?.sec ?? 0;
  const ringProg = opts?.ringProgress ?? 0;
  const ringTilt = opts?.ringTiltRad ?? -0.24;

  // 1. Draw back orbital ellipse arcs + resolve 3D projected positions
  const projected = moons.map((m) => {
    if (m.customPos) {
      return { m, px: cx + m.customPos.x, py: cy + m.customPos.y, z: m.customPos.z };
    }
    const tilt = m.orbitTilt ?? 0;
    const lx = Math.cos(m.angle) * m.orbitRx;
    const ly = Math.sin(m.angle) * m.orbitRy;
    const rotX = lx * Math.cos(tilt) - ly * Math.sin(tilt);
    const rotY = lx * Math.sin(tilt) + ly * Math.cos(tilt);
    const z = Math.sin(m.angle);
    return { m, px: cx + rotX, py: cy + rotY, z };
  });

  // Back orbital tracks
  for (const m of moons) {
    if (m.orbitRx <= 0 || m.customPos) continue;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(m.orbitTilt ?? 0);
    ctx.strokeStyle = m.orbitStrokeColor ?? 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, m.orbitRx, m.orbitRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Gravity tether beams between Earth center & moons if active
  if (opts?.drawGravityBeams) {
    for (const p of projected) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.px, p.py);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Render behind-Earth moons (z < 0), furthest first
  const behind = projected.filter((p) => p.z < 0).sort((a, b) => a.z - b.z);
  for (const { m, px, py, z } of behind) {
    const perspScale = 0.88 + 0.12 * (1 + z);
    drawPhotorealMoon(ctx, {
      cx: px,
      cy: py,
      radius: m.radius * perspScale,
      img: m.img,
      equirectangularShift: m.equirectangularShift,
      phaseAngleRad: m.phaseAngleRad ?? 0.35,
      fullIllum: m.fullIllum,
      glowColor: m.glowColor,
      tintOverlay: m.tintOverlay,
    });
  }

  // 3. Back planetary ring layer (behind Earth)
  if (ringProg > 0.01) {
    drawEarthRingSystem(ctx, cx, cy, earthCfg.radius, ringTilt, sec, ringProg, 'back');
  }

  // 4. Photorealistic NASA Earth
  drawPhotorealEarth(ctx, {
    ...earthCfg,
    cx,
    cy,
    sec,
  });

  // 5. Front planetary ring layer (crossing in front of Earth)
  if (ringProg > 0.01) {
    drawEarthRingSystem(ctx, cx, cy, earthCfg.radius, ringTilt, sec, ringProg, 'front');
  }

  // 6. Render in-front moons (z >= 0), closest last
  const inFront = projected.filter((p) => p.z >= 0).sort((a, b) => a.z - b.z);
  for (const { m, px, py, z } of inFront) {
    const perspScale = 1.0 + 0.12 * z;
    drawPhotorealMoon(ctx, {
      cx: px,
      cy: py,
      radius: m.radius * perspScale,
      img: m.img,
      equirectangularShift: m.equirectangularShift,
      phaseAngleRad: m.phaseAngleRad ?? 0.25,
      fullIllum: m.fullIllum,
      glowColor: m.glowColor,
      tintOverlay: m.tintOverlay,
    });
  }

  // 7. Crisp unobstructed tags on visible moons
  for (const { m, px, py, z } of projected) {
    if (!m.tag) continue;
    const persp = 0.88 + 0.24 * ((z + 1) * 0.5);
    const rr = m.radius * persp;
    ctx.save();
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = m.tagColor ?? TM_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 8;
    ctx.fillText(m.tag, px, py - rr - 20);
    ctx.restore();
  }
}

